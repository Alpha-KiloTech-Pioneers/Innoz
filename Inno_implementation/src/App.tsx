import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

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
  { name: 'Forms & QR Attendance', tag: 'Forms & Automation', icon: 'qr', credits: 2, skills: ['Google Forms', 'QR Generation', 'Google Sheets', 'Canva'], keywords: /form|attendance|registration|check.in|\bqr\b/, checklist: ['Set up a Google Form with the required event fields', 'Create a branded QR check-in flyer', 'Connect responses to Google Sheets and test submissions'] },
  { name: 'Poster & Canva', tag: 'Poster & Graphic', icon: 'palette', credits: 3, skills: ['Canva', 'Layout Design'], keywords: /poster|canva|banner|flyer|graphic/, checklist: ['Confirm the headline, copy, and required formats', 'Design and share an editable draft', 'Export the approved assets'] },
  { name: 'Slide Makeover', tag: 'Slide Makeover', icon: 'slides', credits: 2, skills: ['PowerPoint', 'Presentation Design'], keywords: /slide|powerpoint|presentation|deck/, checklist: ['Review the source presentation', 'Unify layouts, fonts, and colors', 'Share the editable slide deck'] },
  { name: 'PC & Tech Help', tag: 'PC & Tech Help', icon: 'laptop', credits: 1, skills: ['Technical Support', 'Troubleshooting'], keywords: /pc\b|laptop|software|printer|install/, checklist: ['Confirm the device and describe the issue', 'Test and document the fix', 'Share a short handover note'] },
  { name: 'Video Editing', tag: 'Video Editing', icon: 'video', credits: 3, skills: ['Video Editing', 'Captions'], keywords: /video|footage|caption|reel/, checklist: ['Review the footage and agree on the cut length', 'Edit a draft with captions', 'Export and share the final video'] },
  { name: 'Excel & Data', tag: 'Excel & Data', icon: 'chart', credits: 2, skills: ['Excel', 'Data Cleaning'], keywords: /excel|spreadsheet|sheet|data/, checklist: ['Review the spreadsheet and agree on cleanup rules', 'Clean and validate the data', 'Share the updated template and handover notes'] },
] as const

type Status = 'Open' | 'In Progress' | 'Pending Review' | 'Completed'
type Campus = 'Pattanakarn' | 'Romklao'
type Lang = 'en' | 'th'
const tr = (lang: Lang, en: string, th: string) => lang === 'th' ? th : en
const campusLabel = (lang: Lang, campus: Campus = 'Pattanakarn') => tr(lang, `${campus} Campus`, campus === 'Pattanakarn' ? 'วิทยาเขตพัฒนาการ' : 'วิทยาเขตร่มเกล้า')
const categoryLabel = (lang: Lang, index: number) => tr(lang, ['Event Tech & QR', 'Design & Canva', 'Slide Makeover', 'IT Troubleshooting', 'Video Editing', 'Data & Excel'][index], ['ระบบลงทะเบียนและ QR', 'ออกแบบและ Canva', 'ปรับปรุงสไลด์', 'แก้ปัญหาคอมพิวเตอร์', 'ตัดต่อวิดีโอ', 'จัดการข้อมูลและ Excel'][index])
const statusLabels: Record<Status, string> = { Open: 'เปิดรับงาน', 'In Progress': 'กำลังดำเนินการ', 'Pending Review': 'รอตรวจรับ', Completed: 'ออกเกียรติบัตรแล้ว' }
const thaiChecklists = [
  ['ตั้งค่า Google Forms ตามข้อมูลที่ต้องการ', 'ออกแบบป้ายเช็กอินด้วย QR', 'เชื่อมคำตอบกับ Google Sheets และทดสอบการส่งข้อมูล'],
  ['ยืนยันข้อความและรูปแบบที่ต้องใช้', 'ออกแบบและแชร์ร่างที่แก้ไขได้', 'ส่งออกไฟล์ที่ได้รับอนุมัติ'],
  ['ตรวจสอบสไลด์ต้นฉบับ', 'ปรับเลย์เอาต์ ฟอนต์ และสีให้สอดคล้องกัน', 'แชร์สไลด์ที่แก้ไขได้'],
  ['ตรวจสอบอุปกรณ์และระบุปัญหา', 'ทดสอบและบันทึกวิธีแก้ไข', 'ส่งมอบคู่มือสั้น ๆ'],
  ['ตรวจสอบฟุตเทจและตกลงความยาว', 'ตัดต่อร่างพร้อมคำบรรยาย', 'ส่งออกและแชร์วิดีโอฉบับสุดท้าย'],
  ['ตรวจสอบตารางและตกลงหลักการจัดระเบียบ', 'ทำความสะอาดและตรวจสอบข้อมูล', 'แชร์เทมเพลตพร้อมบันทึกส่งมอบ'],
]
type Request = { id: string; title: string; category: number; status: Status; requester: string; department: string; description: string; due: string; campus?: Campus; mine?: boolean; assignee?: string; delivery?: string; thanks?: string; approved?: string; checklist?: readonly string[]; flagged?: boolean }
const student = 'Nattapong S.'
const requester = 'Ajarn Somchai'
const department = 'Faculty of Tourism'
const dateIn = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const seeded: Request[] = [
  { id: '001', title: 'Tourism Seminar QR Check-In & Attendance', category: 0, status: 'Pending Review', requester, department, mine: true, description: 'We need a Google Form and a custom QR check-in for 200 students at our upcoming tourism seminar.', due: dateIn(2), assignee: student, delivery: 'Demo handover: Registration form, check-in QR flyer, and attendance response tracker are ready for review.', checklist: ['Set up a registration form with faculty event fields', 'Create a branded QR check-in flyer', 'Connect the attendance tracker to Google Sheets'] },
  { id: '002', title: 'Faculty Poster for International Student Welcome', category: 1, status: 'Open', requester: 'Ajarn Pimpa', department: 'Faculty of Humanities', description: 'Design a welcoming bilingual poster for international students, ready for print and social media.', due: dateIn(4) },
  { id: '003', title: 'Excel Attendance Sheet Cleanup', category: 5, status: 'In Progress', requester, department, mine: true, campus: 'Romklao', assignee: 'Tanapat W.', description: 'Tidy up the attendance template and add a summary that staff can reuse each semester.', due: dateIn(5) },
  { id: '004', title: 'Refresh the Open House Presentation', category: 2, status: 'Open', requester: 'Ajarn Arisa', department: 'Admissions Office', description: 'Give the campus open house slide deck a consistent look and feel before the next presentation.', due: dateIn(6) },
  { id: '005', title: 'Edit the Student Club Highlights Reel', category: 4, status: 'Open', requester: 'Ploy R.', department: 'Student Activities', campus: 'Romklao', description: 'Turn our campus event footage into a short recap video with captions.', due: dateIn(9) },
  { id: '006', title: 'Set Up the Tourism Office Printer', category: 3, status: 'Completed', requester, department, mine: true, assignee: student, description: 'Reconnect the office printer and leave simple setup instructions for staff.', due: dateIn(-2), approved: dateIn(-3), thanks: 'Thanks for making printing easy again for our whole team!', delivery: 'Printer reconnected and setup instructions handed over.' },
]

