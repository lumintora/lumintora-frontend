import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/api'
import AppShell from '../components/AppShell'
import { SECTIONS, TOPICS, FLAGSHIP, topicCount, readyCount } from '../lib/hld'
import {
  Network, ArrowRight, Flame, Zap, CalendarDays, Boxes, BrainCircuit,
  BookOpen, PenTool, Gauge, Target,
} from 'lucide-react'

export default function Overview() {
  const { user } = useAuth()
  const [activity, setActivity] = useState(null)

  useEffect(() => {
    let alive = true
    api.activity().then(a => { if (alive) setActivity(a) }).catch(() => {})
    return () => { alive = false }
  }, [])

  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const first = (user?.name || 'engineer').split(' ')[0]

  // Honest curriculum coverage — how much of each pillar has interactive,
  // ready content today. Not a fabricated mastery score.
  const pillars = [
    { label: 'HLD Studio', to: '/hld', icon: Network, ready: readyCount(), total: topicCount() },
    { label: 'LLD Workshop', to: '/lld', icon: Boxes, ready: 1, total: 1 },
    { label: 'AI/ML Systems', to: '/ai-systems', icon: BrainCircuit, ready: 4, total: 4 },
  ]

  return (
    <AppShell crumbs={[{ label: 'Overview' }]}>
      <div className="pagehead">
        <span className="eyebrow">Overview</span>
        <h1>{greet}, {first}.</h1>
        <p className="lede">Your engineering environment. Design real systems, defend your trade-offs, and build competency that transfers to production — not memorised answers.</p>
      </div>

      <div className="stat-row">
        <div className="stat violet">
          <div className="lab"><Zap size={15} /> Experience</div>
          <div className="val">{user?.xp ?? 0}</div>
          <div className="sub">XP earned</div>
        </div>
        <div className="stat amber">
          <div className="lab"><Flame size={15} /> Streak</div>
          <div className="val">{activity?.current_streak ?? user?.streak ?? 0}<span style={{ fontSize: 15, color: 'var(--text-3)' }}> days</span></div>
          <div className="sub">Longest {activity?.longest_streak ?? 0} days</div>
        </div>
        <div className="stat cyan">
          <div className="lab"><CalendarDays size={15} /> Active days</div>
          <div className="val">{activity?.total_active_days ?? 0}</div>
          <div className="sub">{activity?.total_contributions ?? 0} contributions</div>
        </div>
        <div className="stat green">
          <div className="lab"><Target size={15} /> Ready topics</div>
          <div className="val">{readyCount()}<span style={{ fontSize: 15, color: 'var(--text-3)' }}> / {topicCount()}</span></div>
          <div className="sub">HLD interactive content</div>
        </div>
      </div>

      <div className="ov-grid">
        <div>
          <div className="ov-continue">
            <span className="chip accent"><Gauge size={13} /> Recommended challenge</span>
            <h3>{FLAGSHIP.title}</h3>
            <p>{FLAGSHIP.blurb} Target: <strong style={{ color: 'var(--text)' }}>{FLAGSHIP.target}</strong>.</p>
            <div className="acts">
              <Link to="/hld/canvas" className="btn btn-primary"><PenTool size={15} /> Open architecture canvas</Link>
              <Link to="/hld" className="btn btn-outline">Browse HLD curriculum <ArrowRight size={15} /></Link>
            </div>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>Curriculum coverage</div>
            <div className="comp-list">
              {pillars.map(p => (
                <Link key={p.label} to={p.to} className="comp-item" style={{ display: 'block' }}>
                  <div className="top">
                    <b style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><p.icon size={15} /> {p.label}</b>
                    <span>{p.ready}/{p.total} ready</span>
                  </div>
                  <div className="meter"><i style={{ width: `${Math.round((p.ready / p.total) * 100)}%` }} /></div>
                </Link>
              ))}
            </div>
            <p style={{ color: 'var(--text-3)', fontSize: 12, marginTop: 14, lineHeight: 1.5 }}>
              Coverage reflects interactive content shipped today — not a mastery estimate. Per-user competency tracking arrives with the Engineering Intelligence milestone.
            </p>
          </div>
        </div>

        <div>
          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 14 }}>Start a pillar</div>
            <div className="topic-list">
              {SECTIONS.slice(0, 4).map(s => {
                const list = TOPICS[s.key] || []
                const ready = list.filter(t => t.status === 'ready').length
                return (
                  <Link key={s.key} to={`/hld/${s.key}`} className="topic-row">
                    <span className="idx"><BookOpen size={15} /></span>
                    <span className="body">
                      <b>{s.title}</b>
                      <small>{ready} ready · {list.length} topics</small>
                    </span>
                    <ArrowRight size={15} color="var(--text-3)" />
                  </Link>
                )
              })}
            </div>
            <Link to="/hld" className="btn btn-ghost btn-sm" style={{ marginTop: 12, width: '100%' }}>
              All of HLD Studio <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
