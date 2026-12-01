import { Routes, Route, Navigate } from 'react-router-dom'
import TodosPage from './pages/TodosPage.jsx'
import SignInPage from './pages/SignInPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import { useUser } from './lib/auth.jsx'

function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
      Loading…
    </main>
  )
}

function RequireUser({ children }) {
  const user = useUser()
  if (user === undefined) return <Loading />
  if (!user) return <Navigate to="/signin" replace />
  return children
}

function SignedOutOnly({ children }) {
  const user = useUser()
  if (user === undefined) return <Loading />
  if (user) return <Navigate to="/" replace />
  return children
}

// One page per address:
//   /          the todo list (signed in only)
//   /signin    sign in
//   /signup    create an account
export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <RequireUser>
            <TodosPage />
          </RequireUser>
        }
      />
      <Route
        path="/signin"
        element={
          <SignedOutOnly>
            <SignInPage />
          </SignedOutOnly>
        }
      />
      <Route
        path="/signup"
        element={
          <SignedOutOnly>
            <SignUpPage />
          </SignedOutOnly>
        }
      />
    </Routes>
  )
}