const statusStyle: Record<Status, string> = {
  'Open': 'bg-[#eaf3fd] text-[#224d79] ring-[#cfe0f3]',
  'In Progress': 'bg-[#eff0ff] text-[#37388d] ring-[#dce0fb]',
  'Pending Review': 'bg-[#fff2d1] text-[#71460c] ring-[#f0d698]',
  'Completed': 'bg-[#e7f5ee] text-[#205e44] ring-[#cce7d8]',
}
const surface = 'rounded-[22px] border border-line bg-white shadow-[0_2px_5px_#172b5609]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-red px-4 py-2 text-sm font-bold text-white hover:bg-[#991831] disabled:cursor-not-allowed disabled:bg-[#eceff3] disabled:text-[#505b6d]'
const navyButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-[#203f81] disabled:cursor-not-allowed disabled:bg-[#eceff3] disabled:text-[#505b6d]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-navy hover:bg-[#f1f5fb]'
const field = 'w-full min-h-11 rounded-lg border border-[#cbd4df] bg-white px-3 py-2 text-sm text-ink placeholder:text-muted'
const nav = [
  ['requester', 'Requester', 'ผู้ขอรับบริการ', 'user'], ['student', 'DTI Student', 'นักศึกษา DTI', 'cap'], ['portfolio', 'Portfolio & Certificates', 'พอร์ตโฟลิโอและเกียรติบัตร', 'award'],
] as const
type View = typeof nav[number][0]
type Modal = { kind: 'verify' } | { kind: 'approve' | 'deliver' | 'certificate' | 'report'; id: string }

function Pill({ children, tone = 'bg-[#f1f4f8] text-[#43516a] ring-[#e2e7ee]' }: { children: ReactNode; tone?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs leading-4 font-semibold ring-1 ring-inset ${tone}`}>{children}</span>
}
function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const initials = name.replace(/^Ajarn /, '').split(' ').slice(0, 2).map(s => s[0]).join('')
  const tint = name === requester ? 'bg-[#f6e7ca] text-[#644619]' : name === student ? 'bg-[#dce8f7] text-[#254571]' : 'bg-[#ede6f6] text-[#5a4076]'
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-bold ${large ? 'size-10 text-sm' : 'size-6 text-xs'} ${tint}`}>{initials}</span>
}
function dateLabel(date: string, lang: Lang = 'en') {
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00`))
}
function certificateId(id: string) { return `KBU-DTI-${id.toUpperCase()}` }
function webLink(value: string) {
  try { const url = new URL(value.trim()); return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined } catch { return undefined }
}
function RequestCard({ item, lang, helper = false, children, onReport }: { item: Request; lang: Lang; helper?: boolean; children?: ReactNode; onReport: () => void }) {
  const info = categories[item.category]
  return <article className={`${surface} min-w-0 p-5 ${item.status === 'Pending Review' && !helper ? 'border-[#e6be6e] ring-2 ring-[#f7e7c8]' : ''}`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Pill><Icon name={info.icon} size={14}/>{categoryLabel(lang, item.category)}</Pill>
      <Pill tone={statusStyle[item.status]}>{item.status === 'Pending Review' && <Icon name="sparkle" size={13}/>} {tr(lang, item.status === 'Pending Review' ? 'Ready for Review' : item.status === 'Completed' ? 'Certificate Issued' : item.status, statusLabels[item.status])}</Pill>
    </div>
    <h3 className="mt-3 text-base font-extrabold leading-snug [overflow-wrap:anywhere] text-ink">{item.title}</h3>
    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted"><span className="inline-flex items-center gap-1"><Icon name="pin" size={15}/>{campusLabel(lang, item.campus)}</span><span aria-hidden="true">·</span><span className="[overflow-wrap:anywhere]">{item.department}</span></p>
    {helper && <p className="mt-1 text-sm text-muted">{item.requester} · +{info.credits} {tr(lang, 'credits', 'หน่วยกิต')}</p>}
    {!helper && item.assignee && item.status === 'In Progress' && <p className="mt-1 text-sm text-muted">{tr(lang, 'Assigned to', 'ผู้รับงาน')}: {item.assignee}</p>}
    <p className="mt-3 rounded-xl bg-[#f6f8fc] px-3 py-2.5 text-sm leading-relaxed [overflow-wrap:anywhere] text-muted">{item.description}</p>
    {children && <div className="mt-3">{children}</div>}
    <details className="mt-2 text-sm text-muted">
      <summary className="min-h-11 cursor-pointer rounded-md py-3 font-semibold text-navy">{tr(lang, 'View task brief', 'ดูสรุปงาน')}</summary>
      <ul className="space-y-1">{(lang === 'th' ? thaiChecklists[item.category] : item.checklist ?? info.checklist).map(step => <li key={step} className="flex items-start gap-2"><Icon name="check" size={15} className="mt-1 text-[#207751]"/>{step}</li>)}</ul>
      <p className="mt-2">{info.skills.join(' · ')}</p>
      <p className="mt-2">{tr(lang, 'Due', 'กำหนดส่ง')}: {dateLabel(item.due, lang)}</p>
      <button type="button" onClick={onReport} disabled={item.flagged} className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-muted"><Icon name="flag" size={15}/>{item.flagged ? tr(lang, 'Flagged', 'รายงานแล้ว') : tr(lang, 'Report request', 'รายงานคำขอ')}</button>
    </details>
  </article>
}

function RequestForm({ onPublish, lang }: { onPublish: (item: Request) => void; lang: Lang }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [name, setName] = useState(requester)
  const [unit, setUnit] = useState(department)
  const [campus, setCampus] = useState<Campus>('Pattanakarn')
  const [category, setCategory] = useState(0)
  const [due, setDue] = useState(dateIn(7))
  const [structured, setStructured] = useState(false)
  const [integrity, setIntegrity] = useState(false)
  const descriptionField = useRef<HTMLTextAreaElement>(null)
  const data = categories[category]
  const example = () => {
    setDescription(tr(lang, 'I need a QR attendance check-in for 200 Tourism students at next week’s seminar, with a spreadsheet that updates automatically.', 'ต้องการระบบเช็กชื่อด้วย QR สำหรับนักศึกษาการท่องเที่ยว 200 คนในงานสัมมนาสัปดาห์หน้า พร้อมตารางรายชื่อที่อัปเดตอัตโนมัติ'))
    setCategory(0); setTitle(''); setStructured(false)
  }
  function generate() {
    if (!description.trim()) {
      descriptionField.current?.focus()
      descriptionField.current?.reportValidity()
      return
    }
    if (!title.trim()) {
      setTitle(tr(lang, ['Event Registration & QR Check-in', 'Campus Poster Design', 'Presentation Refresh', 'Campus Technical Support', 'Campus Video Edit', 'Spreadsheet Cleanup'][category], ['ระบบลงทะเบียนและเช็กชื่อด้วย QR', 'ออกแบบโปสเตอร์กิจกรรม', 'ปรับปรุงงานนำเสนอ', 'สนับสนุนด้านเทคนิค', 'ตัดต่อวิดีโอกิจกรรม', 'จัดระเบียบตารางข้อมูล'][category]))
    }
    setStructured(true)
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!description.trim() || !integrity || !name.trim() || !unit.trim()) return
    onPublish({ id: crypto.randomUUID().split('-')[0], title: title.trim() || `${categoryLabel(lang, category)} · ${unit.trim()}`, description: description.trim(), category, due, requester: name.trim(), department: unit.trim(), campus, mine: true, status: 'Open' })
    setDescription(''); setTitle(''); setStructured(false); setIntegrity(false)
  }
  return <section className={`${surface} min-w-0 p-5 sm:p-7`}>
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1 basis-[230px]">
        <Pill tone="bg-[#eef3ff] text-navy ring-[#e1e9fa]"><Icon name="plus" size={14}/>{tr(lang, 'Step 1 · Campus Request Intake', 'ขั้นตอนที่ 1 · สร้างคำขอ')}</Pill>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-navy">{tr(lang, 'Post a New Tech Request', 'สร้างคำขอรับบริการดิจิทัล')}</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">{tr(lang, 'Describe what you need in your own words. The brief helper turns it into a checklist for DTI students.', 'อธิบายสิ่งที่คุณต้องการ แล้วใช้ตัวช่วยสร้างรายการส่งมอบให้นักศึกษา DTI')}</p>
      </div>
      <button type="button" onClick={example} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#f0dba9] bg-[#fff8e8] px-3 text-sm font-bold text-[#735019] hover:bg-[#fff0c9]"><Icon name="sparkle" size={15}/>{tr(lang, 'Fill Tourism Example', 'ใส่ตัวอย่างงานท่องเที่ยว')}</button>
    </div>
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-line bg-[#f7f9fc] p-4 sm:grid-cols-3">
        <label className="block min-w-0 space-y-1 text-sm font-bold text-muted">{tr(lang, 'Requester name', 'ชื่อผู้ขอรับบริการ')}<input className={field} value={name} onChange={e => setName(e.target.value)} maxLength={80} required/></label>
        <label className="block min-w-0 space-y-1 text-sm font-bold text-muted">{tr(lang, 'Faculty / unit', 'คณะ / หน่วยงาน')}<input className={field} value={unit} onChange={e => setUnit(e.target.value)} maxLength={80} required/></label>
        <label className="block min-w-0 space-y-1 text-sm font-bold text-muted">{tr(lang, 'Campus', 'วิทยาเขต')}<select className={field} value={campus} onChange={e => setCampus(e.target.value as Campus)}>{(['Pattanakarn', 'Romklao'] as const).map(value => <option key={value} value={value}>{campusLabel(lang, value)}</option>)}</select></label>
      </div>
      <fieldset><legend className="mb-2.5 text-sm font-bold">{tr(lang, '1. Select a support category', '1. เลือกหมวดหมู่บริการ')}</legend><div className="flex flex-wrap gap-2">
        {categories.map((entry, i) => <button type="button" key={entry.name} aria-pressed={i === category} className={`${i === category ? navyButton : secondary} gap-1.5 px-3`} onClick={() => { setCategory(i); setStructured(false) }}><Icon name={entry.icon} size={16}/>{categoryLabel(lang, i)}</button>)}
      </div></fieldset>
      <label className="block space-y-2 text-sm font-bold">{tr(lang, '2. Describe what you need in plain language', '2. อธิบายความต้องการของคุณ')}<textarea ref={descriptionField} className={`${field} min-h-28 resize-y rounded-xl p-3 font-normal`} value={description} onChange={e => { setDescription(e.target.value); setStructured(false) }} placeholder={tr(lang, 'e.g., I need a QR check-in form for 200 Tourism students at next week’s seminar…', 'เช่น ต้องการระบบลงทะเบียนด้วย QR สำหรับนักศึกษาการท่องเที่ยว 200 คน…')} required maxLength={1000}/></label>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2"><button type="button" onClick={generate} className={`${navyButton} bg-linear-to-r from-navy to-[#234db5]`}><Icon name="sparkle" className="text-[#ffd477]"/>{tr(lang, 'Suggest a Technical Brief', 'แนะนำโจทย์ทางเทคนิค')}</button><span className="text-sm text-muted">{tr(lang, 'Template-based demo', 'ตัวอย่างจากเทมเพลต')}</span></div>
      {structured && <div className="rounded-xl border border-[#d9e4fc] bg-[#eff4ff] p-4 text-sm leading-relaxed text-navy"><strong>{tr(lang, 'Suggested brief', 'โจทย์แนะนำ')} · {data.credits} {tr(lang, 'credits', 'หน่วยกิต')}</strong><ul className="mt-1 list-disc pl-5">{(lang === 'th' ? thaiChecklists[category] : data.checklist).map(entry => <li key={entry}>{entry}</li>)}</ul><p className="mt-2">{data.skills.join(' · ')}</p></div>}
      <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
        <label className="block min-w-0 space-y-1 text-sm font-semibold">{tr(lang, 'Request title (optional)', 'ชื่อคำขอ (ไม่บังคับ)')}<input className={field} value={title} onChange={e => setTitle(e.target.value)} maxLength={120}/></label>
        <label className="block min-w-0 space-y-1 text-sm font-semibold">{tr(lang, 'Due date', 'กำหนดส่ง')}<input className={field} type="date" min={dateIn(0)} value={due} onChange={e => setDue(e.target.value)} required/></label>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-line bg-[#f7f9fc] p-3 text-sm font-semibold leading-relaxed text-muted"><input type="checkbox" required checked={integrity} onChange={e => setIntegrity(e.target.checked)} className="size-5 shrink-0 accent-navy"/><span><Icon name="shield" size={16} className="mr-1 inline text-[#207751]"/>{tr(lang, 'I confirm this is for campus support, not graded homework or exams.', 'ขอยืนยันว่าเป็นงานสนับสนุนกิจกรรมในมหาวิทยาลัย ไม่ใช่การบ้านหรือข้อสอบที่มีคะแนน')}</span></label>
      <button className={`${primary} min-h-[50px] w-full`} type="submit"><Icon name="send"/>{tr(lang, 'Publish Request to KBU Board', 'เผยแพร่คำขอบนบอร์ด KBU')}</button>
    </form>
  </section>
}

function ModalShell({ title, children, onClose, certificate = false }: { title: string; children: ReactNode; onClose: () => void; certificate?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
    element?.showModal()
    return () => { element?.close(); trigger?.focus() }
  }, [])
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); onClose() }} className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] ${certificate ? 'max-w-2xl' : 'max-w-lg'} overflow-y-auto rounded-2xl border border-line bg-white text-ink shadow-2xl backdrop:bg-[#101e36]/55 print:static print:m-0 print:max-h-none print:w-full print:max-w-none print:border-0 print:shadow-none print:backdrop:hidden`}>
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2 print:hidden"><h2 id="dialog-title" className="text-lg font-bold text-navy">{title}</h2><button autoFocus type="button" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-[#eff3f8]" onClick={onClose} aria-label="Close dialog"><Icon name="close"/></button></div>
    <div className="p-5 print:p-0">{children}</div>
  </dialog>
}

