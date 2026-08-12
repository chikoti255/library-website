import { useEffect, useState } from 'react'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'

export function AboutPage() {
  const { locale } = useOrgStore()
  const [page, setPage] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const heading = locale === 'sw' ? 'Kuhusu Maktaba' : 'About the Library'

  useEffect(() => {
    setLoading(true)
    publicApi.page(locale, 'about')
      .then(setPage)
      .catch(() => setPage(null))
      .finally(() => setLoading(false))
  }, [locale])

  return (
    <>
      <SEOHead title={page?.meta_title ?? heading} description={page?.meta_description} />
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">{page?.title ?? heading}</h1>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : page?.body ? (
          <div className="prose prose-gray max-w-none" dangerouslySetInnerHTML={{ __html: page.body }} />
        ) : (
          <p className="text-gray-500">{locale === 'sw' ? 'Hakuna taarifa.' : 'No content available yet.'}</p>
        )}
      </div>
    </>
  )
}
