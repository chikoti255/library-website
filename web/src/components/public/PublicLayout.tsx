import { Outlet, useParams, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { Spinner } from '@/components/shared/Spinner'
import { useOrgStore } from '@/store/orgStore'
import { publicApi } from '@/api/public'
import type { Locale } from '@/types'

const LOCALES: Locale[] = ['en', 'sw']

export function PublicLayout() {
  const { locale } = useParams<{ locale: string }>()
  const { config, setConfig, setLocale } = useOrgStore()

  const validLocale = LOCALES.includes(locale as Locale) ? (locale as Locale) : null

  useEffect(() => {
    if (!validLocale) return
    setLocale(validLocale)
    publicApi.config(validLocale).then(setConfig).catch(console.error)
  }, [validLocale])

  if (!validLocale) return <Navigate to="/en" replace />
  if (!config) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
