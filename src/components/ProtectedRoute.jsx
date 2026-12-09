import { Outlet, useOutletContext } from 'react-router'

export default function ProtectedRoute() {
  const context = useOutletContext()
  // TODO: Check course login state and redirect unauthenticated users to /login.
  // This placeholder allows everyone through; it provides no route protection.
  return <Outlet context={context} />
}
