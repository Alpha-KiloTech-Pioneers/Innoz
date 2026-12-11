import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";

type Role = "tech" | "non-tech" | "admin";
type Status = "Open" | "In Progress" | "Submitted" | "Revision Requested" | "Approved";
type IconName =
  | "home" | "search" | "grid" | "briefcase" | "award" | "user" | "plus" | "clock"
  | "calendar" | "arrow" | "check" | "file" | "users" | "settings" | "logout"
  | "menu" | "bell" | "chevron" | "upload" | "eye" | "filter" | "shield" | "book";

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  outcome: string;
  requirements: string;
  requester: string;
  requesterFaculty: string;
  tech?: string;
  deadline: string;
  published: string;
  status: Status;
  skills: string[];
  submissionUrl?: string;
  submissionNotes?: string;
  submittedAt?: string;
  approvedAt?: string;
  appreciation?: string;
  public: boolean;
}

const seededProjects: Project[] = [
  { id: "KBU-1042", title: "Digital Classroom Game", category: "Game Development", description: "Transform a physical classroom activity into an interactive browser-based learning game.", outcome: "A polished, working browser game for classroom computers.", requirements: "Question rounds, timer, score board and mobile-friendly controls.", requester: "Pimchanok R.", requesterFaculty: "Faculty of Tourism", tech: "Maya K.", deadline: "2026-06-18", published: "2026-05-20", status: "In Progress", skills: ["JavaScript", "Game Design"], public: true },
  { id: "KBU-1038", title: "Digital QR Menu", category: "Web Development", description: "Create a mobile-friendly restaurant menu that can be accessed using a QR code.", outcome: "A responsive menu website.", requirements: "Category navigation, allergen labels and bilingual content.", requester: "Thanawat P.", requesterFaculty: "Business Administration", tech: "Nattapon S.", deadline: "2026-06-10", published: "2026-05-16", status: "Submitted", skills: ["React", "Responsive Design"], submissionUrl: "https://example.com/qr-menu-demo", submissionNotes: "Responsive menu is ready with Thai and English content, category filters and accessibility checks.", submittedAt: "2026-06-06", public: true },
  { id: "KBU-1027", title: "Interactive Study Materials", category: "Educational Technology", description: "Transform traditional study materials into interactive digital content.", outcome: "An accessible interactive learning module.", requirements: "Five modules, quizzes and progress feedback.", requester: "Sasiprapa K.", requesterFaculty: "Faculty of Humanities", tech: "Nattapon S.", deadline: "2026-05-24", published: "2026-04-22", status: "Approved", skills: ["React", "Accessibility"], approvedAt: "2026-05-22", appreciation: "Thank you for turning our study materials into an engaging and accessible learning experience.", public: true },
  { id: "KBU-1051", title: "Campus Event Registration", category: "Web Development", description: "Build a simple registration interface for a campus sustainability event.", outcome: "A registration page with confirmation screen.", requirements: "Registration form, event details and confirmation state.", requester: "Narin C.", requesterFaculty: "Campus Activities", deadline: "2026-07-02", published: "2026-06-02", status: "Open", skills: ["HTML", "UI Design"], public: true },
  { id: "KBU-1048", title: "Student Club Promotional Poster", category: "Graphic Design", description: "Create a promotional poster for a student club activity.", outcome: "Print and social media poster formats.", requirements: "A3 print file and square digital format.", requester: "Warin T.", requesterFaculty: "Campus Activities", deadline: "2026-06-25", published: "2026-05-29", status: "Open", skills: ["Graphic Design", "Typography"], public: false },
];

const navByRole: Record<Role, { label: string; icon: IconName; path: string }[]> = {
  tech: [
    { label: "Home", icon: "home", path: "/tech/dashboard" }, { label: "Marketplace", icon: "grid", path: "/tech/marketplace" },
    { label: "My Projects", icon: "briefcase", path: "/tech/my-projects" }, { label: "Portfolio", icon: "award", path: "/tech/portfolio" },
    { label: "Letters", icon: "file", path: "/tech/letters" },
  ],
  "non-tech": [
    { label: "Community Feed", icon: "home", path: "/non-tech/dashboard" }, { label: "My Requests", icon: "briefcase", path: "/non-tech/requests" },
    { label: "Pending Reviews", icon: "check", path: "/non-tech/reviews/KBU-1038" }, { label: "Completed", icon: "award", path: "/non-tech/completed" },
    { label: "Profile", icon: "user", path: "/non-tech/profile" },
  ],
  admin: [
    { label: "Dashboard", icon: "home", path: "/admin/dashboard" }, { label: "Users", icon: "users", path: "/admin/users" },
    { label: "Projects", icon: "briefcase", path: "/admin/projects" }, { label: "Appreciation Letters", icon: "file", path: "/admin/letters" },
  ],
};

const iconPaths: Record<IconName, ReactNode> = {
  home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18"/></>,
  award: <><circle cx="12" cy="8" r="5"/><path d="m8.5 12-1 9 4.5-2 4.5 2-1-9"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.2 3.3-6 8-6s7.4 1.8 8 6"/></>,
  plus: <path d="M12 5v14M5 12h14"/>, clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
  arrow: <path d="m9 18 6-6-6-6"/>, check: <path d="m5 12 4 4L19 6"/>,
  file: <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></>,
  users: <><circle cx="9" cy="8" r="4"/><path d="M2 21c.5-4 2.8-6 7-6s6.5 2 7 6M16 5c3 0 4 1.5 4 3s-1 3-3 3M18 15c2.5.5 3.7 2.5 4 5"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></>,
  logout: <><path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10"/></>, menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  bell: <><path d="M6 10a6 6 0 0 1 12 0v5l2 2H4l2-2z"/><path d="M10 20h4"/></>,
  chevron: <path d="m8 10 4 4 4-4"/>, upload: <><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/></>,
  eye: <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12"/><circle cx="12" cy="12" r="2"/></>,
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8z"/>, shield: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-5"/></>,
  book: <><path d="M4 4h7c2 0 3 1 3 3v14c0-2-1-3-3-3H4z"/><path d="M20 4h-3c-2 0-3 1-3 3v14c0-2 1-3 3-3h3z"/></>,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>;
}

function Logo({ light = false }: { light?: boolean }) {
  return <div className={`logo ${light ? "logo-light" : ""}`} onClick={() => go("/")} role="button" tabIndex={0}>
    <span className="logo-mark"><i/><i/><i/></span>
    <span><b>KBU</b> Ecosystem<small>Connect · Create · Contribute</small></span>
  </div>;
}

function go(path: string) {
  history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function Button({ children, variant = "primary", icon, onClick, type = "button", disabled = false, full = false }: {
  children: ReactNode; variant?: "primary" | "secondary" | "ghost" | "dark"; icon?: IconName; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean; full?: boolean;
}) {
  return <button className={`btn btn-${variant} ${full ? "btn-full" : ""}`} onClick={onClick} type={type} disabled={disabled}>{icon && <Icon name={icon} size={17}/>}<span>{children}</span></button>;
}

function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: string }) {
  return <span className={`badge badge-${tone.toLowerCase().replaceAll(" ", "-")}`}>{children}</span>;
}

