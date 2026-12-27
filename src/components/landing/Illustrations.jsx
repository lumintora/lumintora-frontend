/* Original, designed SVG illustrations for the homepage (proofline-style —
 * bespoke diagrams, not screenshots, not doodles). Clean precise strokes, brand
 * palette via CSS classes so they adapt to light/dark. Styles: app.css (.il-*) */

function Defs() {
  return (
    <defs>
      <marker id="ar" markerWidth="8" markerHeight="8" refX="5.5" refY="4" orient="auto">
        <path d="M1 1 L6.5 4 L1 7 Z" className="il-arrow" />
      </marker>
      <marker id="arac" markerWidth="8" markerHeight="8" refX="5.5" refY="4" orient="auto">
        <path d="M1 1 L6.5 4 L1 7 Z" className="il-arrow-ac" />
      </marker>
    </defs>
  )
}

/* Hero: a graded system architecture (flow + a grade panel). */
export function HeroSystemDiagram() {
  return (
    <svg className="il" viewBox="0 0 760 290" fill="none" role="img"
      aria-label="A system architecture — client to API to cache and database — with a design grade of A">
      <Defs />
      {/* edges */}
      <path className="il-edge-ac" d="M158 148 H224" markerEnd="url(#arac)" />
      <path className="il-edge" d="M346 134 C392 108 404 94 430 90" markerEnd="url(#ar)" />
      <path className="il-edge" d="M346 164 C392 192 404 204 430 208" markerEnd="url(#ar)" />

      {/* Client */}
      <rect className="il-node" x="44" y="120" width="114" height="56" rx="12" />
      <text className="il-label" x="101" y="153" textAnchor="middle">Client</text>

      {/* API (accent) */}
      <rect className="il-node-ac" x="226" y="112" width="120" height="72" rx="12" />
      <text className="il-label-ac" x="286" y="153" textAnchor="middle">API</text>

      {/* Cache */}
      <rect className="il-node" x="430" y="64" width="124" height="52" rx="12" />
      <text className="il-label" x="492" y="95" textAnchor="middle">Cache</text>

      {/* DB cylinder */}
      <path className="il-node" d="M430 198 a62 15 0 0 0 124 0 l0 42 a62 15 0 0 1 -124 0 z" />
      <ellipse className="il-node" cx="492" cy="198" rx="62" ry="15" />
      <text className="il-label" x="492" y="236" textAnchor="middle">Database</text>

      {/* grade panel */}
      <g>
        <circle className="il-gauge-track" cx="672" cy="78" r="40" />
        <path className="il-gauge-fill" d="M672 38 A40 40 0 1 1 637 98" />
        <text className="il-num" x="672" y="90" textAnchor="middle">A</text>
        <rect className="il-chip-bg" x="606" y="140" width="132" height="28" rx="14" />
        <text className="il-chip-tx" x="672" y="158" textAnchor="middle">p99 · 42 ms</text>
        <rect className="il-chip-bg" x="606" y="176" width="132" height="28" rx="14" />
        <text className="il-chip-tx" x="672" y="194" textAnchor="middle">avail · 99.95%</text>
        <rect className="il-chip-bg" x="606" y="212" width="132" height="28" rx="14" />
        <text className="il-chip-tx" x="672" y="230" textAnchor="middle">load · 90k rps</text>
      </g>
    </svg>
  )
}

