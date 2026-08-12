import type { ContentStatus } from '@/types'

const colours: Record<ContentStatus, string> = {
  draft: 'bg-gray-100 text-gray-700',
  ready_for_translation: 'bg-yellow-100 text-yellow-800',
  ready_for_review: 'bg-blue-100 text-blue-800',
  published: 'bg-green-100 text-green-800',
  archived: 'bg-red-100 text-red-700',
}

const labels: Record<ContentStatus, string> = {
  draft: 'Draft',
  ready_for_translation: 'Needs Translation',
  ready_for_review: 'Under Review',
  published: 'Published',
  archived: 'Archived',
}

export function StatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colours[status]}`}>
      {labels[status]}
    </span>
  )
}
