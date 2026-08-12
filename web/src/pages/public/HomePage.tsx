import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'
import { Link } from 'react-router-dom'

export function HomePage() {
  const { config, locale } = useOrgStore()
  const org = config?.organisation
  const modules = config?.modules
  const t = {
    en: {
      welcome: 'Welcome to',
      explore: 'Explore',
      news: 'Latest News',
      resources: 'Library Resources',
      membership: 'Membership',
      services: 'Our Services',
      branches: 'Find Us',
      contact: 'Contact Us',
    },
    sw: {
      welcome: 'Karibu',
      explore: 'Chunguza',
      news: 'Habari za Hivi Karibuni',
      resources: 'Rasilimali za Maktaba',
      membership: 'Uanachama',
      services: 'Huduma Zetu',
      branches: 'Tupate',
      contact: 'Wasiliana Nasi',
    },
  }[locale]

  const quickLinks = [
    modules?.news && { to: `/${locale}/news`, label: t.news, icon: '📰' },
    modules?.resources && { to: `/${locale}/resources`, label: t.resources, icon: '📚' },
    modules?.membership && { to: `/${locale}/membership`, label: t.membership, icon: '👥' },
    modules?.services && { to: `/${locale}/services`, label: t.services, icon: '🛠' },
    modules?.branches && { to: `/${locale}/branches`, label: t.branches, icon: '📍' },
    modules?.contact && { to: `/${locale}/contact`, label: t.contact, icon: '✉️' },
  ].filter(Boolean) as { to: string; label: string; icon: string }[]

  return (
    <>
      <SEOHead title={org?.name ?? 'Library'} description={org?.tagline ?? undefined} />

      {/* Hero */}
      <section
        className="py-20 text-center"
        style={{ background: `linear-gradient(135deg, ${org?.theme?.primary ?? '#1d4ed8'}18, ${org?.theme?.accent ?? '#f59e0b'}10)` }}
      >
        <div className="mx-auto max-w-3xl px-4">
          {org?.logo_url && (
            <img src={org.logo_url} alt={org.name} className="mx-auto mb-6 h-20 w-auto" />
          )}
          <h1 className="text-4xl font-bold text-gray-900 md:text-5xl">
            {t.welcome} {org?.name}
          </h1>
          {org?.tagline && (
            <p className="mt-4 text-xl text-gray-600">{org.tagline}</p>
          )}
        </div>
      </section>

      {/* Quick links */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {quickLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center rounded-xl border border-gray-200 bg-white p-5 text-center shadow-sm transition hover:shadow-md hover:-translate-y-0.5"
            >
              <span className="mb-2 text-3xl">{item.icon}</span>
              <span className="text-sm font-medium text-gray-700">{item.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
