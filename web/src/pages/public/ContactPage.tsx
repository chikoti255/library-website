import { useOrgStore } from '@/store/orgStore'
import { SEOHead } from '@/components/shared/SEOHead'

export function ContactPage() {
  const { config, locale } = useOrgStore()
  const org = config?.organisation

  const heading = locale === 'sw' ? 'Wasiliana Nasi' : 'Contact Us'

  return (
    <>
      <SEOHead title={heading} />
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{heading}</h1>

        <div className="grid gap-6 sm:grid-cols-2">
          {org?.contacts && (
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-semibold text-gray-900">
                {locale === 'sw' ? 'Mawasiliano' : 'Get in Touch'}
              </h2>
              <div className="space-y-2 text-sm text-gray-600">
                {org.contacts.phone && (
                  <p className="flex items-center gap-2">
                    <span>📞</span>
                    <a href={`tel:${org.contacts.phone}`} className="hover:text-blue-700">{org.contacts.phone}</a>
                  </p>
                )}
                {org.contacts.email && (
                  <p className="flex items-center gap-2">
                    <span>✉️</span>
                    <a href={`mailto:${org.contacts.email}`} className="hover:text-blue-700">{org.contacts.email}</a>
                  </p>
                )}
                {org.contacts.address && (
                  <p className="flex items-start gap-2">
                    <span>📍</span>
                    <span>{org.contacts.address}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {org?.opening_hours && (
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-semibold text-gray-900">
                {locale === 'sw' ? 'Masaa ya Kufungua' : 'Opening Hours'}
              </h2>
              <div className="space-y-1 text-sm text-gray-600">
                {Object.entries(org.opening_hours).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <span className="capitalize">{k.replace(/_/g, ' ')}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {org?.social_links && (
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold text-gray-900">
              {locale === 'sw' ? 'Mitandao ya Kijamii' : 'Social Media'}
            </h2>
            <div className="flex flex-wrap gap-3">
              {Object.entries(org.social_links).map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm capitalize text-gray-700 hover:bg-gray-50 transition"
                >
                  {name}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
