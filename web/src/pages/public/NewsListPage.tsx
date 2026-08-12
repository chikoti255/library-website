import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'
import type { PaginatedResponse } from '@/types'

interface NewsListItem {
  id: number
  published_at: string | null
  featured_image_url: string | null
  title: string
  slug: string
  excerpt: string | null
}

export function NewsListPage() {
  const { locale } = useOrgStore()
  const [data, setData] = useState<PaginatedResponse<NewsListItem> | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const heading = locale === 'sw' ? 'Habari' : 'News'

  useEffect(() => {
    setLoading(true)
    publicApi.news(locale, { page, search: search || undefined })
      .then((r) => setData(r as unknown as PaginatedResponse<NewsListItem>))
      .finally(() => setLoading(false))
  }, [locale, page, search])

  return (
    <>
      <SEOHead title={heading} />
      <div className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">{heading}</h1>

        <input
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder={locale === 'sw' ? 'Tafuta habari…' : 'Search news…'}
          className="mb-8 w-full max-w-sm rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : data?.data.length === 0 ? (
          <p className="text-gray-500">{locale === 'sw' ? 'Hakuna habari.' : 'No news found.'}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data?.data.map((item) => (
              <Link
                key={item.id}
                to={`/${locale}/news/${item.slug ?? ''}`}
                className="group rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition"
              >
                {item.featured_image_url && (
                  <img
                    src={item.featured_image_url}
                    alt={item.title as string}
                    className="h-44 w-full object-cover"
                  />
                )}
                <div className="p-4">
                  <p className="text-xs text-gray-400 mb-1">
                    {item.published_at ? new Date(item.published_at).toLocaleDateString(locale === 'sw' ? 'sw-TZ' : 'en-GB') : ''}
                  </p>
                  <h2 className="font-semibold text-gray-900 group-hover:text-blue-700 line-clamp-2">{item.title}</h2>
                  {item.excerpt && <p className="mt-1 text-sm text-gray-600 line-clamp-3">{item.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.meta.last_page > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              {locale === 'sw' ? 'Iliyotangulia' : 'Previous'}
            </button>
            <span className="text-sm text-gray-500">{page} / {data.meta.last_page}</span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page === data.meta.last_page}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              {locale === 'sw' ? 'Inayofuata' : 'Next'}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
