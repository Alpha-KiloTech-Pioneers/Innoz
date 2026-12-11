import { randomBytes, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import {
  actionNames, activeLimit, campuses, campusDate, categoryNames, isClosed,
  type Campus, type Ticket, type TimelineEvent, type User, type Workspace,
} from '../shared/workflow.ts'
import { authenticate, dataDirectory, isEmail, listStudents, normalizeEmail } from './accounts.ts'

class RequestError extends Error {
  status: number
  code: string

  constructor(status: number, code: string) {
    super(code)
    this.status = status
    this.code = code
  }
}

const sessionDuration = 8 * 60 * 60 * 1000
const loginWindow = 15 * 60 * 1000
const cookieName = 'techcare_session'

function reply(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  }).end(JSON.stringify(body))
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const type = req.headers['content-type']?.split(';')[0]?.trim()
  if (type !== 'application/json') throw new RequestError(415, 'invalid')
  const origin = req.headers.origin
  if (origin && origin !== 'https://' + req.headers.host && origin !== 'http://' + req.headers.host) {
    throw new RequestError(403, 'forbidden')
  }

  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > 16 * 1024) {
      req.resume()
      throw new RequestError(413, 'invalid')
    }
    chunks.push(chunk)
  }
  try {
    const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>
  } catch {
    // Invalid JSON uses the same error as an invalid object.
  }
  throw new RequestError(400, 'invalid')
}

const text = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const conflict = () => new RequestError(409, 'conflict')

function activeCount(tickets: Ticket[], studentId: string) {
  return tickets.filter((ticket) => !isClosed(ticket.status) && ticket.assigneeId === studentId).length
}

function canSee(ticket: Ticket, user: User) {
  return user.role === 'admin' || ticket.requesterId === user.id
    || (user.role === 'student' && (ticket.status === 'Open' || ticket.assigneeId === user.id))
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
  // A marker prevents duplicate reports without sharing the reporter's identity or reason.
  if (ticket.report) view.report = { type: 'report', actor: '', at: '' }
  return view
}