function StatusBadge({ status }: { status: Status }) {
  return <Badge tone={status}>{status === "Approved" ? "Completed" : status}</Badge>;
}

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  return <span className={`avatar avatar-${size}`}>{name.split(" ").map(n => n[0]).join("").slice(0, 2)}</span>;
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

function Search({ placeholder = "Search projects, skills and people" }: { placeholder?: string }) {
  return <div className="search"><Icon name="search" size={18}/><input aria-label={placeholder} placeholder={placeholder}/></div>;
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-title"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => { const id = setTimeout(onClose, 3200); return () => clearTimeout(id); }, [message]);
  return <div className="toast"><span><Icon name="check" size={16}/></span>{message}</div>;
}

function RoleSwitcher({ role, setRole }: { role: Role; setRole: (r: Role) => void }) {
  return <div className="role-switcher"><span>Prototype identity</span><div>{(["non-tech", "tech", "admin"] as Role[]).map(r =>
    <button key={r} className={role === r ? "active" : ""} onClick={() => setRole(r)}>{r === "non-tech" ? "Requester" : r === "tech" ? "Tech Student" : "Admin"}</button>
  )}</div></div>;
}

function PublicNav() {
  return <header className="public-nav"><Logo/><nav><button onClick={() => go("/")}>Home</button><button onClick={() => go("/showcase")}>Explore projects</button><button onClick={() => go("/showcase")}>Campus showcase</button><button onClick={() => go("/#about")}>About</button></nav><div className="nav-actions"><Button variant="ghost" onClick={() => go("/login")}>Sign in</Button><Button onClick={() => go("/register")}>Get started</Button></div></header>;
}

function AppShell({ role, setRole, children }: { role: Role; setRole: (r: Role) => void; children: ReactNode }) {
  const nav = navByRole[role];
  const path = location.pathname;
  return <div className={`app-shell shell-${role}`}>
    <aside className="app-sidebar">
      <Logo/>
      <div className="sidebar-label">{role === "admin" ? "Workspace" : "Navigation"}</div>
      <nav>{nav.map(item => <button key={item.path} className={path === item.path || (item.path.includes("projects") && path.startsWith(item.path)) ? "active" : ""} onClick={() => go(item.path)}><Icon name={item.icon}/><span>{item.label}</span>{item.label === "Pending Reviews" && <em>1</em>}</button>)}</nav>
      {role === "non-tech" && <Button icon="plus" full onClick={() => go("/non-tech/requests/new")}>Create request</Button>}
      <div className="sidebar-bottom"><button><Icon name="settings"/><span>Settings</span></button><button onClick={() => go("/")}><Icon name="logout"/><span>Sign out</span></button></div>
    </aside>
    <div className="app-main">
      <header className="app-header"><button className="mobile-logo" onClick={() => go("/")}><span className="logo-mark"><i/><i/><i/></span></button><Search/><div className="header-tools"><button className="icon-button"><Icon name="bell"/></button><div className="header-profile"><Avatar name={role === "tech" ? "Nattapon S." : role === "admin" ? "KBU Admin" : "Pimchanok R."} size="sm"/><span>{role === "tech" ? "Nattapon S." : role === "admin" ? "KBU Admin" : "Pimchanok R."}</span><Icon name="chevron" size={15}/></div></div></header>
      <RoleSwitcher role={role} setRole={setRole}/>
      <main className="content">{children}</main>
    </div>
    <nav className="mobile-bottom">{nav.slice(0, 4).map(item => <button className={path === item.path ? "active" : ""} onClick={() => go(item.path)} key={item.path}><Icon name={item.icon}/><span>{item.label.split(" ")[0]}</span></button>)}</nav>
  </div>;
}

function Landing() {
  const showcase = seededProjects.filter(p => p.public && p.status === "Approved");
  return <div className="public-page"><PublicNav/>
    <main>
      <section className="hero"><div className="hero-copy"><Badge tone="primary">Built by KBU students, for KBU</Badge><h1>Great ideas deserve to be <em>built.</em></h1><p>Connect with talented KBU students, transform campus ideas into digital solutions and build meaningful experience together.</p><div className="hero-actions"><Button onClick={() => go("/register")}>Get started <Icon name="arrow" size={17}/></Button><Button variant="secondary" onClick={() => go("/showcase")}>Explore projects</Button></div><div className="hero-proof"><div className="avatar-stack"><Avatar name="Nattapon S." size="sm"/><Avatar name="Alex T." size="sm"/><Avatar name="Maya K." size="sm"/></div><span><b>120+ students</b><small>creating campus impact</small></span></div></div>
        <div className="hero-visual"><img src="/assets/kbu-collaboration.png" alt="KBU students collaborating on a digital project"/><div className="floating-card fc-project"><span><Icon name="check" size={18}/></span><div><b>Project completed</b><small>Interactive study materials</small></div></div><div className="floating-card fc-skills"><small>Skills in action</small><div><Badge>React</Badge><Badge>UI Design</Badge></div></div></div>
      </section>
      <section className="impact"><div><small>Campus impact · illustrative data</small><h2>Collaboration that creates real outcomes.</h2></div>{[["48","Completed projects"],["120+","Student contributors"],["16","Open requests"],["42","Letters issued"]].map(([n,l]) => <div className="impact-stat" key={l}><strong>{n}</strong><span>{l}</span></div>)}</section>
      <section className="how" id="about"><div className="section-heading"><span className="eyebrow">A simple, accountable process</span><h2>From a campus need to a working solution.</h2></div><div className="steps">{[["01","Share your idea","Describe the challenge in plain language."],["02","Connect","A Tech Student accepts the project."],["03","Build together","Track progress and review the deliverable."],["04","Recognize","Approve the work and issue appreciation."]].map(([n,t,d]) => <Card key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></Card>)}</div></section>
      <section className="showcase-preview"><div className="section-heading row"><div><span className="eyebrow">Campus showcase</span><h2>Made possible through collaboration.</h2></div><Button variant="secondary" onClick={() => go("/showcase")}>View all projects</Button></div><div className="project-grid">{[...showcase, seededProjects[0], seededProjects[1]].slice(0,3).map((p,i) => <ShowcaseCard project={p} index={i} key={p.id}/>)}</div></section>
      <section className="cta"><div><span className="eyebrow">Your idea can be next</span><h2>Build something meaningful for campus.</h2><p>Whether you have a challenge to solve or skills to contribute, there is a place for you here.</p></div><Button variant="dark" onClick={() => go("/register")}>Join KBU Ecosystem <Icon name="arrow" size={17}/></Button></section>
    </main>
    <footer><Logo light/><p>Connecting ideas and technical talent across the KBU community.</p><div><button>Privacy</button><button>Terms of use</button><button>Contact</button></div><small>© 2026 KBU Ecosystem. Demonstration prototype.</small></footer>
  </div>;
}

function ShowcaseCard({ project, index = 0 }: { project: Project; index?: number }) {
  return <article className="showcase-card" onClick={() => go("/showcase")}><div className={`showcase-art art-${index % 3}`}><span><Icon name={index % 2 ? "grid" : "book"} size={38}/></span><StatusBadge status={project.status === "Approved" ? "Approved" : project.status}/></div><div><Badge tone="primary">{project.category}</Badge><h3>{project.title}</h3><p>{project.description}</p><span className="contributor">{project.tech ? `Built by ${project.tech}` : "Open campus project"}<Icon name="arrow" size={16}/></span></div></article>;
}

