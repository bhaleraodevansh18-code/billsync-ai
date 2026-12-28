import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import AppSidebar from './components/AppSidebar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Landing from './pages/Landing.jsx';
import WorkspaceHub from './pages/WorkspaceHub.jsx';
import Converter from './pages/Converter.jsx';
import Pricing from './pages/Pricing.jsx';
import SeoPage from './pages/SeoPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Admin from './pages/Admin.jsx';
import Profile from './pages/Profile.jsx';
import { seoPages } from './data/mockData.js';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function RootEntry() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0B1A] grid place-items-center">
        <Loader2 size={28} className="animate-spin text-brand" />
      </div>
    );
  }
  return user ? <WorkspaceHub /> : <Landing />;
}

function AppShell() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  const isAdmin = user?.role === 'admin';
  const showUserSidebar = Boolean(user) && !isAdmin && !isAuthPage;
  const showAdminNavbar = Boolean(user) && isAdmin && !isAuthPage;

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollTop />
      {showUserSidebar && <AppSidebar />}
      {showAdminNavbar && <Navbar />}
      <main
        className={`flex-1 ${
          showUserSidebar
            ? 'pt-14 lg:pt-0 lg:pl-[240px]'
            : showAdminNavbar
              ? 'pt-16'
              : ''
        }`}
      >
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/" element={<RootEntry />} />
          <Route path="/converter" element={<ProtectedRoute><Converter /></ProtectedRoute>} />
          <Route path="/pricing" element={<ProtectedRoute><Pricing /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          {Object.entries(seoPages).map(([path, cfg]) => (
            <Route key={path} path={path} element={<ProtectedRoute><SeoPage {...cfg} path={path} /></ProtectedRoute>} />
          ))}
          <Route path="*" element={<RootEntry />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
