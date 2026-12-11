import { accountStore, authenticate, createAccount } from '../accounts.ts'
import type { Role } from '../../shared/workflow.ts'

const store = accountStore()
const participantRoles = [
  ['staff', 'Innoz Test Teacher'],
  ['student', 'Innoz Test Student'],
] as const
const profiles: { role: Role; username: string; name: string }[] = [
  { role: 'admin', username: 'admin', name: 'Innoz Test Admin' },
  ...participantRoles.flatMap(([role, name]) => Array.from({ length: 5 }, (_, index) => ({
    role,
    username: index ? role + (index + 1) : role,
    name: index ? name + ' ' + (index + 1) : name,
  }))),
]

for (const { role, username, name } of profiles) {
  const email = username + '@innoz.test'
  const password = username + '@1234'

  try {
    await createAccount(store, email, { role, name, department: 'Innoz Pilot' }, password)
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
