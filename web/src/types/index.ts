export type Locale = 'en' | 'sw'

export interface Organisation {
  id: number
  name: string
  slug: string
  tagline: string | null
  logo_url: string | null
  contacts: Record<string, string> | null
  opening_hours: Record<string, string> | null
  social_links: Record<string, string> | null
  theme: { primary: string; secondary: string; accent: string } | null
  settings: Record<string, unknown> | null
}

export interface Modules {
  news: boolean
  resources: boolean
  membership: boolean
  services: boolean
  branches: boolean
  events: boolean
  staff: boolean
  contact: boolean
  [key: string]: boolean
}

export interface OrgConfig {
  organisation: Organisation
  modules: Modules
}

export interface AuthUser {
  id: number
  name: string
  email: string
  roles: string[]
  permissions: string[]
  organisation: { id: number; name: string; slug: string } | null
}

export interface Translation {
  locale: Locale
  title?: string
  name?: string
  slug?: string
  excerpt?: string
  body?: string
  description?: string
  meta_title?: string | null
  meta_description?: string | null
  is_complete: boolean
  [key: string]: unknown
}

export interface TranslatableRecord {
  id: number
  status: 'draft' | 'ready_for_translation' | 'ready_for_review' | 'published' | 'archived'
  published_at: string | null
  created_at: string
  updated_at: string
  translations: Record<Locale, Translation>
  [key: string]: unknown
}

export interface NewsItem extends TranslatableRecord {
  featured_image_url: string | null
  author_id: number | null
}

export interface Resource extends TranslatableRecord {
  resource_type: string
  url: string | null
  thumbnail_url: string | null
  resource_category_id: number | null
  sort_order: number
}

export interface ResourceCategory {
  id: number
  icon: string | null
  name: string
  description: string | null
  translations: Record<Locale, Translation>
}

export interface MembershipType extends TranslatableRecord {
  sort_order: number
}

export interface Service extends TranslatableRecord {
  icon: string | null
  featured_image_url: string | null
  sort_order: number
}

export interface Branch extends TranslatableRecord {
  email: string | null
  phone: string | null
  opening_hours: Record<string, string> | null
  map_url: string | null
  featured_image_url: string | null
  sort_order: number
}

export interface Event extends TranslatableRecord {
  starts_at: string | null
  ends_at: string | null
  location: string | null
  registration_url: string | null
  featured_image_url: string | null
}

export interface StaffMember extends TranslatableRecord {
  email: string | null
  phone: string | null
  photo_url: string | null
  sort_order: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    total: number
  }
}

export type ContentStatus = 'draft' | 'ready_for_translation' | 'ready_for_review' | 'published' | 'archived'
