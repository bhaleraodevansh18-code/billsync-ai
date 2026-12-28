import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import BrandLogo from './BrandLogo.jsx';

const links = [
  { to: '/converter', label: 'Converter' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/bank-statement-pdf-to-excel-india', label: 'Bank Statements' },
  { to: '/dashboard', label: 'Dashboard' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  const isAdmin = user?.role === 'admin';
  const navLinks = isAdmin ? [] : links;

  const cls = ({ isActive }) =>
    `relative text-sm py-1 transition-colors ${isActive ? 'text-navy font-medium after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-brand' : 'text-slate2 hover:text-navy'}`;

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-b transition-shadow ${scrolled ? 'border-slate-200 shadow-sm' : 'border-slate-100'}`}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to={isAdmin ? '/admin' : '/'} className="flex items-center gap-2 font-semibold tracking-tight">
          {isAdmin ? (
            <>
              <span className="w-7 h-7 rounded-lg bg-brand text-white grid place-items-center text-sm font-bold">
                <ShieldCheck size={16} />
              </span>
              <span>billsysncai<span className="text-brand"> Admin</span></span>
            </>
          ) : (
            <BrandLogo className="h-7 w-auto" />
          )}
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main">
          {navLinks.map((l) => <NavLink key={l.to} to={l.to} className={cls}>{l.label}</NavLink>)}

          {user ? (
            <div className={`flex items-center gap-3 ${navLinks.length ? 'pl-2 border-l border-slate-200' : ''}`}>
              <Link
                to={user.role === 'admin' ? '/admin' : '/profile'}
                className="flex items-center gap-2 text-sm text-navy hover:text-brand transition-colors"
                title="View account & payment history"
              >
                <span className="w-7 h-7 rounded-full bg-brand/20 text-brand border border-brand/40 grid place-items-center text-xs font-semibold">
                  {user.role === 'admin' ? <ShieldCheck size={14} /> : initials}
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm text-slate2 hover:text-navy border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-lg transition-colors"
              >
                <LogOut size={14} />
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
              <NavLink to="/login" className={cls}>Log in</NavLink>
              <Link
                to="/signup"
                className="bg-brand hover:bg-brand-dark text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                Sign up free
              </Link>
            </div>
          )}
        </nav>

        <button className="md:hidden p-2 -mr-2" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`md:hidden overflow-hidden transition-[max-height] duration-300 ${open ? 'max-h-96' : 'max-h-0'}`}>
        <nav className="border-t border-slate-100 bg-white px-6 py-4 flex flex-col gap-4" aria-label="Mobile">
          {navLinks.map((l) => <NavLink key={l.to} to={l.to} className={cls}>{l.label}</NavLink>)}
          {user ? (
            <div className={`${navLinks.length ? 'pt-3 border-t border-slate-100' : ''} flex items-center justify-between gap-3`}>
              <Link to={user.role === 'admin' ? '/admin' : '/profile'} className="text-sm hover:text-brand transition-colors">
                <div className="font-medium text-navy">{user.name}</div>
                <div className="text-xs text-slate2">{user.email}</div>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm text-slate2 hover:text-navy border border-slate-200 px-3 py-1.5 rounded-lg"
              >
                <LogOut size={14} />
                Log out
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
              <Link to="/login" className="border border-slate-200 text-navy text-sm font-medium px-4 py-2.5 rounded-lg text-center">
                Log in
              </Link>
              <Link to="/signup" className="bg-brand text-white text-sm font-medium px-4 py-2.5 rounded-lg text-center">
                Sign up free
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
