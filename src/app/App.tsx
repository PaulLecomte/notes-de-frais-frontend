import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, RequireAuth, useAuth } from '@/features/auth'
import ClaimDetailPage from '@/pages/ClaimDetailPage'
import LoginPage from '@/pages/LoginPage'
import MyClaimsPage from '@/pages/MyClaimsPage'
import ReimbursementsPage from '@/pages/ReimbursementsPage'
import ReviewListPage from '@/pages/ReviewListPage'
import StatsPage from '@/pages/StatsPage'
import { AppShell } from './AppShell'

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<MyClaimsPage />} />
        <Route path="claims/:id" element={<ClaimDetailPage />} />
        <Route path="review" element={<ReviewListPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route
          path="reimbursements"
          element={
            <RequireAuth admin>
              <ReimbursementsPage />
            </RequireAuth>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
