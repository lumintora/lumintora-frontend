import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { api } from '../../lib/api'
import { ArrowLeft, GraduationCap, Building2 } from 'lucide-react'

export default function HackathonHost() {
  const navigate = useNavigate()
  const [f, setF] = useState({
    title: '', organization: '', host_type: 'college', tagline: '', theme: '',
    mode: 'online', location: '', prize: '', website: '', apply_url: '',
    starts_at: '', ends_at: '', register_by: '', description: '',
  })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (status) => {
    setErr('')
    if (!f.title.trim() || !f.organization.trim() || !f.description.trim()) {
      setErr('Title, organization and description are required.'); return
    }
    setBusy(true)
    try {
      const res = await api.createHackathon({ ...f, status })
      navigate(status === 'draft' ? '/hackathons' : `/hackathons/${res.slug}`)
    } catch (e) { setErr(e.message); setBusy(false) }
  }

  return (
    <AppShell crumbs={[{ label: 'Hackathons', to: '/hackathons' }, { label: 'Host' }]}>
      <Seo title="Host a hackathon — free for colleges & corporates | Lumintora" description="Post your hackathon for free and reach engineers." path="/hackathons/host" />
      <Link to="/hackathons" className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}><ArrowLeft size={14} /> Hackathons</Link>
      <div className="pagehead">
        <span className="eyebrow">Host</span>
        <h1>Host a hackathon</h1>
        <p className="lede">Free for colleges, and open to corporates. Fill in the details and publish — you can edit or remove it any time.</p>
      </div>

      {err && <div className="callout warn" style={{ marginBottom: 16 }}>{err}</div>}

      <div className="hform">
        <div className="hform-row">
          <label>Who's hosting?</label>
          <div className="seg">
            <button className={f.host_type === 'college' ? 'on' : ''} onClick={() => setF({ ...f, host_type: 'college' })}><GraduationCap size={13} /> College (free)</button>
            <button className={f.host_type === 'corporate' ? 'on' : ''} onClick={() => setF({ ...f, host_type: 'corporate' })}><Building2 size={13} /> Corporate</button>
          </div>
        </div>

        <div className="hform-grid">
          <div className="hform-row"><label>Title *</label><input value={f.title} maxLength={200} onChange={set('title')} placeholder="e.g. HackNITR 2027" /></div>
          <div className="hform-row"><label>Organization *</label><input value={f.organization} maxLength={200} onChange={set('organization')} placeholder="College / company name" /></div>
        </div>

        <div className="hform-row"><label>Tagline</label><input value={f.tagline} maxLength={300} onChange={set('tagline')} placeholder="One-line pitch" /></div>

        <div className="hform-grid">
          <div className="hform-row"><label>Theme</label><input value={f.theme} onChange={set('theme')} placeholder="e.g. AI for good" /></div>
          <div className="hform-row"><label>Mode</label>
            <select value={f.mode} onChange={set('mode')}><option value="online">Online</option><option value="offline">Offline</option><option value="hybrid">Hybrid</option></select>
          </div>
        </div>

        <div className="hform-grid">
          <div className="hform-row"><label>Location</label><input value={f.location} onChange={set('location')} placeholder="City / venue (if offline)" /></div>
          <div className="hform-row"><label>Prize pool</label><input value={f.prize} onChange={set('prize')} placeholder="e.g. ₹5,00,000" /></div>
        </div>

        <div className="hform-grid3">
          <div className="hform-row"><label>Starts</label><input type="date" value={f.starts_at} onChange={set('starts_at')} /></div>
          <div className="hform-row"><label>Ends</label><input type="date" value={f.ends_at} onChange={set('ends_at')} /></div>
          <div className="hform-row"><label>Register by</label><input type="date" value={f.register_by} onChange={set('register_by')} /></div>
        </div>

        <div className="hform-grid">
          <div className="hform-row"><label>Website</label><input value={f.website} onChange={set('website')} placeholder="https://…" /></div>
          <div className="hform-row"><label>Register / apply URL</label><input value={f.apply_url} onChange={set('apply_url')} placeholder="https://…" /></div>
        </div>

        <div className="hform-row"><label>Description * (Markdown)</label>
          <textarea className="editor-body" value={f.description} onChange={set('description')} placeholder="Describe the hackathon — tracks, eligibility, schedule, judging…" />
        </div>

        <div className="editor-actions">
          <button className="btn btn-primary" disabled={busy} onClick={() => submit('published')}>{busy ? 'Publishing…' : 'Publish hackathon'}</button>
          <button className="btn btn-outline" disabled={busy} onClick={() => submit('draft')}>Save as draft</button>
        </div>
      </div>
    </AppShell>
  )
}
