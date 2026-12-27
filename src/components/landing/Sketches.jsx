/* Original hand-drawn SVG illustrations for the homepage — no stock images.
 * A fractal-noise displacement filter gives clean paths a sketched, human wobble;
 * labels use the Caveat handwriting font. Strokes use currentColor so they adapt
 * to light/dark; accent bits use the brand violet. */

export function HeroSketch() {
  return (
    <svg className="sketch" viewBox="0 0 440 360" fill="none" role="img"
      aria-label="A hand-drawn whiteboard sketch of a system design: client, API, cache and database">
      <defs>
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" />
        </filter>
      </defs>

      <g filter="url(#rough)" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        {/* whiteboard cloud */}
        <path className="faint" d="M74 48 q-20 0 -20 20 q-20 2 -14 22 q-6 18 18 18 l250 0 q30 2 30 -18 q16 -12 0 -28 q4 -24 -24 -22 q-14 -16 -36 -4 q-18 -16 -40 2 q-22 -10 -34 6 q-22 -4 -28 10 q-14 -2 -12 10 z" />

        {/* Client */}
        <rect x="26" y="168" width="100" height="52" rx="9" />
        {/* API (accent) */}
        <rect className="ac" x="176" y="162" width="92" height="60" rx="9" />
        {/* Cache */}
        <rect x="322" y="104" width="92" height="48" rx="9" />
        {/* DB cylinder */}
        <path d="M322 236 a46 13 0 0 0 92 0 l0 52 a46 13 0 0 1 -92 0 z" />
        <ellipse cx="368" cy="236" rx="46" ry="13" />

        {/* arrows */}
        <path d="M126 194 l48 -2" />
        <path className="ac" d="M166 188 l10 6 -10 7" />
        <path d="M268 176 l54 -40" />
        <path d="M312 130 l12 3 -5 11" />
        <path d="M268 206 l54 42" />
        <path d="M312 240 l12 -3 -4 11" />
      </g>

      {/* clean labels */}
      <g className="lbl" fill="currentColor" stroke="none" fontFamily="var(--font-mono)" fontSize="12">
        <text x="76" y="199" textAnchor="middle">Client</text>
        <text x="222" y="197" textAnchor="middle" className="ac-fill">API</text>
        <text x="368" y="133" textAnchor="middle">Cache</text>
        <text x="368" y="270" textAnchor="middle">DB</text>
      </g>

      {/* handwritten annotations */}
      <g className="hand ac-fill" fill="currentColor" stroke="none">
        <text x="150" y="330" fontSize="26">graded for real — not vibes</text>
      </g>
      <g className="hand faint-fill" fill="currentColor" stroke="none">
        <text x="300" y="86" fontSize="22">~90k req/s</text>
      </g>
    </svg>
  )
}

/* Hand-drawn underline for a highlighted word. */
export function Squiggle() {
  return (
    <svg className="squiggle" viewBox="0 0 240 16" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 10 q34 -9 66 -3 q44 9 78 -1 q42 -8 90 2" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

/* Small hand-drawn arrow (points from a note to a thing). */
export function DoodleArrow({ className = '' }) {
  return (
    <svg className={`doodle-arrow ${className}`} viewBox="0 0 70 50" fill="none" aria-hidden="true">
      <g stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 6 q30 6 44 34" />
        <path d="M38 34 l12 8 2 -15" />
      </g>
    </svg>
  )
}
