import { useOrgStore } from '@/store/orgStore'

export function Footer() {
  const { config, locale } = useOrgStore()
  const org = config?.organisation
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
          {/* Org info */}
          <div>
            {org?.logo_url && (
              <img src={org.logo_url} alt={org.name} className="mb-3 h-10 w-auto brightness-200" />
            )}
            <p className="text-sm font-semibold text-white">{org?.name}</p>
            {org?.tagline && <p className="mt-1 text-sm">{org.tagline}</p>}
          </div>

          {/* Contact */}
          {org?.contacts && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-white">
                {locale === 'sw' ? 'Mawasiliano' : 'Contact'}
              </h3>
              <div className="space-y-1 text-sm">
                {org.contacts.phone && <p>{org.contacts.phone}</p>}
                {org.contacts.email && <p>{org.contacts.email}</p>}
                {org.contacts.address && <p>{org.contacts.address}</p>}
              </div>
            </div>
          )}

          {/* Opening hours */}
          {org?.opening_hours && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-white">
                {locale === 'sw' ? 'Masaa ya Kufungua' : 'Opening Hours'}
              </h3>
              <div className="space-y-1 text-sm">
                {Object.entries(org.opening_hours).map(([key, val]) => (
                  <div key={key} className="flex justify-between gap-4">
                    <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                    <span>{val as string}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Social + copyright */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-gray-700 pt-6 sm:flex-row">
          <p className="text-xs text-gray-500">
            &copy; {year} {org?.name}. {locale === 'sw' ? 'Haki zote zimehifadhiwa.' : 'All rights reserved.'}
          </p>
          {org?.social_links && (
            <div className="flex gap-3">
              {Object.entries(org.social_links).map(([name, url]) => (
                <a
                  key={name}
                  href={url as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="capitalize text-xs text-gray-400 hover:text-white transition-colors"
                >
                  {name}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}
