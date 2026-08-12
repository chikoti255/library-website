import { useEffect, useState } from 'react'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'

export function StaffPage() {
  const { locale } = useOrgStore()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const heading = locale === 'sw' ? 'Wafanyikazi' : 'Staff Directory'

  useEffect(() => {
    setLoading(true)
    publicApi.staff(locale).then((r) => setItems(r.data)).finally(() => setLoading(false))
  }, [locale])

  return (
    <>
      <SEOHead title={heading} />
      <div className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{heading}</h1>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {items.map((s: any) => (
              <div key={s.id} className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                {s.photo_url ? (
                  <img src={s.photo_url} alt={s.name} className="h-14 w-14 flex-none rounded-full object-cover" />
                ) : (
                  <div className="h-14 w-14 flex-none rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                    👤
                  </div>
                )}
                <div>
                  <p className="font-semibold text-gray-900">{s.name}</p>
                  {s.job_title && <p className="text-sm text-blue-700">{s.job_title}</p>}
                  {s.department && <p className="text-xs text-gray-500">{s.department}</p>}
                  {s.email && <p className="mt-1 text-xs text-gray-500">{s.email}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
