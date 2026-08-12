import { useState } from 'react'
import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { adminApi } from '@/api/admin'
import { Spinner } from '@/components/shared/Spinner'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: '⊞', end: true },
  { to: '/admin/news', label: 'News', icon: '📰' },
  { to: '/admin/resources', label: 'Resources', icon: '📚' },
  { to: '/admin/membership', label: 'Membership', icon: '👥' },
  { to: '/admin/services', label: 'Services', icon: '🛠' },
  { to: '/admin/branches', label: 'Branches', icon: '📍' },
  { to: '/admin/events', label: 'Events', icon: '📅' },
  { to: '/admin/staff', label: 'Staff', icon: '👤' },
  { to: '/admin/pages', label: 'Pages', icon: '📄' },
  { to: '/admin/users', label: 'Users', icon: '🔑' },
  { to: '/admin/modules', label: 'Modules', icon: '🧩' },
  { to: '/admin/organisation', label: 'Settings', icon: '⚙️' },
]

function SidebarLink({ to, label, icon, end }: { to: string; label: string; icon: string; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-blue-700 text-white'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`
      }
    >
      <span>{icon}</span>
      {label}
    </NavLink>
  )
}

export function AdminLayout() {
  const { isAuthenticated, user, clearAuth } = useAuthStore()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!isAuthenticated()) {
    return <Navigate to="/admin/login" replace />
  }

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await adminApi.logout()
    } finally {
      clearAuth()
      navigate('/admin/login')
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-white border-r border-gray-200 flex flex-col transition-transform md:relative md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4">
          <span className="text-sm font-bold text-gray-900">Library Admin</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {navItems.map((item) => (
            <SidebarLink key={item.to} {...item} />
          ))}
        </nav>

        <div className="border-t border-gray-100 px-4 py-3">
          <p className="text-xs text-gray-500 truncate">{user?.name}</p>
          <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          <button
            onClick={handleLogout}
            disabled={signingOut}
            className="mt-2 flex items-center gap-2 text-xs text-red-600 hover:text-red-700 disabled:opacity-50"
          >
            {signingOut ? <Spinner className="h-3 w-3" /> : null}
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-gray-200 bg-white px-4 py-3 md:hidden flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-600 hover:text-gray-900"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="text-sm font-semibold text-gray-900">Library Admin</span>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
