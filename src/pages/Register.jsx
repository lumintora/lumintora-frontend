import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Mail, Lock, User, AtSign, ArrowRight, ArrowLeft, Check, X, Gauge, Boxes, BrainCircuit } from 'lucide-react'
import Logo from '../components/Logo'
import GoogleIcon from '../components/GoogleIcon'
import { API_BASE } from '../lib/api'
import '../styles/app.css'

function usernameStatus(val) {
  if (!val) return null
  if (val.length < 3) return { ok: false, msg: 'At least 3 characters' }
  if (val.length > 30) return { ok: false, msg: 'Max 30 characters' }
  if (!/^[a-zA-Z0-9_-]+$/.test(val)) return { ok: false, msg: 'Only letters, numbers, - and _' }
  return { ok: true, msg: 'Looks good' }
}

const PERKS = [
  { icon: Gauge, text: 'HLD Studio — design on a graded canvas' },
  { icon: Boxes, text: 'LLD Workshop — executable class design' },
  { icon: BrainCircuit, text: 'AI/ML Systems — production AI engineering' },
]

export default function Register() {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()
  const uStatus = usernameStatus(username)

  const submit = async (e) => {
    e.preventDefault(); setError('')
    if (!uStatus?.ok) { setError('Please enter a valid username'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try { await register(email, name, username, password); navigate('/overview') }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="auth">
      <div className="auth-brand">
        <Link to="/" className="top" aria-label="Lumintora"><Logo size={26} dark="var(--text-2)" surface="var(--bg-1)" /></Link>
        <div className="mid">
          <span className="eyebrow">Create your account</span>
          <h2>Build systems.<br />Prove you can.</h2>
          <p className="sub">Free to start, no card needed. Design your first system in minutes.</p>
          <div className="auth-feats">
            {PERKS.map(p => (
              <div key={p.text} className="auth-feat"><span className="fi"><p.icon size={15} /></span>{p.text}</div>
            ))}
          </div>
        </div>
        <div className="foot">// engineering mastery environment</div>
      </div>

      <div className="auth-right">
        <div className="auth-form">
          <Link to="/" className="auth-back"><ArrowLeft size={14} /> Back to home</Link>
          <h1>Create account</h1>
          <p className="lede">Start designing real systems today.</p>
          <form onSubmit={submit}>
            {error && <div className="auth-error">{error}</div>}
            <div className="field">
              <label>Full name</label>
              <div className="inp"><User size={15} /><input value={name} onChange={e => setName(e.target.value)} placeholder="Ada Lovelace" required /></div>
            </div>
            <div className="field">
              <label>Username</label>
              <div className="inp"><AtSign size={15} /><input value={username} onChange={e => setUsername(e.target.value)} placeholder="ada" required /></div>
              {uStatus && <div className={`hint ${uStatus.ok ? 'ok' : 'no'}`}>{uStatus.ok ? <Check size={13} /> : <X size={13} />}{uStatus.msg}</div>}
            </div>
            <div className="field">
              <label>Email</label>
              <div className="inp"><Mail size={15} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@domain.com" required /></div>
            </div>
            <div className="field">
              <label>Password</label>
              <div className="inp"><Lock size={15} /><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" required /></div>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 6 }}>
              {loading ? 'Creating…' : <>Create account <ArrowRight size={15} /></>}
            </button>
          </form>
          <div className="auth-or">or</div>
          <button type="button" className="btn-google" onClick={() => { window.location.href = `${API_BASE}/api/v1/auth/google` }}>
            <GoogleIcon /> Continue with Google
          </button>
          <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
        </div>
      </div>
    </div>
  )
}
