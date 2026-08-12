import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { adminApi } from '@/api/admin'
import { BilingualField } from '@/components/admin/BilingualField'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Spinner } from '@/components/shared/Spinner'
import type { Locale, ContentStatus } from '@/types'

const STATUSES: ContentStatus[] = ['draft', 'ready_for_translation', 'ready_for_review', 'published', 'archived']

export interface FieldDef {
  key: string
  label: string
  multiline?: boolean
  required?: boolean
}

interface Props {
  heading: string
  resource: string
  backPath: string
  fields: FieldDef[]
  titleField?: string
}

export function GenericEditPage({ heading, resource, backPath, fields, titleField = 'title' }: Props) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'new'

  const blankTranslations = () => {
    const base: Record<string, string> = {}
    fields.forEach((f) => { base[f.key] = '' })
    return { en: { ...base }, sw: { ...base } }
  }

  const [item, setItem] = useState<any>(null)
  const [translations, setTranslations] = useState(blankTranslations)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isNew) return
    setLoading(true)
    adminApi.get(resource, Number(id))
      .then((data: Record<string, unknown>) => {
        setItem(data)
        const t = blankTranslations()
        ;(['en', 'sw'] as Locale[]).forEach((locale) => {
          fields.forEach((f) => {
            const tData = data.translations as Record<string, Record<string, string>> | undefined
            t[locale][f.key] = tData?.[locale]?.[f.key] ?? ''
          })
        })
        setTranslations(t)
      })
      .finally(() => setLoading(false))
  }, [id, resource])

  const setTField = (locale: Locale, field: string, value: string) => {
    setTranslations((prev) => ({
      ...prev,
      [locale]: { ...prev[locale as Locale], [field]: value },
    }))
  }

  const canPublish = ['en', 'sw'].every((l) => translations[l as Locale][titleField])

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const payload = { translations }
      if (isNew) {
        const created = await adminApi.create(resource, payload)
        navigate(`${backPath}/${created.id}`)
      } else {
        const updated = await adminApi.update(resource, Number(id), payload)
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
        <Link to={backPath} className="text-sm text-blue-700 hover:underline">← {heading}</Link>
        <h1 className="text-2xl font-bold text-gray-900">{isNew ? `New ${heading}` : `Edit ${heading}`}</h1>
        {item && <StatusBadge status={item.status} />}
      </div>

      <div className="space-y-2">
        {fields.map((f) => (
          <BilingualField
            key={f.key}
            label={f.label}
            fieldKey={f.key}
            values={{ en: translations.en[f.key], sw: translations.sw[f.key] }}
            onChange={(locale, val) => setTField(locale, f.key, val)}
            multiline={f.multiline}
            required={f.required}
          />
        ))}
      </div>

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
            onClick={() => adminApi.updateStatus(resource, Number(id), s).then(setItem).catch((e) => setError(e.response?.data?.message ?? 'Error'))}
            disabled={item?.status === s}
            className="rounded border px-2 py-1 text-xs capitalize disabled:opacity-40 hover:bg-gray-50"
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {!isNew && !canPublish && (
        <p className="mt-3 text-xs text-amber-600">
          ⚠ Both English and Swahili {titleField} must be filled before publishing.
        </p>
      )}
    </div>
  )
}
