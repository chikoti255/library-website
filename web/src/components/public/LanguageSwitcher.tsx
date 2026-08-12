import { useNavigate, useLocation } from 'react-router-dom'
import { useOrgStore } from '@/store/orgStore'
import type { Locale } from '@/types'

export function LanguageSwitcher() {
  const { locale, setLocale } = useOrgStore()
  const navigate = useNavigate()
  const location = useLocation()

  const switchLocale = (next: Locale) => {
    setLocale(next)
    // Swap /en/ ↔ /sw/ in the current path
    const newPath = location.pathname.replace(/^\/(en|sw)/, `/${next}`)
    navigate(newPath + location.search)
  }

  return (
    <div className="flex items-center gap-1 rounded-full border border-gray-200 p-0.5 text-sm">
      {(['en', 'sw'] as Locale[]).map((l) => (
        <button
          key={l}
          onClick={() => switchLocale(l)}
          className={`rounded-full px-3 py-1 font-medium transition-colors ${
            locale === l
              ? 'bg-blue-700 text-white'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