function Certificate({ item, lang, printable = false }: { item: Request; lang: Lang; printable?: boolean }) {
  return <>
    <div className="rounded-2xl border-4 border-double border-[#b98d43] bg-[#fffcf3] px-4 py-7 text-center text-navy sm:px-9">
      <Crest className="mx-auto size-16"/>
      <p className="mt-3 text-sm font-bold tracking-wide text-brand-red">{tr(lang, 'Kasem Bundit University · DTI', 'มหาวิทยาลัยเกษมบัณฑิต · DTI')}</p>
      <h3 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{tr(lang, 'Certificate of Digital Service', 'เกียรติบัตรการให้บริการดิจิทัล')}</h3>
      <p className="mt-4 text-sm text-muted">{tr(lang, 'Presented to', 'ขอมอบให้แก่')}</p>
      <p className="mt-1 text-2xl font-extrabold underline decoration-[#d49a39] decoration-2 underline-offset-5">{item.assignee === student ? 'Nattapong Srisuk' : item.assignee}</p>
      <div className="mx-auto mt-5 max-w-xl rounded-xl border border-[#ece3ce] bg-white px-3 py-3">
        <p className="text-sm text-muted">{tr(lang, 'In appreciation of completing', 'เพื่อแสดงความขอบคุณในการทำงาน')}</p>
        <p className="mt-1 text-base font-bold [overflow-wrap:anywhere]">{item.title}</p>
        {item.thanks && <blockquote className="mt-2 text-sm italic [overflow-wrap:anywhere] text-muted">“{item.thanks}”</blockquote>}
      </div>
      <p className="mt-4 text-sm font-semibold [overflow-wrap:anywhere]">{item.requester} · {item.department}</p>
      <p className="mt-1 text-sm text-muted">{item.approved && dateLabel(item.approved, lang)} · {categories[item.category].credits} {tr(lang, 'activity credits', 'หน่วยกิตกิจกรรม')}</p>
      <p className="mt-3 break-all text-sm font-bold">{tr(lang, 'Verification ID', 'รหัสตรวจสอบ')}: {certificateId(item.id)}</p>
      <p className="mt-1 text-sm text-muted">{tr(lang, 'Demo certificate · Verifiable in this session only', 'เกียรติบัตรตัวอย่าง · ตรวจสอบได้ในเซสชันนี้เท่านั้น')}</p>
    </div>
    {printable && <button type="button" onClick={() => window.print()} className={`${navyButton} mt-4 w-full print:hidden`}><Icon name="print"/>{tr(lang, 'Print / Save as PDF', 'พิมพ์ / บันทึกเป็น PDF')}</button>}
  </>
}

