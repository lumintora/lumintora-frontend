import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/api'
import AppShell from '../components/AppShell'
import { readyCount, topicCount } from '../lib/hld'
import {
  Network, ArrowRight, Flame, Zap, CalendarDays, Boxes, BrainCircuit,
  PenTool, Gauge, Target, FlaskConical, Swords,
} from 'lucide-react'

const WORKSPACES = [
  { to: '/hld', icon: Network, c: 'var(--accent)', title: 'HLD Studio', meta: 'Architecture canvas · graded',
    desc: 'Design systems on a canvas and have them graded against throughput, latency and failure.' },
  { to: '/lld', icon: Boxes, c: 'var(--cyan)', title: 'LLD Workshop', meta: 'Class designer · SOLID critique',
    desc: 'Model classes and relationships, then get a deterministic object-modelling critique.' },
  { to: '/ai-systems', icon: BrainCircuit, c: 'var(--green)', title: 'AI/ML Systems', meta: '4 reference architectures',
    desc: 'The real stacks behind RAG, model serving, agents and training — decisions and failure modes.' },
  { to: '/labs', icon: FlaskConical, c: 'var(--rose)', title: 'Engineering Labs', meta: 'Incident simulations',
    desc: 'Diagnose a failing production system and apply mitigations until the SLOs are met.' },
  { to: '/arena', icon: Swords, c: 'var(--amber)', title: 'Design Arena', meta: 'Timed · progressive',
    desc: 'Make real trade-offs against the clock and get scored on the reasoning interviewers probe.' },
]

export default function Overview() {
  const { user } = useAuth()
  const [activity, setActivity] = useState(null)
  useEffect(() => { let a = true; api.activity().then(x => a && setActivity(x)).catch(() => {}); return () => { a = false } }, [])

  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const first = (user?.name || 'engineer').split(' ')[0]

  return (
    <AppShell crumbs={[{ label: 'Overview' }]}>
      <div className="pagehead">
        <span className="eyebrow">Overview</span>
        <h1>{greet}, {first}.</h1>
        <p className="lede">Your engineering environment. Pick a workspace, design something real, and defend the trade-offs — competency that transfers to production, not memorised answers.</p>
      </div>

      <div className="stat-row">
        <div className="stat violet"><div className="lab"><Zap size={15} /> Experience</div><div className="val">{user?.xp ?? 0}</div><div className="sub">XP earned</div></div>
        <div className="stat amber"><div className="lab"><Flame size={15} /> Streak</div><div className="val">{activity?.current_streak ?? user?.streak ?? 0}<span style={{ fontSize: 15, color: 'var(--text-3)' }}> days</span></div><div className="sub">Longest {activity?.longest_streak ?? 0} days</div></div>
        <div className="stat cyan"><div className="lab"><CalendarDays size={15} /> Active days</div><div className="val">{activity?.total_active_days ?? 0}</div><div className="sub">{activity?.total_contributions ?? 0} contributions</div></div>
        <div className="stat green"><div className="lab"><Target size={15} /> HLD topics</div><div className="val">{readyCount()}<span style={{ fontSize: 15, color: 'var(--text-3)' }}> / {topicCount()}</span></div><div className="sub">interactive</div></div>
      </div>

      {/* Continue band */}
      <div className="ov-continue" style={{ marginTop: 18 }}>
        <span className="chip accent"><Gauge size={13} /> Recommended · 50,000 RPS</span>
        <h3>Design a URL shortener</h3>
        <p>Lay out the architecture on a real canvas and have it graded against throughput, p99 latency and single-node failure by a deterministic model.</p>
        <div className="acts">
          <Link to="/hld/canvas" className="btn btn-primary"><PenTool size={15} /> Open architecture canvas</Link>
          <Link to="/hld/calc" className="btn btn-outline"><Gauge size={15} /> Capacity calculator</Link>
        </div>
      </div>

      {/* Workspaces hub */}
      <div className="ov-sub">
        <h2>Your workspaces</h2>
        <span className="chip"><span className="hub-dot" /> all live</span>
      </div>
      <div className="hub-grid">
        {WORKSPACES.map(w => (
          <Link key={w.to} to={w.to} className="card hover hub-card">
            <span className="hub-ico" style={{ background: `color-mix(in srgb, ${w.c} 18%, transparent)`, color: w.c }}><w.icon size={20} /></span>
            <span className="hub-body">
              <h3>{w.title}</h3>
              <p>{w.desc}</p>
              <span className="hub-meta"><span className="hub-dot" /> {w.meta}</span>
            </span>
            <ArrowRight size={17} className="hub-arrow" />
          </Link>
        ))}
      </div>
    </AppShell>
  )
}
