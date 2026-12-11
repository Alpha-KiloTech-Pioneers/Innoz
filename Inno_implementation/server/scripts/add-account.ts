import { randomBytes } from 'node:crypto'
import { accountStore, createAccount, isEmail, normalizeEmail } from '../accounts.ts'
import { roles, type Role } from '../../shared/workflow.ts'

const [role, address, name, department, ...extra] = process.argv.slice(2)

if (
  !roles.includes(role as Role) || !address || !isEmail(normalizeEmail(address))
  || !name?.trim() || name.length > 80 || !department?.trim() || department.length > 80 || extra.length
) {
  console.error('Usage: npm run account -- <admin|staff|student> <email> "Full name" "Department"')
  process.exit(1)
}

const password = randomBytes(18).toString('base64url')
try {
  await createAccount(accountStore(), address, {
    name: name.trim(),
    department: department.trim(),
    role: role as Role,
  }, password)
  console.log('Account created for', normalizeEmail(address))
  console.log('Generated password:', password)
} catch (error) {
  if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
    console.error('An account already exists for that email.')
    process.exitCode = 1
  } else {
    throw error
  }
}
