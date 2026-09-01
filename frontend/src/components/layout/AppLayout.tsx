import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Lightbulb, FolderKanban, Users, TrendingUp,
  Megaphone, Network, BookOpen, Menu, X, ChevronLeft,
  Bell, Search, Settings, Rocket, Sun, Moon
} from 'lucide-react'
import { RootState } from '../../store'
import { toggleSidebar, setActiveModule, toggleMobileMenu, closeMobileMenu, toggleTheme } from '../../store/slices/uiSlice'

const navItems = [
  { id: 'dashboard',   label: 'Dashboard',   icon: LayoutDashboard, path: '/dashboard',  color: '#818CF8' },
  { id: 'ideas',       label: 'Idea Lab',     icon: Lightbulb,       path: '/ideas',       color: '#f59e0b' },
  { id: 'projects',    label: 'Projects',     icon: FolderKanban,    path: '/projects',    color: '#8b5cf6' },
  { id: 'team',        label: 'Team',         icon: Users,           path: '/team',        color: '#10b981' },
  { id: 'fundraising', label: 'Fundraising',  icon: TrendingUp,      path: '/fundraising', color: '#ec4899' },
  { id: 'marketing',   label: 'Marketing',    icon: Megaphone,       path: '/marketing',   color: '#f97316' },
  { id: 'network',     label: 'Network',      icon: Network,         path: '/network',     color: '#06b6d4' },
  { id: 'knowledge',   label: 'Knowledge',    icon: BookOpen,        path: '/knowledge',   color: '#84cc16' },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { sidebarCollapsed, mobileMenuOpen, theme } = useSelector((s: RootState) => s.ui)
  const user = useSelector((s: RootState) => s.auth.user)

  const currentModule = navItems.find(n => location.pathname.startsWith(n.path))
  const isDark = theme === 'dark'

  const handleNav = (item: typeof navItems[0]) => {
    dispatch(setActiveModule(item.id))
    dispatch(closeMobileMenu())
    navigate(item.path)
  }

  return (
    <div
      data-theme={theme}
      className="flex h-screen overflow-hidden bg-animated grid-pattern"
      style={{ background: 'var(--bg)', color: 'var(--text)' }}
    >
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: 'var(--overlay)', backdropFilter: 'blur(4px)' }}
          onClick={() => dispatch(closeMobileMenu())}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`
          ${sidebarCollapsed ? 'w-16' : 'w-64'}
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          fixed md:relative z-50 h-full flex flex-col sidebar-transition
        `}
        style={{
          background: 'var(--sidebar-bg)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRight: '1px solid var(--border)',
        }}
      >
        {/* Logo */}
        <div
          className={`flex items-center h-16 px-4 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--primary), #a855f7)' }}>
                <Rocket className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="font-bold font-display text-sm" style={{ color: 'var(--text)' }}>StartupOS</span>
                <div className="text-xs leading-none" style={{ color: 'var(--text-muted)' }}>by BugBaar</div>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--primary), #a855f7)' }}>
              <Rocket className="w-4 h-4 text-white" />
            </div>
          )}
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="hidden md:flex p-1.5 rounded-lg transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--sidebar-item-hover-bg)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
          <button
            onClick={() => dispatch(toggleMobileMenu())}
            className="md:hidden p-1 rounded-lg"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-0.5 px-2">
          {navItems.map(item => {
            const isActive = location.pathname.startsWith(item.path)
            const Icon = item.icon
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => handleNav(item)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${sidebarCollapsed ? 'justify-center' : ''}`}
                style={{
                  background: isActive ? 'var(--sidebar-item-active-bg)' : 'transparent',
                  color: isActive ? 'var(--text)' : 'var(--text-secondary)',
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.background = 'var(--sidebar-item-hover-bg)'
                  if (!isActive) e.currentTarget.style.color = 'var(--text)'
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.background = 'transparent'
                  if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)'
                }}
                title={sidebarCollapsed ? item.label : undefined}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                    style={{ background: item.color }}
                  />
                )}
                <Icon
                  className="w-4 h-4 shrink-0"
                  style={{ color: isActive ? item.color : undefined }}
                />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                {sidebarCollapsed && (
                  <div
                    className="absolute left-full ml-3 px-2 py-1 text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50"
                    style={{ background: 'var(--tooltip-bg)', color: '#f1f5f9', border: '1px solid var(--border)' }}
                  >
                    {item.label}
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* User section */}
        <div className="p-3" style={{ borderTop: '1px solid var(--border)' }}>
          {!sidebarCollapsed ? (
            <div
              className="flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors"
              style={{ color: 'var(--text)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--sidebar-item-hover-bg)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: 'linear-gradient(135deg, var(--primary), #a855f7)' }}>
                {user?.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{user?.name}</div>
                <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user?.startup} · {user?.plan?.toUpperCase()}</div>
              </div>
              <Settings className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white cursor-pointer" style={{ background: 'linear-gradient(135deg, var(--primary), #a855f7)' }}>
                {user?.avatar}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header
          className="h-16 flex items-center px-4 md:px-6 gap-4 shrink-0"
          style={{
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <button
            id="mobile-menu-btn"
            onClick={() => dispatch(toggleMobileMenu())}
            className="md:hidden p-2 rounded-lg transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            <span className="text-sm hidden sm:block" style={{ color: 'var(--text-muted)' }}>StartupOS</span>
            <span className="hidden sm:block" style={{ color: 'var(--border)' }}>/</span>
            <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{currentModule?.label || 'Dashboard'}</span>
          </div>

          <div className="flex-1" />

          {/* Search */}
          <div
            className="hidden md:flex items-center gap-2 rounded-xl px-3 py-2 w-64"
            style={{ background: 'var(--input-bg)', border: '1px solid var(--border)' }}
          >
            <Search className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <input
              id="global-search"
              type="text"
              placeholder="Search anything..."
              className="bg-transparent text-sm outline-none flex-1"
              style={{ color: 'var(--text)', caretColor: 'var(--primary)' }}
            />
            <kbd
              className="text-xs px-1.5 py-0.5 rounded"
              style={{ color: 'var(--text-muted)', background: 'var(--sidebar-item-hover-bg)', border: '1px solid var(--border)' }}
            >
              ⌘K
            </kbd>
          </div>

          {/* Theme Toggle */}
          <button
            id="theme-toggle-btn"
            onClick={() => dispatch(toggleTheme())}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-200 text-sm font-medium"
            style={{
              background: 'var(--primary-bg)',
              border: '1px solid var(--primary-border)',
              color: 'var(--primary)',
            }}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          {/* Bell */}
          <button
            id="notifications-btn"
            className="relative p-2 rounded-xl transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'var(--sidebar-item-hover-bg)'
              e.currentTarget.style.color = 'var(--text)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.color = 'var(--text-secondary)'
            }}
          >
            <Bell className="w-5 h-5" />
            <span className="notif-dot" />
          </button>

          {/* Avatar */}
          <div
            id="user-avatar-btn"
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white cursor-pointer"
            style={{ background: 'linear-gradient(135deg, var(--primary), #a855f7)' }}
          >
            {user?.avatar}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto" style={{ background: 'var(--bg)' }}>
          <div className="p-4 md:p-6 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
