import { useState } from 'react'
import type { Locale } from '@/types'

interface Props {
  label: string
  fieldKey?: string
  values: Record<Locale, string>
  onChange: (locale: Locale, value: string) => void
  multiline?: boolean
  required?: boolean
}

export function BilingualField({ label, fieldKey, values, onChange, multiline, required }: Props) {
  const [activeLocale, setActiveLocale] = useState<Locale>('en')

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="mb-4">
      <div className="mb-1 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
        <div className="flex items-center gap-1 rounded-full border border-gray-200 p-0.5 text-xs">
          {(['en', 'sw'] as Locale[]).map((l) => {
            const filled = !!values[l]
            return (
              <button
                key={l}
                type="button"
                onClick={() => setActiveLocale(l)}
                className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium transition-colors ${
                  activeLocale === l ? 'bg-blue-700 text-white' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {l.toUpperCase()}
                <span className={`h-1.5 w-1.5 rounded-full ${filled ? 'bg-green-400' : 'bg-gray-300'}`} />
              </button>
            )
          })}
        </div>
      </div>

      {multiline ? (
        <textarea
          value={values[activeLocale] ?? ''}
          onChange={(e) => onChange(activeLocale, e.target.value)}
          rows={4}
          className={inputClass}
          placeholder={`${label} (${activeLocale.toUpperCase()})`}
        />
      ) : (
        <input
          type="text"
          value={values[activeLocale] ?? ''}
          onChange={(e) => onChange(activeLocale, e.target.value)}
          className={inputClass}
          placeholder={`${label} (${activeLocale.toUpperCase()})`}
        />
      )}
    </div>
  )
}
