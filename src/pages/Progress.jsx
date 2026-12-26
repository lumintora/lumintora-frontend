import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/api'
import AppShell from '../components/AppShell'
import { SECTIONS, TOPICS } from '../lib/hld'
import { Flame, Zap, CalendarDays, LineChart, Info, ArrowRight } from 'lucide-react'

export default function Progress() {
  const { user } = useAuth()
  const [activity, setActivity] = useState(null)
  useEffect(() => {
    let alive = true
    api.activity().then(a => { if (alive) setActivity(a) }).catch(() => {})
    return () => { alive = false }
  }, [])

  return (
    <AppShell crumbs={[{ label: 'My Engineering Progress' }]}>
      <div className="pagehead">
        <span className="eyebrow">My Engineering Progress</span>
        <h1>Where you stand</h1>
        <p className="lede">Your real activity today. Per-competency scoring — architecture quality, trade-off reasoning, reliability understanding — lands with the Engineering Intelligence milestone, and we won't show a number until it measures something real.</p>
      </div>

      <div className="stat-row">
        <div className="stat violet"><div className="lab"><Zap size={15} /> Experience</div><div className="val">{user?.xp ?? 0}</div><div className="sub">XP earned</div></div>
        <div className="stat amber"><div className="lab"><Flame size={15} /> Current streak</div><div className="val">{activity?.current_streak ?? user?.streak ?? 0}</div><div className="sub">Longest {activity?.longest_streak ?? 0} days</div></div>
        <div className="stat cyan"><div className="lab"><CalendarDays size={15} /> Active days</div><div className="val">{activity?.total_active_days ?? 0}</div><div className="sub">{activity?.total_contributions ?? 0} contributions</div></div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="eyebrow" style={{ marginBottom: 16 }}>HLD coverage by section</div>
        <div className="comp-list">
          {SECTIONS.map(s => {
            const list = TOPICS[s.key] || []
            const ready = list.filter(t => t.status === 'ready').length
            const pct = Math.round((ready / list.length) * 100)
            return (
              <div key={s.key} className="comp-item">
                <div className="top"><b>{s.title}</b><span>{ready}/{list.length} interactive</span></div>
                <div className="meter"><i style={{ width: `${pct}%` }} /></div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="note" style={{ marginTop: 18 }}>
        <Info size={14} />
        <span>This reflects content availability, not your mastery. A persistent competency graph that tracks what you understand, your repeated mistakes and improvement over time is the next milestone.</span>
      </div>

      <Link to="/hld" className="btn btn-primary" style={{ marginTop: 20 }}>Keep building in HLD Studio <ArrowRight size={15} /></Link>
    </AppShell>
  )
}
