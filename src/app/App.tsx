import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { AuthProvider, RequireAuth, useAuth, type LoginRedirectState } from '@/features/auth'
import ClaimDetailPage from '@/pages/ClaimDetailPage'
import LoginPage from '@/pages/LoginPage'
import MyClaimsPage from '@/pages/MyClaimsPage'
import ReimbursementsPage from '@/pages/ReimbursementsPage'
import ReviewListPage from '@/pages/ReviewListPage'
import StatsPage from '@/pages/StatsPage'
import UsersPage from '@/pages/UsersPage'
import { AppShell } from './AppShell'

function AppRoutes() {
  const { user } = useAuth()
  // Une fois connecté : retour à la page quittée lors d'une expiration de session, sinon l'accueil
  const afterLogin = (useLocation().state as LoginRedirectState | null)?.from ?? '/'
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={afterLogin} replace /> : <LoginPage />} />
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
        <Route
          path="users"
          element={
            <RequireAuth admin>
              <UsersPage />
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
