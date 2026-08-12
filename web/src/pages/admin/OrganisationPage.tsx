import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import { Spinner } from '@/components/shared/Spinner'

export function OrganisationPage() {
  const [org, setOrg] = useState<any>(null)
  const [form, setForm] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.getOrg().then((data) => {
      setOrg(data)
      setForm({
        name: data.name ?? '',
        tagline: data.tagline ?? '',
        contacts: JSON.stringify(data.contacts ?? {}, null, 2),
        opening_hours: JSON.stringify(data.opening_hours ?? {}, null, 2),
        social_links: JSON.stringify(data.social_links ?? {}, null, 2),
        theme: JSON.stringify(data.theme ?? {}, null, 2),
        settings: JSON.stringify(data.settings ?? {}, null, 2),
      })
    }).finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    setError('')
    try {
      const payload: any = { name: form.name, tagline: form.tagline }
      ;['contacts', 'opening_hours', 'social_links', 'theme', 'settings'].forEach((k) => {
        try { payload[k] = JSON.parse(form[k]) } catch { /* ignore parse errors */ }
      })
      const updated = await adminApi.updateOrg(payload)
      setOrg(updated)
      setSaved(true)
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  const field = (key: string, label: string, multiline?: boolean) => (
    <div className="mb-4">
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      {multiline ? (
        <textarea
          value={form[key] ?? ''}
          onChange={(e) => setForm((f: any) => ({ ...f, [key]: e.target.value }))}
          rows={5}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      ) : (
        <input
          type="text"
          value={form[key] ?? ''}
          onChange={(e) => setForm((f: any) => ({ ...f, [key]: e.target.value }))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      )}
    </div>
  )

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Organisation Settings</h1>

      {field('name', 'Organisation Name')}
      {field('tagline', 'Tagline')}
      {field('theme', 'Theme (JSON — primary, secondary, accent hex colours)', true)}
      {field('contacts', 'Contacts (JSON — phone, email, address)', true)}
      {field('opening_hours', 'Opening Hours (JSON)', true)}
      {field('social_links', 'Social Links (JSON)', true)}

      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      {saved && <p className="mb-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">Saved successfully.</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
      >
        {saving && <Spinner className="h-4 w-4" />} Save Settings
      </button>
    </div>
  )
}
