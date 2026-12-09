import { NavLink } from 'react-router'

export default function Navbar({ workspaceTitle }) {
  return (
    <header className="site-header">
      <NavLink to="/" className="wordmark">Rabbit Hole Mapper</NavLink>
      {workspaceTitle && <h1 className="workspace-title" title={workspaceTitle}>{workspaceTitle}</h1>}
      <nav aria-label="Main navigation">
        <NavLink to="/login">Login</NavLink>
      </nav>
    </header>
  )
}
