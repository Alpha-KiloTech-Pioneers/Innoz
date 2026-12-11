import { createHash, randomUUID } from 'node:crypto'
import { link, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { BlobPreconditionFailedError, get, head, list, put } from '@vercel/blob'

type StoredJson<T> = { value: T; version: string }

export type JsonStore = {
  read<T>(key: string): Promise<StoredJson<T> | null>
  write(key: string, value: unknown, expected: string | null | undefined): Promise<boolean>
  list(directory: string): Promise<string[]>
}

export function digest(value: string) {
  return createHash('sha256').update(value).digest('hex')
}

export function hasCode(error: unknown, code: string) {
  return (error as NodeJS.ErrnoException).code === code
}

async function writeFileAtomically(file: string, value: unknown, create: boolean) {
  await mkdir(dirname(file), { recursive: true, mode: 0o700 })
  const temporary = file + '.' + randomUUID() + '.tmp'
  try {
    await writeFile(temporary, JSON.stringify(value, null, 2), { mode: 0o600, flag: 'wx', flush: true })
    if (create) await link(temporary, file)
    else await rename(temporary, file)
  } finally {
    await rm(temporary, { force: true })
  }
}

const fileWrites = new Map<string, Promise<void>>()

export function fileStore(directory: string): JsonStore {
  async function read<T>(key: string): Promise<StoredJson<T> | null> {
    const raw = await readFile(join(directory, key), 'utf8').catch((error) => {
      if (hasCode(error, 'ENOENT')) return null
      throw error
    })
    return raw === null ? null : { value: JSON.parse(raw) as T, version: digest(raw) }
  }

  return {
    read,
    async write(key, value, expected) {
      const file = join(directory, key)
      const previous = fileWrites.get(file) ?? Promise.resolve()
      const result = previous.then(async () => {
        if (typeof expected === 'string' && (await read(key))?.version !== expected) return false
        try {
          await writeFileAtomically(file, value, expected === null)
          return true
        } catch (error) {
          if (expected === null && hasCode(error, 'EEXIST')) return false
          throw error
        }
      })
      const settled = result.then(() => undefined, () => undefined)
      fileWrites.set(file, settled)
      try {
        return await result
      } finally {
        if (fileWrites.get(file) === settled) fileWrites.delete(file)
      }
    },
    async list(folder) {
      const entries = await readdir(join(directory, folder), { withFileTypes: true }).catch((error) => {
        if (hasCode(error, 'ENOENT')) return []
        throw error
      })
      return entries.filter((entry) => entry.isFile()).map((entry) => folder + '/' + entry.name)
    },
  }
}

export function blobStore(token: string): JsonStore {
  const prefix = 'innoz/v1/'
  async function read<T>(key: string): Promise<StoredJson<T> | null> {
    const result = await get(prefix + key, {
      access: 'private',
      token,
      useCache: false,
      headers: { 'Accept-Encoding': 'identity', 'Cache-Control': 'no-cache' },
    })
    if (!result) return null
    if (result.statusCode !== 200 || !result.blob.etag) throw new Error('Innoz file response has no usable version')
    const rawEtag = result.blob.etag
    const version = rawEtag.startsWith('W/')
      ? (await head(result.blob.url, { token })).etag
      : rawEtag
    return { value: await new Response(result.stream).json() as T, version }
  }

  return {
    read,
    async write(key, value, expected) {
      try {
        await put(prefix + key, JSON.stringify(value), {
          access: 'private',
          token,
          addRandomSuffix: false,
          allowOverwrite: expected !== null,
          ifMatch: typeof expected === 'string' ? expected : undefined,
          cacheControlMaxAge: 60,
          contentType: 'application/json',
        })
        return true
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError) return false
        // A competing create can win between a missing read and a non-overwriting put.
        if (expected === null && await read(key)) return false
        throw error
      }
    },
    async list(folder) {
      const result: string[] = []
      let cursor: string | undefined
      do {
        const page = await list({ token, prefix: prefix + folder + '/', cursor })
        result.push(...page.blobs.map(({ pathname }) => pathname.slice(prefix.length)))
        cursor = page.hasMore ? page.cursor : undefined
      } while (cursor)
      return result
    },
  }
}

export async function updateJson<T>(
  store: JsonStore, key: string, initial: () => T,
  change: (value: T) => T | undefined | Promise<T | undefined>,
): Promise<T> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const record = await store.read<T>(key)
    const value = record ? record.value : initial()
    const next = await change(value)
    if (next === undefined) return value
    const expected = attempt >= 3 && record ? undefined : (record?.version ?? null)
    if (await store.write(key, next, expected)) return next
    await delay(15 + Math.random() * 25 * (attempt + 1))
  }
  throw new Error('Innoz could not save a concurrent change. Please retry.')
}