function VerifyForm({ requests, onView, lang }: { requests: Request[]; onView: (id: string) => void; lang: Lang }) {
  const [id, setId] = useState('')
  const [result, setResult] = useState<{ item?: Request }>()
  return <form className="space-y-4" onSubmit={e => { e.preventDefault(); setResult({ item: requests.find(item => item.status === 'Completed' && certificateId(item.id) === id.trim().toUpperCase()) }) }}>
    <p className="text-sm text-muted">{tr(lang, 'Look up a demo certificate issued in this session.', 'ค้นหาเกียรติบัตรตัวอย่างที่ออกในเซสชันนี้')}</p>
    <label className="block space-y-1 text-sm font-semibold">{tr(lang, 'Verification ID', 'รหัสตรวจสอบ')}<input className={field} value={id} onChange={e => { setId(e.target.value); setResult(undefined) }} placeholder="KBU-DTI-006" required/></label>
    <button type="submit" className={navyButton}><Icon name="search"/>{tr(lang, 'Look up certificate', 'ค้นหาเกียรติบัตร')}</button>
    <div aria-live="polite">{result && (result.item ? <div className="rounded-lg bg-[#eaf5ef] p-3 text-sm text-[#205e44]"><strong>{tr(lang, 'Certificate found', 'พบเกียรติบัตร')}</strong><p>{result.item.assignee} · {result.item.title}</p><button type="button" className={`${secondary} mt-2`} onClick={() => result.item && onView(result.item.id)}>{tr(lang, 'View certificate', 'ดูเกียรติบัตร')}</button></div> : <p className="text-sm text-[#883226]">{tr(lang, 'No approved certificate matches that ID in this session.', 'ไม่พบเกียรติบัตรที่ตรงกับรหัสนี้ในเซสชันปัจจุบัน')}</p>)}</div>
  </form>
}

