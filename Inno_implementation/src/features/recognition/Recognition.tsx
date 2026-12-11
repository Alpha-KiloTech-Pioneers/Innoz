import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { PortalProfile, Ticket, TimelineEvent, User } from '../../../shared/workflow'
import Icon, { type IconName } from '../../components/Icon'
import ProfilePhoto, { profilePhotoUrl } from '../../components/ProfilePhoto'

type Translate = (english: string, thai: string) => string
type Contribution = { ticket: Ticket; approval: TimelineEvent }

const logo = new URL('../../assets/kbu-logo.png', import.meta.url).href
const action = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold hover:bg-surface-muted'
const letterNumber = (id: string) => 'LET-' + id.toUpperCase()

function CertificateFrame() {
  return <span className="certificate-frame" aria-hidden="true">
    <span className="certificate-edge certificate-edge-top" />
    <span className="certificate-edge certificate-edge-right" />
    <span className="certificate-edge certificate-edge-bottom" />
    <span className="certificate-edge certificate-edge-left" />
    {['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((corner) => <span
      key={corner} className={`certificate-corner certificate-corner-${corner}`}>
      <span className="certificate-scroll" />
      <span className="certificate-leaf" />
    </span>)}
  </span>
}

function Laurel({ mirrored = false }: { mirrored?: boolean }) {
  return <span className={mirrored ? 'certificate-laurel certificate-laurel-right' : 'certificate-laurel'} aria-hidden="true">
    {[0, 1, 2, 3, 4, 5].map((leaf) => <span key={leaf} />)}
  </span>
}

function Letter({ contribution, formatDate, t }: {
  contribution: Contribution
  formatDate: (date: string) => string
  t: Translate
}) {
  const { ticket, approval } = contribution
  const longNames = (ticket.assignee?.length ?? 0) > 55 || approval.actor.length > 55
  const longDetails = (approval.note?.length ?? 0) > 350 || ticket.title.length > 85
  const printLayout = longNames ? 'long-names' : longDetails ? 'long-details' : undefined

  return <article className="appreciation-document" data-compact-print={printLayout}
    aria-label={t('Letter of appreciation', 'จดหมายขอบคุณ')}>
    <CertificateFrame />
    <header className="certificate-brand">
      <div className="certificate-crest">
        <Laurel />
        <img src={logo} alt="Kasem Bundit University" width={72} height={72} />
        <Laurel mirrored />
      </div>
      <p className="letter-brand">KBU TechCare</p>
    </header>
    <h2 className="font-display">{t('Letter of Appreciation', 'จดหมายขอบคุณ')}</h2>
    <p>{t('Presented to', 'มอบให้แก่')}</p>
    <p className="letter-recipient font-display">{ticket.assignee}</p>
    <p>{t('In appreciation of your contribution to the campus project', 'เพื่อขอบคุณสำหรับการมีส่วนร่วมในโครงการ')}</p>
    <p className="letter-project">{ticket.title}</p>
    {approval.note && <blockquote>{approval.note}</blockquote>}
    <div className="certificate-divider" aria-hidden="true"><span /></div>
    <footer className="letter-footer">
      <div>
        <p>{t('Approved by', 'อนุมัติโดย')}</p>
        <strong>{approval.actor}</strong>
      </div>
      <div>
        <p>{t('Approval date', 'วันที่อนุมัติ')}</p>
        <time dateTime={approval.at}>{formatDate(approval.at)}</time>
      </div>
    </footer>
    <p className="letter-reference">{letterNumber(ticket.id)}</p>
  </article>
}

