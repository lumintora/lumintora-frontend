import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../lib/api'
import Markdown from '../../lib/markdown'
import { fmtDate } from './Blog'
import { ArrowLeft, Trophy, Calendar, MapPin, Globe, Building2, GraduationCap, Trash2, ExternalLink } from 'lucide-react'

function Row({ icon: Icon, label, value }) {
  if (!value) return null
  return <div className="hack-fact"><Icon size={15} /><div><span>{label}</span><b>{value}</b></div></div>
}

export default function HackathonView() {
  const { slug } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [h, setH] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => { setErr(''); api.getHackathon(slug).then(setH).catch(e => setErr(e.message)) }, [slug])

  const del = async () => {
    if (!window.confirm('Delete this hackathon listing?')) return
    try { await api.deleteHackathon(slug); navigate('/hackathons') } catch (e) { alert(e.message) }
  }

  if (err) return (
    <AppShell crumbs={[{ label: 'Hackathons', to: '/hackathons' }]}>
      <div className="callout warn">{err}</div>
      <Link to="/hackathons" className="btn btn-outline btn-sm" style={{ marginTop: 16 }}><ArrowLeft size={14} /> Back</Link>
    </AppShell>
  )
  if (!h) return <AppShell crumbs={[{ label: 'Hackathons', to: '/hackathons' }]}><div className="muted-note">Loading…</div></AppShell>

  const mine = user && h.host_id && user.id === h.host_id
  const TypeIcon = h.host_type === 'corporate' ? Building2 : GraduationCap

  return (
    <AppShell crumbs={[{ label: 'Hackathons', to: '/hackathons' }, { label: h.title }]}>
      <Seo title={`${h.title} — ${h.organization} | Lumintora Hackathons`} description={h.tagline || `A hackathon hosted by ${h.organization}.`} path={`/hackathons/${h.slug}`} type="article" />
      <Link to="/hackathons" className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}><ArrowLeft size={14} /> Hackathons</Link>

      <div className="pagehead">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <span className={`chip ${h.host_type === 'corporate' ? 'violet' : 'green'}`}><TypeIcon size={12} /> {h.host_type === 'corporate' ? 'Corporate' : 'College'}</span>
          <span className="chip">{h.mode}</span>
          {h.theme && <span className="chip accent">{h.theme}</span>}
        </div>
        <h1>{h.title}</h1>
        <div className="hack-org" style={{ fontSize: 16, marginTop: 6 }}>{h.organization}</div>
        {h.tagline && <p className="lede">{h.tagline}</p>}
        <div className="blog-actions">
          {h.apply_url
            ? <a href={h.apply_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Register / Apply <ExternalLink size={14} /></a>
            : h.website && <a href={h.website} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Visit site <ExternalLink size={14} /></a>}
          {mine && <button className="btn btn-ghost btn-sm" onClick={del} style={{ color: 'var(--rose)' }}><Trash2 size={14} /> Delete</button>}
        </div>
      </div>

      <div className="hack-facts">
        <Row icon={Calendar} label="Starts" value={fmtDate(h.starts_at)} />
        <Row icon={Calendar} label="Ends" value={fmtDate(h.ends_at)} />
        <Row icon={Calendar} label="Register by" value={fmtDate(h.register_by)} />
        <Row icon={MapPin} label="Where" value={h.location || h.mode} />
        <Row icon={Trophy} label="Prize" value={h.prize} />
        <Row icon={Globe} label="Website" value={h.website} />
      </div>

      <article className="reader" style={{ marginTop: 10 }}>
        <h2>About</h2>
        <Markdown text={h.description} />
      </article>
    </AppShell>
  )
}
