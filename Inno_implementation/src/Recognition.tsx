import { useEffect, useState } from 'react'
import type { PortalProfile, Ticket, TimelineEvent, User } from '../shared/workflow'
import Icon, { type IconName } from './Icon'

type Translate = (english: string, thai: string) => string
type Contribution = { ticket: Ticket; approval: TimelineEvent }

const logo = new URL('./assets/kbu-logo.png', import.meta.url).href
const action = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold hover:bg-surface-muted'
const letterNumber = (id: string) => 'LET-' + id.toUpperCase()

function Letter({ contribution, formatDate, t }: {
  contribution: Contribution
  formatDate: (date: string) => string
  t: Translate
}) {
  const { ticket, approval } = contribution

  return <article className="appreciation-document" aria-label={t('Letter of appreciation', 'จดหมายขอบคุณ')}>
    <img src={logo} alt="Kasem Bundit University" width={60} height={60} />
    <p className="letter-brand">KBU TechCare</p>
    <h2 className="font-display">{t('Letter of Appreciation', 'จดหมายขอบคุณ')}</h2>
    <p>{t('Presented to', 'มอบให้แก่')}</p>
    <p className="letter-recipient font-display">{ticket.assignee}</p>
    <p>{t('In appreciation of your contribution to the campus project', 'เพื่อขอบคุณสำหรับการมีส่วนร่วมในโครงการ')}</p>
    <p className="letter-project">{ticket.title}</p>
    {approval.note && <blockquote>{approval.note}</blockquote>}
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
  view, user, profile, tickets, active, lettersHref, letterId, categoryLabel, formatDate, t, onEdit,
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
  onEdit: () => void
}) {
  const [printTarget, setPrintTarget] = useState<Contribution>()
  const [query, setQuery] = useState('')
  const contributions = tickets.flatMap((ticket) => {
    if (ticket.status !== 'Completed' || !ticket.assignee) return []
    const approval = ticket.history.find(({ type }) => type === 'approve')
    return approval ? [{ ticket, approval }] : []
  }).sort((a, b) => b.approval.at.localeCompare(a.approval.at))
  const selectedLetter = letterId ? contributions.find(({ ticket }) => ticket.id === letterId) : undefined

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
    const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase()
    const stats: [IconName, string, number, string?][] = [
      ['check', t('Completed projects', 'งานที่เสร็จสิ้น'), contributions.length],
      ['briefcase', t('Active projects', 'งานที่กำลังทำ'), active, '#/tech-student/my-projects'],
      ['award', t('Appreciation letters', 'จดหมายขอบคุณ'), contributions.length, lettersHref],
      ['grid', t('Assigned projects', 'งานที่ได้รับมอบหมาย'), tickets.length + active, '#/tech-student/my-projects'],
    ]

    return <div className="space-y-6">
      <section className="portfolio-profile" aria-labelledby="profile-name">
        <div className="portfolio-cover"></div>
        <div className="portfolio-person">
          <div className="portfolio-avatar" aria-hidden="true">{initials}</div>
          <div className="min-w-0 grow">
            {profile?.available && <p className="appreciation-badge">{t('Open to collaboration', 'พร้อมร่วมงาน')}</p>}
            <h2 id="profile-name" className="text-3xl font-semibold [overflow-wrap:anywhere]">{user.name}</h2>
            {profile?.bio && <p className="mt-1 whitespace-pre-line text-slate-700 [overflow-wrap:anywhere]">{profile.bio}</p>}
            <p className="mt-2 text-sm text-muted">{user.department}</p>
          </div>
          <button type="button" className={action} onClick={onEdit}>{t('Edit profile', 'แก้ไขโปรไฟล์')}</button>
        </div>
        {Boolean(profile?.skills.length) && <ul className="portfolio-skills">
          {profile?.skills.map((skill) => <li key={skill}>{skill}</li>)}
        </ul>}
      </section>
      {view === 'portfolio' && <>
        <dl className="recognition-stats">
          {stats.map(([icon, label, value, href]) => <div className="workspace-stat" key={icon}>
            <div className="workspace-stat-icon"><Icon name={icon} size={19} /></div>
            <div>
              <dt>{href ? <a className="hover:underline" href={href}>{label}</a> : label}</dt>
              <dd>{value}</dd>
            </div>
          </div>)}
        </dl>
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
        </section>
      </>}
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
