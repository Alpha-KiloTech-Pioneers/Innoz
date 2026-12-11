import { accountStore, authenticate, createAccount, demoAccounts } from './accounts.ts'

const store = accountStore()

for (const { role, name, department, email, password } of demoAccounts) {
  try {
    await createAccount(store, email, { role, name, department }, password)
    console.log('Created demo account ' + email)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
    const existing = await authenticate(store, email, password)
    if (existing?.role === role) {
      console.log('Demo account already ready ' + email)
    } else {
      console.error(email + ' already uses a different password or role. Use a separate demo data directory.')
      process.exitCode = 1
    }
  }
}
