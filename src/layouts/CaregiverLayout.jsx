import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Brain,
  CalendarClock,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const CAREGIVER_NAV = [
  { to: '/caregiver/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/caregiver/patients', label: 'Patients', icon: Users },
  { to: '/caregiver/memories', label: 'Family Memories', icon: Images },
  { to: '/caregiver/games', label: 'Cognitive Games', icon: Brain },
  { to: '/caregiver/reminders', label: 'Reminders', icon: CalendarClock },
  { to: '/caregiver/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/caregiver/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES = {
  '/caregiver/dashboard': 'Caregiver Overview',
  '/caregiver/patients': 'Patient Management',
  '/caregiver/memories': 'Family Memories & Photo Albums',
  '/caregiver/games': 'Cognitive Games Directory',
  '/caregiver/reminders': 'Routine & Medication Reminders',
  '/caregiver/analytics': 'Engagement Analytics',
  '/caregiver/settings': 'Workspace Settings',
};

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CaregiverLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { caregiver, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/caregiver/patients/')
      ? 'Patient Profile Details'
      : 'Caregiver Workspace');

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-[#F8F7F4] text-[#18222D]">
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Caregiver Navigation"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E5E2DC] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#E5E2DC]">
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-[#18222D] whitespace-nowrap"
          >
            NeuroAid
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg text-[#475569] hover:bg-[#F1EFE9] min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {CAREGIVER_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium min-h-[44px] transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#E6F4F1] text-[#0F766E]'
                      : 'text-[#475569] hover:bg-[#F1EFE9] hover:text-[#18222D]'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E5E2DC] space-y-3">
          <div className="text-xs text-[#64748B] space-y-0.5 truncate">
            <p className="font-medium text-[#18222D] truncate">{caregiver?.name || 'Caregiver'}</p>
            <p className="truncate">{caregiver?.email}</p>
          </div>
          <Link
            to="/patient/dashboard"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-[#F8F7F4] hover:bg-[#E6F4F1] hover:border-[#0F766E] text-sm font-medium text-[#18222D] transition-colors whitespace-nowrap"
          >
            <UserCheck className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <span>Preview Patient Shell</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-white hover:bg-[#FEF2F2] hover:border-[#FECACA] text-sm font-medium text-[#991B1B] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5E2DC] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#475569] hover:bg-[#F1EFE9] min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Open caregiver menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#64748B] truncate">
              <span className="hidden sm:inline">Caregiver</span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-[#18222D] truncate">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen((prev) => !prev)}
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[#E5E2DC] bg-white hover:bg-[#F1EFE9] text-[#334155] flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
              aria-label="Toggle notification preview"
              aria-expanded={notificationsOpen}
            >
              <Bell className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Alerts</span>
            </button>

            <Link
              to="/caregiver/settings"
              className="min-h-[44px] px-3 py-1.5 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] hover:border-[#0F766E] flex items-center gap-2.5 text-sm whitespace-nowrap"
            >
              <span className="w-7 h-7 rounded-full bg-[#0F766E] text-white text-xs font-semibold flex items-center justify-center">
                {getInitials(caregiver?.name)}
              </span>
              <span className="hidden sm:inline font-medium text-[#18222D] max-w-[140px] truncate">
                {caregiver?.name || 'Caregiver'}
              </span>
            </Link>

            {notificationsOpen ? (
              <div
                role="dialog"
                aria-label="Notification Preview"
                className="absolute right-0 top-14 w-80 bg-white border border-[#E5E2DC] rounded-2xl shadow-lg p-4 z-50"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E2DC]">
                  <p className="text-sm font-semibold text-[#18222D]">Caregiver Alerts</p>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-xs text-[#475569] hover:text-[#18222D] px-2 py-1 rounded cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="py-4 text-sm text-[#475569] space-y-2">
                  <p className="font-medium text-[#18222D]">No live alerts in Stage 2</p>
                  <p className="text-xs leading-relaxed text-[#64748B]">
                    Patient assistance requests and scheduled reminder alerts will connect in later stages.
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
