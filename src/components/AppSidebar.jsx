import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Upload, Landmark, FileCode2, Truck, LayoutDashboard,
  CreditCard, User, LogOut, Menu, X, Mail, Layers, IndianRupee,
  Calendar, Loader2, ExternalLink, ChevronUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getProfile } from '../api.js';
import BrandLogo from './BrandLogo.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/converter', label: 'Converter', icon: Upload },
  { to: '/bank-statement-pdf-to-excel-india', label: 'Bank Statements', icon: Landmark },
  { to: '/pdf-invoice-to-tally-xml', label: 'Tally XML', icon: FileCode2 },
  { to: '/transport-lr-bilty-to-excel', label: 'Transport LR', icon: Truck },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/pricing', label: 'Pricing & Plans', icon: CreditCard },
  { to: '/profile', label: 'Settings & Billing', icon: User },
];

const PLAN_LABELS = {
  free: 'Free Trial',
  'credit-pack': 'Credit Pack',
  pro: 'CA / Office Pro',
  admin: 'Admin',
};

export default function AppSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleUserData = async () => {
    const next = !showCard;
    setShowCard(next);
    if (next && !profile) {
      setLoadingProfile(true);
      try {
        const res = await getProfile();
        setProfile(res);
      } catch {
        // Fallback cleanly to cached auth user
      } finally {
        setLoadingProfile(false);
      }
    }
  };

  const u = profile?.user || user || {};
  const summary = profile?.summary || { paymentCount: 0, totalSpent: 0, totalPages: u.pagesUploaded || 0 };
  const joined = u.createdAt
    ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

  const linkCls = ({ isActive }) =>
    `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#FF6B4A]/15 text-[#FFF0EB] after:absolute after:right-0 after:top-1.5 after:bottom-1.5 after:w-[3px] after:rounded-full after:bg-[#FF6B4A]'
        : 'text-[#a79fbd] hover:text-[#FFF0EB] hover:bg-white/[0.04]'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div className="px-4 h-16 flex items-center justify-between border-b border-white/[0.08] shrink-0">
        <Link to="/" onClick={() => setMobileOpen(false)} className="min-w-0">
          <BrandLogo className="h-6 w-auto" animate />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-[#a79fbd] hover:text-[#FFF0EB]"
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={linkCls}
          >
            <Icon size={17} className="shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom user data quick panel + profile button + logout */}
      <div className="relative p-3 border-t border-white/[0.08] shrink-0 space-y-2">
        {showCard && (
          <div className="absolute left-3 right-3 bottom-full mb-2 rounded-xl border border-white/15 bg-[#181426] p-4 shadow-2xl shadow-black/60 z-50">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/[0.08]">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#FFF0EB] truncate">{u.name}</div>
                <div className="text-[11px] text-[#a79fbd] truncate flex items-center gap-1 mt-0.5">
                  <Mail size={11} className="shrink-0" />
                  <span className="truncate">{u.email}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCard(false)}
                className="text-[#a79fbd] hover:text-[#FFF0EB] p-0.5"
                aria-label="Close user details"
              >
                <X size={14} />
              </button>
            </div>

            {loadingProfile ? (
              <div className="py-5 grid place-items-center">
                <Loader2 size={18} className="animate-spin text-[#FF6B4A]" />
              </div>
            ) : (
              <div className="py-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#a79fbd]">Current Plan</span>
                  <span className="font-semibold text-[#FF8A65]">{PLAN_LABELS[u.plan] || u.plan || 'Free Trial'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#a79fbd] inline-flex items-center gap-1"><Layers size={11} />Credits Left</span>
                  <span className="font-semibold text-[#FFF0EB] tabular-nums">{u.credits ?? 0} pages</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#a79fbd] inline-flex items-center gap-1"><CreditCard size={11} />Payments Made</span>
                  <span className="font-semibold text-[#FFF0EB] tabular-nums">{summary.paymentCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#a79fbd] inline-flex items-center gap-1"><IndianRupee size={11} />Total Paid</span>
                  <span className="font-semibold text-emerald-700 tabular-nums">₹{Number(summary.totalSpent || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#a79fbd] inline-flex items-center gap-1"><Calendar size={11} />Joined</span>
                  <span className="text-[#FFF0EB]">{joined}</span>
                </div>
              </div>
            )}

            <Link
              to="/profile"
              onClick={() => { setShowCard(false); setMobileOpen(false); }}
              className="mt-1 w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#FF6B4A] hover:bg-[#f0523d] rounded-lg py-2 transition-colors"
            >
              <span>View Full Profile</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={toggleUserData}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
            showCard ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'
          }`}
          title="Click to view your MongoDB account & payment data"
        >
          <span className="w-8 h-8 rounded-full bg-[#FF6B4A]/20 text-[#FF8A65] border border-[#FF6B4A]/40 grid place-items-center text-xs font-semibold shrink-0">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#FFF0EB] truncate">{user?.name}</div>
            <div className="text-[11px] text-[#a79fbd] truncate">{user?.email}</div>
          </div>
          <ChevronUp
            size={14}
            className={`text-[#a79fbd] shrink-0 transition-transform duration-200 ${showCard ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed top bar with clean right-aligned Log out button */}
      <header className="hidden lg:flex items-center justify-end fixed top-0 left-[240px] right-0 h-14 z-30 bg-[#0F0B1A]/90 backdrop-blur-xl border-b border-white/[0.08] px-6">
        <button
          type="button"
          onClick={handleLogout}
          title="Log out"
          aria-label="Log out"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.03] hover:border-[#FF6B4A]/60 hover:text-[#FFF0EB] text-[#a79fbd] text-xs font-medium px-3.5 py-2 transition-colors"
        >
          <LogOut size={15} />
          <span>Log out</span>
        </button>
      </header>

      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-[#120E1E]/95 backdrop-blur-xl border-b border-white/[0.08] px-4 flex items-center justify-between">
        <Link to="/">
          <BrandLogo className="h-6 w-auto" animate />
        </Link>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 text-[#a79fbd] hover:text-[#FFF0EB]"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={18} />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 text-[#FFF0EB]"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </div>
      </header>

      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-[248px] h-full bg-[#120E1E] border-r border-white/[0.08] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop fixed left sidebar */}
      <aside className="hidden lg:flex lg:flex-col fixed top-0 left-0 bottom-0 w-[240px] z-30 bg-[#120E1E] border-r border-white/[0.08]">
        {sidebarContent}
      </aside>
    </>
  );
}
