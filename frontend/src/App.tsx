import { Routes, Route, Navigate } from 'react-router-dom'
import UsersPage from './pages/UsersPage'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<Navigate to="/users" replace />} />
        <Route path="/users" element={<UsersPage />} />
      </Routes>
    </div>
  )
}
