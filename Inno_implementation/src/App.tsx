import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import Icon, { type IconName } from './components/Icon'
import ProfilePhoto, { prepareProfilePhoto, profilePhotoFileLimit, profilePhotoTypes, profilePhotoUrl } from './components/ProfilePhoto'
import Recognition from './features/recognition/Recognition'
import { tabSessionId } from './tabSession'
import {
  activeLimit, campuses, campusDate, categoryNames, isClosed, profileLabelLimit, withProfileIdentity,
  type Campus, type NewRequest, type PortalProfile, type ProfileUpdate, type RequestAction,
  type Role, type Status, type Ticket, type TimelineEvent, type User, type Workspace,
} from '../shared/workflow'

const logo = new URL('./assets/kbu-logo.png', import.meta.url).href
const campusPhoto = new URL('./assets/kbu-collaboration.png', import.meta.url).href

function Crest({ className = '' }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <span className={`${className} grid shrink-0 place-items-center rounded-xl bg-ink text-xs font-bold text-white`} aria-label="Kasem Bundit University">KBU</span> : <img src={logo} onError={() => setFailed(true)} alt="Kasem Bundit University" className={`${className} shrink-0 rounded-xl object-contain`}/>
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
const surface = 'rounded-2xl border border-line bg-white shadow-[0_2px_5px_#18223008]'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed'
const primary = button + ' bg-brand text-ink hover:bg-brand-hover disabled:bg-slate-100 disabled:text-muted'
const primaryDanger = button + ' bg-danger text-white hover:bg-rose-900 disabled:bg-slate-100 disabled:text-muted'
const selected = button + ' border border-orange-200 bg-brand-soft text-brand-text'
const secondary = button + ' border border-line bg-white px-3 text-ink hover:bg-surface-muted disabled:text-muted'
const field = 'block min-h-11 w-full rounded-lg border border-[#8694a8] bg-white px-3 py-2 text-sm text-ink placeholder:text-muted focus-visible:outline-brand-text'
type Lang = 'en' | 'th'
type ModalAction = 'deliver' | 'review' | 'cancel' | 'report' | 'assign'
type Modal = { kind: ModalAction; id: string }
type AdminFilter = 'all' | 'overdue' | 'reported'
type Notice = { text: string; error: boolean }
type AuthOperation = 'sign-in' | 'sign-out'

const spinner = <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />

const tr = (lang: Lang, en: string, th: string) => lang === 'th' ? th : en
const campusLabel = (lang: Lang, campus: Campus) => tr(
  lang, campus + ' Campus', campus === 'Pattanakarn' ? 'วิทยาเขตพัฒนาการ' : 'วิทยาเขตร่มเกล้า',
)

const categoryLabel = (lang: Lang, index: number) => tr(lang, categoryNames[index], [
  'ระบบลงทะเบียนและ QR', 'ออกแบบและ Canva', 'ปรับปรุงสไลด์', 'แก้ปัญหาคอมพิวเตอร์', 'ตัดต่อวิดีโอ', 'จัดการข้อมูลและ Excel',
][index])

const roles: Record<Role, [string, string]> = {
  admin: ['Admin', 'ผู้ดูแลระบบ'],
  staff: ['Requester', 'ผู้ขอรับบริการ'],
  student: ['Tech Student', 'นักศึกษาเทค'],
}

type PortalPage = {
  id: string
  icon: IconName
  label: [string, string]
  description: [string, string]
}

const portals: Record<Role, {
  slug: string
  pages: [PortalPage, ...PortalPage[]]
}> = {
  staff: {
    slug: 'requester',
    pages: [
      { id: 'overview', icon: 'grid', label: ['Requester overview', 'ภาพรวมผู้ขอรับบริการ'], description: ['Post a campus request and follow it through to approval.', 'สร้างคำขอรับบริการและติดตามจนถึงการอนุมัติ'] },
      { id: 'new-request', icon: 'plus', label: ['New request', 'สร้างคำขอ'], description: ['Describe your campus need so a Tech Student can help.', 'อธิบายงานที่ต้องการให้นักศึกษาเทคช่วย'] },
      { id: 'my-requests', icon: 'briefcase', label: ['My requests', 'คำขอของฉัน'], description: ['Track the status and activity of your published requests.', 'ติดตามสถานะและความคืบหน้าของคำขอที่เผยแพร่'] },
      { id: 'pending-reviews', icon: 'check', label: ['Pending reviews', 'งานรอตรวจรับ'], description: ['Review submitted work, approve it, or ask the student for changes.', 'ตรวจงานที่ส่งมา อนุมัติ หรือขอให้นักศึกษาแก้ไข'] },
      { id: 'completed', icon: 'archive', label: ['Completed requests', 'คำขอที่เสร็จสิ้น'], description: ['Find your approved work and its delivery history.', 'ดูงานที่อนุมัติแล้วและประวัติการส่งงาน'] },
      { id: 'profile', icon: 'user', label: ['Profile', 'โปรไฟล์'], description: ['Update your profile.', 'อัปเดตโปรไฟล์ของคุณ'] },
    ],
  },
  student: {
    slug: 'tech-student',
    pages: [
      { id: 'overview', icon: 'grid', label: ['Tech Student overview', 'ภาพรวมนักศึกษาเทค'], description: ['Find campus projects and keep track of your assignments.', 'ค้นหางานในมหาวิทยาลัยและติดตามงานที่ได้รับ'] },
      { id: 'marketplace', icon: 'search', label: ['Marketplace', 'ตลาดงาน'], description: ['Browse campus requests by category and accept a project you can take on.', 'เลือกหมวดหมู่และรับงานที่คุณทำได้'] },
      { id: 'my-projects', icon: 'briefcase', label: ['My projects', 'งานของฉัน'], description: ['Submit work, check requested revisions, and find your completed assignments.', 'ส่งงาน ตรวจสอบสิ่งที่ต้องแก้ไข และดูงานที่ผ่านมา'] },
      { id: 'portfolio', icon: 'award', label: ['Portfolio', 'แฟ้มผลงาน'], description: ['Your profile and approved campus contributions.', 'โปรไฟล์และผลงานที่ผ่านการอนุมัติ'] },
      { id: 'letters', icon: 'file', label: ['Appreciation letters', 'จดหมายขอบคุณ'], description: ['Your record of completed campus contributions.', 'บันทึกการมีส่วนร่วมในโครงการที่เสร็จสิ้น'] },
    ],
  },
  admin: {
    slug: 'admin',
    pages: [
      { id: 'overview', icon: 'grid', label: ['Admin overview', 'ภาพรวมผู้ดูแลระบบ'], description: ['Monitor requests, deadlines, and reports across both campuses.', 'ติดตามคำขอ กำหนดส่ง และรายงานของทั้งสองวิทยาเขต'] },
      { id: 'project-management', icon: 'briefcase', label: ['Project management', 'จัดการโครงการ'], description: ['Manage assignments and follow up on overdue or reported requests.', 'จัดการผู้รับงานและติดตามคำขอที่เกินกำหนดหรือถูกรายงาน'] },
      { id: 'users', icon: 'user', label: ['Users', 'ผู้ใช้'], description: ['Find campus accounts by name, department, or role.', 'ค้นหาบัญชีจากชื่อ หน่วยงาน หรือบทบาท'] },
      { id: 'letters', icon: 'file', label: ['Letter registry', 'ทะเบียนจดหมาย'], description: ['Find appreciation letters and their approval records.', 'ค้นหาจดหมายขอบคุณและบันทึกการอนุมัติ'] },
    ],
  },
}

const portalHref = (role: Role, page: string) => '#/' + portals[role].slug + '/' + page
const projectPages = ['my-requests', 'pending-reviews', 'marketplace', 'my-projects', 'project-management']

const badgeTone = {
  neutral: 'bg-slate-100 text-slate-700 ring-line',
  brand: 'bg-brand-soft text-brand-text ring-orange-200',
  information: 'bg-[#dbeafe] text-[#1d4ed8] ring-blue-200',
  warning: 'bg-[#fef3c7] text-[#a15808] ring-amber-200',
  review: 'bg-[#ede9fe] text-[#7c3aed] ring-violet-200',
  success: 'bg-[#dcfce7] text-green-800 ring-green-200',
  danger: 'bg-rose-50 text-danger ring-rose-200',
} as const

const statuses: Record<Status, [string, string, keyof typeof badgeTone]> = {
  Open: ['Open', 'เปิดรับงาน', 'information'],
  'In Progress': ['In Progress', 'กำลังดำเนินการ', 'warning'],
  'Pending Review': ['Ready for Review', 'รอตรวจรับ', 'review'],
  'Revision Requested': ['Revision Requested', 'ขอให้แก้ไข', 'warning'],
  Completed: ['Completed', 'เสร็จสิ้น', 'success'],
  Cancelled: ['Cancelled', 'ยกเลิกแล้ว', 'neutral'],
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
  photo: ['The photo could not be saved. Choose another image and try again.', 'บันทึกรูปโปรไฟล์ไม่ได้ โปรดเลือกรูปอื่นแล้วลองอีกครั้ง'],
  credentials: ['Check your email and password.', 'โปรดตรวจสอบอีเมลและรหัสผ่าน'],
  signIn: ['Your session ended. Sign in again to continue.', 'เซสชันสิ้นสุดแล้ว โปรดเข้าสู่ระบบอีกครั้ง'],
  forbidden: ['Your account cannot perform this action.', 'บัญชีของคุณไม่มีสิทธิ์ดำเนินการนี้'],
  missing: ['This request is no longer available to your account.', 'บัญชีของคุณไม่สามารถเข้าถึงคำขอนี้ได้แล้ว'],
  conflict: ['This action is unavailable. Check the latest request status and the student’s task limit.', 'ดำเนินการไม่ได้ โปรดตรวจสอบสถานะล่าสุดและจำนวนงานของนักศึกษา'],
  invalid: ['Check the required fields and try again.', 'โปรดตรวจสอบข้อมูลที่จำเป็นแล้วลองอีกครั้ง'],
  rate: ['Too many sign-in attempts. Try again in a few minutes.', 'พยายามเข้าสู่ระบบหลายครั้งเกินไป โปรดลองใหม่ในอีกสักครู่'],
  storageSetup: ['This deployment needs its private Innoz file storage connected. Contact your Innoz administrator.', 'การติดตั้งนี้ต้องเชื่อมต่อพื้นที่จัดเก็บส่วนตัวของ Innoz โปรดติดต่อผู้ดูแล'],
  unavailable: ['The sign-in server is unavailable. Contact your Innoz administrator.', 'เซิร์ฟเวอร์เข้าสู่ระบบไม่พร้อมใช้งาน โปรดติดต่อผู้ดูแล Innoz'],
  server: ['The server could not complete the request. Try again.', 'เซิร์ฟเวอร์ไม่สามารถดำเนินการได้ โปรดลองอีกครั้ง'],
  network: ['Could not connect to KBU TechCare. Try again.', 'ไม่สามารถเชื่อมต่อกับ KBU TechCare โปรดลองอีกครั้ง'],
}

class ApiError extends Error {}

async function request<T>(path: string, body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'X-Techcare-Tab': tabSessionId(),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  })
  if (!response.headers.get('content-type')?.startsWith('application/json')) {
    throw new ApiError('unavailable')
  }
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

