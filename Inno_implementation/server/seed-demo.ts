import { authenticate, createAccount, dataDirectory } from './accounts.ts'

const directory = dataDirectory()
const profiles = [
  ['admin', 'Innoz Test Admin'],
  ['staff', 'Innoz Test Teacher'],
  ['student', 'Innoz Test Student'],
] as const

for (const [role, name] of profiles) {
  const email = role + '@innoz.test'
  const password = role + '@1234'

  try {
    await createAccount(directory, email, { role, name, department: 'Innoz Pilot' }, password)
    console.log('Created demo account ' + email)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
    const existing = await authenticate(directory, email, password)
    if (existing?.role === role) {
      console.log('Demo account already ready ' + email)
    } else {
      console.error(email + ' already uses a different password or role. Use a separate demo data directory.')
      process.exitCode = 1
    }
  }
}
