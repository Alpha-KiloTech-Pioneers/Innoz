import { randomBytes, randomUUID } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Readable } from 'node:stream'
import { setTimeout as delay } from 'node:timers/promises'
import {
  actionNames, activeLimit, campuses, campusDate, categoryNames, isClosed,
  profileLabelLimit, profilePhotoBase64Limit, profilePhotoSize, withProfileIdentity,
  type Campus, type PortalProfile, type Ticket, type TimelineEvent, type User, type Workspace,
} from '../shared/workflow.ts'
import { authenticate, dataDirectory, isEmail, listStudentEmails, listUsers, normalizeEmail } from './accounts.ts'
import { mailConfiguration, sendRequestEmail, type RequestMail } from './mail.ts'
import { digest, fileStore, updateJson, type JsonStore } from './storage.ts'

type StoredTicket = Ticket & { notificationId?: number; requestMail?: RequestMail }
type ProfilePhoto = { version: string; content: string }
type StoredProfile = Omit<PortalProfile, 'photoVersion'> & { photo?: ProfilePhoto }
type Session = { user: User; expires: number }
type LoginLimit = { count: number; expires: number }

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

function reply(status: number, body: unknown, headers?: HeadersInit) {
  const responseHeaders = new Headers(headers)
  responseHeaders.set('Cache-Control', 'private, no-store')
  responseHeaders.set('X-Content-Type-Options', 'nosniff')
  return Response.json(body, { status, headers: responseHeaders })
}

async function readBody(req: Request, sizeLimit = 16 * 1024): Promise<Record<string, unknown>> {
  const type = req.headers.get('content-type')?.split(';')[0]?.trim()
  if (type !== 'application/json') throw new RequestError(415, 'invalid')
  const origin = req.headers.get('origin')
  const host = new URL(req.url).host
  if (origin && origin !== 'https://' + host && origin !== 'http://' + host) {
    throw new RequestError(403, 'forbidden')
  }

  const chunks: Buffer[] = []
  let size = 0
  const reader = req.body?.getReader()
  if (reader) {
    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.length
        if (size > sizeLimit) {
          void reader.cancel().catch(() => undefined)
          throw new RequestError(413, 'invalid')
        }
        chunks.push(Buffer.from(value))
      }
    } finally {
      reader.releaseLock()
    }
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

function optionalProfileLabel(value: unknown) {
  if (value === undefined) return undefined
  const label = text(value)
  if (!label || label.length > profileLabelLimit || /[\u0000-\u001f\u007f]/.test(label)) {
    throw new RequestError(400, 'invalid')
  }
  return label
}

function isProfileJpeg(bytes: Buffer) {
  if (bytes.length < 12 || bytes.readUInt16BE(0) !== 0xffd8 || bytes.readUInt16BE(bytes.length - 2) !== 0xffd9) return false

  // Read the dimensions from the JPEG frame header before allowing the image to be served.
  for (let offset = 2; offset + 4 <= bytes.length;) {
    if (bytes[offset] !== 0xff) return false
    const marker = bytes[offset + 1]
    if (marker === 0xff) {
      offset++
      continue
    }
    if (marker === 0xda || marker === 0xd9) return false
    const length = bytes.readUInt16BE(offset + 2)
    if (length < 2 || offset + 2 + length > bytes.length) return false
    if ((marker === 0xc0 || marker === 0xc2) && length >= 8) {
      const height = bytes.readUInt16BE(offset + 5)
      const width = bytes.readUInt16BE(offset + 7)
      return width > 0 && height > 0 && width <= profilePhotoSize && height <= profilePhotoSize
    }
    offset += 2 + length
  }
  return false
}

function profilePhotoUpdate(user: User, value: unknown): ProfilePhoto | null | undefined {
  if (value === undefined || value === null) return value
  if (typeof value !== 'string' || value.length > profilePhotoBase64Limit) throw new RequestError(400, 'photo')
  const bytes = Buffer.from(value, 'base64')
  if (bytes.toString('base64') !== value || !isProfileJpeg(bytes)) throw new RequestError(400, 'photo')
  return { version: digest(user.id + ':' + value), content: value }
}

