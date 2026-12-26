import Pillar from './Pillar'

export default function EngineeringLabs() {
  return (
    <Pillar
      eyebrow="Engineering Labs"
      title="Hands-on production scenarios"
      lede="Operate systems under stress: inject faults, diagnose bottlenecks and evolve an architecture when the requirements change underneath you."
      ship="Simulations build on the same deterministic models as the HLD canvas."
      planned={[
        { title: 'Fault injection', desc: 'Kill a node, partition the network, saturate a disk — watch your design hold or fail.' },
        { title: 'Bottleneck diagnosis', desc: 'Read the signals, find the constraint, and defend the fix.' },
        { title: 'Capacity & load scenarios', desc: 'Push traffic past the design point and reason about what breaks first.' },
        { title: 'Architecture evolution', desc: 'A working design, a new requirement, and a migration path with no downtime.' },
      ]}
    />
  )
}
