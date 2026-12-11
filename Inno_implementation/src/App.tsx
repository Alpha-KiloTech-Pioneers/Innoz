import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  activeLimit, campuses, campusDate, categoryNames, isClosed,
  type Campus, type NewRequest, type RequestAction,
  type Role, type Status, type Ticket, type TimelineEvent, type User, type Workspace,
} from '../shared/workflow'

const logo = new URL('./assets/kbu-logo.png', import.meta.url).href

const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  qr: 'M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M15 15h3v3h3v3 M15 21v-3 M21 14v1',
  palette: 'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.5-3.3 1.6 1.6 0 0 1 1.2-2.7H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z M7 11h.01 M10 7h.01 M15 7h.01 M18 10h.01',
  slides: 'M3 4h18v13H3z M8 21l4-4 4 4 M7 8h10 M7 12h6',
  laptop: 'M5 4h14v12H5z M5 16l-3 4h20l-3-4',
  video: 'M3 5h13v14H3z M16 10l5-3v10l-5-3z',
  chart: 'M3 3v18h18 M7 16l4-5 4 2 5-6 M16 7h4v4',
  plus: 'M12 5v14 M5 12h14',
  search: 'M21 21l-4.3-4.3 M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 6v6l4 2',
  award: 'M8 14l-2 8 6-3 6 3-2-8 M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  trophy: 'M8 3h8v8a4 4 0 0 1-8 0z M8 5H4v2a4 4 0 0 0 4 4 M16 5h4v2a4 4 0 0 1-4 4 M12 15v5 M8 21h8',
  briefcase: 'M3 7h18v14H3z M8 7V3h8v4 M3 12a24 24 0 0 0 18 0 M12 12v3',
  shield: 'M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z M9 12l2 2 4-4',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  cap: 'M2 9l10-5 10 5-10 5z M6 11v6c4 3 8 3 12 0v-6 M22 9v6',
  sparkle: 'M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2Z M20 15v6 M17 18h6',
  check: 'M4 12l5 5L20 6',
  chevron: 'M9 18l6-6-6-6',
  left: 'M19 12H5 M12 5l-7 7 7 7',
  link: 'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2 M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
  external: 'M13 4h7v7 M20 4l-9 9 M10 4H4v16h16v-6',
  flag: 'M5 22V3c5-4 9 4 15 0v12c-6 4-10-4-15 0',
  close: 'M6 6l12 12 M18 6 6 18',
  print: 'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 12h.01',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M2 12h20 M12 2a5 10 0 0 1 0 20 5 10 0 0 1 0-20Z',
  send: 'M22 2 7 17 M22 2l-7 20-4-9-9-4Z',
} as const
type IconName = keyof typeof paths

function Icon({ name, size = 18, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}><path d={paths[name]} /></svg>
}

