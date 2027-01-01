import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import AuthCallbackPage from './context/AuthCallback';
import HomePage from './pages/HomePage';
import BoardPage from './pages/BoardPage';
import ProfilePage from './pages/ProfilePage';
import './index.css'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 flex items-center justify-center">Loading…</p>;
  return user ? children : <Navigate to="/login" replace />;
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <p className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 flex items-center justify-center">Loading…</p>;
  // Logged in -> board, logged out -> landing page
  return user ? <Navigate to="/board" replace /> : <HomePage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            {/* OAuth success handler redirects here */}
            <Route path="/auth/callback" element={<AuthCallbackPage />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="/board" element={<BoardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}