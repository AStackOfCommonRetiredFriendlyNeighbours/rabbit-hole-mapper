import { NavLink } from 'react-router'

export default function Navbar() {
  // TODO: Add login/logout navigation when authentication is implemented.
  return (
    <header className="site-header">
      <NavLink to="/" className="wordmark">Rabbit Hole Mapper</NavLink>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/login">Login</NavLink>
        <NavLink to="/editor">Editor</NavLink>
      </nav>
    </header>
  )
}
