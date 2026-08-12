import { useEffect, useState } from 'react'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'

export function EventsPage() {
  const { locale } = useOrgStore()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const heading = locale === 'sw' ? 'Matukio' : 'Events'

  useEffect(() => {
    setLoading(true)
    publicApi.events(locale).then((r) => setItems(r.data)).finally(() => setLoading(false))
  }, [locale])

  const fmt = (d: string | null) => d
    ? new Date(d).toLocaleDateString(locale === 'sw' ? 'sw-TZ' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' })
    : ''

  return (
    <>
      <SEOHead title={heading} />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{heading}</h1>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : items.length === 0 ? (
          <p className="text-gray-500">{locale === 'sw' ? 'Hakuna matukio.' : 'No events.'}</p>
        ) : (
          <div className="space-y-6">
            {items.map((e: any) => (
              <div key={e.id} className="flex gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                {e.featured_image_url && (
                  <img src={e.featured_image_url} alt={e.title} className="h-24 w-32 flex-none rounded-lg object-cover" />
                )}
                <div className="flex-1">
                  <h2 className="font-semibold text-gray-900">{e.title}</h2>
                  {e.excerpt && <p className="mt-1 text-sm text-gray-600 line-clamp-2">{e.excerpt}</p>}
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                    {e.starts_at && <span>📅 {fmt(e.starts_at)}{e.ends_at ? ` – ${fmt(e.ends_at)}` : ''}</span>}
                    {e.location && <span>📍 {e.location}</span>}
                  </div>
                  {e.registration_url && (
                    <a
                      href={e.registration_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                    >
                      {locale === 'sw' ? 'Jiandikishe' : 'Register'}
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
