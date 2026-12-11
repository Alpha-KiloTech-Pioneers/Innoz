import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { join, resolve } from 'node:path'
import type { User } from '../shared/workflow.ts'
import { blobStore, digest, fileStore, type JsonStore } from './storage.ts'

type Account = User & { salt: string; passwordHash: string; email?: string }

const scryptOptions = { N: 2 ** 14, r: 8, p: 1, maxmem: 64 * 1024 ** 2 }
export const normalizeEmail = (email: string) => email.trim().toLowerCase()
export const isEmail = (email: string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

function studentEmail(email: string) {
  const address = normalizeEmail(email)
  if (!isEmail(address)) return
  const domain = address.slice(address.lastIndexOf('@') + 1)
  if (/\.(?:test|example|invalid|localhost)$/.test(domain) || /^example\.(?:com|net|org)$/.test(domain)) return
  return address
}

export function dataDirectory() {
  return resolve(process.env.TECHCARE_DATA_DIR || join(import.meta.dirname, '..', '.techcare'))
}

export function accountStore() {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  return token ? blobStore(token) : fileStore(dataDirectory())
}

function accountKey(email: string) {
  return 'accounts/techcare-account-' + digest(normalizeEmail(email)) + '.json'
}

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, scryptOptions, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
}

export const demoAccounts = [
  { role: 'admin', name: 'KBU TechCare Admin', department: 'DTI Department', email: 'admin@innoz.test', password: 'InnozAdm!3847' },
  { role: 'staff', name: 'Ajarn Somchai', department: 'Faculty of Tourism', email: 'staff@innoz.test', password: 'InnozStf!6295' },
  { role: 'staff', name: 'Dr. Siriporn Chaiya', department: 'Faculty of Business Administration', email: 'staff2@innoz.test', password: 'InnozStf!4813' },
  { role: 'staff', name: 'Ajarn Narongrit Boonmee', department: 'Faculty of Communication Arts', email: 'staff3@innoz.test', password: 'InnozStf!7529' },
  { role: 'staff', name: 'Khun Malee Rattana', department: 'Student Affairs Office', email: 'staff4@innoz.test', password: 'InnozStf!2964' },
  { role: 'staff', name: 'Dr. Waraporn Srisai', department: 'Faculty of Liberal Arts', email: 'staff5@innoz.test', password: 'InnozStf!8341' },
  { role: 'student', name: 'Nattapong Srisuk', department: 'Digital Technology & Innovation', email: 'student@innoz.test', password: 'InnozDti!9146' },
  { role: 'student', name: 'Tanapat Wong', department: 'Digital Technology & Innovation', email: 'student2@innoz.test', password: 'InnozDti!4728' },
  { role: 'student', name: 'Pimchanok Kaewta', department: 'Digital Technology & Innovation', email: 'student3@innoz.test', password: 'InnozDti!6392' },
  { role: 'student', name: 'Kittipong Charoen', department: 'Digital Technology & Innovation', email: 'student4@innoz.test', password: 'InnozDti!5184' },
  { role: 'student', name: 'Supawadee Phanit', department: 'Digital Technology & Innovation', email: 'student5@innoz.test', password: 'InnozDti!7935' },
] as const

let seededStore: JsonStore | undefined
let seededPromise: Promise<void> | undefined

export function ensureDemoAccounts(store: JsonStore): Promise<void> {
  if (seededStore !== store || !seededPromise) {
    seededStore = store
    seededPromise = (async () => {
      const existingKeys = new Set(await store.list('accounts'))
      const missing = demoAccounts.filter(({ email }) => !existingKeys.has(accountKey(email)))
      await Promise.all(missing.map(async ({ role, name, department, email, password }) => {
        try {
          await createAccount(store, email, { role, name, department }, password)
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
        }
      }))
    })().catch((error) => {
      seededPromise = undefined
      throw error
    })
  }
  return seededPromise
}

export async function createAccount(
  store: JsonStore, email: string, profile: Omit<User, 'id'>, password: string,
) {
  const salt = randomBytes(16).toString('hex')
  const hash = await deriveKey(password, salt)
  const account: Account = {
    ...profile,
    id: randomUUID(),
    salt,
    passwordHash: hash.toString('hex'),
    email: profile.role === 'student' ? studentEmail(email) : undefined,
  }
  if (!await store.write(accountKey(email), account, null)) {
    throw Object.assign(new Error('An account with that address already exists.'), { code: 'EEXIST' })
  }
}

export async function authenticate(store: JsonStore, email: string, password: string): Promise<User | null> {
  const keyName = accountKey(email)
  const record = await store.read<Account>(keyName)
  const account = record?.value
  const key = await deriveKey(password, account?.salt ?? '35afc41fd341de3c369c757c2206071c')
  const expected = Buffer.from(account?.passwordHash ?? '0'.repeat(128), 'hex')
  if (!timingSafeEqual(key, expected) || !account || !record) return null
  const { id, name, department, role } = account
  const address = role === 'student' && !account.email ? studentEmail(email) : undefined
  if (address) await store.write(keyName, { ...account, email: address }, record.version)
  return { id, name, department, role }
}

async function listAccounts(store: JsonStore): Promise<Account[]> {
  const keys = (await store.list('accounts')).filter((key) => /^accounts\/techcare-account-[a-f0-9]{64}\.json$/.test(key))
  const records = await Promise.all(keys.map((key) => store.read<Account>(key)))
  return records.flatMap((record) => record ? [record.value] : [])
}

export async function listUsers(store: JsonStore): Promise<User[]> {
  return (await listAccounts(store)).map(({ id, name, role, department }) => ({ id, name, role, department }))
    .sort((left, right) => left.name.localeCompare(right.name))
}

export async function listStudentEmails(store: JsonStore): Promise<string[]> {
  const emails = (await listAccounts(store))
    .filter(({ role }) => role === 'student')
    .flatMap(({ email }) => {
      const address = email && studentEmail(email)
      return address ? [address] : []
    })
  return [...new Set(emails)]
}
