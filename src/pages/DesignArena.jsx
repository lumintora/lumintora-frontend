import Pillar from './Pillar'

export default function DesignArena() {
  return (
    <Pillar
      eyebrow="Design Arena"
      title="Timed design challenges"
      lede="Interview-grade simulations under the clock: progressive difficulty, multi-dimensional evaluation and feedback that reads like a senior reviewer's."
      planned={[
        { title: 'Timed challenges', desc: 'A brief, a canvas and a countdown — design under the same pressure as the real thing.' },
        { title: 'Interview simulation', desc: 'Clarifying questions, capacity, architecture and a trade-off defence round.' },
        { title: 'Multi-dimensional scoring', desc: 'Scalability, availability, consistency, cost and trade-off reasoning, scored separately.' },
        { title: 'Detailed feedback', desc: 'What was right, what was missing, how it fails in production and what a stronger design looks like.' },
      ]}
    />
  )
}
