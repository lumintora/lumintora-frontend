import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import {
  LayoutGrid, Network, Boxes, BrainCircuit, FlaskConical, Swords, LineChart,
  Menu, X, LogOut, User, Settings, ChevronRight, Flame, FileQuestion,
} from 'lucide-react'
import '../styles/app.css'

// New information architecture — first-class engineering surfaces.
const NAV = [
  { section: 'Learn' },
  { to: '/hld',         icon: Network,       label: 'HLD Studio' },
  { to: '/lld',         icon: Boxes,         label: 'LLD Workshop' },
  { to: '/ai-systems',  icon: BrainCircuit,  label: 'AI/ML Systems' },
  { to: '/interview',   icon: FileQuestion,  label: 'Interview Questions' },
  { section: 'Workspace' },
  { to: '/overview',    icon: LayoutGrid,    label: 'Overview' },
  { section: 'Practice' },
  { to: '/labs',        icon: FlaskConical,  label: 'Engineering Labs' },
  { to: '/arena',       icon: Swords,        label: 'Design Arena' },
  { section: 'You' },
  { to: '/progress',    icon: LineChart,     label: 'My Engineering Progress' },
]

function Rail({ open, onClose }) {
  const { pathname } = useLocation()
  const active = (to) => pathname === to || pathname.startsWith(to + '/')
  return (
    <>
      <div className={`railscrim ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`rail ${open ? 'open' : ''}`}>
        <Link to="/overview" className="rail-brand" onClick={onClose} aria-label="Lumintora">
          <Logo size={25} dark="var(--text-2)" surface="var(--bg-1)" />
        </Link>
        <nav className="rail-nav">
          {NAV.map((item, i) =>
            item.section ? (
              <div key={`s${i}`} className="rail-section">{item.section}</div>
            ) : (
              <Link key={item.to} to={item.to} onClick={onClose}
                className={`rail-link ${active(item.to) ? 'active' : ''}`}>
                <item.icon size={17} />
                {item.label}
                {item.soon && <span className="pill">SOON</span>}
              </Link>
            )
          )}
        </nav>
        <div className="rail-foot">
          <div className="chip" style={{ width: '100%', justifyContent: 'center' }}>
            Engineering systems · not answers
          </div>
        </div>
      </aside>
    </>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    if (!open) return
    const h = () => setOpen(false)
    window.addEventListener('click', h)
    return () => window.removeEventListener('click', h)
  }, [open])
  if (!user) return null
  const initial = (user.name?.[0] || user.email?.[0] || 'U').toUpperCase()
  return (
    <div className="usermenu" onClick={(e) => e.stopPropagation()}>
      <button className="usermenu-btn" onClick={() => setOpen(o => !o)}>
        <span className="avatar-sm" style={user.avatar_url ? { backgroundImage: `url(${user.avatar_url})` } : {}}>
          {!user.avatar_url && initial}
        </span>
        <span className="usermenu-meta">
          <b>{user.name || 'Engineer'}</b>
          <small>{user.xp ?? 0} XP · {user.streak ?? 0}d streak</small>
        </span>
      </button>
      {open && (
        <div className="usermenu-pop">
          <Link to="/profile"><User size={15} /> Profile</Link>
          <Link to="/progress"><LineChart size={15} /> My progress</Link>
          <Link to="/profile"><Settings size={15} /> Account</Link>
          <div className="sep" />
          <button onClick={() => { logout(); navigate('/') }}><LogOut size={15} /> Sign out</button>
        </div>
      )}
    </div>
  )
}

function AuthCta() {
  const { user } = useAuth()
  if (user) return null
  return (
    <div className="auth-cta">
      <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
      <Link to="/register" className="btn btn-primary btn-sm">Sign up free</Link>
    </div>
  )
}

/**
 * AppShell — the engineering environment frame (public pages render it too).
 * Pass `crumbs` (array of { label, to? }) to populate the topbar trail.
 */
export default function AppShell({ children, crumbs = [] }) {
  const [railOpen, setRailOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setRailOpen(false) }, [pathname])

  return (
    <div className="app">
      <Rail open={railOpen} onClose={() => setRailOpen(false)} />
      <div className="shell">
        <header className="topbar">
          <button className="btn btn-ghost btn-sm hamburger" onClick={() => setRailOpen(true)} aria-label="Open navigation">
            <Menu size={18} />
          </button>
          <div className="crumbs">
            {crumbs.length === 0 && <span className="here">Lumintora</span>}
            {crumbs.map((c, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {i > 0 && <ChevronRight size={14} className="sep" />}
                {c.to && i < crumbs.length - 1
                  ? <Link to={c.to} style={{ color: 'var(--text-2)' }}>{c.label}</Link>
                  : <span className={i === crumbs.length - 1 ? 'here' : ''}>{c.label}</span>}
              </span>
            ))}
          </div>
          <div className="spacer" />
          <ThemeToggle />
          <UserMenu />
          <AuthCta />
        </header>
        <main className="shell-main animate-fade">{children}</main>
        <ShellFooter />
      </div>
    </div>
  )
}

function ShellFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="shell-foot">
      <div className="inner">
        <div className="col about">
          <Logo size={22} dark="var(--text-2)" surface="var(--bg-1)" />
          <p>An engineering mastery environment. Design, implement and reason about real production systems — not memorized answers.</p>
        </div>
        <div className="col">
          <h5>Curriculum</h5>
          <Link to="/hld">HLD Studio</Link>
          <Link to="/lld">LLD Workshop</Link>
          <Link to="/ai-systems">AI/ML Systems</Link>
          <Link to="/interview">Interview Questions</Link>
        </div>
        <div className="col">
          <h5>Practice</h5>
          <Link to="/labs">Engineering Labs</Link>
          <Link to="/arena">Design Arena</Link>
          <Link to="/progress">My Progress</Link>
        </div>
        <div className="col">
          <h5>Account</h5>
          <Link to="/profile">Profile</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </div>
      <div className="bar">
        <span>© {year} Lumintora</span>
        <span>Engineering systems, not answers.</span>
      </div>
    </footer>
  )
}
