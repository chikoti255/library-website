import { useEffect, useState } from 'react'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'

export function BranchesPage() {
  const { locale } = useOrgStore()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const heading = locale === 'sw' ? 'Matawi' : 'Branches'

  useEffect(() => {
    setLoading(true)
    publicApi.branches(locale).then((r) => setItems(r.data)).finally(() => setLoading(false))
  }, [locale])

  return (
    <>
      <SEOHead title={heading} />
      <div className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{heading}</h1>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {items.map((b: any) => (
              <div key={b.id} className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
                {b.featured_image_url && (
                  <img src={b.featured_image_url} alt={b.name} className="h-44 w-full object-cover" />
                )}
                <div className="p-5">
                  <h2 className="text-lg font-semibold text-gray-900">{b.name}</h2>
                  {b.address && <p className="mt-1 text-sm text-gray-600">{b.address}</p>}
                  {b.description && <p className="mt-2 text-sm text-gray-500">{b.description}</p>}

                  <div className="mt-3 space-y-1 text-sm text-gray-600">
                    {b.phone && <p>📞 {b.phone}</p>}
                    {b.email && <p>✉️ {b.email}</p>}
                  </div>

                  {b.opening_hours && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        {locale === 'sw' ? 'Masaa ya Kufungua' : 'Opening Hours'}
                      </p>
                      <div className="mt-1 space-y-0.5 text-xs text-gray-600">
                        {Object.entries(b.opening_hours).map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-4">
                            <span className="capitalize">{k.replace(/_/g, ' ')}</span>
                            <span>{v as string}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {b.map_url && (
                    <a
                      href={b.map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-block text-sm text-blue-700 hover:underline"
                    >
                      {locale === 'sw' ? 'Angalia kwenye ramani' : 'View on map'} →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