function Crest({ className = '' }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <span className={`${className} grid shrink-0 place-items-center rounded-xl bg-navy text-xs font-bold text-white`} aria-label="Kasem Bundit University">KBU</span> : <img src={logo} onError={() => setFailed(true)} alt="Kasem Bundit University" className={`${className} shrink-0 rounded-xl object-contain`}/>
}
const categories = [
  { name: 'Forms & QR Attendance', icon: 'qr', skills: ['Google Forms', 'QR Generation', 'Google Sheets', 'Canva'], checklist: ['Set up a Google Form with the required event fields', 'Create a branded QR check-in flyer', 'Connect responses to Google Sheets and test submissions'] },
  { name: 'Poster & Canva', icon: 'palette', skills: ['Canva', 'Layout Design'], checklist: ['Confirm the headline, copy, and required formats', 'Design and share an editable draft', 'Export the approved assets'] },
  { name: 'Slide Makeover', icon: 'slides', skills: ['PowerPoint', 'Presentation Design'], checklist: ['Review the source presentation', 'Unify layouts, fonts, and colors', 'Share the editable slide deck'] },
  { name: 'PC & Tech Help', icon: 'laptop', skills: ['Technical Support', 'Troubleshooting'], checklist: ['Confirm the device and describe the issue', 'Test and document the fix', 'Share a short handover note'] },
  { name: 'Video Editing', icon: 'video', skills: ['Video Editing', 'Captions'], checklist: ['Review the footage and agree on the cut length', 'Edit a draft with captions', 'Export and share the final video'] },
  { name: 'Excel & Data', icon: 'chart', skills: ['Excel', 'Data Cleaning'], checklist: ['Review the spreadsheet and agree on cleanup rules', 'Clean and validate the data', 'Share the updated template and handover notes'] },
] as const
const thaiChecklists = [
  ['ตั้งค่า Google Forms ตามข้อมูลที่ต้องการ', 'ออกแบบป้ายเช็กอินด้วย QR', 'เชื่อมคำตอบกับ Google Sheets และทดสอบการส่งข้อมูล'],
  ['ยืนยันข้อความและรูปแบบที่ต้องใช้', 'ออกแบบและแชร์ร่างที่แก้ไขได้', 'ส่งออกไฟล์ที่ได้รับอนุมัติ'],
  ['ตรวจสอบสไลด์ต้นฉบับ', 'ปรับเลย์เอาต์ ฟอนต์ และสีให้สอดคล้องกัน', 'แชร์สไลด์ที่แก้ไขได้'],
  ['ตรวจสอบอุปกรณ์และระบุปัญหา', 'ทดสอบและบันทึกวิธีแก้ไข', 'ส่งมอบคู่มือสั้น ๆ'],
  ['ตรวจสอบฟุตเทจและตกลงความยาว', 'ตัดต่อร่างพร้อมคำบรรยาย', 'ส่งออกและแชร์วิดีโอฉบับสุดท้าย'],
  ['ตรวจสอบตารางและตกลงหลักการจัดระเบียบ', 'ทำความสะอาดและตรวจสอบข้อมูล', 'แชร์เทมเพลตพร้อมบันทึกส่งมอบ'],
]
const surface = 'rounded-[22px] border border-line bg-white shadow-[0_2px_5px_#172b5609]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-red px-4 py-2 text-sm font-bold text-white hover:bg-[#991831] disabled:cursor-not-allowed disabled:bg-[#eceff3] disabled:text-[#505b6d]'
const navyButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-[#203f81] disabled:cursor-not-allowed disabled:bg-[#eceff3] disabled:text-[#505b6d]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-navy hover:bg-[#f1f5fb] disabled:cursor-not-allowed disabled:text-muted'
const field = 'w-full min-h-11 rounded-lg border border-[#cbd4df] bg-white px-3 py-2 text-sm text-ink placeholder:text-muted'
type Lang = 'en' | 'th'
type ModalAction = 'deliver' | 'review' | 'cancel' | 'report' | 'assign'
type Modal = { kind: ModalAction; id: string }
type AdminFilter = 'all' | 'overdue' | 'reported'
type Notice = { text: string; error: boolean }

const tr = (lang: Lang, en: string, th: string) => lang === 'th' ? th : en
const campusLabel = (lang: Lang, campus: Campus) => tr(
  lang, campus + ' Campus', campus === 'Pattanakarn' ? 'วิทยาเขตพัฒนาการ' : 'วิทยาเขตร่มเกล้า',
)

const categoryLabel = (lang: Lang, index: number) => tr(lang, categoryNames[index], [
  'ระบบลงทะเบียนและ QR', 'ออกแบบและ Canva', 'ปรับปรุงสไลด์', 'แก้ปัญหาคอมพิวเตอร์', 'ตัดต่อวิดีโอ', 'จัดการข้อมูลและ Excel',
][index])

const roles: Record<Role, [string, string]> = {
  admin: ['Admin', 'ผู้ดูแลระบบ'],
  staff: ['Teacher & Staff', 'อาจารย์และบุคลากร'],
  student: ['Student', 'นักศึกษา'],
}

const statuses: Record<Status, [string, string, string]> = {
  Open: ['Open', 'เปิดรับงาน', 'bg-[#eaf3fd] text-[#224d79] ring-[#cfe0f3]'],
  'In Progress': ['In Progress', 'กำลังดำเนินการ', 'bg-[#eff0ff] text-[#37388d] ring-[#dce0fb]'],
  'Pending Review': ['Ready for Review', 'รอตรวจรับ', 'bg-[#fff2d1] text-[#71460c] ring-[#f0d698]'],
  'Revision Requested': ['Revision Requested', 'ขอให้แก้ไข', 'bg-[#fff2d1] text-[#71460c] ring-[#f0d698]'],
  Completed: ['Completed', 'เสร็จสิ้น', 'bg-[#e7f5ee] text-[#205e44] ring-[#cce7d8]'],
  Cancelled: ['Cancelled', 'ยกเลิกแล้ว', 'bg-[#f1f2f4] text-[#505b6d] ring-[#dce0e5]'],
}

const events: Record<TimelineEvent['type'], [string, string]> = {
  create: ['Posted request', 'สร้างคำขอ'],
  accept: ['Accepted task', 'รับงาน'],
  deliver: ['Submitted work', 'ส่งงาน'],
  approve: ['Approved work', 'อนุมัติงาน'],
  revise: ['Requested changes', 'ขอให้แก้ไข'],
  cancel: ['Cancelled request', 'ยกเลิกคำขอ'],
  report: ['Reported request', 'รายงานคำขอ'],
  assign: ['Updated assignment', 'เปลี่ยนผู้รับงาน'],
  dismissReport: ['Cleared report', 'ปิดรายงาน'],
}

const errors: Record<string, [string, string]> = {
  credentials: ['Check your email and password.', 'โปรดตรวจสอบอีเมลและรหัสผ่าน'],
  signIn: ['Your session ended. Sign in again to continue.', 'เซสชันสิ้นสุดแล้ว โปรดเข้าสู่ระบบอีกครั้ง'],
  forbidden: ['Your account cannot perform this action.', 'บัญชีของคุณไม่มีสิทธิ์ดำเนินการนี้'],
  missing: ['This request is no longer available to your account.', 'บัญชีของคุณไม่สามารถเข้าถึงคำขอนี้ได้แล้ว'],
  conflict: ['This action is unavailable. Check the latest request status and the student’s task limit.', 'ดำเนินการไม่ได้ โปรดตรวจสอบสถานะล่าสุดและจำนวนงานของนักศึกษา'],
  invalid: ['Check the required fields and try again.', 'โปรดตรวจสอบข้อมูลที่จำเป็นแล้วลองอีกครั้ง'],
  rate: ['Too many sign-in attempts. Try again in a few minutes.', 'พยายามเข้าสู่ระบบหลายครั้งเกินไป โปรดลองใหม่ในอีกสักครู่'],
  server: ['The server could not complete the request. Try again.', 'เซิร์ฟเวอร์ไม่สามารถดำเนินการได้ โปรดลองอีกครั้ง'],
  network: ['Could not connect to KBU TechCare. Try again.', 'ไม่สามารถเชื่อมต่อกับ KBU TechCare โปรดลองอีกครั้ง'],
}

class ApiError extends Error {}

async function request<T>(path: string, body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/' + path, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  })
  const result = await response.json()
  if (!response.ok) throw new ApiError(result.error)
  return result as T
}

function dateLabel(date: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Bangkok',
  }).format(new Date(date.length === 10 ? date + 'T12:00:00Z' : date))
}

