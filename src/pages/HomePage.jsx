import { Link } from 'react-router'

export default function HomePage() {
  // TODO: Expand the public introduction once the core workflow is ready.
  return (
    <section>
      <p className="eyebrow">Research workspace · project scaffold</p>
      <h1>Rabbit Hole Mapper</h1>
      <p>Follow your curiosity. Map your discoveries.</p>
      <p>Plan research paths and keep discoveries, notes and sources connected.</p>
      <Link to="/rabbit-holes">Open your Rabbit Holes</Link>
    </section>
  )
}
