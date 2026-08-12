import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import { ContentList } from '@/components/admin/ContentList'
import type { TranslatableRecord } from '@/types'

interface Props {
  heading: string
  resource: string
  createPath: string
  editPath: (id: number) => string
  titleKey?: string
}

export function GenericListPage({ heading, resource, createPath, editPath, titleKey }: Props) {
  const [items, setItems] = useState<TranslatableRecord[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    adminApi.list(resource).then((r) => setItems(r.data ?? [])).finally(() => setLoading(false))
  }

  useEffect(load, [resource])

  const handleDelete = async (id: number) => {
    if (!confirm(`Delete this ${heading.toLowerCase()} item?`)) return
    await adminApi.remove(resource, id)
    load()
  }

  return (
    <ContentList
      heading={heading}
      createPath={createPath}
      items={items}
      loading={loading}
      titleKey={titleKey}
      editPath={editPath}
      onDelete={handleDelete}
    />
  )
}
