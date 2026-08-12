import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { publicApi } from '@/api/public'
import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Spinner } from '@/components/shared/Spinner'

export function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { locale } = useOrgStore()
  const [item, setItem] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    publicApi.newsItem(locale, slug)
      .then(setItem)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [locale, slug])

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>
  if (error || !item) return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="text-gray-500">{locale === 'sw' ? 'Habari haikupatikana.' : 'News item not found.'}</p>
      <Link to={`/${locale}/news`} className="mt-4 inline-block text-blue-700 hover:underline">
        {locale === 'sw' ? 'Rudi kwenye habari' : 'Back to news'}
      </Link>
    </div>
  )

  return (
    <>
      <SEOHead title={item.meta_title ?? item.title} description={item.meta_description ?? item.excerpt} />
      <article className="mx-auto max-w-3xl px-4 py-10">
        <Link to={`/${locale}/news`} className="mb-6 inline-flex items-center gap-1 text-sm text-blue-700 hover:underline">
          ← {locale === 'sw' ? 'Habari' : 'News'}
        </Link>
        {item.featured_image_url && (
          <img src={item.featured_image_url} alt={item.title} className="mb-6 w-full rounded-xl object-cover max-h-80" />
        )}
        <p className="mb-2 text-sm text-gray-400">
          {item.published_at ? new Date(item.published_at).toLocaleDateString(locale === 'sw' ? 'sw-TZ' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
        </p>
        <h1 className="mb-4 text-3xl font-bold text-gray-900">{item.title}</h1>
        {item.excerpt && <p className="mb-6 text-lg text-gray-600">{item.excerpt}</p>}
        {item.body && (
          <div
            className="prose prose-gray max-w-none"
            dangerouslySetInnerHTML={{ __html: item.body }}
          />
        )}
      </article>
    </>
  )
}
