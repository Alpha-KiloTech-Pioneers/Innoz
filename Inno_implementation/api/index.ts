import { createHash, createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

type Role = 'admin' | 'staff' | 'student'
type Campus = 'Pattanakarn' | 'Romklao'
type Status = 'Open' | 'In Progress' | 'Pending Review' | 'Revision Requested' | 'Completed' | 'Cancelled'
type ActionName = 'accept' | 'deliver' | 'approve' | 'revise' | 'cancel' | 'report' | 'assign' | 'dismissReport'

type User = { id: string; name: string; role: Role; department: string }
type Student = Pick<User, 'id' | 'name'>
type Account = User & { salt: string; passwordHash: string }
type TimelineEvent = { type: ActionName | 'create'; actor: string; at: string; note?: string }
type Ticket = {
  id: string
  title: string
  description: string
  campus: Campus
  category: number
  due: string
  requesterId: string
  requester: string
  department: string
  status: Status
  assigneeId: string | null
  assignee: string | null
  delivery?: string
  revision?: string
  report?: TimelineEvent
  history: TimelineEvent[]
}
type Workspace = { user: User; tickets: Ticket[]; students: Student[] }

const campuses: readonly Campus[] = ['Pattanakarn', 'Romklao']
const categoryNames = [
  'Event Tech & QR',
  'Design & Canva',
  'Slide Makeover',
  'IT Troubleshooting',
  'Video Editing',
  'Data & Excel',
] as const
const actionNames: readonly ActionName[] = [
  'accept', 'deliver', 'approve', 'revise', 'cancel', 'report', 'assign', 'dismissReport',
]
const activeLimit = 2
const sessionDuration = 8 * 60 * 60 * 1000
const cookieName = 'techcare_session'
const directory = process.env.TECHCARE_DATA_DIR || '/tmp/kbu-techcare'
const ticketsFile = join(directory, 'techcare-requests.json')
const sessionSecret = process.env.TECHCARE_SESSION_SECRET || 'kbu-techcare-session-signing-key'

const isClosed = (status: Status) => status === 'Completed' || status === 'Cancelled'
const campusDate = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Bangkok' }).format(new Date())
const normalizeEmail = (email: string) => email.trim().toLowerCase()
const isEmail = (email: string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

class RequestError extends Error {
  status: number
  code: string
  constructor(status: number, code: string) {
    super(code)
    this.status = status
    this.code = code
  }
}

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
}

function accountFile(email: string) {
  const key = createHash('sha256').update(normalizeEmail(email)).digest('hex')
  return join(directory, 'accounts', 'techcare-account-' + key + '.json')
}

let seededPromise: Promise<void> | undefined

function ensureDemoAccounts(): Promise<void> {
  if (!seededPromise) {
    seededPromise = (async () => {
      await mkdir(join(directory, 'accounts'), { recursive: true })
      const profiles: readonly (readonly [Role, string, string])[] = [
        ['admin', 'Innoz Test Admin', 'Innoz Pilot'],
        ['staff', 'Innoz Test Teacher', 'Innoz Pilot'],
        ['student', 'Innoz Test Student', 'Innoz Pilot'],
      ]
      for (const [role, name, department] of profiles) {
        const email = `${role}@innoz.test`
        const dest = accountFile(email)
        const exists = await readFile(dest, 'utf8').then(() => true).catch(() => false)
        if (exists) continue
        const salt = randomBytes(16).toString('hex')
        const hash = await deriveKey(`${role}@1234`, salt)
        const account: Account = {
          id: randomUUID(),
          name,
          role,
          department,
          salt,
          passwordHash: hash.toString('hex'),
        }
        await writeFile(dest, JSON.stringify(account), 'utf8')
      }
    })().catch((err) => {
      seededPromise = undefined
      throw err
    })
  }
  return seededPromise
}

async function authenticate(email: string, password: string): Promise<User | null> {
  await ensureDemoAccounts()
  const account: Account | null = await readFile(accountFile(email), 'utf8')
    .then((contents) => JSON.parse(contents) as Account)
    .catch(() => null)
  const key = await deriveKey(password, account?.salt ?? '35afc41fd341de3c369c757c2206071c')
  const expected = Buffer.from(account?.passwordHash ?? '0'.repeat(128), 'hex')
  if (!timingSafeEqual(key, expected) || !account) return null
  const { id, name, department, role } = account
  return { id, name, department, role }
}

async function listStudents(): Promise<Student[]> {
  await ensureDemoAccounts()
  const accountsDir = join(directory, 'accounts')
  const names = await readdir(accountsDir).catch(() => [] as string[])
  const accounts = await Promise.all(
    names
      .filter((name) => /^techcare-account-[a-f0-9]{64}\.json$/.test(name))
      .map(async (name) => JSON.parse(await readFile(join(accountsDir, name), 'utf8')) as Account),
  )
  return accounts
    .filter(({ role }) => role === 'student')
    .map(({ id, name }) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

async function loadTickets(): Promise<Ticket[]> {
  try {
    const parsed = JSON.parse(await readFile(ticketsFile, 'utf8'))
    return Array.isArray(parsed) ? (parsed as Ticket[]) : []
  } catch {
    return []
  }
}

async function saveTickets(tickets: Ticket[]) {
  await mkdir(directory, { recursive: true })
  const temp = `${ticketsFile}.${randomUUID()}.tmp`
  try {
    await writeFile(temp, JSON.stringify(tickets, null, 2), 'utf8')
    await rename(temp, ticketsFile)
  } finally {
    await rm(temp, { force: true })
  }
}

let writeQueue = Promise.resolve()
function updateTickets(update: (tickets: Ticket[]) => Promise<boolean> | boolean) {
  const tx = writeQueue.then(async () => {
    const tickets = await loadTickets()
    if (await update(tickets)) await saveTickets(tickets)
    return tickets
  })
  writeQueue = tx.then(() => undefined, () => undefined)
  return tx
}

function signSession(user: User, expires: number) {
  const payload = Buffer.from(JSON.stringify({ user, expires })).toString('base64url')
  const sig = createHmac('sha256', sessionSecret).update(payload).digest('hex')
  return `${payload}.${sig}`
}

function verifySession(token: string): { user: User; expires: number } | null {
  const dot = token.indexOf('.')
  if (dot <= 0) return null
  const payload = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  if (!/^[a-f0-9]{64}$/.test(sig)) return null
  const expected = createHmac('sha256', sessionSecret).update(payload).digest('hex')
  if (!timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'))) return null
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { user?: User; expires?: number }
    if (!parsed.user || typeof parsed.expires !== 'number' || parsed.expires <= Date.now()) return null
    return { user: parsed.user, expires: parsed.expires }
  } catch {
    return null
  }
}

function activeCount(tickets: Ticket[], studentId: string) {
  return tickets.filter((ticket) => !isClosed(ticket.status) && ticket.assigneeId === studentId).length
}

function canSee(ticket: Ticket, user: User) {
  return (
    user.role === 'admin'
    || ticket.requesterId === user.id
    || (user.role === 'student' && (ticket.status === 'Open' || ticket.assigneeId === user.id))
  )
}

function visibleTicket(ticket: Ticket, user: User): Ticket {
  if (user.role === 'admin') return ticket
  const view: Ticket = { ...ticket, report: undefined }
  if (ticket.requesterId === user.id || ticket.assigneeId === user.id) {
    view.history = view.history.filter(({ type }) => type !== 'report' && type !== 'dismissReport')
  } else {
    view.history = []
    view.delivery = undefined
    view.revision = undefined
  }
  if (ticket.report) view.report = { type: 'report', actor: '', at: '' }
  return view
}

async function buildWorkspace(user: User, current?: Ticket[]): Promise<Workspace> {
  const tickets = (current ?? (await loadTickets()))
    .filter((ticket) => canSee(ticket, user))
    .map((ticket) => visibleTicket(ticket, user))
  return { user, tickets, students: user.role === 'admin' ? await listStudents() : [] }
}

function jsonResponse(status: number, body: unknown, cookieHeader?: string) {
  const headers: Record<string, string> = {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  }
  if (cookieHeader) headers['Set-Cookie'] = cookieHeader
  return new Response(JSON.stringify(body), { status, headers })
}

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get('content-type')?.split(';')[0]?.trim()
  if (contentType !== 'application/json') throw new RequestError(415, 'invalid')
  try {
    const value: unknown = await request.json()
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value as Record<string, unknown>
    }
  } catch {
    // fall through
  }
  throw new RequestError(400, 'invalid')
}

function resolvePath(request: Request) {
  const url = new URL(request.url)
  const rewritten = url.searchParams.get('__path')
  if (rewritten !== null) return `/api/${rewritten.replace(/^\/+/, '')}`
  return url.pathname
}

async function handle(request: Request): Promise<Response> {
  try {
    const path = resolvePath(request)
    const cookie = request.headers.get('cookie') ?? ''
    const token = cookie.match(/(?:^|;\s*)techcare_session=([A-Za-z0-9_-]+\.[a-f0-9]{64})(?=;|$)/)?.[1] ?? ''
    const isSecure = new URL(request.url).protocol === 'https:' || process.env.VERCEL === '1'
    const makeCookie = (val: string, age: number) =>
      `${cookieName}=${val}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Strict${isSecure ? '; Secure' : ''}`

    if (request.method === 'POST' && path === '/api/login') {
      const body = await readJsonBody(request)
      const email = normalizeEmail(text(body.email))
      const password = body.password
      if (!isEmail(email) || typeof password !== 'string' || password.length < 1 || password.length > 128) {
        throw new RequestError(401, 'credentials')
      }
      const user = await authenticate(email, password)
      if (!user) throw new RequestError(401, 'credentials')
      const payload = await buildWorkspace(user)
      const signed = signSession(user, Date.now() + sessionDuration)
      return jsonResponse(200, payload, makeCookie(signed, sessionDuration / 1000))
    }

    if (request.method === 'POST' && path === '/api/logout') {
      await readJsonBody(request)
      return jsonResponse(200, {}, makeCookie('', 0))
    }

    const session = verifySession(token)
    if (!session) throw new RequestError(401, 'signIn')
    const { user } = session

    if (request.method === 'GET' && path === '/api/workspace') {
      return jsonResponse(200, await buildWorkspace(user))
    }

    if (request.method === 'POST' && path === '/api/requests') {
      if (user.role !== 'staff') throw new RequestError(403, 'forbidden')
      const body = await readJsonBody(request)
      const { category, campus } = body
      const id = text(body.id)
      const title = text(body.title)
      const description = text(body.description)
      const due = text(body.due)
      const date = new Date(due + 'T12:00:00Z')
      if (
        !/^[a-f0-9]{32}$/.test(id)
        || !description
        || description.length > 1000
        || title.length > 120
        || typeof category !== 'number'
        || !Number.isInteger(category)
        || category < 0
        || category >= categoryNames.length
        || !campuses.includes(campus as Campus)
        || body.integrity !== true
        || !/^\d{4}-\d{2}-\d{2}$/.test(due)
        || !Number.isFinite(date.getTime())
        || date.toISOString().slice(0, 10) !== due
        || due < campusDate()
      ) {
        throw new RequestError(400, 'invalid')
      }
      const updated = await updateTickets((tickets) => {
        const existing = tickets.find((t) => t.id === id)
        if (existing) {
          if (existing.requesterId !== user.id) throw new RequestError(409, 'conflict')
          return false
        }
        tickets.unshift({
          id,
          category,
          campus: campus as Campus,
          description,
          due,
          title: title || categoryNames[category],
          requester: user.name,
          requesterId: user.id,
          department: user.department,
          status: 'Open',
          assignee: null,
          assigneeId: null,
          history: [{ type: 'create', actor: user.name, at: new Date().toISOString() }],
        })
        return true
      })
      return jsonResponse(200, await buildWorkspace(user, updated))
    }

    const actionMatch = /^\/api\/requests\/([a-f0-9]{32})\/actions$/.exec(path)
    if (request.method === 'POST' && actionMatch) {
      const id = actionMatch[1]
      const body = await readJsonBody(request)
      const type = actionNames.find((action) => action === body.type)
      const note = text(body.note)
      if (!type || note.length > 1000) throw new RequestError(400, 'invalid')
      const updated = await updateTickets(async (tickets) => {
        const ticket = tickets.find((item) => item.id === id)
        if (!ticket || !canSee(ticket, user)) throw new RequestError(404, 'missing')
        const owner = user.role === 'staff' && ticket.requesterId === user.id
        const assigned = user.role === 'student' && ticket.assigneeId === user.id
        const admin = user.role === 'admin'
        const event: TimelineEvent = { type, actor: user.name, at: new Date().toISOString() }
        if (note && type !== 'deliver') event.note = note

        switch (type) {
          case 'accept':
            if (user.role !== 'student') throw new RequestError(403, 'forbidden')
            if (ticket.status !== 'Open' || ticket.report || activeCount(tickets, user.id) >= activeLimit) {
              throw new RequestError(409, 'conflict')
            }
            ticket.status = 'In Progress'
            ticket.assigneeId = user.id
            ticket.assignee = user.name
            break
          case 'deliver':
            if (!assigned) throw new RequestError(403, 'forbidden')
            if (ticket.status !== 'In Progress' && ticket.status !== 'Revision Requested') {
              throw new RequestError(409, 'conflict')
            }
            if (!note) throw new RequestError(400, 'invalid')
            ticket.status = 'Pending Review'
            ticket.delivery = note
            delete ticket.revision
            break
          case 'approve':
          case 'revise':
            if (!owner) throw new RequestError(403, 'forbidden')
            if (ticket.status !== 'Pending Review') throw new RequestError(409, 'conflict')
            if (type === 'revise' && !note) throw new RequestError(400, 'invalid')
            ticket.status = type === 'approve' ? 'Completed' : 'Revision Requested'
            if (type === 'revise') ticket.revision = note
            break
          case 'cancel':
            if (!owner && !admin) throw new RequestError(403, 'forbidden')
            if (isClosed(ticket.status)) throw new RequestError(409, 'conflict')
            ticket.status = 'Cancelled'
            break
          case 'report':
            if (!owner && user.role !== 'student') throw new RequestError(403, 'forbidden')
            if (isClosed(ticket.status) || ticket.report) throw new RequestError(409, 'conflict')
            if (!note) throw new RequestError(400, 'invalid')
            ticket.report = event
            break
          case 'dismissReport':
            if (!admin) throw new RequestError(403, 'forbidden')
            if (!ticket.report) throw new RequestError(409, 'conflict')
            delete ticket.report
            break
          case 'assign': {
            if (!admin) throw new RequestError(403, 'forbidden')
            if (isClosed(ticket.status) || ticket.report) throw new RequestError(409, 'conflict')
            const assigneeId = body.assigneeId
            if (assigneeId !== null && typeof assigneeId !== 'string') throw new RequestError(400, 'invalid')
            if (assigneeId === ticket.assigneeId) return false
            const stu = (await listStudents()).find((s) => s.id === assigneeId)
            if (assigneeId !== null && (!stu || activeCount(tickets, assigneeId) >= activeLimit)) {
              throw new RequestError(409, 'conflict')
            }
            ticket.assigneeId = stu?.id ?? null
            ticket.assignee = stu?.name ?? null
            ticket.status = stu ? 'In Progress' : 'Open'
            delete ticket.delivery
            delete ticket.revision
            if (stu) event.note = stu.name
            break
          }
        }
        ticket.history.push(event)
        return true
      })
      return jsonResponse(200, await buildWorkspace(user, updated))
    }

    throw new RequestError(404, 'missing')
  } catch (error) {
    if (error instanceof RequestError) return jsonResponse(error.status, { error: error.code })
    console.error('KBU TechCare API error', error)
    return jsonResponse(500, { error: 'server' })
  }
}

export async function GET(request: Request) {
  return handle(request)
}

export async function POST(request: Request) {
  return handle(request)
}
