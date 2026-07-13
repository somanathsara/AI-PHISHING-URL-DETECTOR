import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, LogOut } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../hooks/useAuth';

const NAV_LINKS = [
  { to: '/', label: 'Scanner' },
  { to: '/history', label: 'History' },
];

export default function Navbar({ theme, onToggleTheme }) {
  const { pathname } = useLocation();
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-sm font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-signal-safe/40 bg-signal-safe/10 text-signal-safe">
            <ShieldCheck size={16} />
          </span>
          <span>
            URL<span className="text-signal-safe">/</span>DETECTOR
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                pathname === link.to
                  ? 'bg-[var(--bg-elevated)] text-[var(--text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                pathname === '/admin'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          {user ? (
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">{user.name}</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-[var(--text)] px-3.5 py-1.5 text-xs font-semibold text-[var(--bg)]"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>

      <div className="flex md:hidden items-center gap-1 border-t border-[var(--border)] px-4 py-1.5 overflow-x-auto">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium ${
              pathname === link.to ? 'bg-[var(--bg-elevated)] text-[var(--text)]' : 'text-[var(--text-muted)]'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
