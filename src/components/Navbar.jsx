import { NavLink } from 'react-router'
import logo from '../assets/logo.svg'

export default function Navbar({ workspaceTitle, username, signOut }) {
  return (
    <header className="site-header">
      <NavLink to="/" className="wordmark">
        <img className="brand-symbol" src={logo} width="32" height="32" alt="" aria-hidden="true" />
        <span>Rabbit Hole Mapper</span>
      </NavLink>
      {workspaceTitle && <h1 className="workspace-title" title={workspaceTitle}>{workspaceTitle}</h1>}
      {username && (
        <div className="header-account">
          <span>{username}</span>
          <button className="logout-action" type="button" aria-label="Log out" title="Log out" onClick={signOut}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h6m4-12 4 4-4 4m-6-4h10" />
            </svg>
          </button>
        </div>
      )}
    </header>
  )
}
