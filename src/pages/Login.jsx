import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Mail, Lock, ArrowRight, ArrowLeft, Gauge, PenTool, LineChart } from 'lucide-react'
import Logo from '../components/Logo'
import GoogleIcon from '../components/GoogleIcon'
import { API_BASE } from '../lib/api'
import '../styles/app.css'

const FEATURES = [
  { icon: Gauge, text: 'Deterministic grading — reproducible, never faked' },
  { icon: PenTool, text: 'Design real architectures on a live canvas' },
  { icon: LineChart, text: 'Progress that measures engineering competency' },
]

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try { await login(email, password); navigate('/overview') }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="auth">
      <div className="auth-brand">
        <Link to="/" className="top" aria-label="Lumintora"><Logo size={26} dark="var(--text-2)" surface="var(--bg-1)" /></Link>
        <div className="mid">
          <span className="eyebrow">Welcome back</span>
          <h2>Engineering systems,<br />not answers.</h2>
          <p className="sub">Pick up where you left off — your designs, submissions and progress are saved.</p>
          <div className="auth-feats">
            {FEATURES.map(f => (
              <div key={f.text} className="auth-feat"><span className="fi"><f.icon size={15} /></span>{f.text}</div>
            ))}
          </div>
        </div>
        <div className="foot">// engineering mastery environment</div>
      </div>

      <div className="auth-right">
        <div className="auth-form">
          <Link to="/" className="auth-back"><ArrowLeft size={14} /> Back to home</Link>
          <h1>Sign in</h1>
          <p className="lede">Enter your credentials to continue.</p>
          <form onSubmit={submit}>
            {error && <div className="auth-error">{error}</div>}
            <div className="field">
              <label>Email</label>
              <div className="inp"><Mail size={15} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@domain.com" required /></div>
            </div>
            <div className="field">
              <label>Password</label>
              <div className="inp"><Lock size={15} /><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required /></div>
            </div>
            <div style={{ textAlign: 'right', marginBottom: 14 }}>
              <Link to="/forgot-password" style={{ fontSize: 12.5, color: 'var(--text-2)' }}>Forgot password?</Link>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Signing in…' : <>Sign in <ArrowRight size={15} /></>}
            </button>
          </form>
          <div className="auth-or">or</div>
          <button type="button" className="btn-google" onClick={() => { window.location.href = `${API_BASE}/api/v1/auth/google` }}>
            <GoogleIcon /> Continue with Google
          </button>
          <div className="auth-switch">Don't have an account? <Link to="/register">Create one free</Link></div>
        </div>
      </div>
    </div>
  )
}