export default function Recognition({
  view, user, profile, tickets, active, lettersHref, letterId, categoryLabel, formatDate, t, roleLabel, onEdit, editor,
}: {
  view: 'portfolio' | 'profile' | 'letters'
  user: User
  profile?: PortalProfile
  tickets: Ticket[]
  active: number
  lettersHref: string
  letterId?: string
  categoryLabel: (category: number) => string
  formatDate: (date: string) => string
  t: Translate
  roleLabel: string
  onEdit: (focus: 'details' | 'photo') => void
  editor?: ReactNode
}) {
  const [printTarget, setPrintTarget] = useState<Contribution>()
  const [query, setQuery] = useState('')
  const [previewing, setPreviewing] = useState(false)
  const editButton = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(false)
  const editing = Boolean(editor)
  const contributions = tickets.flatMap((ticket) => {
    if (ticket.status !== 'Completed' || !ticket.assignee) return []
    const approval = ticket.history.find(({ type }) => type === 'approve')
    return approval ? [{ ticket, approval }] : []
  }).sort((a, b) => b.approval.at.localeCompare(a.approval.at))
  const selectedLetter = letterId ? contributions.find(({ ticket }) => ticket.id === letterId) : undefined

  useEffect(() => {
    if (!editing && wasEditing.current) editButton.current?.focus({ preventScroll: true })
    wasEditing.current = editing
  }, [editing])

  useEffect(() => {
    if (!printTarget) return
    // Keep the selected letter mounted until the browser closes its print preview.
    const finish = () => setPrintTarget(undefined)
    window.addEventListener('afterprint', finish, { once: true })
    const timer = window.setTimeout(() => window.print(), 0)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('afterprint', finish)
    }
  }, [printTarget])

  if (view !== 'letters') {
    const stats: [IconName, string, number, string, string][] = view === 'portfolio' ? [
      ['briefcase', t('Active projects', 'งานที่กำลังทำ'), active, '#/tech-student/my-projects', 'neutral'],
      ['check', t('Completed projects', 'งานที่เสร็จสิ้น'), tickets.filter(({ status }) => status === 'Completed').length, '#/tech-student/my-projects', 'success'],
      ['award', t('Appreciation letters', 'จดหมายขอบคุณ'), contributions.length, lettersHref, 'review'],
      ['grid', t('Assigned projects', 'งานที่ได้รับมอบหมาย'), tickets.length + active, '#/tech-student/my-projects', 'neutral'],
    ] : [
      ['briefcase', t('Total requests', 'คำขอทั้งหมด'), tickets.length, '#/requester/my-requests', 'neutral'],
      ['clock', t('Pending reviews', 'รอตรวจรับ'), tickets.filter(({ status }) => status === 'Pending Review').length, '#/requester/pending-reviews', 'review'],
      ['check', t('Completed', 'เสร็จสิ้น'), tickets.filter(({ status }) => status === 'Completed').length, '#/requester/completed', 'success'],
    ]
    const skills = profile?.skills ?? []

    return <div className="profile-page">
      <section className="portfolio-profile" aria-labelledby="profile-name">
        <div className="portfolio-cover"></div>
        <div className="portfolio-person">
          <div className="profile-avatar-wrap">
            <ProfilePhoto name={user.name} src={profilePhotoUrl(profile?.photoVersion)} className="portfolio-avatar" />
            {!previewing && !editing && <button type="button" className="profile-avatar-action"
              aria-label={t('Edit profile photo', 'แก้ไขรูปโปรไฟล์')} onClick={() => onEdit('photo')}>
              <Icon name="camera" size={15} />
            </button>}
          </div>
          <div className="min-w-0">
            {profile?.available && <p className="appreciation-badge">{t('Open to collaboration', 'พร้อมร่วมงาน')}</p>}
            <h2 id="profile-name" className="profile-name">{user.name}</h2>
            <p className="profile-department">{user.department}</p>
          </div>
          <div className="profile-actions">
            {!editing && !previewing && <button type="button" className={action} ref={editButton} onClick={() => onEdit('details')}>
              <Icon name="edit" size={16} />{t('Edit profile', 'แก้ไขโปรไฟล์')}
            </button>}
            {!editing && <button type="button" className={action} onClick={() => setPreviewing((value) => !value)}>
              <Icon name={previewing ? 'left' : 'eye'} size={16} />
              {previewing ? t('Back to profile', 'กลับไปที่โปรไฟล์') : t('Preview profile', 'ดูตัวอย่างโปรไฟล์')}
            </button>}
          </div>
        </div>
      </section>
      <div className={previewing ? 'profile-sections profile-sections-preview' : 'profile-sections'}>
        <section className="profile-panel" aria-labelledby="profile-information">
          <h2 id="profile-information" className="profile-panel-title"><Icon name="user" size={19} />
            {previewing ? t('About', 'เกี่ยวกับ') : t('Personal & academic information', 'ข้อมูลส่วนตัวและหน่วยงาน')}
          </h2>
          {editor || <>
            {!previewing && <dl className="profile-information-grid">
              <div><dt>{t('Display name', 'ชื่อที่แสดง')}</dt><dd>{user.name}</dd></div>
              <div><dt>{t('Role', 'บทบาท')}</dt><dd>{roleLabel}</dd></div>
              <div><dt>{t('Department or faculty', 'หน่วยงานหรือคณะ')}</dt><dd>{user.department}</dd></div>
            </dl>}
            <div className={previewing ? '' : 'profile-bio'}>
              {!previewing && <h3 className="text-sm font-semibold">{t('Bio', 'ประวัติย่อ')}</h3>}
              <p className="text-sm leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">
                {profile?.bio || t('No bio added yet.', 'ยังไม่ได้เพิ่มประวัติย่อ')}
              </p>
            </div>
            {skills.length > 0 && <div className="mt-4">
              <h3 className="mb-2 text-sm font-semibold">{t('Skills', 'ทักษะ')}</h3>
              <ul className="portfolio-skills">{skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
            </div>}
          </>}
        </section>
        {!previewing && <section className="profile-panel" aria-labelledby="profile-activity">
          <h2 id="profile-activity" className="profile-panel-title"><Icon name="chart" size={19} />
            {view === 'portfolio' ? t('Project activity', 'กิจกรรมโครงการ') : t('Service desk activity', 'กิจกรรมการขอรับบริการ')}
          </h2>
          <dl className="profile-activity-list">
            {stats.map(([icon, label, value, href, tone]) => <div className="profile-metric" data-tone={tone} key={icon}>
              <Icon name={icon} size={17} />
              <dt><a href={href}>{label}</a></dt>
              <dd>{value}</dd>
            </div>)}
          </dl>
        </section>}
      </div>
      {view === 'portfolio' && !previewing &&
        <section id="contributions" className="space-y-3" aria-labelledby="contribution-title">
          <h2 id="contribution-title" className="text-xl font-semibold">{t('Verified contributions', 'ผลงานที่ผ่านการรับรอง')}</h2>
          {contributions.length ? <div className="recognition-grid">
            {contributions.map(({ ticket, approval }) => <article className="contribution-card" key={ticket.id}>
              <div className="contribution-cover">
                <Icon name="award" size={34} />
                <span className="appreciation-badge">{t('Completed', 'เสร็จสิ้น')}</span>
              </div>
              <p className="mt-4 text-xs font-semibold text-brand-text">{categoryLabel(ticket.category)}</p>
              <h3 className="mt-2 text-lg font-semibold [overflow-wrap:anywhere]">{ticket.title}</h3>
              <p className="mt-1 text-sm text-muted">{approval.actor} · <time dateTime={approval.at}>{formatDate(approval.at)}</time></p>
              <a className={action + ' mt-4'} href={lettersHref + '/' + ticket.id}>{t('View letter', 'ดูจดหมาย')}</a>
            </article>)}
          </div> : <p className="empty-state">{t('Projects will appear here when the requester approves your work.', 'โครงการจะแสดงที่นี่เมื่อผู้ขออนุมัติงานของคุณ')}</p>}
        </section>}
    </div>
  }

  const matches = contributions.filter(({ ticket, approval }) => [
    ticket.title, ticket.assignee, approval.actor, letterNumber(ticket.id),
  ].some((value) => value?.toLowerCase().includes(query.trim().toLowerCase())))

  return <>
    {letterId ? <div className="letter-detail space-y-4">
      <div className="letter-toolbar flex flex-wrap gap-2">
        <a className={action} href={lettersHref}><Icon name="left" size={16} />
          {user.role === 'staff' ? t('Back to completed requests', 'กลับไปยังคำขอที่เสร็จสิ้น') : t('Back to letters', 'กลับไปยังรายการจดหมาย')}
        </a>
        {selectedLetter && <button type="button" className={action} onClick={() => setPrintTarget(selectedLetter)}>
          <Icon name="print" size={16} />{t('Print or save as PDF', 'พิมพ์หรือบันทึกเป็น PDF')}
        </button>}
      </div>
      {selectedLetter ? <Letter contribution={selectedLetter} formatDate={formatDate} t={t} />
        : <p className="empty-state">{t('This letter is unavailable to your account.', 'บัญชีของคุณไม่สามารถดูจดหมายนี้ได้')}</p>}
    </div> : <>
      {user.role === 'admin' && <label className="mb-4 block max-w-md space-y-1 text-sm font-semibold text-muted">
        {t('Find a letter', 'ค้นหาจดหมาย')}
        <input className="block min-h-11 w-full rounded-lg border border-line bg-white px-3" type="search"
          value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder={t('Project, recipient, or letter ID', 'โครงการ ผู้รับ หรือรหัสจดหมาย')} />
      </label>}
      {matches.length ? <div className="recognition-grid">
        {matches.map((contribution) => {
          const { ticket, approval } = contribution
          return <article className="letter-card" key={ticket.id}>
            <div className="letter-thumbnail" aria-hidden="true">
              <CertificateFrame />
              <img src={logo} alt="" width={34} height={34} />
              <p className="font-display">{t('Letter of Appreciation', 'จดหมายขอบคุณ')}</p>
              <strong>{ticket.title}</strong>
              <small>KBU TechCare</small>
            </div>
            <div className="min-w-0">
              <span className="appreciation-badge">{t('Issued', 'ออกแล้ว')}</span>
              <h2 className="mt-3 text-lg font-semibold [overflow-wrap:anywhere]">{ticket.title}</h2>
              {user.role === 'admin' && <p className="mt-1 text-sm">{ticket.assignee}</p>}
              <p className="mt-1 text-sm text-muted">{t('Issued by', 'ออกโดย')} {approval.actor}</p>
              <time className="mt-1 block text-sm text-muted" dateTime={approval.at}>{formatDate(approval.at)}</time>
              <p className="mt-1 text-xs text-muted [overflow-wrap:anywhere]">{letterNumber(ticket.id)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a className={action} href={lettersHref + '/' + ticket.id}>{t('View letter', 'ดูจดหมาย')}</a>
                <button type="button" className={action} onClick={() => setPrintTarget(contribution)}>{t('Print or save as PDF', 'พิมพ์หรือบันทึกเป็น PDF')}</button>
              </div>
            </div>
          </article>
        })}
      </div> : <p className="empty-state">{query.trim()
        ? t('No letters match your search.', 'ไม่พบจดหมายที่ตรงกับการค้นหา')
        : t('Letters appear after a requester approves the completed project.', 'จดหมายจะแสดงเมื่อผู้ขออนุมัติโครงการที่เสร็จสมบูรณ์')}</p>}
    </>}
    {printTarget && <div id="print-appreciation"><Letter contribution={printTarget} formatDate={formatDate} t={t} /></div>}
  </>
}