function Pill({ children, tone = 'neutral' }: { children: ReactNode; tone?: keyof typeof badgeTone }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${badgeTone[tone]}`}>{children}</span>
}

function SignIn({ lang, busy, notice, onSubmit }: {
  lang: Lang
  busy: boolean
  notice: ReactNode
  onSubmit: (email: string, password: string) => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSubmit(String(form.get('email') ?? ''), String(form.get('password') ?? ''))
  }

  return <div className="sign-in-layout">
    <section className="sign-in-hero" aria-labelledby="campus-hero">
      <img src={campusPhoto} alt="" width={1280} height={960} />
      <div className="sign-in-hero-copy">
        <h1 id="campus-hero" className="font-display">
          {tr(lang, 'Great ideas deserve', 'ไอเดียดี ๆ ควรได้')}
          {' '}<em>{tr(lang, 'to be built.', 'ลงมือทำ')}</em>
        </h1>
        <p>{tr(lang, 'Connect with DTI students for hands-on digital support across both KBU campuses.', 'เชื่อมต่อกับนักศึกษา DTI เพื่อรับบริการดิจิทัลที่มหาวิทยาลัยเกษมบัณฑิตทั้งสองวิทยาเขต')}</p>
      </div>
    </section>
    <section className="sign-in-panel" aria-labelledby="sign-in-title">
      <div className="sign-in-form">
        <h2 id="sign-in-title" ref={heading} tabIndex={-1} className="font-display text-3xl leading-tight text-ink focus:outline-none sm:text-4xl">
          {tr(lang, 'Sign in to KBU TechCare', 'เข้าสู่ระบบ KBU TechCare')}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{tr(lang, 'Use the email and password provided by your coordinator.', 'ใช้อีเมลและรหัสผ่านที่ได้รับจากผู้ประสานงาน')}</p>
        {notice}
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="block space-y-1.5 text-sm font-semibold">
            {tr(lang, 'Email', 'อีเมล')}
            <input className={field} name="email" type="email" autoComplete="username" required maxLength={254} />
          </label>
          <label className="block space-y-1.5 text-sm font-semibold">
            {tr(lang, 'Password', 'รหัสผ่าน')}
            <input className={field} name="password" type="password" autoComplete="current-password" required maxLength={128} />
          </label>
          <button className={`${primary} w-full`} disabled={busy}>
            {busy ? <>{spinner}{tr(lang, 'Signing in…', 'กำลังเข้าสู่ระบบ…')}</>
              : <>{tr(lang, 'Sign in', 'เข้าสู่ระบบ')}<Icon name="chevron" size={16}/></>}
          </button>
        </form>
      </div>
    </section>
  </div>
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

  return <form onSubmit={submit} aria-labelledby="workspace-title" className={`${surface} space-y-5 p-5 sm:p-7`}>
      <p className="text-sm text-muted">{user.name} · {user.department}</p>
      <fieldset>
        <legend className="mb-2.5 text-sm font-bold">{tr(lang, 'Support category', 'หมวดหมู่บริการ')}</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((entry, index) => <button
            type="button" key={entry.name} aria-pressed={index === category}
            className={index === category ? selected : secondary}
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
      {showBrief && <ul className="list-disc space-y-1 rounded-xl bg-blue-50 py-3 pr-4 pl-8 text-sm text-blue-900">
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
      <label className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-surface-muted p-3 text-sm text-muted">
        <input type="checkbox" required checked={integrity} onChange={(event) => setIntegrity(event.target.checked)} className="size-5 shrink-0 accent-brand-text"/>
        {tr(lang, 'I confirm this is campus support and does not involve graded coursework or exams.', 'ขอยืนยันว่าเป็นงานสนับสนุนมหาวิทยาลัยที่ไม่เกี่ยวข้องกับการบ้านหรือการสอบที่มีคะแนน')}
      </label>
      <p className="text-sm text-muted">{tr(lang, 'Students can read open requests. Keep private information out of the title and description.', 'นักศึกษาสามารถอ่านคำขอที่เปิดอยู่ได้ โปรดหลีกเลี่ยงข้อมูลส่วนตัวในชื่อและรายละเอียด')}</p>
      <button className={`${primary} w-full`} disabled={busy}><Icon name="send"/>{tr(lang, 'Publish Request', 'เผยแพร่คำขอ')}</button>
  </form>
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
      <Pill tone="brand"><Icon name={details.icon} size={14} />{categoryLabel(lang, ticket.category)}</Pill>
      <Pill tone={tone}>{tr(lang, statusEn, statusTh)}</Pill>
      {overdue(ticket) && <Pill tone="danger">{tr(lang, 'Overdue', 'เกินกำหนด')}</Pill>}
      {ticket.report && <Pill tone="warning">{tr(lang, 'Reported', 'ถูกรายงาน')}</Pill>}
    </div>
    <h3 className="mt-3 text-lg font-extrabold leading-snug text-ink [overflow-wrap:anywhere]">{ticket.title}</h3>
    <p className="mt-1 text-sm text-muted [overflow-wrap:anywhere]">{ticket.requester} · {ticket.department} · {campusLabel(lang, ticket.campus)}</p>
    <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><Icon name="clock" size={15}/>{tr(lang, 'Due', 'กำหนดส่ง')} <time dateTime={ticket.due}>{dateLabel(ticket.due, lang)}</time></p>
    {ticket.assignee && <p className="mt-1 text-sm font-semibold text-ink">{tr(lang, 'Assigned to', 'ผู้รับงาน')} {ticket.assignee}</p>}
    <p className="mt-3 rounded-xl bg-surface-muted px-3 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">{ticket.description}</p>
    {ticket.delivery && <div className="mt-3 text-sm text-muted [overflow-wrap:anywhere]">
      <p className="font-semibold text-ink">{tr(lang, 'Delivery', 'งานที่ส่ง')}</p>
      {deliveryLink
        ? <a href={deliveryLink} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1 text-brand-text underline"><Icon name="external" size={15}/>{tr(lang, 'Open deliverable', 'เปิดลิงก์งาน')}</a>
        : <p className="whitespace-pre-wrap">{ticket.delivery}</p>}
    </div>}
    {ticket.revision && <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
      <p className="font-semibold">{tr(lang, 'Changes requested', 'สิ่งที่ต้องแก้ไข')}</p>
      <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{ticket.revision}</p>
    </div>}
    {ticket.report?.note && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 [overflow-wrap:anywhere]">
      <strong>{tr(lang, 'Report reason', 'เหตุผลที่รายงาน')}</strong> · {ticket.report.note}
    </p>}
    <details className="mt-2 text-sm text-muted">
      <summary className="min-h-11 cursor-pointer rounded-md py-3 font-semibold text-ink">{tr(lang, 'Task brief', 'สรุปงาน')}</summary>
      <ul className="space-y-1">
        {(lang === 'th' ? thaiChecklists[ticket.category] : details.checklist).map((step) => <li key={step} className="flex gap-2">
          <Icon name="check" size={15} className="mt-0.5 text-green-800"/>{step}
        </li>)}
      </ul>
      <p className="mt-2">{details.skills.join(' · ')}</p>
    </details>
    {ticket.history.length > 0 && <details className="text-sm text-muted">
      <summary className="min-h-11 cursor-pointer rounded-md py-3 font-semibold text-ink">{tr(lang, 'Activity history', 'ประวัติการดำเนินการ')}</summary>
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
    className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-line bg-white text-ink shadow-2xl backdrop:bg-ink/60">
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2">
      <h2 id="dialog-title" className="text-lg font-bold text-ink">{title}</h2>
      <button autoFocus type="button" className={secondary} aria-label={tr(lang, 'Close dialog', 'ปิดหน้าต่าง')} onClick={onClose}><Icon name="close" /></button>
    </div>
    <div className="p-5">{children}</div>
  </dialog>
}

function ProfileEditor({ user, profile, focus, lang, busy, error, onClose, onSave }: {
  user: User
  profile?: PortalProfile
  focus: 'details' | 'photo'
  lang: Lang
  busy: boolean
  error?: string
  onClose: () => void
  onSave: (profile: ProfileUpdate) => Promise<boolean>
}) {
  const t = (en: string, th: string) => tr(lang, en, th)
  const [formError, setFormError] = useState<'details' | 'skills'>()
  const [photo, setPhoto] = useState<string | null>()
  const [photoError, setPhotoError] = useState<'format' | 'invalid'>()
  const [preparingPhoto, setPreparingPhoto] = useState(false)
  const preview = photo === undefined ? profilePhotoUrl(profile?.photoVersion)
    : photo ? 'data:image/jpeg;base64,' + photo : undefined

  async function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (!profilePhotoTypes.includes(file.type) || file.size > profilePhotoFileLimit) {
      setPhotoError('format')
      return
    }
    setPhotoError(undefined)
    setPreparingPhoto(true)
    try {
      setPhoto(await prepareProfilePhoto(file))
    } catch {
      setPhotoError('invalid')
    } finally {
      setPreparingPhoto(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || preparingPhoto) return
    const form = new FormData(event.currentTarget)
    const displayName = String(form.get('displayName') ?? '').trim()
    const department = String(form.get('department') ?? '').trim()
    const skills = String(form.get('skills') ?? '').split(',').map((skill) => skill.trim()).filter(Boolean)
    if (!displayName || !department) {
      setFormError('details')
      return
    }
    if (skills.length > 8 || skills.some((skill) => skill.length > 30)) {
      setFormError('skills')
      return
    }
    setFormError(undefined)
    if (await onSave({ displayName, department, bio: String(form.get('bio') ?? ''), skills, available: form.has('available'), photo })) onClose()
  }

  const validationMessage = formError === 'details'
    ? t('Enter your display name and department.', 'กรอกชื่อที่แสดงและชื่อหน่วยงาน')
    : formError === 'skills'
      ? t('Enter up to 8 skills, each no longer than 30 characters.', 'กรอกทักษะได้สูงสุด 8 รายการ แต่ละรายการไม่เกิน 30 ตัวอักษร')
      : error

  return <form className="space-y-4" aria-labelledby="profile-information" onSubmit={submit}>
      <div className="flex flex-wrap items-start gap-4 rounded-xl border border-line bg-surface-muted p-3">
        <ProfilePhoto name={user.name} src={preview}
          className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-soft text-lg font-bold text-brand-text" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <label htmlFor="profile-photo" className="block text-sm font-semibold">{t('Profile photo', 'รูปโปรไฟล์')}</label>
          <input id="profile-photo" type="file" accept={profilePhotoTypes.join(',')} onChange={selectPhoto}
            aria-describedby="profile-photo-hint" disabled={preparingPhoto || busy} autoFocus={focus === 'photo'}
            className="block w-full text-sm text-muted file:mr-2 file:rounded-lg file:border file:border-line file:bg-white file:px-3 file:py-2 file:font-semibold file:text-ink" />
          <p id="profile-photo-hint" className="text-xs text-muted">{t('JPEG, PNG, or WebP up to 10 MB.', 'ไฟล์ JPEG, PNG หรือ WebP ขนาดไม่เกิน 10 MB')}</p>
          {preview && <button type="button" className="min-h-11 text-sm font-semibold text-brand-text underline"
            disabled={preparingPhoto || busy} onClick={() => { setPhoto(null); setPhotoError(undefined) }}>
            {t('Remove photo', 'ลบรูปโปรไฟล์')}
          </button>}
          {preparingPhoto && <p role="status" className="text-sm text-muted">{t('Preparing photo…', 'กำลังเตรียมรูปโปรไฟล์…')}</p>}
          {photoError && <p role="alert" className="text-sm text-danger">{photoError === 'format'
            ? t('Choose a JPEG, PNG, or WebP photo under 10 MB.', 'เลือกรูป JPEG, PNG หรือ WebP ขนาดไม่เกิน 10 MB')
            : t('This image could not be opened. Try a different photo.', 'เปิดรูปนี้ไม่ได้ โปรดเลือกรูปอื่น')}</p>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-sm font-semibold">
          {t('Display name', 'ชื่อที่แสดง')}
          <input className={field} name="displayName" autoComplete="name" maxLength={profileLabelLimit}
            defaultValue={user.name} required autoFocus={focus === 'details'} />
        </label>
        <label className="block space-y-1.5 text-sm font-semibold">
          {t('Department or faculty', 'หน่วยงานหรือคณะ')}
          <input className={field} name="department" maxLength={profileLabelLimit} defaultValue={user.department} required />
        </label>
      </div>
      {user.role === 'staff' && <p className="text-sm text-muted">
        {t('Your display name and department appear on new requests you publish.', 'ชื่อที่แสดงและหน่วยงานจะปรากฏบนคำขอใหม่ที่คุณเผยแพร่')}
      </p>}
      <label className="block space-y-1.5 text-sm font-semibold">
        {t('About you', 'เกี่ยวกับคุณ')}
        <textarea className={field} name="bio" rows={4} maxLength={400} defaultValue={profile?.bio} />
      </label>
      {user.role === 'student' && <>
        <div className="space-y-1.5 text-sm">
          <label className="font-semibold" htmlFor="profile-skills">{t('Skills', 'ทักษะ')}</label>
          <input className={field} id="profile-skills" name="skills" defaultValue={profile?.skills.join(', ')} maxLength={254}
            aria-describedby="profile-skill-hint" aria-invalid={formError === 'skills'} />
          <span id="profile-skill-hint" className="block font-normal text-muted">{t('Separate up to 8 skills with commas.', 'ใช้เครื่องหมายจุลภาคคั่นทักษะได้สูงสุด 8 รายการ')}</span>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <input className="size-5 accent-brand-text" type="checkbox" name="available" defaultChecked={profile?.available} />
          {t('Open to collaboration', 'พร้อมร่วมงาน')}
        </label>
      </>}
      {validationMessage && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-danger">{validationMessage}</p>}
      {busy && <p role="status" className="text-sm text-muted">{t('Saving profile…', 'กำลังบันทึกโปรไฟล์…')}</p>}
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <button type="button" className={secondary} onClick={onClose} disabled={busy}>{t('Cancel', 'ยกเลิก')}</button>
        <button className={primary} disabled={busy || preparingPhoto}>{t('Save changes', 'บันทึกการเปลี่ยนแปลง')}</button>
      </div>
  </form>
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
    review: t('Approve and issue letter', 'อนุมัติและออกจดหมาย'),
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
      <p className="font-semibold text-ink [overflow-wrap:anywhere]">{ticket.title}</p>
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-danger">{error}</p>}
      {kind === 'assign' ? <label className="block space-y-1.5 text-sm font-semibold">
        {t('Assign to', 'มอบหมายให้')}
        <select className={field} value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)}>
          <option value="">{t('Unassigned · return to open board', 'ยังไม่มอบหมาย · เปิดรับงานอีกครั้ง')}</option>
          {students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
        </select>
      </label> : <label className="block space-y-1.5 text-sm font-semibold">
        {kind === 'deliver' ? t('Deliverable link or handover note', 'ลิงก์ส่งงานหรือหมายเหตุ')
          : kind === 'report' ? t('Reason for reporting', 'เหตุผลที่รายงาน')
            : kind === 'review' ? t('Appreciation message or requested changes', 'ข้อความขอบคุณหรือสิ่งที่ต้องแก้ไข')
              : t('Cancellation reason (optional)', 'เหตุผลที่ยกเลิก (ไม่บังคับ)')}
        <textarea className={`${field} resize-y`} rows={4} maxLength={1000}
          required={kind === 'deliver' || kind === 'report'} value={note} onChange={(event) => setNote(event.target.value)} />
      </label>}
      <div className="flex flex-wrap gap-2">
        <button className={kind === 'cancel' ? primaryDanger : primary} disabled={busy}>{buttonLabel}</button>
        {kind === 'review' && <button type="button" className={secondary} disabled={busy || !note.trim()} onClick={async () => {
          if (await onAction({ type: 'revise', note: note.trim() })) onClose()
        }}>{t('Request changes', 'ขอให้แก้ไข')}</button>}
      </div>
    </form>
  </Dialog>
}

function AccountDirectory({ accounts, lang }: { accounts: User[]; lang: Lang }) {
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const t = (en: string, th: string) => tr(lang, en, th)
  const search = query.trim().toLowerCase()
  const filtered = accounts.filter((account) => (!role || account.role === role)
    && [account.name, account.department, ...roles[account.role]].some((value) => value.toLowerCase().includes(search)))

  return <section className="space-y-4">
    <div className="flex flex-wrap gap-3">
      <label className="block min-w-48 space-y-1 text-sm font-semibold text-muted">
        {t('Search accounts', 'ค้นหาบัญชี')}
        <input className={field} type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <label className="block space-y-1 text-sm font-semibold text-muted">
        {t('Role', 'บทบาท')}
        <select className={field} value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">{t('All roles', 'ทุกบทบาท')}</option>
          {(Object.entries(roles) as [Role, [string, string]][]).map(([id, label]) =>
            <option key={id} value={id}>{t(...label)}</option>)}
        </select>
      </label>
    </div>
    {filtered.length ? <div className={`${surface} overflow-auto`}>
      <table className="portal-table">
        <thead>
          <tr><th scope="col">{t('Name', 'ชื่อ')}</th><th scope="col">{t('Department', 'หน่วยงาน')}</th><th scope="col">{t('Role', 'บทบาท')}</th></tr>
        </thead>
        <tbody>
          {filtered.map((account) => <tr key={account.id}>
            <th scope="row"><div className="flex items-center gap-2"><Icon name="user" size={16} />{account.name}</div></th>
            <td>{account.department}</td>
            <td><Pill tone="brand">{t(...roles[account.role])}</Pill></td>
          </tr>)}
        </tbody>
      </table>
    </div> : <p className="empty-state">{t('No accounts match these filters.', 'ไม่พบบัญชีที่ตรงกับตัวกรอง')}</p>}
  </section>
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [hash, setHash] = useState(() => window.location.hash)
  const [workspace, setWorkspace] = useState<Workspace | null>()
  const [notice, setNotice] = useState<Notice>()
  const [busy, setBusy] = useState(false)
  const [authOperation, setAuthOperation] = useState<AuthOperation>()
  const [modal, setModal] = useState<Modal | null>(null)
  const [editingProfile, setEditingProfile] = useState<'details' | 'photo'>()
  const [category, setCategory] = useState(-1)
  const [projectQuery, setProjectQuery] = useState('')
  const [filter, setFilter] = useState<AdminFilter>('all')
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const pageHeading = useRef<HTMLHeadingElement>(null)
  const updating = useRef(false)
  const polling = useRef<AbortController | null>(null)
  const t = (en: string, th: string) => tr(lang, en, th)
  const account = workspace?.user
  const user = account && withProfileIdentity(account, workspace.profile)
  const tickets = workspace?.tickets ?? []
  const notifications = workspace?.notifications
  const modalTicket = modal ? tickets.find(({ id }) => id === modal.id) : undefined
  const portal = user ? portals[user.role] : null
  const path = /^#\/([\w-]+)\/([\w-]+)(?:\/([a-f0-9]{32}))?$/.exec(hash)
  const section = path?.[1] === portal?.slug ? path?.[2] : undefined
  const page = portal?.pages.find(({ id }) => id === section) ?? portal?.pages[0]
  const letterId = page && (page.id === 'letters' || page.id === 'completed') ? path?.[3] : undefined
  const projectId = page && projectPages.includes(page.id) ? path?.[3] : undefined
  const detailId = letterId ?? projectId
  const project = projectId ? tickets.find(({ id }) => id === projectId) : undefined
  const pageHref = user && page ? portalHref(user.role, page.id) + (detailId ? '/' + detailId : '') : null
  const overview = page?.id === 'overview'
  const overviewAction = user?.role === 'staff' ? 'new-request'
    : user?.role === 'student' ? 'marketplace' : 'project-management'
  const pageAction = !detailId && (overview || page?.id === 'my-requests')
    ? portal?.pages.find(({ id }) => id === overviewAction) : undefined

  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => {
    if (page?.id !== 'profile' && page?.id !== 'portfolio') setEditingProfile(undefined)
  }, [page?.id])
  useEffect(() => {
    const sync = () => setHash(window.location.hash)
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (pageHref && window.location.hash !== pageHref) window.history.replaceState(null, '', pageHref)
  }, [hash, pageHref])
  useEffect(() => {
    if (pageHref) {
      window.scrollTo(0, 0)
      pageHeading.current?.focus({ preventScroll: true })
    }
  }, [pageHref])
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
          setNotice({ text: error instanceof ApiError ? error.message : 'network', error: true })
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
        setEditingProfile(undefined)
      }
      setNotice({ text: code, error: true })
      return false
    } finally {
      updating.current = false
      setBusy(false)
    }
  }

  async function signIn(email: string, password: string) {
    if (updating.current) return
    setAuthOperation('sign-in')
    try {
      await mutate(() => request<Workspace>('login', { email, password }))
    } finally {
      setAuthOperation(undefined)
    }
  }

  async function signOut() {
    if (updating.current) return
    setAuthOperation('sign-out')
    try {
      await mutate(async () => {
        await request('logout', {})
        setModal(null)
        setEditingProfile(undefined)
        setCategory(-1)
        setProjectQuery('')
        setFilter('all')
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
        setHash('')
        return null
      })
    } finally {
      setAuthOperation(undefined)
    }
  }

  function act(id: string, action: RequestAction) {
    const success = action.type === 'approve'
      ? t('Work approved and appreciation letter issued.', 'อนุมัติงานและออกจดหมายขอบคุณแล้ว')
      : tr(lang, ...events[action.type])
    return mutate(() => request<Workspace>('requests/' + id + '/actions', action), success)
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
  const reviews = tickets.filter(({ status }) => status === 'Pending Review')
  const completed = tickets.filter(({ status }) => status === 'Completed')
  const revisionCount = active.filter(({ status }) => status === 'Revision Requested').length
  const query = projectQuery.trim().toLowerCase()
  const matchesProject = (ticket: Ticket) => [ticket.title, ticket.requester, ticket.assignee, ticket.id,
    categoryLabel(lang, ticket.category)].some((value) => value?.toLowerCase().includes(query))
  const marketplace = openTickets.filter((ticket) => (category === -1 || ticket.category === category) && matchesProject(ticket))
  const stats: [IconName, string, number][] = user?.role === 'student' ? [
    ['briefcase', t('Marketplace requests', 'คำขอที่เปิดรับ'), openTickets.length],
    ['clock', t('Active projects', 'งานที่กำลังทำ'), active.length],
    ['check', t('My completed tasks', 'งานที่ทำสำเร็จ'), past.filter(({ status }) => status === 'Completed').length],
  ] : user?.role === 'staff' ? [
    ['briefcase', t('My requests', 'คำขอของฉัน'), tickets.length],
    ['clock', t('Awaiting review', 'รอตรวจรับ'), reviews.length],
    ['check', t('Completed requests', 'คำขอที่เสร็จสิ้น'), completed.length],
  ] : [
    ['briefcase', t('All requests', 'คำขอทั้งหมด'), tickets.length],
    ['clock', t('Overdue requests', 'คำขอเกินกำหนด'), overdueCount],
    ['flag', t('Reported requests', 'คำขอที่ถูกรายงาน'), reportCount],
  ]

  const noticeText = notice?.error
    ? notice.text === 'fullscreen' ? t('Full screen is unavailable in this browser.', 'เบราว์เซอร์นี้ไม่รองรับโหมดเต็มหน้าจอ')
      : tr(lang, ...(errors[notice.text] ?? errors.server))
    : notice?.text

  function card(ticket: Ticket, showDetailLink = true) {
    if (!user) return null
    const live = !isClosed(ticket.status)
    const assigned = ticket.assigneeId === user.id
    const report = user.role !== 'admin' && live && !ticket.report
    const detailsPage = user.role === 'staff' ? (page?.id === 'pending-reviews' ? 'pending-reviews' : 'my-requests')
      : user.role === 'admin' ? 'project-management' : assigned ? 'my-projects' : 'marketplace'
    const detailsHref = portalHref(user.role, detailsPage) + '/' + ticket.id
    const detailLink = showDetailLink && <a className={secondary} href={detailsHref}>
      {t('View project', 'ดูโครงการ')}<Icon name="chevron" size={15}/>
    </a>
    const actions = <>
      {user.role === 'staff' && <>
        {ticket.status === 'Pending Review' && <button className={primary} type="button" disabled={busy} onClick={() => openModal('review', ticket.id)}>{t('Review delivery', 'ตรวจรับงาน')}</button>}
        {live && <button className={secondary} type="button" disabled={busy} onClick={() => openModal('cancel', ticket.id)}>{t('Cancel request', 'ยกเลิกคำขอ')}</button>}
      </>}
      {user.role === 'student' && <>
        {ticket.status === 'Open' && !ticket.report && <button className={primary} type="button" disabled={busy || active.length >= activeLimit} onClick={async () => {
          if (await act(ticket.id, { type: 'accept' })) window.location.hash = portalHref('student', 'my-projects') + '/' + ticket.id
        }}><Icon name="check" size={16}/>{t('Accept project', 'รับงาน')}</button>}
        {assigned && (ticket.status === 'In Progress' || ticket.status === 'Revision Requested') &&
          <button className={primary} type="button" disabled={busy} onClick={() => openModal('deliver', ticket.id)}><Icon name="send" size={16}/>{t('Submit work', 'ส่งงาน')}</button>}
      </>}
      {user.role === 'admin' && <>
        {ticket.report && <button className={primary} type="button" disabled={busy} onClick={() => void act(ticket.id, { type: 'dismissReport' })}>{t('Clear report', 'ปิดรายงาน')}</button>}
        {live && !ticket.report && <button className={primary} type="button" disabled={busy} onClick={() => openModal('assign', ticket.id)}>{t('Manage assignment', 'จัดการผู้รับงาน')}</button>}
        {live && <button className={secondary} type="button" disabled={busy} onClick={() => openModal('cancel', ticket.id)}>{t('Cancel request', 'ยกเลิกคำขอ')}</button>}
      </>}
      {report && <button className={secondary} type="button" disabled={busy} onClick={() => openModal('report', ticket.id)}><Icon name="flag" size={16}/>{t('Report request', 'รายงานคำขอ')}</button>}
      {detailLink}
    </>
    const letterLink = user.role === 'staff' && ticket.status === 'Completed' && ticket.history.some(({ type }) => type === 'approve')
      ? <a className={secondary} href={portalHref('staff', 'completed') + '/' + ticket.id}>
        <Icon name="file" size={16}/>{t('View letter', 'ดูจดหมาย')}
      </a> : null
    return <TicketCard key={ticket.id} ticket={ticket} lang={lang}
      actions={live || (user.role === 'admin' && ticket.report) ? actions : <>{detailLink}{letterLink}</>} />
  }

  function empty(en: string, th: string) {
    return <p className="empty-state"><Icon name="briefcase" size={18}/>{t(en, th)}</p>
  }

  function ticketGrid(items: Ticket[], en: string, th: string) {
    return items.length ? <div className="grid gap-4 md:grid-cols-2">{items.map((ticket) => card(ticket))}</div> : empty(en, th)
  }

  const brand = <div className="brand">
    <Crest className="size-10"/>
    <div>
      <p className="brand-name">KBU TechCare</p>
      <p className="brand-description">{t('DTI Student Digital Service Desk', 'ศูนย์บริการดิจิทัลโดยนักศึกษา DTI')}</p>
    </div>
  </div>

  const accountProfilePage = user?.role === 'staff' ? 'profile' : 'portfolio'
  const accountCard = user && <>
    {workspace?.profile?.photoVersion
      ? <ProfilePhoto name={user.name} src={profilePhotoUrl(workspace.profile.photoVersion)} className="workspace-account-icon" />
      : <span className="workspace-account-icon"><Icon name="user"/></span>}
    <div className="min-w-0">
      <p>{user.name}</p>
      <p>{user.department}</p>
    </div>
  </>

  const banner = noticeText && !((modalTicket || editingProfile) && notice?.error) &&
    <p role={notice?.error ? 'alert' : 'status'} className={`notice rounded-lg p-3 text-sm font-semibold ${notice?.error ? 'bg-rose-50 text-danger' : 'bg-green-100 text-green-800'}`}>{noticeText}</p>

  return <div className={user ? 'workspace-shell' : 'public-shell'}>
    {authOperation && <p role="status" className="sr-only">
      {authOperation === 'sign-in' ? t('Signing in…', 'กำลังเข้าสู่ระบบ…') : t('Signing out…', 'กำลังออกจากระบบ…')}
    </p>}
    {user && portal && <aside className="workspace-sidebar">
      {brand}
      <nav className="workspace-navigation" aria-label={t('Workspace navigation', 'เมนูพื้นที่ทำงาน')}>
        {portal.pages.map(({ id, icon, label }) => <a href={portalHref(user.role, id)} key={id} aria-current={id === page?.id ? 'page' : undefined}>
          <Icon name={icon} size={17}/>{t(...label)}
        </a>)}
      </nav>
      {user.role === 'admin' ? <div className="workspace-account">{accountCard}</div>
        : <a className="workspace-account workspace-account-link" href={portalHref(user.role, accountProfilePage)}
          aria-label={t('Open your profile', 'เปิดโปรไฟล์ของคุณ')} aria-current={page?.id === accountProfilePage ? 'page' : undefined}>
          {accountCard}
          <Icon name="chevron" size={16} className="ms-auto text-muted"/>
        </a>}
    </aside>}
    <header className="topbar">
      <div className="topbar-inner">
        {user ? <Pill tone="brand">{tr(lang, ...roles[user.role])}</Pill> : brand}
        <div className="topbar-controls">
          <button type="button" className={secondary} aria-label={t('Switch to Thai', 'เปลี่ยนเป็นภาษาอังกฤษ')} onClick={() => setLang(lang === 'en' ? 'th' : 'en')}>
            <Icon name="globe" size={17}/>{lang === 'en' ? 'ไทย' : 'EN'}
          </button>
          {typeof document.documentElement.requestFullscreen === 'function' &&
            <button type="button" className={secondary} onClick={() => void toggleFullscreen()}>
              {fullscreen ? t('Exit full screen', 'ออกจากโหมดเต็มจอ') : t('Full screen', 'เต็มหน้าจอ')}
            </button>}
          {user && <button type="button" className={secondary} disabled={busy} onClick={() => void signOut()}>
            {authOperation === 'sign-out' ? <>{spinner}{t('Signing out…', 'กำลังออกจากระบบ…')}</> : t('Switch account', 'สลับบัญชี')}
          </button>}
        </div>
      </div>
    </header>
    <main className={user ? 'workspace-main' : 'public-main'}>
      {user && banner}
      {workspace === undefined && <p role="status" className="mx-auto mt-8 flex max-w-md items-center gap-3 rounded-xl border border-line bg-white p-5 text-sm font-semibold text-muted">
        {spinner}{t('Checking your session…', 'กำลังตรวจสอบเซสชัน…')}
      </p>}
      {workspace === null && <SignIn lang={lang} busy={authOperation === 'sign-in'} notice={banner} onSubmit={(email, password) => void signIn(email, password)} />}
      {user && page && <>
        <section className={page.id === 'portfolio' ? 'sr-only' : 'workspace-intro mb-6'} aria-labelledby="workspace-title">
          <div>
            <h1 id="workspace-title" ref={pageHeading} tabIndex={-1} className="font-display [overflow-wrap:anywhere]">
              {projectId ? t('Project details', 'รายละเอียดโครงการ') : t(...page.label)}
            </h1>
            {!detailId && <p>{t(...page.description)}</p>}
          </div>
          {pageAction && <a className={primary} href={portalHref(user.role, pageAction.id)}>
            <Icon name={pageAction.icon} size={17}/>{t(...pageAction.label)}
          </a>}
        </section>
        {overview && <dl className="workspace-stats">
          {stats.map(([icon, label, count]) => <div className="workspace-stat" key={icon}>
            <div className="workspace-stat-icon"><Icon name={icon} size={19}/></div>
            <div>
              <dt>{label}</dt>
              <dd>{count}</dd>
            </div>
          </div>)}
        </dl>}
      </>}
      {user && page && projectId && <div className="max-w-3xl space-y-4">
        <a className={secondary} href={portalHref(user.role, page.id)}>
          <Icon name="left" size={16}/>{t(...page.label)}
        </a>
        {project ? card(project, false) : empty('This project is unavailable to your account.', 'บัญชีของคุณไม่สามารถดูโครงการนี้ได้')}
      </div>}
      {user?.role === 'staff' && <>
        <div hidden={page?.id !== 'new-request'} className="max-w-3xl">
          <RequestForm key={user.id} lang={lang} user={user} busy={busy} onPublish={async (input) => {
            const published = await mutate(() => request<Workspace>('requests', input), t('Request published.', 'เผยแพร่คำขอแล้ว'))
            if (published) window.location.hash = portalHref('staff', 'my-requests')
            return published
          }} />
        </div>
        {overview && <section className="space-y-4" aria-labelledby="requester-overview-list">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="requester-overview-list" className="text-xl font-bold">{reviews.length
              ? t('Ready for your review', 'งานพร้อมให้ตรวจรับ')
              : t('Recent requests', 'คำขอล่าสุด')}</h2>
            <a className={secondary} href={portalHref('staff', reviews.length ? 'pending-reviews' : 'my-requests')}>
              {reviews.length ? t('See pending reviews', 'ดูงานรอตรวจรับ') : t('View my requests', 'ดูคำขอของฉัน')}
            </a>
          </div>
          {ticketGrid((reviews.length ? reviews : tickets).slice(0, 3), 'Your published requests will appear here.', 'คำขอที่เผยแพร่จะแสดงที่นี่')}
        </section>}
        {page?.id === 'my-requests' && !projectId &&
          ticketGrid(tickets, 'Your published requests will appear here.', 'คำขอที่เผยแพร่จะแสดงที่นี่')}
        {page?.id === 'pending-reviews' && !projectId &&
          ticketGrid(reviews, 'There is no work awaiting your review.', 'ไม่มีงานที่รอตรวจรับ')}
        {page?.id === 'completed' && !letterId &&
          ticketGrid(completed, 'Your approved requests will appear here.', 'คำขอที่อนุมัติแล้วจะแสดงที่นี่')}
      </>}
      {user?.role === 'student' && <div className="space-y-6">
        {Boolean(notifications?.unread) && notifications && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5">
          <div role="status" aria-atomic="true">
            <p className="font-bold text-blue-900">{notifications.unread === 1
              ? t('New campus request', 'มีคำขอใหม่')
              : t(notifications.unread + ' new campus requests', 'มีคำขอใหม่ ' + notifications.unread + ' รายการ')}</p>
            <p className="mt-1 text-sm text-muted">{t('Check the open requests to see what you can work on.', 'ดูคำขอที่เปิดรับงานเพื่อเลือกงานของคุณ')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className={primary} href={portalHref('student', 'marketplace')} onClick={() => { setCategory(-1); setProjectQuery('') }}>{t('View open requests', 'ดูคำขอที่เปิดอยู่')}</a>
            <button type="button" className={secondary} disabled={busy} onClick={() => {
              void mutate(() => request<Workspace>('notifications/read', { through: notifications.through }),
                t('Notifications marked as read.', 'ทำเครื่องหมายว่าอ่านแล้ว'))
            }}>{t('Mark as read', 'ทำเครื่องหมายว่าอ่านแล้ว')}</button>
          </div>
        </div>}
        {(overview || (page?.id === 'my-projects' && !projectId)) && <section className="space-y-4" aria-labelledby="student-tasks">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="student-tasks" className="mr-auto text-xl font-bold">{t('Active projects', 'งานที่กำลังดำเนินการ')}</h2>
            <Pill>{active.length} / {activeLimit} {t('active slots', 'งานที่รับได้')}</Pill>
            {revisionCount > 0 && <Pill tone="warning">{revisionCount} {t('need changes', 'ต้องแก้ไข')}</Pill>}
          </div>
          {ticketGrid(active, 'Accept an open campus request to get started.', 'รับคำขอที่เปิดอยู่เพื่อเริ่มงาน')}
        </section>}
        {page?.id === 'marketplace' && !projectId && <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <label className="block min-w-48 space-y-1 text-sm font-semibold text-muted">
              {t('Search projects', 'ค้นหาโครงการ')}
              <input className={field} type="search" value={projectQuery} onChange={(event) => setProjectQuery(event.target.value)} />
            </label>
            <label className="block max-w-xs space-y-1 text-sm font-semibold text-muted">
              {t('Filter by category', 'กรองตามหมวดหมู่')}
              <select className={field} value={category} onChange={(event) => setCategory(Number(event.target.value))}>
                <option value={-1}>{t('All categories', 'ทุกหมวดหมู่')}</option>
                {categoryNames.map((name, index) => <option key={name} value={index}>{categoryLabel(lang, index)}</option>)}
              </select>
            </label>
          </div>
          {ticketGrid(marketplace, 'No open requests match these filters.', 'ไม่มีคำขอที่เปิดรับตรงกับตัวกรอง')}
        </div>}
        {page?.id === 'my-projects' && !projectId && <section className="space-y-4" aria-labelledby="past-tasks">
          <h2 id="past-tasks" className="text-xl font-bold">{t('Past projects', 'งานที่ผ่านมา')}</h2>
          {ticketGrid(past, 'Past assignments will appear here.', 'งานที่ผ่านมาจะแสดงที่นี่')}
        </section>}
      </div>}
      {user?.role === 'admin' && overview && <section className="space-y-4" aria-labelledby="admin-attention">
        <div className={`${surface} p-5`}>
          <h2 className="text-xl font-bold">{t('Project status distribution', 'ภาพรวมสถานะโครงการ')}</h2>
          <dl className="project-distribution">
            {(Object.entries(statuses) as [Status, (typeof statuses)[Status]][]).map(([status, [en, th, tone]]) => {
              const count = tickets.filter((ticket) => ticket.status === status).length
              return <div key={status}>
                <dt><Pill tone={tone}>{t(en, th)}</Pill></dt>
                <dd>
                  <span className="project-distribution-track" aria-hidden="true">
                    <span style={{ width: (tickets.length ? 100 * count / tickets.length : 0) + '%' }}></span>
                  </span>
                  <span>{count}</span>
                </dd>
              </div>
            })}
          </dl>
        </div>
        <h2 id="admin-attention" className="text-xl font-bold">{t('Needs attention', 'คำขอที่ต้องติดตาม')}</h2>
        {ticketGrid(tickets.filter((ticket) => ticket.report || overdue(ticket)).slice(0, 4),
          'There are no overdue or reported requests.', 'ไม่มีคำขอที่เกินกำหนดหรือถูกรายงาน')}
      </section>}
      {user?.role === 'admin' && page?.id === 'project-management' && !projectId && <div className="space-y-4">
        <label className="block max-w-md space-y-1 text-sm font-semibold text-muted">
          {t('Search projects', 'ค้นหาโครงการ')}
          <input className={field} type="search" value={projectQuery} onChange={(event) => setProjectQuery(event.target.value)} />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('Queue filter', 'ตัวกรองคำขอ')}>
          {([
            ['all', t('All requests', 'คำขอทั้งหมด'), tickets.length],
            ['overdue', t('Overdue', 'เกินกำหนด'), overdueCount],
            ['reported', t('Reported', 'ถูกรายงาน'), reportCount],
          ] as const).map(([value, label, count]) => <button key={value} type="button" aria-pressed={filter === value}
            className={filter === value ? selected : secondary} onClick={() => setFilter(value)}>{label} ({count})</button>)}
        </div>
        {(() => {
          const matching = tickets.filter((ticket) => matchesProject(ticket) && (filter === 'all' || (filter === 'overdue' ? overdue(ticket) : ticket.report)))
          if (!matching.length) return empty('No requests match this filter.', 'ไม่มีคำขอที่ตรงกับตัวกรองนี้')
          return <div className={`${surface} overflow-auto`}>
            <table className="portal-table">
              <thead><tr>
                <th scope="col">{t('Project', 'โครงการ')}</th><th scope="col">{t('Requester', 'ผู้ขอรับบริการ')}</th>
                <th scope="col">{t('Assigned student', 'นักศึกษาที่รับงาน')}</th><th scope="col">{t('Status', 'สถานะ')}</th>
                <th scope="col">{t('Due date', 'กำหนดส่ง')}</th>
              </tr></thead>
              <tbody>{matching.map((ticket) => {
                const [en, th, tone] = statuses[ticket.status]
                return <tr key={ticket.id}>
                  <th scope="row">
                    <a className="text-brand-text underline [overflow-wrap:anywhere]" href={portalHref('admin', 'project-management') + '/' + ticket.id}>{ticket.title}</a>
                  </th>
                  <td>{ticket.requester}</td><td>{ticket.assignee ?? t('Unassigned', 'ยังไม่มอบหมาย')}</td>
                  <td><Pill tone={tone}>{t(en, th)}</Pill></td>
                  <td><time className="whitespace-nowrap" dateTime={ticket.due}>{dateLabel(ticket.due, lang)}</time></td>
                </tr>
              })}</tbody>
            </table>
          </div>
        })()}
      </div>}
      {user?.role === 'admin' && page?.id === 'users' && <AccountDirectory accounts={workspace?.accounts ?? []} lang={lang} />}
      {user && page && (page.id === 'portfolio' || page.id === 'profile' || page.id === 'letters' || letterId) &&
        <Recognition key={page.id + (letterId ?? '')} view={page.id === 'portfolio' || page.id === 'profile' ? page.id : 'letters'}
          user={user} profile={workspace?.profile} tickets={user.role === 'student' ? past : tickets}
          active={active.length} lettersHref={portalHref(user.role, user.role === 'staff' ? 'completed' : 'letters')}
          letterId={letterId} categoryLabel={(index) => categoryLabel(lang, index)} formatDate={(value) => dateLabel(value, lang)} t={t}
          roleLabel={t(...roles[user.role])}
          onEdit={(focus) => { setNotice(undefined); setEditingProfile(focus) }}
          editor={editingProfile && user.role !== 'admin' && <ProfileEditor
            user={user} profile={workspace?.profile} focus={editingProfile} lang={lang} busy={busy}
            error={notice?.error ? noticeText : undefined}
            onClose={() => { setEditingProfile(undefined); setNotice((previous) => previous?.error ? undefined : previous) }}
            onSave={(profile) => mutate(() => request<Workspace>('profile', profile), t('Profile saved.', 'บันทึกโปรไฟล์แล้ว'))}
          />}
        />}
    </main>
    {workspace && modal && modalTicket && <ActionDialog
      key={modal.kind + modal.id} kind={modal.kind} ticket={modalTicket} lang={lang} busy={busy} students={workspace.students}
      error={notice?.error ? noticeText : undefined}
      onClose={() => { setModal(null); setNotice((previous) => previous?.error ? undefined : previous) }}
      onAction={(action) => act(modal.id, action)}
    />}
  </div>
}
