import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useOnline } from '../hooks/useOnline'
import { api } from '../lib/api'
import AppShell from '../components/AppShell'
import StreakHeatmap from '../components/StreakHeatmap'
import Logo from '../components/Logo'
import {
  Zap, Flame, Trophy, CalendarDays, Mail, Phone, Globe, MapPin,
  Twitter, Github, Linkedin, Pencil, X, Check, Calendar, Link2, AtSign, Share2,
  Award, Download, User,
} from 'lucide-react'
import '../components/UI.css'
import QRCode from 'qrcode'

const linkFor = {
  website: (v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`),
  twitter: (v) => `https://x.com/${v.replace(/^@/, '')}`,
  github: (v) => `https://github.com/${v.replace(/^@/, '')}`,
  linkedin: (v) => (/^https?:\/\//i.test(v) ? v : `https://www.linkedin.com/in/${v.replace(/^@/, '')}`),
}
const SOCIALS = [
  { key: 'twitter', icon: Twitter, label: 'X (Twitter)', placeholder: 'username' },
  { key: 'github', icon: Github, label: 'GitHub', placeholder: 'username' },
  { key: 'linkedin', icon: Linkedin, label: 'LinkedIn', placeholder: 'in/username or URL' },
]
const joinedLabel = (iso) => { if (!iso) return null; const d = new Date(iso); return isNaN(d) ? null : d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) }

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const online = useOnline()
  const [activity, setActivity] = useState(null)
  const [loadingAct, setLoadingAct] = useState(true)
  const [editing, setEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [completedPaths, setCompletedPaths] = useState([])
  const [certPath, setCertPath] = useState(null)

  const handleShare = () => {
    const handle = user.username ? `@${user.username}` : user.name
    navigator.clipboard.writeText(`${handle} on Lumintora\nhttps://www.lumintora.in`).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2000)
    })
  }

  useEffect(() => {
    api.activity().then(setActivity).catch(() => setActivity(null)).finally(() => setLoadingAct(false))
    api.listPaths()
      .then(paths => setCompletedPaths((paths || []).filter(p => p.progress === 100 || (p.total_modules > 0 && p.completed_modules === p.total_modules))))
      .catch(() => {})
  }, [])

  if (!user) return null
  const initial = (user.name?.[0] || 'U').toUpperCase()
  const joined = joinedLabel(user.created_at)
  const contacts = [
    user.email && { icon: Mail, label: user.email, href: `mailto:${user.email}` },
    user.phone && { icon: Phone, label: user.phone, href: `tel:${user.phone}` },
    user.location && { icon: MapPin, label: user.location },
    user.website && { icon: Globe, label: user.website.replace(/^https?:\/\//, ''), href: linkFor.website(user.website) },
  ].filter(Boolean)
  const socialLinks = SOCIALS.filter((s) => user[s.key]).map((s) => ({ ...s, href: linkFor[s.key](user[s.key]) }))

  return (
    <AppShell crumbs={[{ label: 'Profile' }]}>
      <div className="card pf-head" style={{ padding: 24 }}>
        <div className="pf-avatar" style={user.avatar_url ? { backgroundImage: `url(${user.avatar_url})` } : undefined}>
          {!user.avatar_url && initial}
          <span className={`pf-presence ${online ? '' : 'off'}`} title={online ? 'Online' : 'Offline'} />
        </div>
        <div className="pf-main">
          <div className="pf-top">
            <div>
              <h1 className="pf-name">{user.name}</h1>
              {user.username && <div className="pf-handle"><AtSign size={14} />{user.username}</div>}
              {joined && <div className="pf-joined"><Calendar size={13} /> Joined {joined}</div>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={handleShare}>{copied ? <><Check size={14} /> Copied</> : <><Share2 size={14} /> Share</>}</button>
              <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}><Pencil size={14} /> Edit details</button>
            </div>
          </div>
          {user.bio && <p className="pf-bio">{user.bio}</p>}
          {contacts.length > 0 && (
            <div className="pf-contacts">
              {contacts.map((c, i) => c.href
                ? <a key={i} className="pf-contact" href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"><c.icon size={14} /> {c.label}</a>
                : <span key={i} className="pf-contact"><c.icon size={14} /> {c.label}</span>)}
            </div>
          )}
          {socialLinks.length > 0 && (
            <div className="pf-socials">
              {socialLinks.map((s) => <a key={s.key} className="pf-social" href={s.href} target="_blank" rel="noreferrer" title={s.label}><s.icon size={16} /></a>)}
            </div>
          )}
        </div>
      </div>

      <div className="stat-row" style={{ marginTop: 18 }}>
        <div className="stat violet"><div className="lab"><Zap size={15} /> Total XP</div><div className="val">{user.xp || 0}</div></div>
        <div className="stat amber"><div className="lab"><Flame size={15} /> Current streak</div><div className="val">{activity?.current_streak ?? user.streak ?? 0}<span style={{ fontSize: 14, color: 'var(--text-3)' }}>d</span></div></div>
        <div className="stat green"><div className="lab"><Trophy size={15} /> Longest streak</div><div className="val">{activity?.longest_streak ?? 0}<span style={{ fontSize: 14, color: 'var(--text-3)' }}>d</span></div></div>
        <div className="stat cyan"><div className="lab"><CalendarDays size={15} /> Active days</div><div className="val">{activity?.total_active_days ?? 0}</div></div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <div className="eyebrow" style={{ marginBottom: 4 }}>Learning activity</div>
        <p style={{ color: 'var(--text-3)', fontSize: 12.5, marginBottom: 16 }}>{activity?.total_contributions ?? 0} contributions in the last year</p>
        {loadingAct ? <div className="center-screen" style={{ minHeight: 120 }}><div className="spinner" /></div> : <StreakHeatmap days={activity?.days || []} />}
      </div>

      {completedPaths.length > 0 && (
        <div className="card" style={{ marginTop: 18 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Achievements · {completedPaths.length} completed</div>
          <div className="cert-grid">
            {completedPaths.map(path => (
              <div key={path.id} className="cert-item">
                <span className="ic"><Award size={19} /></span>
                <div style={{ flex: 1, minWidth: 0 }}><b>{path.title}</b><small>{path.topic} · {path.level}</small></div>
                <button className="btn btn-outline btn-sm" onClick={() => setCertPath(path)}>Certificate</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {editing && <EditProfileModal user={user} onClose={() => setEditing(false)} onSaved={async () => { await refreshUser(); setEditing(false) }} />}
      {certPath && <CertificateModal path={certPath} user={user} onClose={() => setCertPath(null)} />}
    </AppShell>
  )
}

const FIELDS = [
  { key: 'name', label: 'Display name', icon: User, required: true },
  { key: 'username', label: 'Username', icon: AtSign, hint: 'Letters, numbers, - and _' },
  { key: 'email', label: 'Email', icon: Mail, type: 'email', required: true },
  { key: 'phone', label: 'Phone', icon: Phone, type: 'tel' },
  { key: 'location', label: 'Location', icon: MapPin },
  { key: 'website', label: 'Website', icon: Globe },
  { key: 'avatar_url', label: 'Avatar image URL', icon: Link2 },
]

function EditProfileModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState(() => {
    const f = { name: '', username: '', email: '', phone: '', location: '', website: '', avatar_url: '', bio: '', twitter: '', github: '', linkedin: '' }
    for (const k of Object.keys(f)) f[k] = user[k] || ''
    return f
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  useEffect(() => { const onKey = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [onClose])

  const submit = async (e) => {
    e.preventDefault(); setError('')
    if (!form.name.trim()) return setError('Display name is required.')
    if (!form.email.trim() || !form.email.includes('@')) return setError('A valid email is required.')
    setSaving(true)
    try { await api.updateMe(form); await onSaved() } catch (err) { setError(err.message || 'Could not save changes.'); setSaving(false) }
  }

  return (
    <div className="ov" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dlg" role="dialog" aria-modal="true" aria-label="Edit profile">
        <div className="dlg-head">
          <h2>Edit profile</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <form className="dlg-body" onSubmit={submit}>
          <div className="dlg-grid">
            {FIELDS.map((fld) => (
              <div className="field" key={fld.key}>
                <label>{fld.label}{fld.required && <span style={{ color: 'var(--rose)' }}> *</span>}</label>
                <div className="inp"><fld.icon size={15} /><input type={fld.type || 'text'} value={form[fld.key]} onChange={set(fld.key)} placeholder={fld.label} /></div>
                {fld.hint && <div className="hint" style={{ color: 'var(--text-3)' }}>{fld.hint}</div>}
              </div>
            ))}
            <div className="field wide">
              <label>Bio</label>
              <textarea rows={3} maxLength={280} value={form.bio} onChange={set('bio')} placeholder="A short line about what you're building…" />
            </div>
            {SOCIALS.map((s) => (
              <div className="field" key={s.key}>
                <label>{s.label}</label>
                <div className="inp"><s.icon size={15} /><input value={form[s.key]} onChange={set(s.key)} placeholder={s.placeholder} /></div>
              </div>
            ))}
            {error && <div className="wide auth-error">{error}</div>}
          </div>
          <div className="dlg-foot">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : <><Check size={15} /> Save changes</>}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* Certificate modal — printable white certificate (uses UI.css cert-* styles). */
function CertificateModal({ path, user, onClose }) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [cert, setCert] = useState(null)
  const [certError, setCertError] = useState(false)
  useEffect(() => { api.issueCertificate(path.id).then(setCert).catch(() => setCertError(true)) }, [path.id])
  const certId = cert?.cert_id || ''
  const issued = cert?.issued_at ? new Date(cert.issued_at) : new Date()
  const issueDate = issued.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const verifyUrl = certId ? `https://lumintora.in/verify?cert=${certId}` : ''
  useEffect(() => { if (!verifyUrl) return; QRCode.toDataURL(verifyUrl, { width: 96, margin: 1, color: { dark: '#1e1b4b', light: '#ffffff' } }).then(setQrDataUrl).catch(() => {}) }, [verifyUrl])

  return (
    <div className="modal-overlay cert-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="cert-modal-wrap">
        <div className="cert-actions no-print">
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={15} /> Close</button>
          <button className="btn btn-primary btn-sm" onClick={() => window.print()} disabled={!cert}><Download size={14} /> Download / Print</button>
        </div>
        {!cert && !certError && <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}><div className="spinner" /></div>}
        {certError && <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-2)' }}>Could not issue certificate. Make sure the course is fully completed.</div>}
        {cert && (
          <div className="cert-paper" id="certificate">
            <div className="cert-corner cert-corner-tl" /><div className="cert-corner cert-corner-tr" />
            <div className="cert-corner cert-corner-bl" /><div className="cert-corner cert-corner-br" />
            <div className="cert-logo-row"><Logo size={26} fontSize={17} wordColor="#1e1b4b" surface="transparent" accent="#7140ff" dark="#1e1b4b" /></div>
            <div className="cert-ribbon">Certificate of Completion</div>
            <div className="cert-congrats">Congratulations!</div>
            <div className="cert-name">{user.name}</div>
            <div className="cert-body-text">has successfully completed the course</div>
            <div className="cert-course-title">{path.title}</div>
            <div className="cert-course-meta">{path.topic} &nbsp;·&nbsp; {path.level}</div>
            <div className="cert-divider" />
            <div className="cert-footer-row">
              <div className="cert-footer-col">
                <div className="cert-footer-label">Issued on</div>
                <div className="cert-footer-value">{issueDate}</div>
                <div className="cert-footer-label" style={{ marginTop: 8 }}>Certificate ID</div>
                <div className="cert-footer-value cert-id-text">{certId}</div>
              </div>
              <div className="cert-seal-wrap"><div className="cert-seal"><Award size={26} /></div><div className="cert-seal-label">Lumintora</div></div>
              <div className="cert-footer-col cert-footer-right">
                {qrDataUrl && <><img src={qrDataUrl} alt="Verify certificate" className="cert-qr" /><div className="cert-footer-label" style={{ marginTop: 6, textAlign: 'center' }}>Scan to verify</div></>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
