import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Spinner } from '@/components/shared/Spinner'
import type { ContentStatus, TranslatableRecord } from '@/types'

interface Props {
  heading: string
  createPath: string
  items: TranslatableRecord[]
  loading: boolean
  titleKey?: string
  onDelete?: (id: number) => void
  editPath: (id: number) => string
}

export function ContentList({ heading, createPath, items, loading, titleKey = 'title', onDelete, editPath }: Props) {
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{heading}</h1>
        <Link
          to={createPath}
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          + New
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : items.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-gray-400">No items yet. Create your first one.</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 text-left">Title (EN)</th>
                <th className="px-5 py-3 text-left">Swahili</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-left">Updated</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => {
                const en = item.translations?.en
                const sw = item.translations?.sw
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 text-sm font-medium text-gray-900">
                      <Link to={editPath(item.id)} className="hover:text-blue-700 line-clamp-1">
                        {(en?.[titleKey] as string) ?? `#${item.id}`}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      {sw?.is_complete
                        ? <span className="text-xs text-green-600">✓ Complete</span>
                        : <span className="text-xs text-amber-500">Pending</span>}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={item.status as ContentStatus} />
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-400">
                      {new Date(item.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link to={editPath(item.id)} className="text-xs text-blue-700 hover:underline mr-3">
                        Edit
                      </Link>
                      {onDelete && (
                        <button
                          onClick={() => onDelete(item.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
