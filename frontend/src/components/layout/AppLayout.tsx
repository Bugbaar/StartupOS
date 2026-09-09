import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../features/authSlice';
import { fetchStartups, setCurrentStartup, fetchStartupDetails } from '../../features/startupSlice';
import { CreateStartupWizard } from '../startup/CreateStartupWizard';
import { ThemeToggle } from '../ui/ThemeToggle';
import { useTheme } from '../../hooks/useTheme';
import {
  LayoutDashboard,
  Lightbulb,
  CheckSquare,
  Milestone,
  BarChart2,
  Users,
  BookOpen,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronsUpDown,
  Building,
  Plus,
  Loader
} from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [workspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.auth);
  const { startups, currentStartup, isLoading, hasLoadedStartups } = useAppSelector((state) => state.startup);
  const { isDark } = useTheme();

  useEffect(() => {
    dispatch(fetchStartups());
  }, [dispatch]);

  useEffect(() => {
    if (currentStartup?._id) {
      dispatch(fetchStartupDetails(currentStartup._id));
    }
  }, [currentStartup?._id, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const selectStartup = (startup: any) => {
    dispatch(setCurrentStartup(startup));
    setWorkspaceDropdownOpen(false);
    navigate('/app/dashboard');
  };

  const navItems = [
    { name: 'Overview', path: '/app/dashboard', icon: LayoutDashboard, category: 'Workspace', enabled: true },
    { name: 'Idea Lab', path: '/app/ideas', icon: Lightbulb, category: 'Workspace', enabled: true },
    { name: 'Tasks', path: '/app/tasks', icon: CheckSquare, category: 'Workspace', enabled: true },
    { name: 'Roadmap', path: '/app/roadmap', icon: Milestone, category: 'Workspace', enabled: true },
    { name: 'Analytics', path: '/app/analytics', icon: BarChart2, category: 'Workspace', enabled: false },
    { name: 'Team', path: '/app/team', icon: Users, category: 'Company', enabled: false },
    { name: 'Knowledge Base', path: '/app/knowledge', icon: BookOpen, category: 'Resources', enabled: false },
    { name: 'Startup Settings', path: '/app/settings/startup', icon: Settings, category: 'Settings', enabled: true },
  ];

  const categories = ['Workspace', 'Company', 'Resources', 'Settings'];

  if (isLoading && !hasLoadedStartups) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center space-y-4">
          <Loader className="animate-spin h-8 w-8 text-indigo-600" />
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading your startup workspaces...</p>
        </div>
      </div>
    );
  }

  // Onboarding Wizard forced if startups is empty and list fetch has completed
  if (hasLoadedStartups && startups.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black flex flex-col justify-between transition-all duration-300">
        {/* Floating Capsule Onboarding Header (White Theme) */}
        <div className="p-4 sm:p-6 bg-slate-50 dark:bg-black transition-colors">
          <header className="max-w-7xl mx-auto bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-full py-2.5 px-6 flex justify-between items-center shadow-md sticky top-4 z-40 transition-all duration-300">
            <div className="flex items-center space-x-3">
              <div className="bg-slate-900 dark:bg-white p-1.5 rounded-full text-white dark:text-black flex items-center justify-center shrink-0 shadow-sm">
                <img src="/logo.jpg" alt="StartupOS" className="h-5 w-5 rounded-full object-cover dark:invert" />
              </div>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm tracking-wider uppercase pr-2">StartupOS</span>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                {user?.firstName} {user?.lastName}
              </span>

              <div className="h-3 w-px bg-slate-200 dark:bg-zinc-800" />

              <button
                onClick={handleLogout}
                className="flex items-center space-x-1.5 text-xs font-extrabold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-black dark:hover:bg-zinc-100 px-4 py-2 rounded-full transition-all duration-200 focus:outline-none shadow-sm"
              >

                <span>Sign Out</span>
              </button>
            </div>
          </header>
        </div>

        <main className="flex-1 flex items-center justify-center p-4">
          <CreateStartupWizard />
        </main>

        <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-100 dark:border-zinc-900 dark:text-zinc-500 transition-colors">
          &copy; {new Date().getFullYear()} StartupOS. Built for founders.
        </footer>
      </div>
    );
  }

  const activeStartupName = currentStartup ? currentStartup.name : 'Select Workspace';

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-black flex transition-colors ${isDark ? 'dark' : ''}`}>
      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Desktop Sidebar (White/Slate Minimalist Theme) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-slate-800 dark:text-white transition-all duration-300">
        <div className="flex-1 flex flex-col min-h-0">
          {/* Header & Workspace Switcher */}
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex flex-col space-y-1">
            <div className="flex items-center justify-between px-2 py-1">
              <div className="flex items-center space-x-3 bg-slate-50 dark:bg-zinc-900/60 p-2 rounded-full border border-slate-200/80 dark:border-zinc-800/40">
                <div className="bg-slate-900 dark:bg-white p-1.5 rounded-full text-white dark:text-black flex items-center justify-center shrink-0">
                  <img src="/logo.jpg" alt="StartupOS" className="h-5 w-5 rounded-full object-cover dark:invert" />
                </div>
                <span className="font-extrabold text-slate-900 dark:text-white tracking-wider text-xs uppercase pr-2">StartupOS</span>
              </div>
              <ThemeToggle />
            </div>

            {/* Workspace Selector */}
            <div className="mt-3 relative">
              <button
                onClick={() => setWorkspaceDropdownOpen(!workspaceDropdownOpen)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 border border-slate-200 dark:border-zinc-800 rounded-xl bg-slate-50 dark:bg-zinc-900/30 hover:bg-slate-100 dark:hover:bg-zinc-900/60 text-slate-700 dark:text-white transition text-left focus:outline-none focus:ring-2 focus:ring-slate-500/20"
              >
                <div className="flex items-center space-x-2 truncate">
                  <div className="h-5 w-5 rounded-md bg-slate-900 dark:bg-white flex items-center justify-center text-xs font-black text-white dark:text-black shrink-0">
                    {activeStartupName[0]}
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{activeStartupName}</span>
                </div>
                <ChevronsUpDown className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0 ml-1" />
              </button>

              {workspaceDropdownOpen && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 p-1.5">
                  <div className="text-[9px] font-black text-slate-400 dark:text-zinc-500 px-3 py-1.5 uppercase tracking-widest">
                    Startups
                  </div>
                  <div className="max-h-40 overflow-y-auto">
                    {startups.map((s) => (
                      <button
                        key={s._id}
                        onClick={() => selectStartup(s)}
                        className={`w-full flex items-center space-x-2 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg transition text-left ${currentStartup?._id === s._id ? 'bg-slate-100 dark:bg-zinc-800/40 text-slate-900 dark:text-white font-black' : ''
                          }`}
                      >
                        <span className="h-5 w-5 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-[9px] font-bold text-slate-500">
                          {s.name[0]}
                        </span>
                        <span className="truncate">{s.name}</span>
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 dark:border-zinc-800 mt-1.5 pt-1.5">
                    <button
                      onClick={() => {
                        setWorkspaceDropdownOpen(false);
                        dispatch(setCurrentStartup(null));
                        navigate('/app/settings/startup');
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-xs text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg transition text-left font-bold focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Create New Startup</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Nav Items (Pill-shaped Navigation) */}
          <nav className="flex-1 px-4 py-4 space-y-6 overflow-y-auto">
            {categories.map((category) => (
              <div key={category} className="space-y-1.5">
                <h3 className="px-4 text-[9px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest">
                  {category}
                </h3>
                <div className="space-y-1">
                  {navItems
                    .filter((item) => item.category === category)
                    .map((item) => {
                      const isActive = location.pathname === item.path;
                      if (!item.enabled) {
                        return (
                          <div
                            key={item.name}
                            className="flex items-center space-x-2.5 px-4 py-2 text-[10px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-zinc-600 cursor-not-allowed opacity-50"
                            title="Coming Soon in post-MVP"
                          >
                            <item.icon className="h-4 w-4 shrink-0" />
                            <span>{item.name}</span>
                            <span className="text-[8px] bg-slate-100 dark:bg-zinc-900 text-slate-500 px-1.5 py-0.5 rounded-sm font-black ml-auto scale-90">
                              Soon
                            </span>
                          </div>
                        );
                      }
                      return (
                        <Link
                          key={item.name}
                          to={item.path}
                          className={`flex items-center space-x-2.5 px-4 py-2 text-[10px] uppercase tracking-wider font-extrabold rounded-full transition-all duration-200 ${isActive
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-black shadow-sm'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-900/50'
                            }`}
                        >
                          <item.icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white dark:text-black font-black' : 'text-slate-400'}`} />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                </div>
              </div>
            ))}
          </nav>

          {/* Footer User Info */}
          <div className="p-4 border-t border-slate-100 dark:border-zinc-800 relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="w-full flex items-center space-x-3 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900/50 transition text-left"
            >
              <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-sm font-bold text-slate-700 dark:text-slate-400">
                {user?.firstName?.[0] || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
              </div>
              <ChevronsUpDown className="h-4 w-4 text-slate-400 dark:text-zinc-500 shrink-0" />
            </button>

            {userDropdownOpen && (
              <div className="absolute bottom-16 left-4 right-4 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-lg z-50 p-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-xs font-extrabold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-black dark:hover:bg-zinc-100 rounded-full transition-all focus:outline-none shadow-sm"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Header / Sidebar */}
      <div className="flex flex-col flex-1 md:pl-64">
        {/* Mobile Navbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between h-14 px-4 bg-white dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-900 md:hidden transition-colors text-slate-800 dark:text-white">
          <div className="flex items-center space-x-2.5">
            <div className="bg-slate-900 dark:bg-white p-1.5 rounded-full text-white dark:text-black flex items-center justify-center shrink-0">
              <img src="/logo.jpg" alt="StartupOS" className="h-5 w-5 rounded-full object-cover dark:invert" />
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white text-xs uppercase tracking-wider truncate max-w-[150px]">{activeStartupName}</span>
          </div>
          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen(true)}
              className="p-1 rounded-lg text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-zinc-900 focus:outline-none"
              aria-label="Open navigation drawer"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-y-0 right-0 left-12 z-50 flex flex-col bg-white dark:bg-zinc-950 border-l border-slate-200 dark:border-zinc-900 md:hidden animate-slide-in text-slate-800 dark:text-white transition-all">
            <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200 dark:border-zinc-900">
              <span className="font-extrabold text-xs uppercase tracking-wider text-slate-500">Workspaces</span>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation drawer"
                className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-900 focus:outline-none"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-3 border-b border-slate-200 dark:border-zinc-900 max-h-36 overflow-y-auto">
              {startups.map((s) => (
                <button
                  key={s._id}
                  onClick={() => {
                    selectStartup(s);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center space-x-2 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-900/60 rounded-lg transition text-left ${currentStartup?._id === s._id ? 'bg-slate-100 dark:bg-zinc-900/40 text-slate-900 dark:text-white font-black' : ''
                    }`}
                >
                  <span className="h-5 w-5 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-[9px] font-bold text-slate-400">
                    {s.name[0]}
                  </span>
                  <span className="truncate">{s.name}</span>
                </button>
              ))}
            </div>

            {/* Pill Navigation on Mobile Drawer */}
            <nav className="flex-1 px-4 py-4 space-y-6 overflow-y-auto">
              {categories.map((category) => (
                <div key={category} className="space-y-1.5">
                  <h3 className="px-4 text-[9px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest">
                    {category}
                  </h3>
                  <div className="space-y-1">
                    {navItems
                      .filter((item) => item.category === category)
                      .map((item) => {
                        const isActive = location.pathname === item.path;
                        if (!item.enabled) {
                          return (
                            <div
                              key={item.name}
                              className="flex items-center space-x-2.5 px-4 py-2 text-[10px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50"
                            >
                              <item.icon className="h-4 w-4 shrink-0" />
                              <span>{item.name}</span>
                            </div>
                          );
                        }
                        return (
                          <Link
                            key={item.name}
                            to={item.path}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center space-x-2.5 px-4 py-2 text-[10px] uppercase tracking-wider font-extrabold rounded-full transition-all duration-200 ${isActive
                              ? 'bg-slate-900 dark:bg-white text-white dark:text-black shadow-sm'
                              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-900/50'
                              }`}
                          >
                            <item.icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white dark:text-black' : 'text-slate-400'}`} />
                            <span>{item.name}</span>
                          </Link>
                        );
                      })}
                  </div>
                </div>
              ))}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-zinc-900">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-xs font-extrabold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-black dark:hover:bg-zinc-100 rounded-full transition-all focus:outline-none shadow-sm"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
export default AppLayout;