export default function App() {
  const [requests, setRequests] = useState(seeded)
  const [lang, setLang] = useState<Lang>('en')
  const [view, setView] = useState<View>('requester')
  const [category, setCategory] = useState(-1)
  const [portfolioId, setPortfolioId] = useState('006')
  const [modal, setModal] = useState<Modal | null>(null)
  const [message, setMessage] = useState('')
  const [isFullScreen, setIsFullScreen] = useState(() => Boolean(document.fullscreenElement))
  const [fullScreenError, setFullScreenError] = useState(false)
  const t = (en: string, th: string) => tr(lang, en, th)
  const mine = requests.filter(entry => entry.mine)
  const open = requests.filter(entry => entry.status === 'Open')
  const visible = open.filter(entry => category === -1 || entry.category === category)
  const active = requests.filter(entry => entry.assignee === student && (entry.status === 'In Progress' || entry.status === 'Pending Review'))
  const completed = requests.filter(entry => entry.status === 'Completed' && entry.assignee === student).sort((a, b) => (b.approved ?? '').localeCompare(a.approved ?? ''))
  const credits = completed.reduce((total, entry) => total + categories[entry.category].credits, 0)
  const skills = [...new Set(completed.flatMap(entry => [...categories[entry.category].skills]))]
  const featured = completed.find(entry => entry.id === portfolioId) ?? completed[0]
  const modalItem = modal && 'id' in modal ? requests.find(entry => entry.id === modal.id) : undefined
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => {
    const syncFullScreen = () => setIsFullScreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', syncFullScreen)
    return () => document.removeEventListener('fullscreenchange', syncFullScreen)
  }, [])

  async function toggleFullScreen() {
    setFullScreenError(false)
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setFullScreenError(true)
    }
  }

  function navigate(next: View) { setView(next); setMessage('') }
  function update(id: string, fields: Partial<Request>, notice: string) {
    setRequests(items => items.map(entry => entry.id === id ? { ...entry, ...fields } : entry))
    setMessage(notice)
  }
  function submitResponse(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!modalItem || !modal) return
    const text = String(new FormData(e.currentTarget).get('response') ?? '').trim()
    if (!text) return
    if (modal.kind === 'approve' && modalItem.mine && modalItem.status === 'Pending Review') {
      update(modalItem.id, { status: 'Completed', thanks: text, approved: dateIn(0) }, t('Certificate issued and activity credits added.', 'ออกเกียรติบัตรและเพิ่มหน่วยกิตแล้ว'))
      setPortfolioId(modalItem.id)
      setModal({ kind: 'certificate', id: modalItem.id })
    } else if (modal.kind === 'deliver' && modalItem.assignee === student && modalItem.status === 'In Progress') {
      update(modalItem.id, { status: 'Pending Review', delivery: text }, t('Delivery submitted for requester review.', 'ส่งงานให้ผู้ขอตรวจรับแล้ว'))
      setModal(null)
    }
  }
  function requestCard(entry: Request, action?: ReactNode, helper = false) {
    return <RequestCard key={entry.id} item={entry} lang={lang} helper={helper} onReport={() => setModal({ kind: 'report', id: entry.id })}>{action}</RequestCard>
  }
  const titles = {
    requester: [t('Requester workspace', 'พื้นที่ผู้ขอรับบริการ'), t('Get digital support from DTI students on either KBU campus.', 'ขอรับบริการดิจิทัลจากนักศึกษา DTI ได้ทั้งสองวิทยาเขต')],
    student: [t('DTI student workspace', 'พื้นที่นักศึกษา DTI'), t('Support the campus community and earn activity credits for approved work.', 'ช่วยเหลือชุมชนมหาวิทยาลัยและรับหน่วยกิตเมื่องานได้รับอนุมัติ')],
    portfolio: [t('DTI service portfolio', 'พอร์ตโฟลิโอการให้บริการ DTI'), t('Browse approved projects, campus endorsements, and demo certificates.', 'ดูงานที่อนุมัติแล้ว คำชื่นชม และเกียรติบัตรตัวอย่าง')],
  }
  const modalTitles = {
    approve: t('Review DTI Student Delivery', 'ตรวจรับงานนักศึกษา DTI'), deliver: t('Submit Your Delivery', 'ส่งมอบงาน'),
    certificate: t('Appreciation Certificate', 'เกียรติบัตรขอบคุณ'), verify: t('Verify a Certificate', 'ตรวจสอบเกียรติบัตร'), report: t('Report This Request', 'รายงานคำขอนี้'),
  }
  const deliveryLink = modalItem?.delivery ? webLink(modalItem.delivery) : undefined

  return <>
    <div className="min-h-screen print:hidden">
      <header className="border-b border-line bg-white">
        <div className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Crest className="size-12 sm:size-13"/>
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><span className="text-xl font-extrabold tracking-tight text-navy">KBU TechCare</span><Pill tone="bg-[#fff4de] text-[#784c15] ring-[#f1dfb7]"><span aria-hidden="true" className="size-1.5 rounded-full bg-[#cf8828]"/>{t('Demo Preview', 'โหมดสาธิต')}</Pill></div><p className="mt-0.5 text-sm leading-snug text-muted">{t('DTI Student Digital Service Desk', 'ศูนย์บริการดิจิทัลโดยนักศึกษา DTI')}</p></div>
          </div>
          <nav aria-label={t('Workspace navigation', 'เมนูพื้นที่ทำงาน')} className="order-last flex w-full flex-wrap items-center gap-1 rounded-2xl border border-line bg-[#f1f4f9] p-1 sm:w-auto xl:order-none">
            {nav.map(([id, en, th, icon]) => <button type="button" key={id} aria-current={view === id ? 'page' : undefined} onClick={() => navigate(id)} className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 text-center text-sm font-bold sm:flex-none sm:px-3 ${view !== id ? 'text-muted hover:bg-white hover:text-navy' : id === 'student' ? 'bg-brand-red text-white shadow-sm' : id === 'portfolio' ? 'bg-[#865511] text-white shadow-sm' : 'bg-navy text-white shadow-sm'}`}><Icon name={icon} size={17}/>{t(en, th)}{id === 'student' && <span className={`rounded-full px-1.5 text-xs ${view === id ? 'bg-white text-brand-red' : 'bg-[#fce7ed] text-brand-red'}`}>{open.length}</span>}</button>)}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => { setLang(lang === 'en' ? 'th' : 'en'); setMessage('') }} className={secondary} aria-label={t('Switch to Thai', 'เปลี่ยนเป็นภาษาอังกฤษ')}><Icon name="globe" size={17} className="text-brand-red"/><span>{lang === 'en' ? 'ไทย' : 'EN'}</span></button>
            {typeof document.documentElement.requestFullscreen === 'function' && <button type="button" onClick={toggleFullScreen} className={secondary} aria-label={isFullScreen ? t('Exit full screen', 'ออกจากโหมดเต็มหน้าจอ') : t('Enter full screen', 'เปิดโหมดเต็มหน้าจอ')} title={isFullScreen ? t('Exit full screen', 'ออกจากโหมดเต็มหน้าจอ') : t('Enter full screen', 'เปิดโหมดเต็มหน้าจอ')}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={isFullScreen ? 'M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6' : 'M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6'}/></svg>
            </button>}
          </div>
        </div>
      </header>
      <main className="w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div><h1 className="text-[clamp(1.65rem,3vw,2rem)] leading-tight font-extrabold tracking-[-.04em] text-navy">{titles[view][0]}</h1><p className="mt-1 text-sm leading-relaxed text-muted">{titles[view][1]}</p></div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted"><Icon name="pin" size={16} className="text-brand-red"/>{t('Pattanakarn & Romklao', 'พัฒนาการและร่มเกล้า')}</span>
        </div>
        <div role="status" className={message ? 'mb-4 rounded-xl border border-[#cce7d8] bg-[#e7f5ee] p-3 text-sm font-semibold text-[#205e44]' : 'sr-only'}>{message}</div>
        {fullScreenError && <p role="status" className="mb-4 rounded-xl border border-[#f1dfb7] bg-[#fff4de] p-3 text-sm text-[#784c15]">{t('Full screen is unavailable in this preview. Open the app in its own tab and try again.', 'โหมดเต็มหน้าจอไม่พร้อมใช้งานในตัวอย่างนี้ เปิดแอปในแท็บใหม่แล้วลองอีกครั้ง')}</p>}
        {view === 'requester' && <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-7">
          <RequestForm lang={lang} onPublish={entry => { setRequests(items => [entry, ...items]); setMessage(t('Request published. Switch to DTI Student to accept it.', 'เผยแพร่คำขอแล้ว สลับไปที่นักศึกษา DTI เพื่อรับงาน')) }}/>
          <section className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-extrabold tracking-tight text-navy">{t('My Active & Submitted Requests', 'คำขอของฉันและรายการที่ส่งแล้ว')}</h2><Pill>{mine.length} {t('total', 'รายการ')}</Pill></div>
            {mine.map(entry => requestCard(entry, entry.status === 'Pending Review' ? <button type="button" onClick={() => setModal({ kind: 'approve', id: entry.id })} className={`${navyButton} w-full bg-linear-to-r from-navy to-[#234db5]`}><Icon name="award" className="text-[#ffd477]"/>{t('Review & Approve Delivery', 'ตรวจรับและอนุมัติงาน')}</button> : entry.status === 'Completed' ? <button type="button" onClick={() => setModal({ kind: 'certificate', id: entry.id })} className={`${secondary} w-full`}><Icon name="award"/>{t('View Issued Certificate', 'ดูเกียรติบัตรที่ออกแล้ว')}</button> : undefined))}
          </section>
        </div>}
        {view === 'student' && <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            {([
              [t('Active task slots', 'งานที่กำลังทำ'), `${active.length} / 2`, 'clock', 'bg-[#edf3ff] text-navy'],
              [t('Activity credits earned', 'หน่วยกิตที่ได้รับ'), credits, 'award', 'bg-[#fdeaf0] text-brand-red'],
              [t('Approved tasks', 'งานที่อนุมัติแล้ว'), completed.length, 'check', 'bg-[#eaf7ee] text-[#205e44]'],
            ] as const).map(([label, value, icon, tone]) => <div key={label} className={`${surface} flex items-center justify-between gap-3 p-4 sm:p-5`}><div><p className="text-sm font-semibold text-muted">{label}</p><p className="mt-1 text-2xl font-extrabold text-navy">{value}</p></div><span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}><Icon name={icon} size={22}/></span></div>)}
          </div>
          <section className="rounded-[22px] bg-linear-to-br from-navy to-[#203e84] p-4 text-white sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-extrabold"><Icon name="briefcase" className="text-[#ffd477]"/>{t('My Active DTI Tasks', 'งาน DTI ที่กำลังดำเนินการ')}</h2>
            <p className="mt-1 text-sm text-[#e1eaff]">{active.length >= 2 ? t('Both slots are in use. Tasks awaiting approval also count toward the limit.', 'ครบสองงานแล้ว งานที่รอตรวจรับจะนับรวมด้วย') : 'Nattapong Srisuk · DTI'}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2 text-ink">{active.map(entry => requestCard(entry, entry.status === 'In Progress' ? <button type="button" onClick={() => setModal({ kind: 'deliver', id: entry.id })} className={`${primary} w-full`}><Icon name="send"/>{t('Submit Delivery for Review', 'ส่งงานเพื่อตรวจรับ')}</button> : <p className="rounded-xl bg-[#fff4d9] p-3 text-sm font-semibold text-[#704911]">{t('Waiting for requester approval.', 'กำลังรอผู้ขออนุมัติ')}</p>, true))}</div>
            {!active.length && <p className="mt-2 text-sm text-[#e1eaff]">{t('Claim an open campus request to get started.', 'รับคำขอที่เปิดอยู่เพื่อเริ่มทำงาน')}</p>}
          </section>
          <section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-extrabold text-navy">{t('Open KBU Campus Requests', 'คำขอรับบริการใน KBU')}</h2><p className="mt-1 text-sm text-muted">{t('Browse tasks by support category.', 'เลือกดูงานตามหมวดหมู่บริการ')}</p></div><label className="block min-w-0 space-y-1 text-sm font-semibold text-muted">{t('Filter by category', 'กรองตามหมวดหมู่')}<select className={field} value={category} onChange={e => setCategory(Number(e.target.value))}><option value={-1}>{t('All categories', 'ทุกหมวดหมู่')} ({open.length})</option>{categories.map((entry, i) => <option key={entry.name} value={i}>{categoryLabel(lang, i)}</option>)}</select></label></div>
            {visible.length ? <div className="grid gap-4 md:grid-cols-2">{visible.map(entry => requestCard(entry, <button type="button" disabled={active.length >= 2} onClick={() => { if (active.length < 2) update(entry.id, { status: 'In Progress', assignee: student }, t('Task accepted. Find it under My Active DTI Tasks.', 'รับงานแล้ว ดูได้ในรายการงาน DTI ของฉัน')) }} className={`${navyButton} w-full`}><Icon name="check"/>{t('Accept Task', 'รับงานนี้')}</button>, true))}</div> : <p className={`${surface} p-5 text-sm text-muted`}>{t('No open requests match this category.', 'ไม่มีคำขอในหมวดหมู่นี้')}</p>}
          </section>
        </div>}
        {view === 'portfolio' && <div className="space-y-5">
          {featured && <section className={`${surface} overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-2 bg-navy px-5 py-3 text-white"><h2 className="flex items-center gap-2 font-bold"><Icon name="award" className="text-[#ffd477]"/>{t('KBU Digital Appreciation Certificate', 'เกียรติบัตรขอบคุณการให้บริการดิจิทัล KBU')}</h2><span className="font-mono text-sm [overflow-wrap:anywhere]">{certificateId(featured.id)}</span></div><div className="mx-auto max-w-4xl p-4 sm:p-6"><Certificate item={featured} lang={lang}/><div className="mt-4 flex flex-wrap justify-center gap-2"><button type="button" className={navyButton} onClick={() => setModal({ kind: 'certificate', id: featured.id })}><Icon name="print"/>{t('Open Printable Certificate', 'เปิดเกียรติบัตรสำหรับพิมพ์')}</button><button type="button" className={secondary} onClick={() => setModal({ kind: 'verify' })}><Icon name="shield"/>{t('Verify Certificate', 'ตรวจสอบเกียรติบัตร')}</button></div></div></section>}
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"><section className={`${surface} p-5`}><div className="flex items-center gap-3"><Avatar name={student} large/><div><h2 className="font-extrabold text-navy">Nattapong Srisuk</h2><p className="text-sm text-muted">{t('DTI Student Service Profile', 'โปรไฟล์การให้บริการนักศึกษา DTI')}</p></div></div><div className="mt-4 rounded-xl bg-[#f3f6fb] p-3"><label className="flex flex-wrap justify-between gap-2 text-sm font-bold text-navy" htmlFor="credit-progress">{t('Demo semester goal', 'เป้าหมายตัวอย่างประจำภาคเรียน')}<span className="text-brand-red">{credits} / 20</span></label><progress id="credit-progress" value={Math.min(credits, 20)} max={20} className="mt-2 block h-3 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-[#e0e7f3] [&::-webkit-progress-value]:bg-brand-red [&::-moz-progress-bar]:bg-brand-red"/></div><p className="mt-4 text-sm font-bold text-navy">{t('Skills from approved requests', 'ทักษะจากงานที่อนุมัติแล้ว')}</p><div className="mt-2 flex flex-wrap gap-2">{skills.map(skill => <Pill key={skill}>{skill}</Pill>)}</div></section>
            <section className={`${surface} space-y-3 p-5`}><h2 className="text-lg font-extrabold text-navy">{t('Campus Endorsements', 'คำชื่นชมจากมหาวิทยาลัย')}</h2>{completed.map(entry => <article className="rounded-xl border border-line bg-[#f7f9fc] p-3" key={entry.id}><p className="text-sm font-bold [overflow-wrap:anywhere] text-navy">{entry.title}</p>{entry.thanks && <blockquote className="mt-1 text-sm italic [overflow-wrap:anywhere] text-muted">“{entry.thanks}” · {entry.requester}</blockquote>}<button type="button" className={`${secondary} mt-2`} aria-pressed={featured?.id === entry.id} onClick={() => { setPortfolioId(entry.id); setModal({ kind: 'certificate', id: entry.id }) }}><Icon name="award" size={16}/>{t('View certificate', 'ดูเกียรติบัตร')}</button></article>)}</section>
          </div>
        </div>}
        <footer className="mt-6 border-t border-line pt-4 text-sm text-muted">{t('Hackathon demo · Sample KBU data · Changes reset on refresh', 'โหมดสาธิต · ข้อมูลจำลอง KBU · การเปลี่ยนแปลงจะหายไปเมื่อรีเฟรช')}</footer>
      </main>
    </div>
    {modal && <ModalShell key={`${modal.kind}-${'id' in modal ? modal.id : ''}`} onClose={() => setModal(null)} certificate={modal.kind === 'certificate'} title={modalTitles[modal.kind]}>
      {(modal.kind === 'approve' || modal.kind === 'deliver') && modalItem && <form onSubmit={submitResponse} className="space-y-4">
        <div className="space-y-2 rounded-xl border border-line bg-[#f7f9fc] p-3 text-sm [overflow-wrap:anywhere] text-muted"><p className="font-bold text-navy">{modalItem.title}</p>{modal.kind === 'approve' && <><p>{t('Delivered by', 'ส่งงานโดย')} {modalItem.assignee}</p>{deliveryLink ? <a className="inline-flex min-h-11 items-center gap-2 font-semibold text-navy underline" href={deliveryLink} target="_blank" rel="noreferrer"><Icon name="external" size={16}/>{t('Open deliverable', 'เปิดลิงก์งาน')}</a> : <p>{modalItem.delivery}</p>}</>}</div>
        <label className="block space-y-1 text-sm font-semibold">{modal.kind === 'approve' ? t('Thank-you endorsement', 'ข้อความขอบคุณ') : t('Deliverable link or handover note', 'ลิงก์ส่งงานหรือหมายเหตุ')}<textarea name="response" rows={3} maxLength={600} required className={field}/></label>
        <button className={`${primary} w-full`} type="submit"><Icon name={modal.kind === 'approve' ? 'award' : 'send'}/>{modal.kind === 'approve' ? t('Approve & Issue Certificate', 'อนุมัติและออกเกียรติบัตร') : t('Submit for Review', 'ส่งเพื่อตรวจรับ')}</button>
      </form>}
      {modal.kind === 'certificate' && modalItem && <Certificate item={modalItem} lang={lang} printable/>}
      {modal.kind === 'verify' && <VerifyForm requests={requests} lang={lang} onView={id => setModal({ kind: 'certificate', id })}/>}
      {modal.kind === 'report' && modalItem && <div className="space-y-4"><p className="text-sm leading-relaxed text-muted">{t('Flag coursework or requests outside campus support. The flag stays in this demo session; no notification is sent.', 'รายงานงานที่มีคะแนนหรืองานนอกขอบเขตบริการ ระบบจะบันทึกไว้ในเซสชันนี้โดยไม่ส่งการแจ้งเตือน')}</p><button type="button" className={`${primary} w-full`} onClick={() => { update(modalItem.id, { flagged: true }, t('Request flagged in this session.', 'รายงานคำขอในเซสชันนี้แล้ว')); setModal(null) }}><Icon name="flag"/>{t('Flag Request', 'รายงานคำขอ')}</button></div>}
    </ModalShell>}
  </>
}
