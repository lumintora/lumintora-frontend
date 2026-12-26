import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import { Hammer, ArrowRight, Check } from 'lucide-react'

/**
 * Honest placeholder for a pillar whose interactive surface is still in build.
 * It shows the real planned scope and says plainly it is not shipped yet —
 * never a mockup pretending to work.
 */
export default function Pillar({ eyebrow, title, lede, planned = [], ship }) {
  return (
    <AppShell crumbs={[{ label: title }]}>
      <div className="pagehead">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
      </div>

      <div className="soon" style={{ marginBottom: 24 }}>
        <span className="ring"><Hammer size={22} /></span>
        <h3>In active build</h3>
        <p>This pillar is scheduled for the next milestone. It isn’t wired up yet, and we won’t pretend it is — here’s exactly what’s coming.{ship ? ` ${ship}` : ''}</p>
        <Link to="/hld" className="btn btn-primary" style={{ marginTop: 6 }}>Meanwhile, open HLD Studio <ArrowRight size={15} /></Link>
      </div>

      <div className="card">
        <div className="eyebrow" style={{ marginBottom: 14 }}>Planned scope</div>
        <div className="curr-grid">
          {planned.map(p => (
            <div key={p.title} style={{ display: 'flex', gap: 11 }}>
              <Check size={16} color="var(--accent-ink)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <b style={{ fontSize: 14, fontWeight: 550 }}>{p.title}</b>
                <div style={{ color: 'var(--text-2)', fontSize: 13, lineHeight: 1.5, marginTop: 3 }}>{p.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  )
}
