import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import useTheme from './hooks/useTheme';
import { AuthProvider } from './hooks/useAuth';

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <Navbar theme={theme} onToggleTheme={toggleTheme} />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/history" element={<History />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
        <footer className="mx-auto max-w-6xl px-4 py-10 text-center text-xs text-[var(--text-muted)] sm:px-6">
          URL Detector — heuristic scanning only, not a substitute for enterprise threat intelligence.
        </footer>
      </div>
    </AuthProvider>
  );
}
