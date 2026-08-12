import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import { Spinner } from '@/components/shared/Spinner'

export function ModulesPage() {
  const [modules, setModules] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<number | null>(null)

  useEffect(() => {
    adminApi.getModules().then((r) => setModules(r.data ?? [])).finally(() => setLoading(false))
  }, [])

  const toggle = async (module: any) => {
    setUpdating(module.id)
    try {
      const updated = await adminApi.updateModule(module.id, !module.enabled)
      setModules((prev) => prev.map((m) => (m.id === module.id ? updated : m)))
    } finally {
      setUpdating(null)
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>

  return (
    <div className="max-w-xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Modules</h1>
      <p className="mb-6 text-sm text-gray-500">
        Enable or disable website sections. Disabled modules are hidden from the public navigation and return 404 if accessed directly.
      </p>

      <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white shadow-sm">
        {modules.map((m) => (
          <div key={m.id} className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="font-medium capitalize text-gray-900">{m.module_key}</p>
            </div>
            <button
              onClick={() => toggle(m)}
              disabled={updating === m.id}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                m.enabled ? 'bg-blue-700' : 'bg-gray-300'
              } disabled:opacity-60`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  m.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
