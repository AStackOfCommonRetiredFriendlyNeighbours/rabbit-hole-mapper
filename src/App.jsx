import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RabbitHolesPage from './pages/RabbitHolesPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import EditorPage from './pages/EditorPage.jsx'
import EditNodePage from './pages/EditNodePage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route index element={<RabbitHolesPage />} />
          <Route path="rabbit-holes" element={<Navigate to="/" replace />} />
          <Route path="editor/:rootId" element={<EditorPage />} />
          <Route path="editor" element={<EditorPage />} />
          <Route path="nodes/:id" element={<EditNodePage />} />
        </Route>
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  )
}
