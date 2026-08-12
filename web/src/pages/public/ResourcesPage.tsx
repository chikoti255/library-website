import { useEffect, useState } from 'react'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'

const typeIcons: Record<string, string> = {
  opac: '🔍', ebook: '📖', journal: '📝', database: '🗄', repository: '🏛',
  document: '📄', past_paper: '📋', archive: '📦', portal: '🌐',
}

export function ResourcesPage() {
  const { locale } = useOrgStore()
  const [resources, setResources] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const heading = locale === 'sw' ? 'Rasilimali' : 'Resources'

  useEffect(() => {
    setLoading(true)
    Promise.all([
      publicApi.resources(locale, { category: selected ?? undefined, search: search || undefined }),
      publicApi.resourceCategories(locale),
    ])
      .then(([res, cats]) => {
        setResources(res.data)
        setCategories(cats.data)
      })
      .finally(() => setLoading(false))
  }, [locale, selected, search])

  return (
    <>
      <SEOHead title={heading} />
      <div className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">{heading}</h1>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setSelected(null)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${selected === null ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 hover:border-blue-400'}`}
          >
            {locale === 'sw' ? 'Zote' : 'All'}
          </button>
          {categories.map((cat: any) => (
            <button
              key={cat.id}
              onClick={() => setSelected(cat.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${selected === cat.id ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 hover:border-blue-400'}`}
            >
              {cat.icon && <span className="mr-1">{cat.icon}</span>}
              {cat.name}
            </button>
          ))}

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={locale === 'sw' ? 'Tafuta…' : 'Search…'}
            className="ml-auto rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : resources.length === 0 ? (
          <p className="text-gray-500">{locale === 'sw' ? 'Hakuna rasilimali.' : 'No resources found.'}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {resources.map((r: any) => (
              <a
                key={r.id}
                href={r.url ?? '#'}
                target={r.url ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition"
              >
                <div className="mb-2 text-2xl">{typeIcons[r.resource_type] ?? '🔗'}</div>
                <h3 className="font-semibold text-gray-900 line-clamp-2">{r.name}</h3>
                {r.description && <p className="mt-1 text-sm text-gray-500 line-clamp-2">{r.description}</p>}
                <span className="mt-3 inline-flex self-start rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 capitalize">
                  {r.resource_type.replace(/_/g, ' ')}
                </span>
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
