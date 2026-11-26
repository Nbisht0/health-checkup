import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicLayout() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#18222D]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5E2DC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-[#18222D] whitespace-nowrap shrink-0"
          >
            NeuroAid
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]"
          >
            <Link
              to="/"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </Link>
            <Link
              to="/caregiver/dashboard"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Caregiver Portal
            </Link>
            <Link
              to="/patient/dashboard"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Patient Preview
            </Link>
            <Link
              to="/register"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Create Account
            </Link>
          </nav>

          <div className="shrink-0">
            <Link
              to={isAuthenticated ? '/caregiver/dashboard' : '/login'}
              className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-sm font-medium rounded-lg bg-[#0F766E] text-white hover:bg-[#0D5E58] transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Caregiver Portal' : 'Sign In'}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E5E2DC] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#475569]">
          <div className="space-y-1">
            <p className="font-semibold text-[#18222D]">NeuroAid</p>
            <p className="text-xs text-[#64748B]">
              Supportive cognitive engagement and daily assistance. Not a diagnostic or medical treatment tool.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <Link to="/caregiver/dashboard" className="hover:text-[#0F766E] whitespace-nowrap">
              Caregiver Portal
            </Link>
            <Link to="/patient/dashboard" className="hover:text-[#0F766E] whitespace-nowrap">
              Patient Preview
            </Link>
            <Link to="/login" className="hover:text-[#0F766E] whitespace-nowrap">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
