import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { adminApi } from '@/api/admin'
import { BilingualField } from '@/components/admin/BilingualField'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Spinner } from '@/components/shared/Spinner'
import type { Locale, ContentStatus } from '@/types'

const STATUSES: ContentStatus[] = ['draft', 'ready_for_translation', 'ready_for_review', 'published', 'archived']

function makeBlank() {
  return { en: { title: '', slug: '', excerpt: '', body: '' }, sw: { title: '', slug: '', excerpt: '', body: '' } }
}

export function NewsEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'new'

  const [item, setItem] = useState<any>(null)
  const [translations, setTranslations] = useState(makeBlank())
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isNew) return
    setLoading(true)
    adminApi.get('news', Number(id))
      .then((data) => {
        setItem(data)
        setTranslations({
          en: { title: data.translations?.en?.title ?? '', slug: data.translations?.en?.slug ?? '', excerpt: data.translations?.en?.excerpt ?? '', body: data.translations?.en?.body ?? '' },
          sw: { title: data.translations?.sw?.title ?? '', slug: data.translations?.sw?.slug ?? '', excerpt: data.translations?.sw?.excerpt ?? '', body: data.translations?.sw?.body ?? '' },
        })
      })
      .finally(() => setLoading(false))
  }, [id])

  const setField = (locale: Locale, field: string) => (value: string) => {
    setTranslations((prev) => ({
      ...prev,
      [locale]: { ...prev[locale as Locale], [field]: value },
    }))
    // Auto-generate slug from title
    if (field === 'title') {
      const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      setTranslations((prev) => ({
        ...prev,
        [locale]: { ...prev[locale as Locale], title: value, slug },
      }))
    }
  }

  const canPublish = ['en', 'sw'].every(
    (l) => translations[l as Locale].title && translations[l as Locale].slug,
  )

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const payload = { translations }
      if (isNew) {
        const created = await adminApi.create('news', payload)
        navigate(`/admin/news/${created.id}`)
      } else {
        const updated = await adminApi.update('news', Number(id), payload)
        setItem(updated)
      }
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (status: ContentStatus) => {
    try {
      const updated = await adminApi.updateStatus('news', Number(id), status)
      setItem(updated)
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Status change failed.')
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/admin/news" className="text-sm text-blue-700 hover:underline">← News</Link>
        <h1 className="text-2xl font-bold text-gray-900">{isNew ? 'New News Item' : 'Edit News Item'}</h1>
        {item && <StatusBadge status={item.status} />}
      </div>

      <div className="space-y-2">
        <BilingualField
          label="Title"
          fieldKey="title"
          values={{ en: translations.en.title, sw: translations.sw.title }}
          onChange={(locale, value) => setField(locale, 'title')(value)}
          required
        />
        <BilingualField
          label="Slug (URL)"
          fieldKey="slug"
          values={{ en: translations.en.slug, sw: translations.sw.slug }}
          onChange={(locale, value) => setField(locale, 'slug')(value)}
          required
        />
        <BilingualField
          label="Excerpt"
          fieldKey="excerpt"
          values={{ en: translations.en.excerpt, sw: translations.sw.excerpt }}
          onChange={(locale, value) => setField(locale, 'excerpt')(value)}
          multiline
        />
        <BilingualField
          label="Body (HTML)"
          fieldKey="body"
          values={{ en: translations.en.body, sw: translations.sw.body }}
          onChange={(locale, value) => setField(locale, 'body')(value)}
          multiline
        />
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {saving && <Spinner className="h-4 w-4" />}
          Save
        </button>

        {!isNew && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Change status:</span>
            {STATUSES.filter((s) => s !== 'published' || canPublish).map((s) => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                disabled={item?.status === s}
                className="rounded border px-2 py-1 text-xs capitalize disabled:opacity-40 hover:bg-gray-50"
              >
                {s.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      {!isNew && !canPublish && (
        <p className="mt-3 text-xs text-amber-600">
          ⚠ Both English and Swahili title + slug must be filled before publishing.
        </p>
      )}
    </div>
  )
}