export function createApi(directory = dataDirectory()) {
  const file = join(directory, 'techcare-requests.json')
  const sessions = new Map<string, { user: User; expires: number }>()
  const loginAttempts = new Map<string, { count: number; expires: number }>()
  const secureCookie = process.env.TECHCARE_SECURE_COOKIES === '1'
  let loginInFlight = 0
  let writeQueue = Promise.resolve()

  async function loadTickets(): Promise<Ticket[]> {
    try {
      const value: unknown = JSON.parse(await readFile(file, 'utf8'))
      if (!Array.isArray(value)) throw new Error('Invalid request file')
      return value
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
      throw error
    }
  }

  async function saveTickets(tickets: Ticket[]) {
    await mkdir(directory, { recursive: true, mode: 0o700 })
    const temporary = file + '.' + randomUUID() + '.tmp'
    try {
      await writeFile(temporary, JSON.stringify(tickets, null, 2), { mode: 0o600, flush: true })
      await rename(temporary, file)
    } finally {
      await rm(temporary, { force: true })
    }
  }

  function updateTickets(update: (tickets: Ticket[]) => Promise<boolean> | boolean) {
    const transaction = writeQueue.then(async () => {
      const tickets = await loadTickets()
      if (await update(tickets)) await saveTickets(tickets)
      return tickets
    })
    // A rejected action does not block later actions from other users.
    writeQueue = transaction.then(() => undefined, () => undefined)
    return transaction
  }

  async function workspace(user: User, current?: Ticket[]): Promise<Workspace> {
    const tickets = (current ?? await loadTickets()).filter((ticket) => canSee(ticket, user))
      .map((ticket) => visibleTicket(ticket, user))
    return { user, tickets, students: user.role === 'admin' ? await listStudents(directory) : [] }
  }

  function setCookie(res: ServerResponse, token: string, age: number) {
    res.setHeader('Set-Cookie', `${cookieName}=${token}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Strict${secureCookie ? '; Secure' : ''}`)
  }

  async function signIn(req: IncomingMessage, res: ServerResponse, previousToken: string) {
    const body = await readBody(req)
    const email = normalizeEmail(text(body.email))
    const password = body.password
    if (!isEmail(email) || typeof password !== 'string' || password.length < 1 || password.length > 128) {
      throw new RequestError(401, 'credentials')
    }

    const now = Date.now()
    for (const [key, limit] of loginAttempts) if (limit.expires <= now) loginAttempts.delete(key)
    const address = req.socket.remoteAddress ?? 'unknown'
    const limit = loginAttempts.get(address) ?? { count: 0, expires: now + loginWindow }
    if (limit.count >= 30 || loginInFlight >= 4) throw new RequestError(429, 'rate')

    loginAttempts.set(address, limit)
    limit.count++
    loginInFlight++
    try {
      const user = await authenticate(directory, email, password)
      if (!user) throw new RequestError(401, 'credentials')
      limit.count--
      const payload = await workspace(user)
      for (const [token, session] of sessions) if (session.expires <= now) sessions.delete(token)
      sessions.delete(previousToken)
      const token = randomBytes(32).toString('hex')
      sessions.set(token, { user, expires: Date.now() + sessionDuration })
      setCookie(res, token, sessionDuration / 1000)
      reply(res, 200, payload)
    } finally {
      loginInFlight--
    }
  }

  async function createTicket(user: User, body: Record<string, unknown>) {
    if (user.role !== 'staff') throw new RequestError(403, 'forbidden')
    const { category, campus } = body
    const id = text(body.id)
    const title = text(body.title)
    const description = text(body.description)
    const due = text(body.due)
    const date = new Date(due + 'T12:00:00Z')
    if (
      !/^[a-f0-9]{32}$/.test(id) || !description || description.length > 1000 || title.length > 120
      || typeof category !== 'number' || !Number.isInteger(category) || category < 0 || category >= categoryNames.length
      || !campuses.includes(campus as Campus) || body.integrity !== true
      || !/^\d{4}-\d{2}-\d{2}$/.test(due) || !Number.isFinite(date.getTime())
      || date.toISOString().slice(0, 10) !== due || due < campusDate()
    ) throw new RequestError(400, 'invalid')

    return updateTickets((tickets) => {
      const existing = tickets.find((ticket) => ticket.id === id)
      if (existing) {
        if (existing.requesterId !== user.id) throw conflict()
        return false
      }
      tickets.unshift({
        id, category, campus: campus as Campus, description, due,
        title: title || categoryNames[category],
        requester: user.name, requesterId: user.id, department: user.department,
        status: 'Open', assignee: null, assigneeId: null,
        history: [{ type: 'create', actor: user.name, at: new Date().toISOString() }],
      })
      return true
    })
  }

  function changeTicket(id: string, user: User, body: Record<string, unknown>) {
    const type = actionNames.find((action) => action === body.type)
    const note = text(body.note)
    if (!type || note.length > 1000) throw new RequestError(400, 'invalid')

    return updateTickets(async (tickets) => {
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
          if (ticket.status !== 'Open' || ticket.report || activeCount(tickets, user.id) >= activeLimit) throw conflict()
          ticket.status = 'In Progress'
          ticket.assigneeId = user.id
          ticket.assignee = user.name
          break
        case 'deliver':
          if (!assigned) throw new RequestError(403, 'forbidden')
          if (ticket.status !== 'In Progress' && ticket.status !== 'Revision Requested') throw conflict()
          if (!note) throw new RequestError(400, 'invalid')
          ticket.status = 'Pending Review'
          ticket.delivery = note
          delete ticket.revision
          break
        case 'approve':
        case 'revise':
          if (!owner) throw new RequestError(403, 'forbidden')
          if (ticket.status !== 'Pending Review') throw conflict()
          if (type === 'revise' && !note) throw new RequestError(400, 'invalid')
          ticket.status = type === 'approve' ? 'Completed' : 'Revision Requested'
          if (type === 'revise') ticket.revision = note
          break
        case 'cancel':
          if (!owner && !admin) throw new RequestError(403, 'forbidden')
          if (isClosed(ticket.status)) throw conflict()
          ticket.status = 'Cancelled'
          break
        case 'report':
          if (!owner && user.role !== 'student') throw new RequestError(403, 'forbidden')
          if (isClosed(ticket.status) || ticket.report) throw conflict()
          if (!note) throw new RequestError(400, 'invalid')
          ticket.report = event
          break
        case 'dismissReport':
          if (!admin) throw new RequestError(403, 'forbidden')
          if (!ticket.report) throw conflict()
          delete ticket.report
          break
        case 'assign': {
          if (!admin) throw new RequestError(403, 'forbidden')
          if (isClosed(ticket.status) || ticket.report) throw conflict()
          const assigneeId = body.assigneeId
          if (assigneeId !== null && typeof assigneeId !== 'string') throw new RequestError(400, 'invalid')
          if (assigneeId === ticket.assigneeId) return false
          const student = (await listStudents(directory)).find(({ id }) => id === assigneeId)
          if (assigneeId !== null && (!student || activeCount(tickets, assigneeId) >= activeLimit)) throw conflict()
          ticket.assigneeId = student?.id ?? null
          ticket.assignee = student?.name ?? null
          ticket.status = student ? 'In Progress' : 'Open'
          delete ticket.delivery
          delete ticket.revision
          if (student) event.note = student.name
          break
        }
      }
      ticket.history.push(event)
      return true
    })
  }

  return async function api(req: IncomingMessage, res: ServerResponse) {
    try {
      const path = new URL(req.url ?? '/', 'http://techcare.local').pathname
      const token = req.headers.cookie?.match(/(?:^|;\s*)techcare_session=([a-f0-9]{64})(?=;|$)/)?.[1] ?? ''
      if (req.method === 'POST' && path === '/api/login') {
        await signIn(req, res, token)
        return
      }
      if (req.method === 'POST' && path === '/api/logout') {
        await readBody(req)
        sessions.delete(token)
        setCookie(res, '', 0)
        reply(res, 200, {})
        return
      }

      const session = sessions.get(token)
      if (!session || session.expires <= Date.now()) {
        sessions.delete(token)
        throw new RequestError(401, 'signIn')
      }
      const { user } = session
      if (req.method === 'GET' && path === '/api/workspace') {
        reply(res, 200, await workspace(user))
        return
      }
      if (req.method === 'POST' && path === '/api/requests') {
        reply(res, 200, await workspace(user, await createTicket(user, await readBody(req))))
        return
      }
      const action = /^\/api\/requests\/([a-f0-9]{32})\/actions$/.exec(path)
      if (req.method === 'POST' && action) {
        reply(res, 200, await workspace(user, await changeTicket(action[1], user, await readBody(req))))
        return
      }
      throw new RequestError(404, 'missing')
    } catch (error) {
      if (error instanceof RequestError) reply(res, error.status, { error: error.code })
      else {
        console.error('KBU TechCare request failed', error)
        reply(res, 500, { error: 'server' })
      }
    }
  }
}