function Showcase() {
  const [query,setQuery] = useState("");
  const projects = seededProjects.filter(p => p.public && p.title.toLowerCase().includes(query.toLowerCase()));
  return <div className="public-page"><PublicNav/><main className="public-content"><PageTitle eyebrow="Campus showcase" title="Ideas brought to life." description="Explore approved digital projects created through KBU student collaboration."/><div className="filters"><Search placeholder="Search showcase"/><button className="filter-pill active">All projects</button><button className="filter-pill">Web</button><button className="filter-pill">Learning</button><button className="filter-pill">Games</button></div><input className="sr-only" value={query} onChange={e=>setQuery(e.target.value)}/><div className="project-grid">{projects.map((p,i)=><ShowcaseCard project={p} index={i} key={p.id}/>)}</div></main></div>;
}

function AuthPage({ register = false }: { register?: boolean }) {
  const [loading,setLoading] = useState(false);
  const submit = (e: FormEvent) => { e.preventDefault(); setLoading(true); setTimeout(()=>go(register ? "/non-tech/dashboard" : "/tech/dashboard"),700); };
  return <div className="auth-page"><div className="auth-brand"><Logo light/><div><span className="eyebrow">KBU student collaboration</span><h1>{register ? "Build your campus story." : "Talent meets opportunity."}</h1><p>Turn campus needs into practical digital solutions and verified experience.</p></div><div className="auth-quote"><Icon name="award"/><p>"A place where skills create real value for our community."</p></div></div><main className="auth-form"><button className="back-link" onClick={()=>go("/")}><span>←</span> Back to home</button><form onSubmit={submit}><div><span className="eyebrow">{register ? "Join the ecosystem" : "Welcome back"}</span><h2>{register ? "Create your account" : "Sign in to your account"}</h2><p>{register ? "Use your university information to get started." : "Continue contributing to your campus community."}</p></div>{register && <div className="role-cards"><label><input type="radio" name="role" defaultChecked/><span><Icon name="briefcase"/><b>Tech Student</b><small>Build projects and your portfolio.</small></span></label><label><input type="radio" name="role"/><span><Icon name="book"/><b>Non-Tech Student</b><small>Share ideas and get support.</small></span></label></div>}{register && <div className="form-row"><Field label="Full name"><input required placeholder="Your full name"/></Field><Field label="Student ID"><input required placeholder="e.g. 66123456"/></Field></div>}<Field label="University email"><input type="email" required placeholder="name@kbu.ac.th"/></Field>{register && <Field label="Faculty or department"><select defaultValue=""><option value="" disabled>Select your faculty</option><option>Faculty of Engineering</option><option>Business Administration</option><option>Faculty of Tourism</option></select></Field>}<Field label="Password"><input type="password" required placeholder="At least 8 characters"/></Field>{register && <Field label="Confirm password"><input type="password" required placeholder="Repeat your password"/></Field>}<div className="form-meta"><label><input type="checkbox" defaultChecked/> {register ? "I agree to the terms of use" : "Remember me"}</label>{!register && <button type="button">Forgot password?</button>}</div><Button type="submit" full disabled={loading}>{loading ? "Please wait…" : register ? "Create account" : "Sign in"}</Button><p className="form-switch">{register ? "Already have an account?" : "New to KBU Ecosystem?"} <button type="button" onClick={()=>go(register?"/login":"/register")}>{register ? "Sign in" : "Create account"}</button></p></form></main></div>;
}

function Metric({ icon, label, value, tone = "" }: { icon: IconName; label: string; value: string | number; tone?: string }) {
  return <Card className="metric"><span className={`metric-icon ${tone}`}><Icon name={icon}/></span><div><strong>{value}</strong><small>{label}</small></div></Card>;
}

function ProjectCard({ project, action, compact = false }: { project: Project; action?: () => void; compact?: boolean }) {
  return <Card className={`project-card ${compact ? "compact" : ""}`}><div className="project-card-top"><div><div className="meta-row"><Badge tone="primary">{project.category}</Badge><StatusBadge status={project.status}/></div><h3>{project.title}</h3><p>{project.description}</p></div><button className="icon-button"><span>•••</span></button></div><div className="skill-row">{project.skills.map(s=><Badge key={s}>{s}</Badge>)}</div><div className="project-footer"><div><span><Icon name="user" size={15}/>{project.requester}</span><span><Icon name="calendar" size={15}/>{prettyDate(project.deadline)}</span></div><Button variant="secondary" onClick={action || (()=>go(`/tech/projects/${project.id}`))}>View project <Icon name="arrow" size={15}/></Button></div></Card>;
}

const prettyDate = (date?: string) => date ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}) : "—";

function TechDashboard({ projects }: { projects: Project[] }) {
  const active = projects.filter(p=>p.tech==="Nattapon S." && p.status!=="Approved");
  const open = projects.filter(p=>p.status==="Open");
  const completed = projects.filter(p=>p.tech==="Nattapon S."&&p.status==="Approved");
  return <><PageTitle eyebrow="Tuesday, 9 June" title="Good morning, Nattapon." description="Discover opportunities, contribute your skills and build meaningful campus experience."/><div className="dashboard-grid"><div className="left-rail"><Card className="profile-card"><div className="profile-cover"/><Avatar name="Nattapon S." size="lg"/><h3>Nattapon S.</h3><p>Frontend developer creating thoughtful digital experiences.</p><small>Faculty of Engineering · 65124012</small><div className="skill-row"><Badge>React</Badge><Badge>TypeScript</Badge><Badge>UI Design</Badge></div><button onClick={()=>go("/tech/profile")}>View profile <Icon name="arrow" size={15}/></button></Card><Card className="mini-stats">{[["Accepted","4"],["Active",String(active.length)],["Completed",String(completed.length)],["Letters",String(completed.length)]].map(x=><div key={x[0]}><span>{x[0]}</span><strong>{x[1]}</strong></div>)}</Card></div><div className="main-feed"><SectionHeader title="Active projects" action="View all" onClick={()=>go("/tech/my-projects")}/>{active.length ? active.map(p=><ActiveProject key={p.id} p={p}/>) : <Empty icon="briefcase" title="No active projects yet" text="Explore the marketplace to find a project that fits your skills." action={()=>go("/tech/marketplace")}/>}<SectionHeader title="Recommended opportunities" action="Open marketplace" onClick={()=>go("/tech/marketplace")}/>{open.slice(0,2).map(p=><ProjectCard project={p} key={p.id}/>)}</div><div className="right-rail"><Card><SectionHeader title="Upcoming deadlines"/>{active.map(p=><div className="deadline-row" key={p.id}><span className="date-block"><b>{new Date(p.deadline).getDate()}</b><small>JUN</small></span><div><b>{p.title}</b><small>{p.status==="Submitted"?"Waiting for review":"Due soon"}</small></div></div>)}</Card><Card className="portfolio-summary"><span className="card-icon"><Icon name="award"/></span><h3>Your portfolio is growing</h3><p>{completed.length} verified contribution{completed.length===1?"":"s"} now showcase your applied skills.</p><Button variant="secondary" full onClick={()=>go("/tech/portfolio")}>View portfolio</Button></Card></div></div></>;
}

