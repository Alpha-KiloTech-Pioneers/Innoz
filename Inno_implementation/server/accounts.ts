import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { link, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import type { Student, User } from '../shared/workflow.ts'

type Account = User & { salt: string; passwordHash: string }

const scryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 ** 2 }
export const normalizeEmail = (email: string) => email.trim().toLowerCase()
export const isEmail = (email: string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export function dataDirectory() {
  return resolve(process.env.TECHCARE_DATA_DIR || join(import.meta.dirname, '..', '.techcare'))
}

function accountFile(directory: string, email: string) {
  const key = createHash('sha256').update(normalizeEmail(email)).digest('hex')
  return join(directory, 'accounts', 'techcare-account-' + key + '.json')
}

function isMissing(error: unknown) {
  return (error as NodeJS.ErrnoException).code === 'ENOENT'
}

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, scryptOptions, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
}

export async function createAccount(
  directory: string, email: string, profile: Omit<User, 'id'>, password: string,
) {
  const salt = randomBytes(16).toString('hex')
  const hash = await deriveKey(password, salt)
  const account: Account = {
    ...profile,
    id: randomUUID(),
    salt,
    passwordHash: hash.toString('hex'),
  }
  await mkdir(join(directory, 'accounts'), { recursive: true, mode: 0o700 })
  const destination = accountFile(directory, email)
  const temporary = destination + '.' + randomUUID() + '.tmp'
  try {
    await writeFile(temporary, JSON.stringify(account), { flag: 'wx', mode: 0o600, flush: true })
    await link(temporary, destination)
  } finally {
    await rm(temporary, { force: true })
  }
}

export async function authenticate(directory: string, email: string, password: string): Promise<User | null> {
  const account: Account | null = await readFile(accountFile(directory, email), 'utf8')
    .then((contents) => JSON.parse(contents))
    .catch((error) => {
      if (isMissing(error)) return null
      throw error
    })
  const key = await deriveKey(password, account?.salt ?? '35afc41fd341de3c369c757c2206071c')
  const expected = Buffer.from(account?.passwordHash ?? '0'.repeat(128), 'hex')
  if (!timingSafeEqual(key, expected) || !account) return null
  const { id, name, department, role } = account
  return { id, name, department, role }
}

export async function listStudents(directory: string): Promise<Student[]> {
  const accountsDirectory = join(directory, 'accounts')
  const names = await readdir(accountsDirectory).catch((error) => {
    if (isMissing(error)) return []
    throw error
  })
  const accounts: Account[] = await Promise.all(names
    .filter((name) => /^techcare-account-[a-f0-9]{64}\.json$/.test(name))
    .map(async (name) => JSON.parse(await readFile(join(accountsDirectory, name), 'utf8'))))
  return accounts.filter(({ role }) => role === 'student').map(({ id, name }) => ({ id, name }))
    .sort((left, right) => left.name.localeCompare(right.name))
}
