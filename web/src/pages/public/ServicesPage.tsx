import { useEffect, useState } from 'react'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'

export function ServicesPage() {
  const { locale } = useOrgStore()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const heading = locale === 'sw' ? 'Huduma' : 'Services'

  useEffect(() => {
    setLoading(true)
    publicApi.services(locale).then((r) => setItems(r.data)).finally(() => setLoading(false))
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
            {items.map((s: any) => (
              <div key={s.id} className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
                {s.featured_image_url && (
                  <img src={s.featured_image_url} alt={s.name} className="h-40 w-full object-cover" />
                )}
                <div className="p-5">
                  {s.icon && <span className="mb-2 block text-2xl">{s.icon}</span>}
                  <h2 className="text-lg font-semibold text-gray-900">{s.name}</h2>
                  {s.summary && <p className="mt-1 text-sm text-gray-600">{s.summary}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