function activeCount(tickets: Ticket[], studentId: string) {
  return tickets.filter((ticket) => !isClosed(ticket.status) && ticket.assigneeId === studentId).length
}

function canSee(ticket: Ticket, user: User) {
  return user.role === 'admin' || ticket.requesterId === user.id
    || (user.role === 'student' && (ticket.status === 'Open' || ticket.assigneeId === user.id))
}

function visibleTicket({ requestMail: _mail, notificationId: _id, ...ticket }: StoredTicket, user: User): Ticket {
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

export function createApi(store: JsonStore = fileStore(dataDirectory()), serverless = false) {
  const ticketKey = 'techcare-requests.json'
  const sessionFile = 'techcare-sessions.json'
  const loginFile = 'techcare-login-limits.json'
  const sessionKey = (token: string, tabId: string) => digest(token + ':' + tabId)
  const cursorKey = (user: User) => 'notifications/techcare-read-' + user.id + '.json'
  const profileKey = (user: User) => 'profiles/techcare-user-' + digest(user.id) + '.json'
  const secureCookie = serverless || process.env.TECHCARE_SECURE_COOKIES === '1'
  const mailConfig = mailConfiguration()
  let loginInFlight = 0
  let mailRun: Promise<void> | undefined
  let closed = false

  async function readProfile(user: User) {
    return (await store.read<StoredProfile>(profileKey(user)))?.value
  }

  async function loadTickets(): Promise<StoredTicket[]> {
    const value = (await store.read<StoredTicket[]>(ticketKey))?.value ?? []
    if (!Array.isArray(value)) throw new Error('Invalid request file')
    return value
  }

  async function readCursor(user: User): Promise<number> {
    const cursor = (await store.read<number>(cursorKey(user)))?.value ?? 0
    if (typeof cursor === 'number' && Number.isSafeInteger(cursor) && cursor >= 0) return cursor
    throw new Error('Invalid notification read position')
  }

  function updateTickets(update: (tickets: StoredTicket[]) => Promise<boolean> | boolean) {
    return updateJson<StoredTicket[]>(store, ticketKey, () => [], async (tickets) => {
      if (!Array.isArray(tickets)) throw new Error('Invalid request file')
      return await update(tickets) ? tickets : undefined
    })
  }

  async function workspace(user: User, current?: StoredTicket[]): Promise<Workspace> {
    const [all, accounts, profile, cursor] = await Promise.all([
      current ?? loadTickets(),
      user.role === 'admin' ? listUsers(store) : undefined,
      user.role !== 'admin' ? readProfile(user) : undefined,
      user.role === 'student' ? readCursor(user) : 0,
    ])
    const visible = all.filter((ticket) => canSee(ticket, user))
    const result: Workspace = {
      user,
      tickets: visible.map((ticket) => visibleTicket(ticket, user)),
      students: accounts?.filter(({ role }) => role === 'student').map(({ id, name }) => ({ id, name })) ?? [],
      accounts,
    }
    if (profile) {
      const { photo, ...details } = profile
      result.profile = { ...details, photoVersion: photo?.version }
    }
    if (user.role === 'student') {
      result.notifications = {
        unread: visible.filter((ticket) => ticket.status === 'Open' && (ticket.notificationId ?? 0) > cursor).length,
        through: all[0]?.notificationId ?? 0,
      }
    }
    return result
  }

  async function saveProfile(user: User, body: Record<string, unknown>) {
    if (user.role === 'admin') throw new RequestError(403, 'forbidden')
    const displayName = optionalProfileLabel(body.displayName)
    const department = optionalProfileLabel(body.department)
    const photo = profilePhotoUpdate(user, body.photo)
    const { bio, skills, available } = body
    if (typeof bio !== 'string' || bio.length > 400 || typeof available !== 'boolean'
      || !Array.isArray(skills) || skills.length > 8
      || !skills.every((skill): skill is string => typeof skill === 'string' && skill.trim().length > 0 && skill.trim().length <= 30)) {
      throw new RequestError(400, 'invalid')
    }
    const uniqueSkills = [...new Map(skills.map((skill) => [skill.trim().toLowerCase(), skill.trim()])).values()]
    const profile: StoredProfile = {
      bio: bio.trim(),
      skills: user.role === 'student' ? uniqueSkills : [],
      available: user.role === 'student' && available,
    }
    await updateJson(store, profileKey(user), () => profile, (current) => ({
      ...profile,
      displayName: displayName ?? current.displayName,
      department: department ?? current.department,
      photo: photo === undefined ? current.photo : photo ?? undefined,
    }))
  }

  async function getProfilePhoto(user: User, version: string) {
    const photo = user.role === 'admin' ? undefined : (await readProfile(user))?.photo
    if (photo?.version !== version) throw new RequestError(404, 'missing')
    const bytes = Uint8Array.from(Buffer.from(photo.content, 'base64'))
    return new Response(bytes, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  }

  async function markNotificationsRead(user: User, { through }: Record<string, unknown>) {
    if (user.role !== 'student') throw new RequestError(403, 'forbidden')
    if (typeof through !== 'number' || !Number.isSafeInteger(through) || through < 0) {
      throw new RequestError(400, 'invalid')
    }
    const tickets = await loadTickets()
    if (through > (tickets[0]?.notificationId ?? 0)) throw new RequestError(400, 'invalid')
    await updateJson(store, cursorKey(user), () => 0, (current) => through > current ? through : undefined)
    return tickets
  }

  async function deliverNextEmail() {
    if (!mailConfig || closed) return
    const lease = randomUUID()
    const tickets = await updateTickets((items) => {
      if (closed) return false
      const now = Date.now()
      let changed = false
      for (const ticket of items) {
        if (ticket.requestMail && (ticket.status !== 'Open' || ticket.requestMail.expiresAt <= now)) {
          delete ticket.requestMail
          changed = true
        }
      }
      const pending = items.slice().reverse().flatMap(({ requestMail }) => requestMail?.pending ?? [])
        .find(({ nextAttemptAt }) => nextAttemptAt <= now)
      if (!pending) return changed
      pending.lease = lease
      pending.nextAttemptAt = now + 30_000
      return true
    })
    const ticket = tickets.find(({ requestMail }) => requestMail?.pending.some((item) => item.lease === lease))
    const pending = ticket?.requestMail?.pending.find((item) => item.lease === lease)
    if (closed) return
    if (!ticket?.requestMail || !pending) {
      const next = tickets.reduce((soonest, item) => (item.requestMail?.pending ?? [])
        .reduce((time, mail) => mail.lease ? time : Math.min(time, mail.nextAttemptAt), soonest), Infinity)
      return Number.isFinite(next) ? Math.max(0, next - Date.now()) : undefined
    }
    const delivery = await sendRequestEmail(mailConfig.apiKey, ticket.id, ticket.requestMail, pending.to)
    await updateTickets((items) => {
      if (closed) return false
      const saved = items.find(({ id }) => id === ticket.id)
      const mail = saved?.requestMail
      const attempt = mail?.pending.find((item) => item.lease === lease)
      if (!saved || !mail || !attempt) return false
      if (delivery === 'retry' && attempt.attempts < 5 && saved.status === 'Open') {
        attempt.attempts++
        attempt.nextAttemptAt = Date.now() + 15_000 * 2 ** (attempt.attempts - 1)
        delete attempt.lease
      } else {
        mail.pending = mail.pending.filter((item) => item.lease !== lease)
        if (!mail.pending.length) delete saved.requestMail
        if (delivery !== 'sent') console.warn('Innoz could not send a student notification for request', ticket.id)
      }
      return true
    })
    return 0
  }

  function deliverMail(windowMs = 40_000) {
    if (!mailConfig || closed) return
    if (mailRun) return mailRun
    const deadline = Date.now() + windowMs
    mailRun = (async () => {
      for (;;) {
        const wait = await deliverNextEmail()
        if (wait === undefined || closed) return
        const pause = Math.max(550, wait)
        if (Date.now() + pause >= deadline) return
        await delay(pause)
      }
    })().catch((error) => {
      console.error('Innoz email queue failed', error instanceof Error ? error.name : 'Unknown error')
    }).finally(() => { mailRun = undefined })
    return mailRun
  }

  function cookie(token: string, age: number) {
    return `${cookieName}=${token}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Strict${secureCookie ? '; Secure' : ''}`
  }

  function editSessions(change: (sessions: Record<string, Session>) => Record<string, Session> | undefined) {
    return updateJson(store, sessionFile, () => ({} as Record<string, Session>), change)
  }

  function changeLoginCount(address: string, delta: 1 | -1) {
    const key = digest(address)
    return updateJson(store, loginFile, () => ({} as Record<string, LoginLimit>), (attempts) => {
      const now = Date.now()
      for (const [id, limit] of Object.entries(attempts)) if (limit.expires <= now) delete attempts[id]
      const limit = attempts[key] ?? { count: 0, expires: now + loginWindow }
      if (delta === 1 && limit.count >= 30) throw new RequestError(429, 'rate')
      limit.count += delta
      if (limit.count > 0) attempts[key] = limit
      else delete attempts[key]
      return attempts
    })
  }

  async function signIn(req: Request, previousToken: string, tabId: string, address: string) {
    const body = await readBody(req)
    const email = normalizeEmail(text(body.email))
    const password = body.password
    if (!isEmail(email) || typeof password !== 'string' || password.length < 1 || password.length > 128) {
      throw new RequestError(401, 'credentials')
    }

    if (loginInFlight >= 4) throw new RequestError(429, 'rate')
    loginInFlight++
    try {
      await changeLoginCount(address, 1)
      const user = await authenticate(store, email, password)
      if (!user) throw new RequestError(401, 'credentials')
      await changeLoginCount(address, -1)
      const payload = await workspace(user)
      const token = previousToken || randomBytes(32).toString('hex')
      await editSessions((sessions) => {
        const now = Date.now()
        for (const [key, session] of Object.entries(sessions)) if (session.expires <= now) delete sessions[key]
        sessions[sessionKey(token, tabId)] = { user, expires: now + sessionDuration }
        return sessions
      })
      return reply(200, payload, { 'Set-Cookie': cookie(token, sessionDuration / 1000) })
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

    return updateTickets(async (tickets) => {
      const existing = tickets.find((ticket) => ticket.id === id)
      if (existing) {
        if (existing.requesterId !== user.id) throw conflict()
        return false
      }
      const profile = await readProfile(user)
      const requester = withProfileIdentity(user, profile)
      const ticket: StoredTicket = {
        id, category, campus: campus as Campus, description, due,
        title: title || categoryNames[category],
        requester: requester.name, requesterId: user.id, department: requester.department,
        status: 'Open', assignee: null, assigneeId: null,
        notificationId: (tickets[0]?.notificationId ?? 0) + 1,
        history: [{ type: 'create', actor: user.name, at: new Date().toISOString() }],
      }
      if (mailConfig) {
        const recipients = await listStudentEmails(store)
        if (recipients.length) ticket.requestMail = {
          from: mailConfig.from,
          url: mailConfig.url,
          expiresAt: Date.now() + 23 * 60 * 60 * 1000,
          pending: recipients.map((to) => ({ to, attempts: 0, nextAttemptAt: 0 })),
        }
      }
      tickets.unshift(ticket)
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
          const student = (await listUsers(store)).find(({ id, role }) => id === assigneeId && role === 'student')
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

  async function respond(req: Request, address = 'unknown', path = new URL(req.url).pathname) {
    try {
      const token = req.headers.get('cookie')?.match(/(?:^|;\s*)techcare_session=([a-f0-9]{64})(?=;|$)/)?.[1] ?? ''
      const rawTabId = req.headers.get('x-techcare-tab')
        ?? (path.startsWith('/api/profile/photo/') ? new URL(req.url).searchParams.get('tab') : null)
      const tabId = rawTabId && /^[a-f0-9]{64}$/.test(rawTabId) ? rawTabId : ''
      if (req.method === 'POST' && path === '/api/login') {
        if (!tabId) throw new RequestError(400, 'invalid')
        return await signIn(req, token, tabId, address)
      }
      if (req.method === 'POST' && path === '/api/logout') {
        await readBody(req)
        if (token) await editSessions((sessions) => {
          const key = sessionKey(token, tabId)
          if (!sessions[key]) return
          delete sessions[key]
          return sessions
        })
        return reply(200, {})
      }

      const session = token && tabId
        ? (await store.read<Record<string, Session>>(sessionFile))?.value[sessionKey(token, tabId)]
        : undefined
      if (!session || session.expires <= Date.now()) {
        throw new RequestError(401, 'signIn')
      }
      const { user } = session
      if (req.method === 'GET' && path === '/api/workspace') {
        return reply(200, await workspace(user))
      }
      if (req.method === 'POST' && path === '/api/profile') {
        await saveProfile(user, await readBody(req, profilePhotoBase64Limit + 16 * 1024))
        return reply(200, await workspace(user))
      }
      const photoRoute = /^\/api\/profile\/photo\/([a-f0-9]{64})$/.exec(path)
      if (req.method === 'GET' && photoRoute) {
        return await getProfilePhoto(user, photoRoute[1])
      }
      if (req.method === 'POST' && path === '/api/notifications/read') {
        return reply(200, await workspace(user, await markNotificationsRead(user, await readBody(req))))
      }
      if (req.method === 'POST' && path === '/api/requests') {
        return reply(200, await workspace(user, await createTicket(user, await readBody(req))))
      }
      const action = /^\/api\/requests\/([a-f0-9]{32})\/actions$/.exec(path)
      if (req.method === 'POST' && action) {
        return reply(200, await workspace(user, await changeTicket(action[1], user, await readBody(req))))
      }
      throw new RequestError(404, 'missing')
    } catch (error) {
      if (error instanceof RequestError) return reply(error.status, { error: error.code })
      console.error('KBU TechCare request failed', error instanceof Error ? error.name : 'Unknown error')
      return reply(500, { error: 'server' })
    }
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    const headers = new Headers()
    for (const [name, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) value.forEach((entry) => headers.append(name, entry))
      else if (value !== undefined) headers.set(name, value)
    }
    const method = req.method ?? 'GET'
    const options: RequestInit & { duplex?: 'half' } = { method, headers }
    if (method !== 'GET' && method !== 'HEAD') {
      options.body = Readable.toWeb(req) as ReadableStream<Uint8Array>
      options.duplex = 'half'
    }
    const request = new Request('http://' + (req.headers.host ?? 'techcare.local') + (req.url ?? '/'), options)
    const response = await respond(request, req.socket.remoteAddress)
    const outgoing: Record<string, string | string[]> = Object.fromEntries(response.headers)
    const cookies = response.headers.getSetCookie()
    if (cookies.length) outgoing['set-cookie'] = cookies
    res.writeHead(response.status, outgoing).end(Buffer.from(await response.arrayBuffer()))
  }

  const mailTimer = mailConfig && !serverless ? setInterval(() => { void deliverMail(0) }, 2_000) : undefined
  mailTimer?.unref()
  return {
    handle,
    respond,
    deliverMail,
    close() {
      closed = true
      clearInterval(mailTimer)
    },
  }
}