/* Feature: one design, verified in five languages → identical output. */
export function FiveLangsDiagram() {
  const langs = ['Java', 'Python', 'Go', 'TypeScript', 'C++']
  return (
    <svg className="il" viewBox="0 0 560 300" fill="none" role="img"
      aria-label="Five languages — Java, Python, Go, TypeScript, C++ — producing one identical, verified output">
      <Defs />
      {langs.map((l, i) => {
        const y = 36 + i * 52
        return (
          <g key={l}>
            <rect className={i === 0 ? 'il-node-ac' : 'il-node'} x="22" y={y} width="150" height="38" rx="10" />
            <text className={i === 0 ? 'il-label-ac' : 'il-label'} x="97" y={y + 24} textAnchor="middle">{l}</text>
            <path className="il-edge" d={`M172 ${y + 19} C250 ${y + 19} 300 150 372 150`} markerEnd="url(#ar)" />
          </g>
        )
      })}
      <rect className="il-node-ac" x="372" y="118" width="166" height="64" rx="12" />
      <circle className="il-check-bg" cx="398" cy="150" r="11" />
      <path className="il-check" d="M393 150 l4 4 7 -8" />
      <text className="il-label-ac" x="420" y="146" textAnchor="start">identical</text>
      <text className="il-chip-tx" x="420" y="164" textAnchor="start">verified output</text>
      <text className="il-cap" x="455" y="214" textAnchor="middle">npm run verify:lld</text>
    </svg>
  )
}

/* Feature: the interview-answer flow. */
export function SolutionFlowDiagram() {
  const steps = ['Requirements', 'Scale', 'Design', 'Trade-offs', 'Follow-ups']
  return (
    <svg className="il" viewBox="0 0 620 150" fill="none" role="img"
      aria-label="How each interview question is solved: requirements, scale, design, trade-offs, follow-ups">
      <Defs />
      {steps.map((s, i) => {
        const x = 8 + i * 123
        return (
          <g key={s}>
            <rect className={i === 0 ? 'il-node-ac' : 'il-node'} x={x} y="54" width="108" height="46" rx="10" />
            <circle className={i === 0 ? 'il-step-ac' : 'il-step'} cx={x + 20} cy="44" r="13" />
            <text className="il-step-n" x={x + 20} y="48" textAnchor="middle">{i + 1}</text>
            <text className="il-label-sm" x={x + 58} y="81" textAnchor="middle">{s}</text>
            {i < steps.length - 1 && (
              <path className="il-edge" d={`M${x + 108} 77 H${x + 123}`} markerEnd="url(#ar)" />
            )}
          </g>
        )
      })}
    </svg>
  )
}

/* Feature: design on a graded canvas. */
export function GradedCanvasDiagram() {
  return (
    <svg className="il" viewBox="0 0 560 300" fill="none" role="img"
      aria-label="An architecture laid out on a canvas and scored 94 out of 100">
      <Defs />
      <rect className="il-canvas" x="16" y="16" width="528" height="268" rx="14" />
      {/* mini architecture inside the canvas */}
      <path className="il-edge-ac" d="M150 150 H206" markerEnd="url(#arac)" />
      <path className="il-edge" d="M330 150 H386" markerEnd="url(#ar)" />
      <rect className="il-node" x="56" y="124" width="94" height="52" rx="10" />
      <text className="il-label-sm" x="103" y="154" textAnchor="middle">Client</text>
      <rect className="il-node-ac" x="208" y="124" width="122" height="52" rx="10" />
      <text className="il-label-ac" x="269" y="154" textAnchor="middle">Service</text>
      <path className="il-node" d="M386 176 a44 12 0 0 0 88 0 l0 -34 a44 12 0 0 0 -88 0 z" />
      <ellipse className="il-node" cx="430" cy="142" rx="44" ry="12" />
      <text className="il-label-sm" x="430" y="166" textAnchor="middle">DB</text>
      {/* score badge */}
      <rect className="il-score" x="360" y="36" width="156" height="60" rx="12" />
      <text className="il-num-sm" x="384" y="80">94</text>
      <text className="il-cap" x="430" y="66" textAnchor="start">/ 100</text>
      <rect className="il-meter-track" x="430" y="74" width="72" height="7" rx="4" />
      <rect className="il-meter-fill" x="430" y="74" width="66" height="7" rx="4" />
      <text className="il-cap" x="40" y="268" textAnchor="start">graded · deterministic</text>
    </svg>
  )
}