function overdue(ticket: Ticket) {
  return !isClosed(ticket.status) && ticket.due < campusDate()
}

function submissionId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function Pill({ children, tone = 'bg-[#eef3ff] text-navy ring-[#e1e9fa]' }: { children: ReactNode; tone?: string }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tone}`}>{children}</span>
}

function SignIn({ lang, busy, onSubmit }: {
  lang: Lang
  busy: boolean
  onSubmit: (email: string, password: string) => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSubmit(String(form.get('email') ?? ''), String(form.get('password') ?? ''))
  }

  return <section className={`${surface} mx-auto mt-8 w-full max-w-md p-6 sm:mt-14 sm:p-8`}>
    <h1 className="text-2xl font-extrabold tracking-tight text-navy">{tr(lang, 'Sign in to KBU TechCare', 'เข้าสู่ระบบ KBU TechCare')}</h1>
    <p className="mt-2 text-sm leading-relaxed text-muted">{tr(lang, 'Use the email and password provided by your coordinator.', 'ใช้อีเมลและรหัสผ่านที่ได้รับจากผู้ประสานงาน')}</p>
    <form className="mt-6 space-y-4" onSubmit={submit}>
      <label className="block space-y-1.5 text-sm font-semibold">
        {tr(lang, 'Email', 'อีเมล')}
        <input className={field} name="email" type="email" autoComplete="username" required maxLength={254} />
      </label>
      <label className="block space-y-1.5 text-sm font-semibold">
        {tr(lang, 'Password', 'รหัสผ่าน')}
        <input className={field} name="password" type="password" autoComplete="current-password" required maxLength={128} />
      </label>
      <button className={`${navyButton} w-full`} disabled={busy}>{tr(lang, 'Sign in', 'เข้าสู่ระบบ')}</button>
    </form>
  </section>
}

function RequestForm({ lang, user, busy, onPublish }: {
  lang: Lang
  user: User
  busy: boolean
  onPublish: (input: NewRequest & { id: string }) => Promise<boolean>
}) {
  const [id, setId] = useState(submissionId)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [campus, setCampus] = useState<Campus>('Pattanakarn')
  const [category, setCategory] = useState(0)
  const [due, setDue] = useState(() => {
    const defaultDate = new Date(campusDate() + 'T12:00:00Z')
    defaultDate.setUTCDate(defaultDate.getUTCDate() + 7)
    return defaultDate.toISOString().slice(0, 10)
  })
  const [showBrief, setShowBrief] = useState(false)
  const [integrity, setIntegrity] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (await onPublish({ id, title: title.trim() || categoryLabel(lang, category), description, campus, category, due, integrity })) {
      setId(submissionId())
      setTitle('')
      setDescription('')
      setShowBrief(false)
      setIntegrity(false)
    }
  }

  return <section className={`${surface} min-w-0 p-5 sm:p-7`}>
    <h2 className="text-2xl font-extrabold tracking-tight text-navy">{tr(lang, 'Post a New Tech Request', 'สร้างคำขอรับบริการดิจิทัล')}</h2>
    <p className="mt-2 text-sm text-muted">{user.name} · {user.department}</p>
    <form onSubmit={submit} className="mt-5 space-y-5">
      <fieldset>
        <legend className="mb-2.5 text-sm font-bold">{tr(lang, 'Support category', 'หมวดหมู่บริการ')}</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((entry, index) => <button
            type="button" key={entry.name} aria-pressed={index === category}
            className={index === category ? navyButton : secondary}
            onClick={() => { setCategory(index); setShowBrief(false) }}
          ><Icon name={entry.icon} size={16}/>{categoryLabel(lang, index)}</button>)}
        </div>
      </fieldset>
      <label className="block space-y-1.5 text-sm font-semibold">
        {tr(lang, 'Request title (optional)', 'ชื่อคำขอ (ไม่บังคับ)')}
        <input className={field} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} />
      </label>
      <label className="block space-y-1.5 text-sm font-semibold">
        {tr(lang, 'Describe the work', 'อธิบายงานที่ต้องการ')}
        <textarea className={`${field} min-h-28 resize-y p-3 font-normal`} value={description}
          onChange={(event) => setDescription(event.target.value)} maxLength={1000} required />
      </label>
      <button type="button" className={secondary} aria-expanded={showBrief} onClick={() => setShowBrief(!showBrief)}>
        <Icon name="sparkle" size={16}/>{tr(lang, 'Suggest a Technical Brief', 'แนะนำโจทย์ทางเทคนิค')}
      </button>
      {showBrief && <ul className="list-disc space-y-1 rounded-xl bg-[#eff4ff] py-3 pr-4 pl-8 text-sm text-navy">
        {(lang === 'th' ? thaiChecklists[category] : categories[category].checklist).map((step) => <li key={step}>{step}</li>)}
      </ul>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-sm font-semibold">
          {tr(lang, 'Campus', 'วิทยาเขต')}
          <select className={field} value={campus} onChange={(event) => setCampus(event.target.value as Campus)}>
            {campuses.map((item) => <option key={item} value={item}>{campusLabel(lang, item)}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5 text-sm font-semibold">
          {tr(lang, 'Due date', 'กำหนดส่ง')}
          <input className={field} type="date" min={campusDate()} value={due} onChange={(event) => setDue(event.target.value)} required />
        </label>
      </div>
      <label className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-[#f7f9fc] p-3 text-sm text-muted">
        <input type="checkbox" required checked={integrity} onChange={(event) => setIntegrity(event.target.checked)} className="size-5 shrink-0 accent-navy"/>
        {tr(lang, 'I confirm this is campus support and does not involve graded coursework or exams.', 'ขอยืนยันว่าเป็นงานสนับสนุนมหาวิทยาลัยที่ไม่เกี่ยวข้องกับการบ้านหรือการสอบที่มีคะแนน')}
      </label>
      <p className="text-sm text-muted">{tr(lang, 'Students can read open requests. Keep private information out of the title and description.', 'นักศึกษาสามารถอ่านคำขอที่เปิดอยู่ได้ โปรดหลีกเลี่ยงข้อมูลส่วนตัวในชื่อและรายละเอียด')}</p>
      <button className={`${primary} w-full`} disabled={busy}><Icon name="send"/>{tr(lang, 'Publish Request', 'เผยแพร่คำขอ')}</button>
    </form>
  </section>
}

function TicketCard({ ticket, lang, actions }: { ticket: Ticket; lang: Lang; actions: ReactNode }) {
  const [statusEn, statusTh, tone] = statuses[ticket.status]
  const details = categories[ticket.category]
  let deliveryLink: string | undefined
  if (ticket.delivery) {
    try {
      const url = new URL(ticket.delivery)
      if (url.protocol === 'https:' || url.protocol === 'http:') deliveryLink = url.href
    } catch {
      // Plain-text deliveries are displayed as text.
    }
  }

  return <article className={`${surface} min-w-0 p-5`}>
    <div className="flex flex-wrap items-center gap-2">
      <Pill><Icon name={details.icon} size={14} />{categoryLabel(lang, ticket.category)}</Pill>
      <Pill tone={tone}>{tr(lang, statusEn, statusTh)}</Pill>
      {overdue(ticket) && <Pill tone="bg-[#fce7ed] text-brand-red ring-[#f1c3d1]">{tr(lang, 'Overdue', 'เกินกำหนด')}</Pill>}
      {ticket.report && <Pill tone="bg-[#fff2d1] text-[#71460c] ring-[#f0d698]">{tr(lang, 'Reported', 'ถูกรายงาน')}</Pill>}
    </div>
    <h3 className="mt-3 text-lg font-extrabold leading-snug text-ink [overflow-wrap:anywhere]">{ticket.title}</h3>
    <p className="mt-1 text-sm text-muted [overflow-wrap:anywhere]">{ticket.requester} · {ticket.department} · {campusLabel(lang, ticket.campus)}</p>
    <p className="mt-2 text-sm text-muted">{tr(lang, 'Due', 'กำหนดส่ง')} {dateLabel(ticket.due, lang)}</p>
    {ticket.assignee && <p className="mt-1 text-sm font-semibold text-navy">{tr(lang, 'Assigned to', 'ผู้รับงาน')} {ticket.assignee}</p>}
    <p className="mt-3 rounded-xl bg-[#f6f8fc] px-3 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">{ticket.description}</p>
    {ticket.delivery && <div className="mt-3 text-sm text-muted [overflow-wrap:anywhere]">
      <p className="font-semibold text-navy">{tr(lang, 'Delivery', 'งานที่ส่ง')}</p>
      {deliveryLink
        ? <a href={deliveryLink} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1 text-navy underline"><Icon name="external" size={15}/>{tr(lang, 'Open deliverable', 'เปิดลิงก์งาน')}</a>
        : <p className="whitespace-pre-wrap">{ticket.delivery}</p>}
    </div>}
    {ticket.revision && <div className="mt-3 rounded-xl bg-[#fff6df] p-3 text-sm text-[#71460c]">
      <p className="font-semibold">{tr(lang, 'Changes requested', 'สิ่งที่ต้องแก้ไข')}</p>
      <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{ticket.revision}</p>
    </div>}
    {ticket.report?.note && <p className="mt-3 rounded-xl bg-[#fff6df] p-3 text-sm text-[#71460c] [overflow-wrap:anywhere]">
      <strong>{tr(lang, 'Report reason', 'เหตุผลที่รายงาน')}</strong> · {ticket.report.note}
    </p>}
    <details className="mt-2 text-sm text-muted">
      <summary className="min-h-11 cursor-pointer rounded-md py-3 font-semibold text-navy">{tr(lang, 'Task brief', 'สรุปงาน')}</summary>
      <ul className="space-y-1">
        {(lang === 'th' ? thaiChecklists[ticket.category] : details.checklist).map((step) => <li key={step} className="flex gap-2">
          <Icon name="check" size={15} className="mt-0.5 text-[#207751]"/>{step}
        </li>)}
      </ul>
      <p className="mt-2">{details.skills.join(' · ')}</p>
    </details>
    {ticket.history.length > 0 && <details className="text-sm text-muted">
      <summary className="min-h-11 cursor-pointer rounded-md py-3 font-semibold text-navy">{tr(lang, 'Activity history', 'ประวัติการดำเนินการ')}</summary>
      <ol className="space-y-2 border-l border-line pl-3">
        {[...ticket.history].reverse().map((event, index) => <li key={event.at + '-' + index} className="[overflow-wrap:anywhere]">
          <p><strong>{tr(lang, ...events[event.type])}</strong> · {event.actor} · <time dateTime={event.at}>{dateLabel(event.at, lang)}</time></p>
          {event.note && <p className="whitespace-pre-wrap">{event.note}</p>}
        </li>)}
      </ol>
    </details>}
    {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
  </article>
}

function Dialog({ title, lang, onClose, children }: {
  title: string
  lang: Lang
  onClose: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
    element?.showModal()
    return () => { element?.close(); trigger?.focus() }
  }, [])

  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={(event) => { event.preventDefault(); onClose() }}
    className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-line bg-white text-ink shadow-2xl backdrop:bg-[#101e36]/55">
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2">
      <h2 id="dialog-title" className="text-lg font-bold text-navy">{title}</h2>
      <button autoFocus type="button" className={secondary} aria-label={tr(lang, 'Close dialog', 'ปิดหน้าต่าง')} onClick={onClose}><Icon name="close" /></button>
    </div>
    <div className="p-5">{children}</div>
  </dialog>
}

const dialogTitles: Record<ModalAction, [string, string]> = {
  deliver: ['Submit work', 'ส่งงาน'],
  review: ['Review delivery', 'ตรวจรับงาน'],
  cancel: ['Cancel request', 'ยกเลิกคำขอ'],
  report: ['Report request', 'รายงานคำขอ'],
  assign: ['Assign or reassign task', 'มอบหมายหรือเปลี่ยนผู้รับงาน'],
}

function ActionDialog({ kind, ticket, lang, students, busy, error, onClose, onAction }: {
  kind: ModalAction
  ticket: Ticket
  lang: Lang
  students: Workspace['students']
  busy: boolean
  error?: string
  onClose: () => void
  onAction: (action: RequestAction) => Promise<boolean>
}) {
  const [note, setNote] = useState('')
  const [assigneeId, setAssigneeId] = useState(ticket.assigneeId ?? '')
  const t = (en: string, th: string) => tr(lang, en, th)
  const buttonLabel = {
    deliver: t('Submit for Review', 'ส่งเพื่อตรวจรับ'),
    review: t('Approve work', 'อนุมัติงาน'),
    cancel: t('Confirm cancellation', 'ยืนยันการยกเลิก'),
    report: t('Send report to Admin', 'ส่งรายงานให้ผู้ดูแล'),
    assign: t('Save assignment', 'บันทึกการมอบหมาย'),
  }[kind]

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (await onAction({
      type: kind === 'review' ? 'approve' : kind,
      note: note.trim(),
      assigneeId: kind === 'assign' ? assigneeId || null : undefined,
    })) onClose()
  }

  return <Dialog title={tr(lang, ...dialogTitles[kind])} lang={lang} onClose={onClose}>
    <form onSubmit={submit} className="space-y-4">
      <p className="font-semibold text-navy [overflow-wrap:anywhere]">{ticket.title}</p>
      {error && <p role="alert" className="rounded-lg bg-[#fce7ed] p-3 text-sm text-brand-red">{error}</p>}
      {kind === 'assign' ? <label className="block space-y-1.5 text-sm font-semibold">
        {t('Assign to', 'มอบหมายให้')}
        <select className={field} value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)}>
          <option value="">{t('Unassigned · return to open board', 'ยังไม่มอบหมาย · เปิดรับงานอีกครั้ง')}</option>
          {students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
        </select>
      </label> : <label className="block space-y-1.5 text-sm font-semibold">
        {kind === 'deliver' ? t('Deliverable link or handover note', 'ลิงก์ส่งงานหรือหมายเหตุ')
          : kind === 'report' ? t('Reason for reporting', 'เหตุผลที่รายงาน')
            : kind === 'review' ? t('Feedback or requested changes', 'ข้อเสนอแนะหรือสิ่งที่ต้องแก้ไข')
              : t('Cancellation reason (optional)', 'เหตุผลที่ยกเลิก (ไม่บังคับ)')}
        <textarea className={`${field} resize-y`} rows={4} maxLength={1000}
          required={kind === 'deliver' || kind === 'report'} value={note} onChange={(event) => setNote(event.target.value)} />
      </label>}
      <div className="flex flex-wrap gap-2">
        <button className={kind === 'cancel' ? primary : navyButton} disabled={busy}>{buttonLabel}</button>
        {kind === 'review' && <button type="button" className={secondary} disabled={busy || !note.trim()} onClick={async () => {
          if (await onAction({ type: 'revise', note: note.trim() })) onClose()
        }}>{t('Request changes', 'ขอให้แก้ไข')}</button>}
      </div>
    </form>
  </Dialog>
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [workspace, setWorkspace] = useState<Workspace | null>()
  const [notice, setNotice] = useState<Notice>()
  const [busy, setBusy] = useState(false)
  const [modal, setModal] = useState<Modal | null>(null)
  const [category, setCategory] = useState(-1)
  const [filter, setFilter] = useState<AdminFilter>('all')
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const updating = useRef(false)
  const polling = useRef<AbortController | null>(null)
  const t = (en: string, th: string) => tr(lang, en, th)
  const user = workspace?.user
  const tickets = workspace?.tickets ?? []
  const modalTicket = modal ? tickets.find(({ id }) => id === modal.id) : undefined

  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  useEffect(() => {
    async function refresh(initial = false) {
      if (updating.current || polling.current) return
      const controller = new AbortController()
      polling.current = controller
      try {
        const data = await request<Workspace>('workspace', undefined, controller.signal)
        if (!controller.signal.aborted) setWorkspace(data)
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.message === 'signIn') setWorkspace(null)
        else if (initial) {
          setWorkspace(null)
          setNotice({ text: 'network', error: true })
        }
      } finally {
        if (polling.current === controller) polling.current = null
      }
    }
    const onFocus = () => { void refresh() }
    void refresh(true)
    const timer = window.setInterval(onFocus, 6000)
    window.addEventListener('focus', onFocus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
      polling.current?.abort()
      polling.current = null
    }
  }, [])

  async function mutate(next: () => Promise<Workspace | null>, success = '') {
    if (updating.current) return false
    updating.current = true
    polling.current?.abort()
    polling.current = null
    setBusy(true)
    setNotice(undefined)
    try {
      setWorkspace(await next())
      if (success) setNotice({ text: success, error: false })
      return true
    } catch (error) {
      const code = error instanceof ApiError ? error.message : 'network'
      if (code === 'signIn') {
        setWorkspace(null)
        setModal(null)
      }
      setNotice({ text: code, error: true })
      return false
    } finally {
      updating.current = false
      setBusy(false)
    }
  }

  function act(id: string, action: RequestAction) {
    return mutate(() => request<Workspace>('requests/' + id + '/actions', action), tr(lang, ...events[action.type]))
  }

  function openModal(kind: ModalAction, id: string) {
    setNotice(undefined)
    setModal({ kind, id })
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setNotice({ text: 'fullscreen', error: true })
    }
  }

  const openTickets = tickets.filter(({ status }) => status === 'Open')
  const active = tickets.filter((ticket) => ticket.assigneeId === user?.id && !isClosed(ticket.status))
  const past = tickets.filter((ticket) => ticket.assigneeId === user?.id && isClosed(ticket.status))
  const reportCount = tickets.filter(({ report }) => Boolean(report)).length
  const overdueCount = tickets.filter(overdue).length
  const needsReview = tickets.filter(({ status }) => status === 'Pending Review').length
  const revisionCount = active.filter(({ status }) => status === 'Revision Requested').length

  const noticeText = notice?.error
    ? notice.text === 'fullscreen' ? t('Full screen is unavailable in this browser.', 'เบราว์เซอร์นี้ไม่รองรับโหมดเต็มหน้าจอ')
      : tr(lang, ...(errors[notice.text] ?? errors.server))
    : notice?.text

  function card(ticket: Ticket) {
    if (!user) return null
    const live = !isClosed(ticket.status)
    const assigned = ticket.assigneeId === user.id
    const report = user.role !== 'admin' && live && !ticket.report
    const actions = <>
      {user.role === 'staff' && <>
        {ticket.status === 'Pending Review' && <button className={navyButton} type="button" disabled={busy} onClick={() => openModal('review', ticket.id)}>{t('Review delivery', 'ตรวจรับงาน')}</button>}
        {live && <button className={secondary} type="button" disabled={busy} onClick={() => openModal('cancel', ticket.id)}>{t('Cancel request', 'ยกเลิกคำขอ')}</button>}
      </>}
      {user.role === 'student' && <>
        {ticket.status === 'Open' && !ticket.report && <button className={navyButton} type="button" disabled={busy || active.length >= activeLimit} onClick={() => void act(ticket.id, { type: 'accept' })}><Icon name="check" size={16}/>{t('Accept task', 'รับงาน')}</button>}
        {assigned && (ticket.status === 'In Progress' || ticket.status === 'Revision Requested') &&
          <button className={primary} type="button" disabled={busy} onClick={() => openModal('deliver', ticket.id)}><Icon name="send" size={16}/>{t('Submit work', 'ส่งงาน')}</button>}
      </>}
      {user.role === 'admin' && <>
        {ticket.report && <button className={navyButton} type="button" disabled={busy} onClick={() => void act(ticket.id, { type: 'dismissReport' })}>{t('Clear report', 'ปิดรายงาน')}</button>}
        {live && !ticket.report && <button className={navyButton} type="button" disabled={busy} onClick={() => openModal('assign', ticket.id)}>{t('Manage assignment', 'จัดการผู้รับงาน')}</button>}
        {live && <button className={secondary} type="button" disabled={busy} onClick={() => openModal('cancel', ticket.id)}>{t('Cancel request', 'ยกเลิกคำขอ')}</button>}
      </>}
      {report && <button className={secondary} type="button" disabled={busy} onClick={() => openModal('report', ticket.id)}><Icon name="flag" size={16}/>{t('Report request', 'รายงานคำขอ')}</button>}
    </>
    return <TicketCard key={ticket.id} ticket={ticket} lang={lang} actions={live || (user.role === 'admin' && ticket.report) ? actions : null} />
  }

  function empty(en: string, th: string) {
    return <p className={`${surface} p-5 text-sm text-muted`}>{t(en, th)}</p>
  }

  return <div className="min-h-screen">
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Crest className="size-11 sm:size-12"/>
          <div>
            <p className="text-xl font-extrabold tracking-tight text-navy">KBU TechCare</p>
            <p className="text-sm text-muted">{t('DTI Student Digital Service Desk', 'ศูนย์บริการดิจิทัลโดยนักศึกษา DTI')}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {user && <Pill>{tr(lang, ...roles[user.role])}</Pill>}
          <button type="button" className={secondary} aria-label={t('Switch to Thai', 'เปลี่ยนเป็นภาษาอังกฤษ')} onClick={() => setLang(lang === 'en' ? 'th' : 'en')}>
            <Icon name="globe" size={17}/>{lang === 'en' ? 'ไทย' : 'EN'}
          </button>
          {typeof document.documentElement.requestFullscreen === 'function' &&
            <button type="button" className={secondary} onClick={() => void toggleFullscreen()}>
              {fullscreen ? t('Exit full screen', 'ออกจากโหมดเต็มจอ') : t('Full screen', 'เต็มหน้าจอ')}
            </button>}
          {user && <button type="button" className={secondary} disabled={busy} onClick={() => {
            void mutate(async () => { await request('logout', {}); setModal(null); setCategory(-1); setFilter('all'); return null })
          }}>{t('Sign out', 'ออกจากระบบ')}</button>}
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {noticeText && !(modalTicket && notice?.error) && <p role={notice?.error ? 'alert' : 'status'} className={`mb-4 rounded-xl p-3 text-sm font-semibold ${notice?.error ? 'bg-[#fce7ed] text-brand-red' : 'bg-[#e7f5ee] text-[#205e44]'}`}>{noticeText}</p>}
      {workspace === undefined && <p role="status" className="text-sm text-muted">{t('Loading KBU TechCare…', 'กำลังโหลด KBU TechCare…')}</p>}
      {workspace === null && <SignIn lang={lang} busy={busy} onSubmit={(email, password) => {
        void mutate(() => request<Workspace>('login', { email, password }))
      }} />}
      {user && <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy">{tr(lang, ...roles[user.role])}</h1>
          <p className="mt-1 text-sm text-muted">{user.name} · {user.department}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted"><Icon name="pin" size={16}/>{t('Pattanakarn & Romklao', 'พัฒนาการและร่มเกล้า')}</span>
      </div>}
      {user?.role === 'staff' && <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <RequestForm key={user.id} lang={lang} user={user} busy={busy} onPublish={(input) =>
          mutate(() => request<Workspace>('requests', input), t('Request published.', 'เผยแพร่คำขอแล้ว'))} />
        <section className="min-w-0 space-y-4" aria-labelledby="staff-requests">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="staff-requests" className="text-xl font-extrabold text-navy">{t('My requests', 'คำขอของฉัน')}</h2>
            {needsReview > 0 && <Pill tone="bg-[#fff2d1] text-[#71460c] ring-[#f0d698]">{needsReview} {t('awaiting review', 'รอตรวจรับ')}</Pill>}
          </div>
          {tickets.length ? tickets.map(card) : empty('Your published requests will appear here.', 'คำขอที่เผยแพร่จะแสดงที่นี่')}
        </section>
      </div>}
      {user?.role === 'student' && <div className="space-y-6">
        <section className="space-y-4" aria-labelledby="student-tasks">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="student-tasks" className="mr-auto text-xl font-extrabold text-navy">{t('My active tasks', 'งานที่กำลังดำเนินการ')}</h2>
            <Pill>{active.length} / {activeLimit} {t('active slots', 'งานที่รับได้')}</Pill>
            {revisionCount > 0 && <Pill tone="bg-[#fff2d1] text-[#71460c] ring-[#f0d698]">{revisionCount} {t('need changes', 'ต้องแก้ไข')}</Pill>}
          </div>
          {active.length ? <div className="grid gap-4 md:grid-cols-2">{active.map(card)}</div>
            : empty('Accept an open campus request to get started.', 'รับคำขอที่เปิดอยู่เพื่อเริ่มงาน')}
        </section>
        <section className="space-y-4" aria-labelledby="open-tickets">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="open-tickets" className="text-xl font-extrabold text-navy">{t('Open campus requests', 'คำขอที่เปิดรับงาน')}</h2>
            <label className="block space-y-1 text-sm font-semibold text-muted">
              {t('Filter by category', 'กรองตามหมวดหมู่')}
              <select className={field} value={category} onChange={(event) => setCategory(Number(event.target.value))}>
                <option value={-1}>{t('All categories', 'ทุกหมวดหมู่')}</option>
                {categoryNames.map((name, index) => <option key={name} value={index}>{categoryLabel(lang, index)}</option>)}
              </select>
            </label>
          </div>
          {openTickets.some((item) => category === -1 || item.category === category)
            ? <div className="grid gap-4 md:grid-cols-2">{openTickets.filter((item) => category === -1 || item.category === category).map(card)}</div>
            : empty('No open requests in this category.', 'ไม่มีคำขอที่เปิดรับในหมวดหมู่นี้')}
        </section>
        {past.length > 0 && <section className="space-y-4" aria-labelledby="past-tasks">
          <h2 id="past-tasks" className="text-xl font-extrabold text-navy">{t('Past tasks', 'งานที่ผ่านมา')}</h2>
          <div className="grid gap-4 md:grid-cols-2">{past.map(card)}</div>
        </section>}
      </div>}
      {user?.role === 'admin' && <section className="space-y-4" aria-labelledby="admin-queue">
        <h2 id="admin-queue" className="text-xl font-extrabold text-navy">{t('Request queue', 'รายการคำขอ')}</h2>
        <div className="flex flex-wrap gap-2" aria-label={t('Queue filter', 'ตัวกรองคำขอ')}>
          {([
            ['all', t('All requests', 'คำขอทั้งหมด'), tickets.length],
            ['overdue', t('Overdue', 'เกินกำหนด'), overdueCount],
            ['reported', t('Reported', 'ถูกรายงาน'), reportCount],
          ] as const).map(([value, label, count]) => <button key={value} type="button" aria-pressed={filter === value}
            className={filter === value ? navyButton : secondary} onClick={() => setFilter(value)}>{label} ({count})</button>)}
        </div>
        {(() => {
          const matching = tickets.filter((ticket) => filter === 'all' || (filter === 'overdue' ? overdue(ticket) : ticket.report))
          return matching.length ? <div className="grid gap-4 md:grid-cols-2">{matching.map(card)}</div>
            : empty('No requests match this filter.', 'ไม่มีคำขอที่ตรงกับตัวกรองนี้')
        })()}
      </section>}
    </main>
    {workspace && modal && modalTicket && <ActionDialog
      key={modal.kind + modal.id} kind={modal.kind} ticket={modalTicket} lang={lang} busy={busy} students={workspace.students}
      error={notice?.error ? noticeText : undefined}
      onClose={() => { setModal(null); setNotice((previous) => previous?.error ? undefined : previous) }}
      onAction={(action) => act(modal.id, action)}
    />}
  </div>
}
