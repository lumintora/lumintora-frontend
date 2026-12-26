import Pillar from './Pillar'

export default function LldWorkshop() {
  return (
    <Pillar
      eyebrow="LLD Workshop"
      title="Low-level design"
      lede="Object modelling, SOLID, design patterns and executable class-design challenges — graded on extensibility and test coverage, not just whether it compiles."
      ship="Executable challenges run in an isolated sandbox."
      planned={[
        { title: 'OOP & SOLID', desc: 'Encapsulation, composition over inheritance, and each SOLID principle with a refactor exercise.' },
        { title: 'Design patterns', desc: 'Strategy, Observer, Factory, Adapter, State and friends — when each is the right and wrong call.' },
        { title: 'Class-design challenges', desc: 'Parking lot, elevator, rate limiter, ticket booking — requirements, constraints, hidden tests.' },
        { title: 'Code workspace', desc: 'Editor plus test execution in a secure sandbox; submissions persisted and graded.' },
        { title: 'UML & sequence diagrams', desc: 'Model relationships and interactions before writing the first line.' },
        { title: 'Concurrency & thread safety', desc: 'Race conditions, transaction boundaries and testable state management.' },
      ]}
    />
  )
}