function SectionHeader({ title, action, onClick }: { title: string; action?: string; onClick?: () => void }) {
  return <div className="section-header"><h2>{title}</h2>{action&&<button onClick={onClick}>{action}<Icon name="arrow" size={15}/></button>}</div>;
}

function ActiveProject({ p }: { p: Project }) {
  return <Card className="active-project"><div className="project-accent"/><div><div className="meta-row"><StatusBadge status={p.status}/><span className="deadline-text"><Icon name="calendar" size={15}/>Due {prettyDate(p.deadline)}</span></div><h3>{p.title}</h3><p>Requested by {p.requester} · {p.category}</p><div className="next-action"><span><Icon name={p.status==="Submitted"?"clock":"upload"} size={18}/></span><div><small>Next action</small><b>{p.status==="Submitted"?"Wait for requester review":"Continue working on deliverables"}</b></div></div></div><Button onClick={()=>go(`/tech/workspace/${p.id}`)}>Open workspace</Button></Card>;
}

function Empty({ icon, title, text, action }: { icon: IconName; title: string; text: string; action?: ()=>void }) {
  return <Card className="empty"><span><Icon name={icon} size={28}/></span><h3>{title}</h3><p>{text}</p>{action&&<Button variant="secondary" onClick={action}>Explore projects</Button>}</Card>;
}

function Marketplace({ projects }: { projects: Project[] }) {
  const [query,setQuery]=useState(""); const [category,setCategory]=useState("All");
  const open=projects.filter(p=>p.status==="Open"&&p.title.toLowerCase().includes(query.toLowerCase())&&(category==="All"||p.category.includes(category)));
  return <><PageTitle eyebrow="Opportunity board" title="Project Marketplace" description="Find campus projects that match your skills and interests."/><div className="market-tools"><div className="search"><Icon name="search" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search project titles"/></div><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option><option>Web Development</option><option>Game Development</option><option>Graphic Design</option></select><Button variant="secondary" icon="filter">More filters</Button></div><div className="results-line"><span><b>{open.length}</b> open opportunities</span><select><option>Newest first</option><option>Nearest deadline</option></select></div>{open.length ? <div className="market-grid">{open.map(p=><ProjectCard project={p} key={p.id}/>)}</div>:<Empty icon="search" title="No projects match these filters" text="Try broadening your search or clearing a filter."/>}</>;
}

function ProjectDetails({ project, accept }: { project?: Project; accept: (id:string)=>void }) {
  if(!project) return <NotFound/>;
  return <><button className="breadcrumb" onClick={()=>go("/tech/marketplace")}>Marketplace <Icon name="arrow" size={14}/> Project details</button><div className="detail-layout"><div><Card className="detail-hero"><div className="meta-row"><Badge tone="primary">{project.category}</Badge><StatusBadge status={project.status}/></div><h1>{project.title}</h1><p>{project.description}</p><div className="requester-line"><Avatar name={project.requester}/><div><b>{project.requester}</b><small>{project.requesterFaculty} · Published {prettyDate(project.published)}</small></div></div></Card><DetailSection title="Project objective" text={project.outcome}/><DetailSection title="Requirements" text={project.requirements}/><DetailSection title="Expected deliverable" text={project.outcome}/><Card><SectionHeader title="Skills that will help"/><div className="skill-row">{project.skills.map(s=><Badge key={s}>{s}</Badge>)}</div></Card></div><aside><Card className="sticky-summary"><h3>Project summary</h3><div><span><Icon name="calendar"/>Deadline</span><b>{prettyDate(project.deadline)}</b></div><div><span><Icon name="briefcase"/>Status</span><StatusBadge status={project.status}/></div><div><span><Icon name="user"/>Requester</span><b>{project.requester}</b></div>{project.status==="Open"?<Button full onClick={()=>accept(project.id)}>Accept project</Button>:<Button full disabled>Already assigned</Button>}<small>By accepting, you commit to the agreed requirements and deadline.</small></Card></aside></div></>;
}

function DetailSection({title,text}:{title:string;text:string}){return <Card className="detail-section"><h2>{title}</h2><p>{text}</p></Card>}

function MyProjects({ projects }: { projects: Project[] }) {
  const [tab,setTab]=useState("All"); const mine=projects.filter(p=>p.tech==="Nattapon S.").filter(p=>tab==="All"||p.status===tab||(tab==="Completed"&&p.status==="Approved"));
  return <><PageTitle title="My Projects" description="Manage your active work, submissions and completed contributions."/><div className="tabs">{["All","In Progress","Submitted","Revision Requested","Completed"].map(t=><button className={tab===t?"active":""} onClick={()=>setTab(t)} key={t}>{t}</button>)}</div><div className="stack">{mine.map(p=><ProjectCard project={p} action={()=>go(`/tech/workspace/${p.id}`)} key={p.id}/>)}</div></>;
}

