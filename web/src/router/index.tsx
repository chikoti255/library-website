import { createBrowserRouter, Navigate } from 'react-router-dom'

import { PublicLayout } from '@/components/public/PublicLayout'
import { AdminLayout } from '@/components/admin/AdminLayout'

import { HomePage } from '@/pages/public/HomePage'
import { AboutPage } from '@/pages/public/AboutPage'
import { NewsListPage } from '@/pages/public/NewsListPage'
import { NewsDetailPage } from '@/pages/public/NewsDetailPage'
import { ResourcesPage } from '@/pages/public/ResourcesPage'
import { MembershipPage } from '@/pages/public/MembershipPage'
import { ServicesPage } from '@/pages/public/ServicesPage'
import { BranchesPage } from '@/pages/public/BranchesPage'
import { EventsPage } from '@/pages/public/EventsPage'
import { StaffPage } from '@/pages/public/StaffPage'
import { ContactPage } from '@/pages/public/ContactPage'

import { LoginPage } from '@/pages/admin/LoginPage'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { AdminNewsListPage } from '@/pages/admin/NewsListPage'
import { NewsEditPage } from '@/pages/admin/NewsEditPage'
import { AdminResourcesListPage } from '@/pages/admin/ResourcesListPage'
import { ResourceEditPage } from '@/pages/admin/ResourceEditPage'
import { GenericListPage } from '@/pages/admin/GenericListPage'
import { GenericEditPage } from '@/pages/admin/GenericEditPage'
import { OrganisationPage } from '@/pages/admin/OrganisationPage'
import { ModulesPage } from '@/pages/admin/ModulesPage'
import { UsersPage } from '@/pages/admin/UsersPage'

const membershipFields = [
  { key: 'name', label: 'Name', required: true },
  { key: 'description', label: 'Description', multiline: true },
  { key: 'eligibility', label: 'Eligibility', multiline: true },
  { key: 'how_to_join', label: 'How to Join', multiline: true },
  { key: 'benefits', label: 'Benefits', multiline: true },
]

const serviceFields = [
  { key: 'name', label: 'Name', required: true },
  { key: 'summary', label: 'Summary', multiline: true },
  { key: 'body', label: 'Body (HTML)', multiline: true },
]

const branchFields = [
  { key: 'name', label: 'Name', required: true },
  { key: 'address', label: 'Address' },
  { key: 'description', label: 'Description', multiline: true },
]

const eventFields = [
  { key: 'title', label: 'Title', required: true },
  { key: 'slug', label: 'Slug', required: true },
  { key: 'excerpt', label: 'Excerpt', multiline: true },
  { key: 'body', label: 'Body (HTML)', multiline: true },
]

const staffFields = [
  { key: 'name', label: 'Name', required: true },
  { key: 'job_title', label: 'Job Title' },
  { key: 'department', label: 'Department' },
  { key: 'bio', label: 'Bio', multiline: true },
]

const pageFields = [
  { key: 'title', label: 'Title', required: true },
  { key: 'slug', label: 'Slug', required: true },
  { key: 'body', label: 'Body (HTML)', multiline: true },
]

// Vite's BASE_URL is '/' in dev and '/library/' in a production build (set via
// VITE_BASE_PATH). React Router wants it without the trailing slash.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/en" replace /> },

  {
    path: '/:locale',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'news', element: <NewsListPage /> },
      { path: 'news/:slug', element: <NewsDetailPage /> },
      { path: 'resources', element: <ResourcesPage /> },
      { path: 'membership', element: <MembershipPage /> },
      { path: 'services', element: <ServicesPage /> },
      { path: 'branches', element: <BranchesPage /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'staff', element: <StaffPage /> },
      { path: 'contact', element: <ContactPage /> },
    ],
  },

  { path: '/admin/login', element: <LoginPage /> },

  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'news', element: <AdminNewsListPage /> },
      { path: 'news/:id', element: <NewsEditPage /> },
      { path: 'resources', element: <AdminResourcesListPage /> },
      { path: 'resources/:id', element: <ResourceEditPage /> },
      { path: 'membership', element: <GenericListPage heading="Membership" resource="membership" createPath="/admin/membership/new" editPath={(id: number) => `/admin/membership/${id}`} titleKey="name" /> },
      { path: 'membership/:id', element: <GenericEditPage heading="Membership" resource="membership" backPath="/admin/membership" fields={membershipFields} titleField="name" /> },
      { path: 'services', element: <GenericListPage heading="Services" resource="services" createPath="/admin/services/new" editPath={(id) => `/admin/services/${id}`} titleKey="name" /> },
      { path: 'services/:id', element: <GenericEditPage heading="Services" resource="services" backPath="/admin/services" fields={serviceFields} titleField="name" /> },
      { path: 'branches', element: <GenericListPage heading="Branches" resource="branches" createPath="/admin/branches/new" editPath={(id) => `/admin/branches/${id}`} titleKey="name" /> },
      { path: 'branches/:id', element: <GenericEditPage heading="Branches" resource="branches" backPath="/admin/branches" fields={branchFields} titleField="name" /> },
      { path: 'events', element: <GenericListPage heading="Events" resource="events" createPath="/admin/events/new" editPath={(id) => `/admin/events/${id}`} /> },
      { path: 'events/:id', element: <GenericEditPage heading="Events" resource="events" backPath="/admin/events" fields={eventFields} /> },
      { path: 'staff', element: <GenericListPage heading="Staff" resource="staff" createPath="/admin/staff/new" editPath={(id) => `/admin/staff/${id}`} titleKey="name" /> },
      { path: 'staff/:id', element: <GenericEditPage heading="Staff" resource="staff" backPath="/admin/staff" fields={staffFields} titleField="name" /> },
      { path: 'pages', element: <GenericListPage heading="Pages" resource="pages" createPath="/admin/pages/new" editPath={(id) => `/admin/pages/${id}`} /> },
      { path: 'pages/:id', element: <GenericEditPage heading="Pages" resource="pages" backPath="/admin/pages" fields={pageFields} /> },
      { path: 'organisation', element: <OrganisationPage /> },
      { path: 'modules', element: <ModulesPage /> },
      { path: 'users', element: <UsersPage /> },
    ],
  },
], { basename })
