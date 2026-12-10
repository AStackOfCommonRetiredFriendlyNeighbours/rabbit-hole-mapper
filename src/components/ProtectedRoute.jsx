import { Navigate, Outlet, useOutletContext } from 'react-router'

export default function ProtectedRoute() {
  const context = useOutletContext()
  if (!context.isSignedIn) return <Navigate to="/login" replace />

  return <Outlet context={context} />
}
