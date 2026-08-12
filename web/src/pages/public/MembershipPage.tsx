import { useEffect, useState } from 'react'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'

export function MembershipPage() {
  const { locale } = useOrgStore()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const heading = locale === 'sw' ? 'Uanachama' : 'Membership'

  useEffect(() => {
    setLoading(true)
    publicApi.membership(locale).then((r) => setItems(r.data)).finally(() => setLoading(false))
  }, [locale])

  return (
    <>
      <SEOHead title={heading} />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{heading}</h1>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : (
          <div className="space-y-8">
            {items.map((m: any) => (
              <div key={m.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="mb-3 text-xl font-semibold text-gray-900">{m.name}</h2>
                {m.description && <p className="mb-4 text-gray-600">{m.description}</p>}
                {m.eligibility && (
                  <div className="mb-3">
                    <h3 className="text-sm font-semibold text-gray-700">
                      {locale === 'sw' ? 'Sifa' : 'Eligibility'}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">{m.eligibility}</p>
                  </div>
                )}
                {m.how_to_join && (
                  <div className="mb-3">
                    <h3 className="text-sm font-semibold text-gray-700">
                      {locale === 'sw' ? 'Jinsi ya Kujiunga' : 'How to Join'}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">{m.how_to_join}</p>
                  </div>
                )}
                {m.benefits && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700">
                      {locale === 'sw' ? 'Manufaa' : 'Benefits'}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">{m.benefits}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
