import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { NotificationBell } from './NotificationBell';
import logoUrl from '../assets/medicoo-logo.png';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-primary-100 text-primary-800' : 'text-slate-600 hover:bg-white/80 hover:text-primary-700'}`;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const isAuthenticated = Boolean(user);
  const displayName = profile?.full_name ?? user?.email ?? 'Account';
  const role = profile?.role;

  const logout = async () => {
    try {
      await signOut();
      toast.success('Signed out');
      navigate('/');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to sign out');
    }
  };

  const links = (
    <>
      <NavLink to="/" className={navLinkClass}>Home</NavLink>
      <NavLink to="/doctors" className={navLinkClass}>Doctors</NavLink>
      {isAuthenticated && role !== 'admin' ? <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink> : null}
      {role === 'admin' ? <NavLink to="/admin" className={navLinkClass}>Admin</NavLink> : null}
    </>
  );

  return (
    <header className="sticky top-0 z-20 px-3 py-3">
      <nav className="page-shell glass-panel flex h-16 items-center justify-between rounded-2xl">
        <Link to="/" className="flex items-center gap-3 text-xl font-extrabold text-primary-700">
          <img src={logoUrl} alt="" className="h-12 w-12 rounded-2xl object-cover shadow-sm" />
          Medicoo
        </Link>
        <div className="hidden items-center gap-1 md:flex">{links}</div>
        <div className="hidden items-center gap-3 md:flex">
          <NotificationBell />
          {isAuthenticated ? (
            <>
              <span className="text-sm font-semibold text-slate-600">{displayName}</span>
              <button onClick={logout} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-primary-700 hover:text-primary-700 focus-ring">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 focus-ring">Login</Link>
              <Link to="/register" className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-800 focus-ring">Register</Link>
            </>
          )}
        </div>
        <button onClick={() => setMobileOpen((value) => !value)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 md:hidden focus-ring" aria-label="Open menu">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>
      {mobileOpen ? (
        <div className="mx-3 rounded-2xl border border-white/70 bg-white/90 shadow-ambient backdrop-blur-xl md:hidden">
          <div className="page-shell flex flex-col gap-2 py-4" onClick={() => setMobileOpen(false)}>
            {links}
            <div className="flex items-center justify-between pt-2">
              <NotificationBell />
              {isAuthenticated ? (
                <button onClick={logout} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700">Sign out</button>
              ) : (
                <div className="flex gap-2">
                  <Link to="/login" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700">Login</Link>
                  <Link to="/register" className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-bold text-white">Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
