import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { adminApi } from '@/api/admin'
import { BilingualField } from '@/components/admin/BilingualField'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Spinner } from '@/components/shared/Spinner'
import type { Locale, ContentStatus } from '@/types'

const RESOURCE_TYPES = ['opac', 'ebook', 'journal', 'database', 'repository', 'document', 'past_paper', 'archive', 'portal']
const STATUSES: ContentStatus[] = ['draft', 'ready_for_translation', 'ready_for_review', 'published', 'archived']

export function ResourceEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'new'

  const [item, setItem] = useState<any>(null)
  const [fields, setFields] = useState({ resource_type: 'ebook', url: '' })
  const [translations, setTranslations] = useState({
    en: { name: '', description: '' },
    sw: { name: '', description: '' },
  })
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isNew) return
    setLoading(true)
    adminApi.get('resources', Number(id))
      .then((data) => {
        setItem(data)
        setFields({ resource_type: data.resource_type, url: data.url ?? '' })
        setTranslations({
          en: { name: data.translations?.en?.name ?? '', description: data.translations?.en?.description ?? '' },
          sw: { name: data.translations?.sw?.name ?? '', description: data.translations?.sw?.description ?? '' },
        })
      })
      .finally(() => setLoading(false))
  }, [id])

  const setTField = (locale: Locale, field: string, value: string) =>
    setTranslations((prev) => ({ ...prev, [locale]: { ...prev[locale as Locale], [field]: value } }))

  const canPublish = ['en', 'sw'].every((l) => translations[l as Locale].name)

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const payload = { ...fields, translations }
      if (isNew) {
        const created = await adminApi.create('resources', payload)
        navigate(`/admin/resources/${created.id}`)
      } else {
        const updated = await adminApi.update('resources', Number(id), payload)
        setItem(updated)
      }
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/admin/resources" className="text-sm text-blue-700 hover:underline">← Resources</Link>
        <h1 className="text-2xl font-bold text-gray-900">{isNew ? 'New Resource' : 'Edit Resource'}</h1>
        {item && <StatusBadge status={item.status} />}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Type</label>
          <select
            value={fields.resource_type}
            onChange={(e) => setFields((f) => ({ ...f, resource_type: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">URL</label>
          <input
            type="url"
            value={fields.url}
            onChange={(e) => setFields((f) => ({ ...f, url: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="https://…"
          />
        </div>
      </div>

      <BilingualField
        label="Name"
        fieldKey="name"
        values={{ en: translations.en.name, sw: translations.sw.name }}
        onChange={(locale, val) => setTField(locale, 'name', val)}
        required
      />
      <BilingualField
        label="Description"
        fieldKey="description"
        values={{ en: translations.en.description, sw: translations.sw.description }}
        onChange={(locale, val) => setTField(locale, 'description', val)}
        multiline
      />

      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {saving && <Spinner className="h-4 w-4" />} Save
        </button>

        {!isNew && STATUSES.filter((s) => s !== 'published' || canPublish).map((s) => (
          <button
            key={s}
            onClick={() => adminApi.updateStatus('resources', Number(id), s).then(setItem)}
            disabled={item?.status === s}
            className="rounded border px-2 py-1 text-xs capitalize disabled:opacity-40 hover:bg-gray-50"
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>
    </div>
  )
}
