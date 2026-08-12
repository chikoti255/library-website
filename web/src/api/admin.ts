import client from './client'
import type { AuthUser } from '@/types'

export const adminApi = {
  // Auth
  login: (email: string, password: string) =>
    client.post<{ token: string; user: AuthUser }>('/auth/login', { email, password }).then((r) => r.data),

  logout: () => client.post('/admin/auth/logout'),

  me: () => client.get<AuthUser>('/admin/auth/me').then((r) => r.data),

  // Organisation
  getOrg: () => client.get('/admin/organisation').then((r) => r.data),
  updateOrg: (data: unknown) => client.put('/admin/organisation', data).then((r) => r.data),

  // Modules
  getModules: () => client.get('/admin/modules').then((r) => r.data),
  updateModule: (id: number, enabled: boolean) =>
    client.put(`/admin/modules/${id}`, { enabled }).then((r) => r.data),

  // Generic CRUD helper
  list: (resource: string, params?: unknown) =>
    client.get(`/admin/${resource}`, { params }).then((r) => r.data),
  get: (resource: string, id: number) =>
    client.get(`/admin/${resource}/${id}`).then((r) => r.data),
  create: (resource: string, data: unknown) =>
    client.post(`/admin/${resource}`, data).then((r) => r.data),
  update: (resource: string, id: number, data: unknown) =>
    client.put(`/admin/${resource}/${id}`, data).then((r) => r.data),
  remove: (resource: string, id: number) =>
    client.delete(`/admin/${resource}/${id}`),
  updateStatus: (resource: string, id: number, status: string) =>
    client.put(`/admin/${resource}/${id}/status`, { status }).then((r) => r.data),

  // Users
  updateRoles: (userId: number, roles: string[]) =>
    client.put(`/admin/users/${userId}/roles`, { roles }).then((r) => r.data),

  // Media
  uploadMedia: (file: File, collection?: string) => {
    const form = new FormData()
    form.append('file', file)
    if (collection) form.append('collection', collection)
    return client.post('/admin/media', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },
}
