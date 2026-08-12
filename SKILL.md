---
name: library-website
description: Build and maintain reusable Laravel + React library websites for universities, NGOs, and government organizations. Use when planning, implementing, or modifying a customizable library website with a full English/Swahili bilingual content pipeline, admin dashboard, organization-specific branding, news, membership information, and a single access point for library resources.
---

# Library Website

## Purpose

Build a reusable library website that can be adapted for different organizations, especially university libraries, NGO libraries, and government organization libraries.

The site must act as a public information and resource gateway, not a full library management system. It should help visitors understand what is happening in the library, access library resources, read membership information, and navigate the organization in either English or Swahili.

## Core Product Shape

Implement with Laravel for the backend/API/admin domain and React for the frontend experience.

Each organization hosts its own instance. Do not assume a shared multi-tenant database or one central platform unless the project requirements change.

Support organization-level customization through configuration and admin-managed content:

- Logo, name, tagline, contacts, address, social links
- Brand colors and basic theme settings
- Opening hours
- Departments, branches, or service points
- Homepage sections and ordering
- Enabled modules/pages
- Resource categories
- Membership types and instructions
- Footer links and legal/policy links

## Bilingual Requirement

The site must provide a full English and Swahili experience.

When a visitor chooses English, every visible surface should be English-only. When a visitor chooses Swahili, every visible surface should be Swahili-only.

Apply bilingual support to:

- Navigation labels
- Page titles and body content
- News and announcements
- Resource names and descriptions
- Membership content
- Forms, buttons, labels, validation messages, empty states, and errors
- SEO metadata
- Admin preview fields where relevant

Require both English and Swahili content before publishing public content. Allow draft content to be incomplete, but block publish until required fields for both languages are complete.

Prefer explicit `en` and `sw` fields for translatable content rather than relying only on automatic translation. Automatic translation may assist editors, but human review should be part of the publishing workflow.

## Public Website Modules

Include these modules by default, with the ability to enable or disable them per organization:

- Home
- About the library
- News and announcements
- Membership information
- Library resources
- Services
- Branches, departments, or locations
- Events, if enabled
- Staff or contact directory, if enabled
- Contact page

The resource gateway should support links or records for:

- OPAC/catalog systems such as Koha
- E-books
- Journals
- Research databases
- Institutional repositories
- PDF forms and documents
- Past papers
- Archives
- External portals

Do not build member accounts, borrowing history, reservations, due dates, fines, or circulation workflows unless explicitly requested later. Link to external systems for those functions.

## Admin Dashboard

Provide an admin dashboard for managing all public content and organization settings.

Support role-based access. Expected roles:

- Super admin: full system and configuration access for the hosted instance
- Organization admin: manages organization profile, theme, modules, and users
- Librarian/editor: creates and edits content, resources, news, pages, and membership information
- Translator/reviewer: completes or reviews English and Swahili content before publication

Use approval/status states where helpful:

- Draft
- Ready for translation
- Ready for review
- Published
- Archived

Publication checks must verify that required English and Swahili fields are complete.

## Content Modeling Guidance

Model translatable content consistently. For structured database content, prefer JSON objects or separate translation tables depending on the project conventions.

Example JSON shape:

```json
{
  "title": {
    "en": "Membership",
    "sw": "Uanachama"
  },
  "summary": {
    "en": "Learn how to join the library.",
    "sw": "Jifunze jinsi ya kujiunga na maktaba."
  }
}
```

Use stable slugs and IDs that do not depend on language where possible. Provide localized SEO fields and localized page metadata.

## Frontend Behavior

Provide a clear language switcher. Persist the selected language in a route prefix, cookie, or local preference. Prefer route prefixes for shareable URLs:

- `/en/...`
- `/sw/...`

Never mix English and Swahili in the same visitor-facing page except for proper nouns, official names, or intentionally bilingual downloadable documents.

Build the public interface for scanning and repeated use. This is an institutional resource site, so prefer quiet, organized layouts over marketing-heavy hero pages. Make resource discovery, news, contacts, opening hours, and membership details easy to find.

## Laravel + React Architecture

Use Laravel for:

- Authentication and authorization
- Admin APIs
- Content models
- Publishing workflows
- Validation
- File uploads
- Organization settings
- API responses localized by selected language

Use React for:

- Public website UI
- Admin dashboard UI, if the project is a SPA or hybrid app
- Language switching
- Resource filtering/search UI
- Previewing bilingual content

Choose Inertia, a Laravel API with React SPA, or another Laravel + React integration based on the existing project. Follow the current project structure if one exists.

## Validation And Quality Checks

Before considering a feature complete, verify:

- English pages show only English visible UI/content
- Swahili pages show only Swahili visible UI/content
- Publishing is blocked when required translations are missing
- Disabled modules do not appear in navigation or routes
- Organization settings affect the public site without code edits
- Resource links and uploaded files are accessible
- Admin roles cannot access unauthorized actions
- Mobile navigation and language switching work cleanly

## Future Decisions To Confirm

Clarify these before implementation if they are not already decided:

- Whether to use Inertia, API + SPA, or another Laravel/React pattern
- Whether content translations use JSON columns or translation tables
- Whether media files need translated captions and alt text
- Whether automatic translation assistance is allowed
- Whether content publication needs formal approval or only validation
- Whether the site requires offline backups or import/export of organization configuration
