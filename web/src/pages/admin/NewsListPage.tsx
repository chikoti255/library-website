import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import { ContentList } from '@/components/admin/ContentList'
import type { TranslatableRecord } from '@/types'

export function AdminNewsListPage() {
  const [items, setItems] = useState<TranslatableRecord[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    adminApi.list('news').then((r) => setItems(r.data ?? [])).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this news item?')) return
    await adminApi.remove('news', id)
    load()
  }

  return (
    <ContentList
      heading="News"
      createPath="/admin/news/new"
      items={items}
      loading={loading}
      editPath={(id) => `/admin/news/${id}`}
      onDelete={handleDelete}
    />
  )
}
