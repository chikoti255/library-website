import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useOrgStore } from '@/store/orgStore'
import { LanguageSwitcher } from './LanguageSwitcher'

const labels = {
  en: {
    home: 'Home', about: 'About', news: 'News', resources: 'Resources',
    membership: 'Membership', services: 'Services', branches: 'Branches',
    events: 'Events', staff: 'Staff', contact: 'Contact',
  },
  sw: {
    home: 'Nyumbani', about: 'Kuhusu', news: 'Habari', resources: 'Rasilimali',
    membership: 'Uanachama', services: 'Huduma', branches: 'Matawi',
    events: 'Matukio', staff: 'Wafanyikazi', contact: 'Wasiliana',
  },
}

export function Navbar() {
  const { config, locale } = useOrgStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const org = config?.organisation
  const modules = config?.modules
  const t = labels[locale]
  const base = `/${locale}`

  const navItems = [
    { href: `${base}`, label: t.home },
    { href: `${base}/about`, label: t.about },
    modules?.news && { href: `${base}/news`, label: t.news },
    modules?.resources && { href: `${base}/resources`, label: t.resources },
    modules?.membership && { href: `${base}/membership`, label: t.membership },
    modules?.services && { href: `${base}/services`, label: t.services },
    modules?.branches && { href: `${base}/branches`, label: t.branches },
    modules?.events && { href: `${base}/events`, label: t.events },
    modules?.staff && { href: `${base}/staff`, label: t.staff },
    modules?.contact && { href: `${base}/contact`, label: t.contact },
  ].filter(Boolean) as { href: string; label: string }[]

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to={`/${locale}`} className="flex items-center gap-3">
          {org?.logo_url && (
            <img src={org.logo_url} alt={org.name} className="h-10 w-auto" />
          )}
          <div>
            <div className="text-sm font-bold text-gray-900 leading-tight">{org?.name}</div>
            {org?.tagline && (
              <div className="text-xs text-gray-500">{org.tagline}</div>
            )}
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === base}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-blue-700 bg-blue-50'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <button
            className="md:hidden p-2 rounded text-gray-600 hover:bg-gray-100"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-gray-100 bg-white px-4 pb-3">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === base}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block py-2 text-sm font-medium ${isActive ? 'text-blue-700' : 'text-gray-700'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
