import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import Navbar from './Navbar.jsx'

const sessionKey = 'rabbit-hole-mapper.username'

export default function Layout() {
  const [workspaceTitle, setWorkspaceTitle] = useState('')
  const [username, setUsername] = useState(() => sessionStorage.getItem(sessionKey))
  const navigate = useNavigate()

  function signIn(signedInUsername) {
    sessionStorage.setItem(sessionKey, signedInUsername)
    setUsername(signedInUsername)
  }

  function signOut() {
    sessionStorage.removeItem(sessionKey)
    setUsername(null)
    navigate('/login', { replace: true })
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar workspaceTitle={workspaceTitle} username={username} signOut={signOut} />
      <main id="main-content" className="page" tabIndex={-1}>
        <Outlet context={{ setWorkspaceTitle, isSignedIn: Boolean(username), signIn }} />
      </main>
    </>
  )
}
