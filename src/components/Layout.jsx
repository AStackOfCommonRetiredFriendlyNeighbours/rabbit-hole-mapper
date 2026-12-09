import { useState } from 'react'
import { Outlet } from 'react-router'
import Navbar from './Navbar.jsx'

export default function Layout() {
  const [workspaceTitle, setWorkspaceTitle] = useState('')

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar workspaceTitle={workspaceTitle} />
      <main id="main-content" className="page" tabIndex={-1}>
        <Outlet context={{ setWorkspaceTitle }} />
      </main>
    </>
  )
}
