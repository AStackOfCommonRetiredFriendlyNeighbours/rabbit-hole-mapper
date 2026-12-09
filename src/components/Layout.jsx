import { Outlet } from 'react-router'
import Navbar from './Navbar.jsx'

export default function Layout() {
  // TODO: Extend the shared page shell as the application grows.
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content" className="page" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  )
}
