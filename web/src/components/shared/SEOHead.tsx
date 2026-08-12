import { useEffect } from 'react'

interface Props {
  title: string
  description?: string
}

export function SEOHead({ title, description }: Props) {
  useEffect(() => {
    document.title = title
    const meta = document.querySelector('meta[name="description"]')
    if (description) {
      if (meta) {
        meta.setAttribute('content', description)
      } else {
        const el = document.createElement('meta')
        el.name = 'description'
        el.content = description
        document.head.appendChild(el)
      }
    }
  }, [title, description])

  return null
}
