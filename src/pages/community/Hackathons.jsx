import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../lib/api'
import { fmtDate } from './Blog'
import { Trophy, Plus, MapPin, Calendar, Building2, GraduationCap } from 'lucide-react'

function HackCard({ h }) {
  const Icon = h.host_type === 'corporate' ? Building2 : GraduationCap
  return (
    <Link to={`/hackathons/${h.slug}`} className="card hover hack-card">
      <div className="hack-top">
        <span className={`chip ${h.host_type === 'corporate' ? 'violet' : 'green'}`}><Icon size={12} /> {h.host_type === 'corporate' ? 'Corporate' : 'College'}</span>
        <span className="chip">{h.mode}</span>
        {h.status === 'draft' && <span className="chip amber">Draft</span>}
      </div>
      <h3>{h.title}</h3>
      <div className="hack-org">{h.organization}</div>
      {h.tagline && <p className="hack-tagline">{h.tagline}</p>}
      <div className="hack-meta">
        {h.starts_at && <span><Calendar size={12} /> {fmtDate(h.starts_at)}</span>}
        {(h.location || h.mode) && <span><MapPin size={12} /> {h.location || h.mode}</span>}
        {h.prize && <span><Trophy size={12} /> {h.prize}</span>}
      </div>
    </Link>
  )
}

export default function Hackathons() {
  const { user } = useAuth()
  const [filter, setFilter] = useState('all')
  const [list, setList] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => { api.listHackathons().then(r => setList(r.hackathons || [])).catch(e => setErr(e.message)) }, [])

  const shown = list ? (filter === 'all' ? list : list.filter(h => h.host_type === filter)) : null

  return (
    <AppShell crumbs={[{ label: 'Hackathons' }]}>
      <Seo
        title="Hackathons — free to host for colleges & corporates | Lumintora"
        description="Discover and host hackathons. Free for colleges, and open to corporates — post your hackathon, reach engineers, and manage it in one place."
        path="/hackathons"
      />
      <div className="pagehead">
        <span className="eyebrow">Hackathons</span>
        <h1>Hackathons</h1>
        <p className="lede">Discover hackathons from colleges and companies — and host your own. <strong>Free for colleges</strong>, and open to corporates.</p>
        <div className="blog-actions">
          {user
            ? <Link to="/hackathons/host" className="btn btn-primary"><Plus size={15} /> Host a hackathon</Link>
            : <Link to="/register" className="btn btn-primary"><Plus size={15} /> Sign up to host</Link>}
          <div className="seg">
            <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All</button>
            <button className={filter === 'college' ? 'on' : ''} onClick={() => setFilter('college')}>College</button>
            <button className={filter === 'corporate' ? 'on' : ''} onClick={() => setFilter('corporate')}>Corporate</button>
          </div>
        </div>
      </div>

      {err && <div className="callout warn">{err}</div>}
      {shown === null && !err && <div className="muted-note">Loading…</div>}
      {shown && shown.length === 0 && <div className="empty-note">No hackathons here yet — host the first one, free.</div>}
      {shown && shown.length > 0 && <div className="hack-grid">{shown.map(h => <HackCard key={h.id} h={h} />)}</div>}
    </AppShell>
  )
}
