import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '@/api/admin'
import { useAuthStore } from '@/store/authStore'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Spinner } from '@/components/shared/Spinner'
import type { ContentStatus } from '@/types'

export function DashboardPage() {
  const { user } = useAuthStore()
  const [news, setNews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.list('news', { per_page: 5 })
      .then((r: { data: unknown[] }) => setNews(r.data ?? []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="mb-8 text-sm text-gray-500">Welcome back, {user?.name}.</p>

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        {[
          { label: 'News', to: '/admin/news', icon: '📰' },
          { label: 'Resources', to: '/admin/resources', icon: '📚' },
          { label: 'Membership', to: '/admin/membership', icon: '👥' },
          { label: 'Services', to: '/admin/services', icon: '🛠' },
          { label: 'Branches', to: '/admin/branches', icon: '📍' },
          { label: 'Settings', to: '/admin/organisation', icon: '⚙️' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition"
          >
            <span className="text-2xl">{item.icon}</span>
            <span className="font-medium text-gray-900">{item.label}</span>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Recent News</h2>
          <Link to="/admin/news" className="text-xs text-blue-700 hover:underline">View all</Link>
        </div>
        {loading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : news.length === 0 ? (
          <p className="px-5 py-6 text-sm text-gray-400">No news items yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {news.map((item) => {
              const enT = item.translations?.en
              return (
                <li key={item.id} className="flex items-center justify-between px-5 py-3">
                  <Link to={`/admin/news/${item.id}`} className="text-sm font-medium text-gray-900 hover:text-blue-700 line-clamp-1">
                    {enT?.title ?? `News #${item.id}`}
                  </Link>
                  <StatusBadge status={item.status as ContentStatus} />
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
