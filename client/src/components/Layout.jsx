import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  BarChart3,
  CheckSquare,
  FileText,
  History,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children, teamName }) {
  const { user, logout } = useAuth();
  const { teamId } = useParams();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/teams" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-bold tracking-tight text-slate-900">
                  TeamProof
                </div>
                <div className="text-[11px] font-medium text-slate-500">
                  Contribution Tracker
                </div>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/teams" end className={navLinkClass}>
                <Users className="h-4 w-4" />
                Teams
              </NavLink>

              {teamId && (
                <>
                  <NavLink to={`/teams/${teamId}`} end className={navLinkClass}>
                    <CheckSquare className="h-4 w-4" />
                    Tasks & Proofs
                  </NavLink>
                  <NavLink to={`/teams/${teamId}/analytics`} className={navLinkClass}>
                    <BarChart3 className="h-4 w-4" />
                    Analytics
                  </NavLink>
                  <NavLink to={`/teams/${teamId}/activity`} className={navLinkClass}>
                    <History className="h-4 w-4" />
                    Activity
                  </NavLink>
                  <NavLink to={`/teams/${teamId}/reports`} className={navLinkClass}>
                    <FileText className="h-4 w-4" />
                    Reports
                  </NavLink>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {teamName && (
              <span className="hidden lg:inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {teamName}
              </span>
            )}
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: user?.avatarColor || '#4f46e5' }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden sm:block text-right">
                <div className="text-xs font-semibold text-slate-900">{user?.name}</div>
                <div className="text-[11px] capitalize text-slate-500">{user?.role}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {teamId && (
          <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2">
            <NavLink to="/teams" end className={navLinkClass}>
              Teams
            </NavLink>
            <NavLink to={`/teams/${teamId}`} end className={navLinkClass}>
              Tasks
            </NavLink>
            <NavLink to={`/teams/${teamId}/analytics`} className={navLinkClass}>
              Analytics
            </NavLink>
            <NavLink to={`/teams/${teamId}/activity`} className={navLinkClass}>
              Activity
            </NavLink>
            <NavLink to={`/teams/${teamId}/reports`} className={navLinkClass}>
              Reports
            </NavLink>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
