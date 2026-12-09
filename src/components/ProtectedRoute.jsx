import { Outlet } from 'react-router'

export default function ProtectedRoute() {
  // TODO: Check course login state and redirect unauthenticated users to /login.
  // This placeholder allows everyone through; it provides no route protection.
  return <Outlet />
}