function Workspace({ project, submit }: { project?: Project; submit:(id:string,url:string,notes:string)=>void }) {
  const [url,setUrl]=useState(project?.submissionUrl||""); const [notes,setNotes]=useState(project?.submissionNotes||"");
  if(!project)return <NotFound/>;
  const canSubmit=project.status==="In Progress"||project.status==="Revision Requested";
  return <><button className="breadcrumb" onClick={()=>go("/tech/my-projects")}>My Projects <Icon name="arrow" size={14}/> Workspace</button><PageTitle eyebrow={project.category} title={project.title} description={`Requested by ${project.requester}`} action={<StatusBadge status={project.status}/>}/><Card className="timeline"><div className="timeline-line"/>{["Open","In Progress","Submitted","Approved"].map((s,i)=>{const idx=["Open","In Progress","Submitted","Approved"].indexOf(project.status==="Revision Requested"?"In Progress":project.status);return <div className={i<=idx?"done":""} key={s}><span>{i<idx?<Icon name="check" size={14}/>:i+1}</span><b>{s}</b></div>})}</Card><div className="workspace-grid"><div><div className="tabs static"><button className="active">Overview</button><button>Requirements</button><button>Deliverables</button><button>Activity</button></div><DetailSection title="Project overview" text={project.description}/><DetailSection title="Agreed requirements" text={project.requirements}/></div><aside><Card className="submission-card"><span className="card-icon"><Icon name={project.status==="Approved"?"award":"upload"}/></span><h2>{project.status==="Approved"?"Project completed":project.status==="Submitted"?"Submission received":"Submit your work"}</h2><p>{project.status==="Approved"?"Your approved work is now in your portfolio.":project.status==="Submitted"?"Waiting for requester review. You will be notified when they respond.":"Share the completed deliverable for requester review."}</p>{canSubmit&&<><Field label="Deliverable URL"><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://your-project.com"/></Field><Field label="Completion notes"><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Summarize what you completed…" rows={5}/></Field><Button full disabled={!url||!notes} onClick={()=>submit(project.id,url,notes)}>Submit for review</Button></>}{project.status==="Submitted"&&<div className="submitted-box"><span><Icon name="clock"/></span><div><b>Submitted {prettyDate(project.submittedAt)}</b><small>{project.submissionUrl}</small></div></div>}{project.status==="Approved"&&<><Button full onClick={()=>go(`/tech/letters/${project.id}`)}>View appreciation letter</Button><Button variant="secondary" full onClick={()=>go("/tech/portfolio")}>View portfolio entry</Button></>}</Card></aside></div></>;
}

function Portfolio({ projects }: { projects: Project[] }) {
  const complete=projects.filter(p=>p.tech==="Nattapon S."&&p.status==="Approved");
  return <><Card className="portfolio-hero"><div className="profile-cover"/><div className="portfolio-person"><Avatar name="Nattapon S." size="lg"/><div><Badge tone="success">Open to collaboration</Badge><h1>Nattapon S.</h1><p>Frontend developer focused on accessible, useful digital experiences.</p><small>Faculty of Engineering · Bangkok, Thailand</small></div><Button variant="secondary">Edit profile</Button></div><div className="skill-row"><Badge>React</Badge><Badge>TypeScript</Badge><Badge>Accessibility</Badge><Badge>UI Design</Badge></div></Card><div className="metrics-grid"><Metric icon="check" label="Completed projects" value={complete.length}/><Metric icon="briefcase" label="Active projects" value={projects.filter(p=>p.tech==="Nattapon S."&&p.status==="In Progress").length}/><Metric icon="award" label="Appreciation letters" value={complete.length}/><Metric icon="grid" label="Accepted projects" value={projects.filter(p=>p.tech==="Nattapon S.").length}/></div><SectionHeader title="Verified contributions"/>{complete.length?<div className="portfolio-grid">{complete.map(p=><Card className="portfolio-card" key={p.id}><div className="portfolio-card-art"><Icon name="book" size={32}/><StatusBadge status="Approved"/></div><Badge tone="primary">{p.category}</Badge><h3>{p.title}</h3><p>{p.description}</p><div className="skill-row">{p.skills.map(s=><Badge key={s}>{s}</Badge>)}</div><div className="project-footer"><span>Completed {prettyDate(p.approvedAt)}</span><button onClick={()=>go(`/tech/letters/${p.id}`)}>View letter <Icon name="arrow" size={15}/></button></div></Card>)}</div>:<Empty icon="award" title="Build your first portfolio achievement" text="Only requester-approved projects appear here."/>}</>;
}

function Letters({ projects }: { projects: Project[] }) {
  const complete=projects.filter(p=>p.tech==="Nattapon S."&&p.status==="Approved");
  return <><PageTitle title="Appreciation Letters" description="Your verified record of completed campus contributions."/><div className="letter-grid">{complete.map(p=><Card className="letter-card" key={p.id}><div className="letter-preview"><span className="logo-mark"><i/><i/><i/></span><small>LETTER OF APPRECIATION</small><b>{p.title}</b><span>KBU ECOSYSTEM</span></div><div><Badge tone="success">Issued</Badge><h3>{p.title}</h3><p>Issued by {p.requester}</p><small>{prettyDate(p.approvedAt)} · LET-{p.id}</small><div><Button variant="secondary" onClick={()=>go(`/tech/letters/${p.id}`)}>View letter</Button><Button variant="ghost">Download</Button></div></div></Card>)}</div></>;
}

function LetterDocument({ project }: { project?: Project }) {
  if(!project||project.status!=="Approved")return <NotFound/>;
  return <div className="letter-page"><div className="letter-actions"><Button variant="secondary" onClick={()=>go("/tech/letters")}>Back to letters</Button><div><Button variant="secondary" onClick={()=>window.print()}>Print letter</Button><Button onClick={()=>window.print()}>Download PDF</Button></div></div><article className="letter-document"><div className="letter-corner a"/><div className="letter-corner b"/><Logo/><span className="letter-overline">KBU ECOSYSTEM · RECORDED ENDORSEMENT</span><h1>Letter of <em>Appreciation</em></h1><p className="presented">This letter is presented to</p><h2>Nattapon S.</h2><div className="gold-line"/><p className="recognition">In appreciation of your valuable digital service contribution to the KBU community through the successful completion of the following project.</p><div className="letter-project"><small>COMPLETED PROJECT</small><h3>{project.title}</h3><span>{project.category}</span></div><blockquote>“{project.appreciation}”</blockquote><div className="letter-signatures"><div><span>{project.requester}</span><small>Project requester · {project.requesterFaculty}</small></div><div><span>{prettyDate(project.approvedAt)}</span><small>Approval date</small></div></div><footer><span>Student ID · 65124012</span><span>Letter ID · LET-{project.id}</span></footer><p className="disclaimer">This recorded appreciation recognizes a community contribution and is not an official university qualification.</p></article></div>;
}

function NonTechDashboard({ projects }: { projects: Project[] }) {
  const mine=projects.filter(p=>p.requester==="Pimchanok R."); const submitted=projects.filter(p=>p.status==="Submitted");
  return <><div className="community-header"><h1>Overview</h1><Button icon="plus" onClick={()=>go("/non-tech/requests/new")}>Create request</Button></div><div className="dashboard-grid community-grid"><div className="left-rail"><Card className="category-card"><h3>Explore categories</h3>{["All Projects","Web Development","Game Development","Design","Automation","Learning Materials","Multimedia"].map((c,i)=><button className={i===0?"active":""} key={c}><span className={`cat-dot c${i}`}/>{c}</button>)}</Card></div><div className="main-feed"><Card className="composer"><Avatar name="Pimchanok R."/><button onClick={()=>go("/non-tech/requests/new")}>What would you like to build?</button><div><span><Icon name="grid" size={17}/>Category</span><span><Icon name="calendar" size={17}/>Deadline</span><span><Icon name="upload" size={17}/>Reference</span></div></Card><div className="category-strip">{["All Projects","Web Development","Games","Design","Learning"].map((c,i)=><button className={i===0?"active":""} key={c}>{c}</button>)}</div>{projects.slice().reverse().map(p=><FeedCard project={p} key={p.id}/>)}</div><div className="right-rail"><Card><SectionHeader title="My request overview"/><div className="overview-list"><div><span>Open requests</span><b>{mine.filter(p=>p.status==="Open").length}</b></div><div><span>Active projects</span><b>{mine.filter(p=>p.status==="In Progress").length}</b></div><div><span>Completed</span><b>{mine.filter(p=>p.status==="Approved").length}</b></div></div></Card><Card><SectionHeader title="Pending reviews"/>{submitted.length?submitted.map(p=><div className="review-mini" key={p.id}><Avatar name={p.tech||"TS"} size="sm"/><div><b>{p.title}</b><small>Submitted by {p.tech}</small><button onClick={()=>go(`/non-tech/reviews/${p.id}`)}>Review submission</button></div></div>):<p className="muted">No requests are waiting for your review.</p>}</Card><Card><SectionHeader title="Campus contributions"/><p className="muted">Explore recently completed work from across KBU.</p><button className="text-link" onClick={()=>go("/showcase")}>Visit public showcase <Icon name="arrow" size={15}/></button></Card></div></div></>;
}

function FeedCard({project}:{project:Project}) { return <Card className="feed-card"><div className="feed-author"><Avatar name={project.requester}/><div><b>{project.requester}</b><small>{project.requesterFaculty} · {prettyDate(project.published)}</small></div><button>•••</button></div><h2>{project.title}</h2><p>{project.description}</p><div className="feed-art"><span><Icon name={project.category.includes("Game")?"grid":project.category.includes("Web")?"briefcase":"book"} size={35}/></span><small>{project.category}</small></div><div className="feed-details"><Badge tone="primary">{project.category}</Badge><StatusBadge status={project.status}/><span><Icon name="calendar" size={15}/>Due {prettyDate(project.deadline)}</span></div><Button variant="secondary" full onClick={()=>go(`/non-tech/requests/${project.id}`)}>View project details</Button></Card>}

function CreateRequest({ create }: { create:(p:Project)=>void }) {
  const [step,setStep]=useState(1); const [form,setForm]=useState({title:"",category:"Web Development",description:"",outcome:"",requirements:"",deadline:""});
  const update=(key:string,value:string)=>setForm({...form,[key]:value});
  const submit=(e:FormEvent)=>{e.preventDefault(); if(step<3){setStep(step+1);return;} create({id:`KBU-${1050+Math.floor(Math.random()*400)}`,title:form.title,category:form.category,description:form.description,outcome:form.outcome,requirements:form.requirements,requester:"Pimchanok R.",requesterFaculty:"Faculty of Tourism",deadline:form.deadline,published:new Date().toISOString().slice(0,10),status:"Open",skills:form.category.includes("Web")?["HTML","UI Design"]:["Creative Tools"],public:false});};
  return <><PageTitle eyebrow="New project request" title="Turn your idea into a clear brief." description="Use everyday language. A Tech Student will help with the technical details."/><div className="form-layout"><aside className="form-steps">{[["1","Basic idea"],["2","Requirements"],["3","Review & publish"]].map(([n,l],i)=><div className={step>=i+1?"active":""} key={n}><span>{step>i+1?<Icon name="check" size={14}/>:n}</span><div><b>{l}</b><small>{i===0?"What would you like to build?":i===1?"Describe the outcome":"Check everything is clear"}</small></div></div>)}</aside><form className="request-form" onSubmit={submit}><Card>{step===1&&<><div className="form-section-head"><span>01</span><div><h2>Tell us about your idea</h2><p>Start with the challenge and the result you hope to achieve.</p></div></div><Field label="Project title" hint="Keep it short and specific."><input required value={form.title} onChange={e=>update("title",e.target.value)} placeholder="e.g. Interactive classroom game"/></Field><Field label="Project category"><select value={form.category} onChange={e=>update("category",e.target.value)}><option>Web Development</option><option>Game Development</option><option>Graphic Design</option><option>Educational Technology</option><option>Automation</option></select></Field><Field label="What problem would you like to solve?"><textarea required value={form.description} onChange={e=>update("description",e.target.value)} rows={5} placeholder="We currently use a physical classroom game and would like a digital version…"/></Field><Field label="What should the finished result achieve?"><textarea required value={form.outcome} onChange={e=>update("outcome",e.target.value)} rows={4} placeholder="A working web-based game that opens on classroom computers."/></Field></>}{step===2&&<><div className="form-section-head"><span>02</span><div><h2>Requirements and timing</h2><p>Focus on what the solution needs to do, not how to build it.</p></div></div><Field label="Required features or content"><textarea required value={form.requirements} onChange={e=>update("requirements",e.target.value)} rows={7} placeholder="List the important features, information or content…"/></Field><Field label="Required completion deadline"><input required type="date" value={form.deadline} onChange={e=>update("deadline",e.target.value)}/></Field><div className="helper-box"><Icon name="book"/><div><b>Not sure what to ask for?</b><p>Describe the experience you want students to have. The Tech Student can help define implementation details after acceptance.</p></div></div></>}{step===3&&<><div className="form-section-head"><span>03</span><div><h2>Review your request</h2><p>Make sure a student can understand the challenge and expected outcome.</p></div></div><div className="review-block"><small>PROJECT TITLE</small><h3>{form.title}</h3><Badge tone="primary">{form.category}</Badge></div><div className="review-block"><small>PROBLEM</small><p>{form.description}</p></div><div className="review-block"><small>EXPECTED OUTCOME</small><p>{form.outcome}</p></div><div className="review-block"><small>REQUIREMENTS</small><p>{form.requirements}</p></div><div className="review-block"><small>DEADLINE</small><p>{prettyDate(form.deadline)}</p></div></>}<div className="form-actions">{step>1?<Button variant="secondary" onClick={()=>setStep(step-1)}>Back</Button>:<Button variant="ghost" onClick={()=>go("/non-tech/dashboard")}>Cancel</Button>}<Button type="submit">{step===3?"Publish request":"Continue"} <Icon name="arrow" size={16}/></Button></div></Card></form></div></>;
}

function Requests({projects}:{projects:Project[]}) {
  const mine=projects.filter(p=>p.requester==="Pimchanok R.");
  return <><PageTitle title="My Requests" description="Track every idea from publication through approval." action={<Button icon="plus" onClick={()=>go("/non-tech/requests/new")}>New request</Button>}/><div className="metrics-grid"><Metric icon="briefcase" label="Total requests" value={mine.length}/><Metric icon="grid" label="Open" value={mine.filter(p=>p.status==="Open").length}/><Metric icon="clock" label="In progress" value={mine.filter(p=>p.status==="In Progress").length}/><Metric icon="check" label="Awaiting review" value={mine.filter(p=>p.status==="Submitted").length}/></div><div className="tabs"><button className="active">All</button><button>Open</button><button>In Progress</button><button>Submitted</button><button>Completed</button></div><div className="stack">{mine.map(p=><ProjectCard project={p} action={()=>go(`/non-tech/requests/${p.id}`)} key={p.id}/>)}</div></>;
}

function RequestDetails({project}:{project?:Project}) {
  if(!project)return <NotFound/>;
  return <><button className="breadcrumb" onClick={()=>go("/non-tech/requests")}>My Requests <Icon name="arrow" size={14}/> Project details</button><PageTitle eyebrow={project.id} title={project.title} description={`Published ${prettyDate(project.published)}`} action={<StatusBadge status={project.status}/>}/><div className="detail-layout"><div><DetailSection title="Project description" text={project.description}/><DetailSection title="Expected outcome" text={project.outcome}/><DetailSection title="Requirements" text={project.requirements}/>{project.tech&&<Card><SectionHeader title="Assigned Tech Student"/><div className="requester-line"><Avatar name={project.tech}/><div><b>{project.tech}</b><small>Tech Student · Accepted project contributor</small></div></div></Card>}</div><aside><Card className="sticky-summary"><h3>Project progress</h3><div><span><Icon name="calendar"/>Deadline</span><b>{prettyDate(project.deadline)}</b></div><div><span><Icon name="briefcase"/>Status</span><StatusBadge status={project.status}/></div>{project.status==="Open"&&<div className="notice neutral"><Icon name="clock"/><p><b>Waiting for a Tech Student</b><small>Your request is visible in the marketplace.</small></p></div>}{project.status==="Submitted"&&<Button full onClick={()=>go(`/non-tech/reviews/${project.id}`)}>Review submission</Button>}{project.status==="Approved"&&<Button full onClick={()=>go(`/tech/letters/${project.id}`)}>View appreciation letter</Button>}</Card></aside></div></>;
}

function ReviewSubmission({project,approve}:{project?:Project;approve:(id:string,msg:string)=>void}) {
  const [message,setMessage]=useState("Thank you for applying your skills and care to create a solution that will benefit our campus community.");
  if(!project||!project.submissionUrl)return <NotFound/>;
  return <><PageTitle eyebrow="Submission review" title="Review the completed work" description="Check the deliverable against the original requirements before approving."/><div className="review-layout"><div><Card><div className="review-project-head"><Avatar name={project.tech||"Tech Student"}/><div><small>SUBMITTED BY</small><h2>{project.tech}</h2><p>{project.title} · Submitted {prettyDate(project.submittedAt)}</p></div></div></Card><Card><SectionHeader title="Submitted work"/><div className="deliverable-link"><span><Icon name="briefcase"/></span><div><small>DELIVERABLE URL</small><b>{project.submissionUrl}</b></div><Button variant="secondary" onClick={()=>window.open(project.submissionUrl,"_blank")}>Open deliverable</Button></div><h3>Completion notes</h3><p>{project.submissionNotes}</p></Card><Card><SectionHeader title="Original requirements"/><p>{project.requirements}</p><div className="expected"><small>EXPECTED OUTCOME</small><p>{project.outcome}</p></div></Card></div><aside><Card className="approval-panel"><span className="card-icon success"><Icon name="check"/></span><h2>Approve this project</h2><p>Approval records the completion, generates an appreciation letter and adds the work to the student's portfolio.</p><Field label="Appreciation message"><textarea value={message} onChange={e=>setMessage(e.target.value)} rows={6}/></Field><div className="notice"><Icon name="shield"/><p>Only approve after confirming that the work satisfies the agreed requirements.</p></div><Button full disabled={!message} onClick={()=>approve(project.id,message)}>Approve & issue letter</Button><Button variant="secondary" full>Request revision</Button></Card></aside></div></>;
}

function CompletionSuccess({project}:{project?:Project}) {
  if(!project)return <NotFound/>;
  return <div className="success-page"><span><Icon name="check" size={34}/></span><Badge tone="success">Project completed</Badge><h1>Contribution recognized.</h1><p>{project.title} has been approved. The appreciation letter is ready and {project.tech}'s portfolio has been updated.</p><Card><div><Icon name="check"/><span>Project marked as completed</span></div><div><Icon name="file"/><span>Appreciation letter generated</span></div><div><Icon name="award"/><span>Student portfolio updated</span></div></Card><div><Button onClick={()=>go(`/tech/letters/${project.id}`)}>View appreciation letter</Button><Button variant="secondary" onClick={()=>go("/non-tech/dashboard")}>Return to dashboard</Button></div></div>;
}

function Completed({projects}:{projects:Project[]}) { const complete=projects.filter(p=>p.requester==="Pimchanok R."&&p.status==="Approved"); return <><PageTitle title="Completed Projects" description="A record of approved solutions and recognized contributors."/><div className="market-grid">{complete.map(p=><ProjectCard project={p} action={()=>go(`/non-tech/requests/${p.id}`)} key={p.id}/>)}</div></> }

function AdminDashboard({projects}:{projects:Project[]}) {
  const metrics=[["users","Total users","186"],["briefcase","Active projects",projects.filter(p=>p.status==="In Progress").length],["clock","Pending reviews",projects.filter(p=>p.status==="Submitted").length],["check","Completed",projects.filter(p=>p.status==="Approved").length],["file","Letters issued",projects.filter(p=>p.status==="Approved").length]] as [IconName,string,string|number][];
  return <><PageTitle eyebrow="Administration" title="System Overview" description="Monitor and manage campus collaboration activities."/><div className="admin-metrics">{metrics.map(([i,l,v])=><Metric icon={i} label={l} value={v} key={l}/>)}</div><div className="admin-overview"><Card><SectionHeader title="Project status distribution"/><div className="status-bars">{(["Open","In Progress","Submitted","Approved"] as Status[]).map((s,i)=><div key={s}><span>{s}</span><div><i style={{width:`${Math.max(14,projects.filter(p=>p.status===s).length/projects.length*100)}%`}} className={`bar-${i}`}/></div><b>{projects.filter(p=>p.status===s).length}</b></div>)}</div></Card><Card><SectionHeader title="Recent activity"/>{[["check","Project approved","Interactive Study Materials"],["upload","Deliverable submitted","Digital QR Menu"],["user","Project accepted","Digital Classroom Game"],["plus","Request published","Campus Event Registration"]].map(([i,t,d])=><div className="activity" key={t}><span><Icon name={i as IconName} size={16}/></span><div><b>{t}</b><small>{d}</small></div><time>Today</time></div>)}</Card></div><Card className="table-card"><SectionHeader title="Project monitoring" action="View all" onClick={()=>go("/admin/projects")}/><ProjectTable projects={projects.slice(0,6)}/></Card></>;
}

function ProjectTable({projects}:{projects:Project[]}) { return <div className="table-wrap"><table><thead><tr><th>Project</th><th>Requester</th><th>Assigned student</th><th>Deadline</th><th>Status</th><th></th></tr></thead><tbody>{projects.map(p=><tr key={p.id}><td><small>{p.id}</small><b>{p.title}</b></td><td>{p.requester}</td><td>{p.tech||"Unassigned"}</td><td>{prettyDate(p.deadline)}</td><td><StatusBadge status={p.status}/></td><td><button className="icon-button">•••</button></td></tr>)}</tbody></table></div>}

function AdminProjects({projects}:{projects:Project[]}) { return <><PageTitle title="Project Management" description="Monitor requests, assignments, submissions and approvals."/><div className="market-tools"><Search placeholder="Search projects or IDs"/><select><option>All statuses</option><option>Open</option><option>In Progress</option><option>Submitted</option><option>Approved</option></select><Button variant="secondary" icon="filter">Filters</Button></div><Card className="table-card"><ProjectTable projects={projects}/></Card></> }

function AdminUsers() { const users=[["Nattapon S.","65124012","nattapon@kbu.ac.th","Tech Student","Engineering"],["Maya K.","65124038","maya@kbu.ac.th","Tech Student","Digital Media"],["Pimchanok R.","66120812","pimchanok@kbu.ac.th","Non-Tech Student","Tourism"],["Thanawat P.","66120244","thanawat@kbu.ac.th","Non-Tech Student","Business"]]; return <><PageTitle title="User Management" description="Manage account access and review project activity."/><div className="market-tools"><Search placeholder="Search name, email or student ID"/><select><option>All roles</option><option>Tech Student</option><option>Non-Tech Student</option></select><select><option>Active accounts</option><option>Suspended</option></select></div><Card className="table-card"><div className="table-wrap"><table><thead><tr><th>User</th><th>Student ID</th><th>Email</th><th>Role</th><th>Faculty</th><th>Status</th><th></th></tr></thead><tbody>{users.map(u=><tr key={u[1]}><td><div className="table-user"><Avatar name={u[0]} size="sm"/><b>{u[0]}</b></div></td><td>{u[1]}</td><td>{u[2]}</td><td><Badge>{u[3]}</Badge></td><td>{u[4]}</td><td><Badge tone="success">Active</Badge></td><td>•••</td></tr>)}</tbody></table></div></Card></> }

function AdminLetters({projects}:{projects:Project[]}) { const rows=projects.filter(p=>p.status==="Approved"); return <><PageTitle title="Appreciation Letter Registry" description="Inspect issued appreciation records and their project references."/><div className="market-tools"><Search placeholder="Search letter ID, recipient or project"/><Button variant="secondary" icon="filter">Filters</Button></div><Card className="table-card"><div className="table-wrap"><table><thead><tr><th>Letter ID</th><th>Recipient</th><th>Project</th><th>Issuer</th><th>Issue date</th><th></th></tr></thead><tbody>{rows.map(p=><tr key={p.id}><td><b>LET-{p.id}</b></td><td>{p.tech}</td><td>{p.title}</td><td>{p.requester}</td><td>{prettyDate(p.approvedAt)}</td><td><button onClick={()=>go(`/tech/letters/${p.id}`)} className="text-link">Inspect</button></td></tr>)}</tbody></table></div></Card></> }

function Profile({tech=false}:{tech?:boolean}) { return <><PageTitle title="Profile" description="Manage the information visible across KBU Ecosystem."/><Card className="profile-form"><div className="avatar-editor"><Avatar name={tech?"Nattapon S.":"Pimchanok R."} size="lg"/><Button variant="secondary">Change photo</Button></div><div className="form-row"><Field label="Full name"><input defaultValue={tech?"Nattapon S.":"Pimchanok R."}/></Field><Field label="Student ID"><input defaultValue={tech?"65124012":"66120812"} disabled/></Field></div><div className="form-row"><Field label="University email"><input defaultValue={tech?"nattapon@kbu.ac.th":"pimchanok@kbu.ac.th"} disabled/></Field><Field label="Faculty"><input defaultValue={tech?"Faculty of Engineering":"Faculty of Tourism"}/></Field></div>{tech&&<Field label="Skills"><input defaultValue="React, TypeScript, UI Design, Accessibility"/></Field>}<Field label="Short biography"><textarea rows={5} defaultValue={tech?"Frontend developer creating thoughtful digital experiences.":"Tourism student interested in interactive learning experiences."}/></Field><Button>Save profile</Button></Card></> }

function NotFound(){return <Empty icon="search" title="This page is not available" text="The record may have moved or you may not have access." action={()=>go("/")}/>}

function App() {
  const [path,setPath]=useState(location.pathname);
  const [projects,setProjects]=useState<Project[]>(()=>{try{return JSON.parse(localStorage.getItem("kbu-projects")||"null")||seededProjects}catch{return seededProjects}});
  const [role,setRoleState]=useState<Role>(()=>(localStorage.getItem("kbu-role") as Role)||"non-tech");
  const [toast,setToast]=useState("");
  useEffect(()=>{const handler=()=>setPath(location.pathname);addEventListener("popstate",handler);return()=>removeEventListener("popstate",handler)},[]);
  useEffect(()=>localStorage.setItem("kbu-projects",JSON.stringify(projects)),[projects]);
  const setRole=(r:Role)=>{setRoleState(r);localStorage.setItem("kbu-role",r);go(`/${r}/dashboard`)};
  const id=path.split("/").pop()||""; const project=projects.find(p=>p.id===id);
  const create=(p:Project)=>{setProjects([p,...projects]);setToast("Project request published successfully");go("/non-tech/requests")};
  const accept=(pid:string)=>{setProjects(projects.map(p=>p.id===pid&&p.status==="Open"?{...p,status:"In Progress",tech:"Nattapon S."}:p));setToast("Project accepted. Your workspace is ready.");go(`/tech/workspace/${pid}`)};
  const submit=(pid:string,url:string,notes:string)=>{setProjects(projects.map(p=>p.id===pid?{...p,status:"Submitted",submissionUrl:url,submissionNotes:notes,submittedAt:new Date().toISOString().slice(0,10)}:p));setToast("Deliverable submitted for requester review")};
  const approve=(pid:string,msg:string)=>{setProjects(projects.map(p=>p.id===pid?{...p,status:"Approved",appreciation:msg,approvedAt:new Date().toISOString().slice(0,10)}:p));setToast("Project approved and appreciation letter issued");go(`/non-tech/appreciation/${pid}`)};
  const publicPage = path==="/" ? <Landing/> : path==="/showcase"?<Showcase/>:path==="/login"?<AuthPage/>:path==="/register"?<AuthPage register/>:null;
  let content:ReactNode=null; let shellRole:Role=role;
  if(path.startsWith("/tech")){shellRole="tech"; if(path==="/tech/dashboard")content=<TechDashboard projects={projects}/>;else if(path==="/tech/marketplace")content=<Marketplace projects={projects}/>;else if(path==="/tech/my-projects")content=<MyProjects projects={projects}/>;else if(path==="/tech/portfolio")content=<Portfolio projects={projects}/>;else if(path==="/tech/letters")content=<Letters projects={projects}/>;else if(path==="/tech/profile")content=<Profile tech/>;else if(path.includes("/workspace/"))content=<Workspace project={project} submit={submit}/>;else if(path.includes("/projects/"))content=<ProjectDetails project={project} accept={accept}/>;else if(path.includes("/letters/")) return <><LetterDocument project={project}/>{toast&&<Toast message={toast} onClose={()=>setToast("")}/>}</>;else content=<NotFound/>}
  else if(path.startsWith("/non-tech")){shellRole="non-tech";if(path==="/non-tech/dashboard")content=<NonTechDashboard projects={projects}/>;else if(path==="/non-tech/requests/new")content=<CreateRequest create={create}/>;else if(path==="/non-tech/requests")content=<Requests projects={projects}/>;else if(path==="/non-tech/completed")content=<Completed projects={projects}/>;else if(path==="/non-tech/profile")content=<Profile/>;else if(path.includes("/reviews/"))content=<ReviewSubmission project={project} approve={approve}/>;else if(path.includes("/appreciation/"))content=<CompletionSuccess project={project}/>;else if(path.includes("/requests/"))content=<RequestDetails project={project}/>;else content=<NotFound/>}
  else if(path.startsWith("/admin")){shellRole="admin";if(path==="/admin/dashboard")content=<AdminDashboard projects={projects}/>;else if(path==="/admin/projects")content=<AdminProjects projects={projects}/>;else if(path==="/admin/users")content=<AdminUsers/>;else if(path==="/admin/letters")content=<AdminLetters projects={projects}/>;else content=<NotFound/>}
  const app=publicPage||<AppShell role={shellRole} setRole={setRole}>{content}</AppShell>;
  return <>{app}{toast&&<Toast message={toast} onClose={()=>setToast("")}/>}</>;
}

export default App;
