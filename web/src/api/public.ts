import client from './client'
import type { Locale, OrgConfig, PaginatedResponse, NewsItem } from '@/types'

export const publicApi = {
  config: (locale: Locale) =>
    client.get<OrgConfig>(`/public/${locale}/config`).then((r) => r.data),

  page: (locale: Locale, slug: string) =>
    client.get(`/public/${locale}/pages/${slug}`).then((r) => r.data),

  news: (locale: Locale, params?: { page?: number; search?: string }) =>
    client.get<PaginatedResponse<NewsItem>>(`/public/${locale}/news`, { params }).then((r) => r.data),

  newsItem: (locale: Locale, slug: string) =>
    client.get(`/public/${locale}/news/${slug}`).then((r) => r.data),

  resources: (locale: Locale, params?: { category?: number; search?: string }) =>
    client.get(`/public/${locale}/resources`, { params }).then((r) => r.data),

  resourceCategories: (locale: Locale) =>
    client.get(`/public/${locale}/resource-categories`).then((r) => r.data),

  membership: (locale: Locale) =>
    client.get(`/public/${locale}/membership`).then((r) => r.data),

  services: (locale: Locale) =>
    client.get(`/public/${locale}/services`).then((r) => r.data),

  branches: (locale: Locale) =>
    client.get(`/public/${locale}/branches`).then((r) => r.data),

  events: (locale: Locale) =>
    client.get(`/public/${locale}/events`).then((r) => r.data),

  staff: (locale: Locale) =>
    client.get(`/public/${locale}/staff`).then((r) => r.data),
}
