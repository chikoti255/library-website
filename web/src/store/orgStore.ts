import { create } from 'zustand'
import type { OrgConfig, Locale } from '@/types'

interface OrgState {
  config: OrgConfig | null
  locale: Locale
  setConfig: (config: OrgConfig) => void
  setLocale: (locale: Locale) => void
}

export const useOrgStore = create<OrgState>()((set) => ({
  config: null,
  locale: (localStorage.getItem('locale') as Locale) ?? 'en',

  setConfig: (config) => set({ config }),

  setLocale: (locale) => {
    localStorage.setItem('locale', locale)
    set({ locale })
  },
}))
