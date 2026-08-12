import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminApi } from '@/api/admin'
import { ContentList } from '@/components/admin/ContentList'
import type { TranslatableRecord } from '@/types'

export function AdminResourcesListPage() {
  const [items, setItems] = useState<TranslatableRecord[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    adminApi.list('resources').then((r) => setItems(r.data ?? [])).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this resource?')) return
    await adminApi.remove('resources', id)
    load()
  }

  return (
    <ContentList
      heading="Resources"
      createPath="/admin/resources/new"
      items={items}
      loading={loading}
      titleKey="name"
      editPath={(id) => `/admin/resources/${id}`}
      onDelete={handleDelete}
    />
  )
}
