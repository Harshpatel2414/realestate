# Real estate website + admin CMS

A Next.js 15 site for a real estate developer, with an admin panel at `/admin`.
Content lives in MongoDB; images, floor plans and brochures live in AWS S3.
Anything saved in the admin goes live on the public site immediately.

## Pages

| Public | |
|---|---|
| `/` | Home: hero slideshow, stats, intro, featured projects, projects by stage, why us, testimonials |
| `/about` | Story, mission & vision, values, milestones, leadership |
| `/projects` | All projects, tabbed **Ongoing / Upcoming / Completed** (linkable: `/projects#ongoing`) |
| `/projects/[slug]` | Project detail: key facts, photo viewer, section nav that follows your scroll, overview, construction stages, **configurations & pricing**, gallery with lightbox (swipe on touch), amenities, master & floor plans, specifications, map with nearby places, **brochure download**, enquiry form, and a Call / Brochure / Enquire bar on phones |
| `/contact` | Contact details, offices, enquiry form, map |

Every public page opens with a short **splash screen**: the site logo (or its monogram) and the
page's name (Home, About, Projects, Contact, or the project's title). It is built in, not an admin
setting: it uses the logo and site name from Settings and the page names above. Visitors who turn
on "reduce motion" in their system settings don't see it.

On phones, featured projects, testimonials and the "All projects" listing show as swipeable rows.

| Admin (login required) | |
|---|---|
| `/admin` | Dashboard: project counts, latest enquiries |
| `/admin/projects` | List, search, filter; toggle Published / Featured; create, edit, delete |
| `/admin/pages/{home,about,projects,contact}` | Edit every section of each page |
| `/admin/settings` | Company name, contact details, social links, SEO description |
| `/admin/enquiries` | Leads from the contact and project forms |

## Setup

```bash
npm install
cp .env.example .env.local   # fill in MongoDB, S3 and admin values
npm run seed                 # demo content: uploads images/plans/brochures to S3, writes MongoDB
npm run dev                  # http://localhost:5000, admin at /admin
```

`npm run seed` only adds what is missing, so it never overwrites your edits.
`npm run seed -- --reset` restores all demo pages and projects to the originals.

Production: `npm run build && npm start`. Set the same environment variables on the host.

## How "live" updates work

Public pages are pre-rendered and cached, so they're fast. Every admin save calls
`revalidatePath("/", "layout")`, which drops the cache; the next visitor gets a fresh page.
Unpublishing a project removes it from the site (its page returns 404) until it is published again.

## Code map

- `app/(site)/…`: public pages · `app/admin/…`: admin pages and server actions (`app/admin/actions.ts`)
- `lib/data.ts`: all database reads · `lib/models.ts`: Mongoose schemas · `lib/s3.ts`: uploads and download links
- `lib/admin-schemas.ts`: **the admin forms are defined here**. To add a field to a page, add it to
  its type in `lib/types.ts`, its default in `lib/defaults.ts`, a field here, and render it in the page.
- `components/admin/SchemaForm.tsx`: renders those definitions (text, image upload, gallery, PDF, icon, lists)
- `scripts/seed.ts`: demo data, generated SVG plans (`scripts/plans.ts`) and PDF brochures

## Security notes

- Admin auth: one admin account from env vars, signed httpOnly session cookie (7 days). Checked in
  `middleware.ts` **and** again inside every server action and the upload route.
- Uploads: images (JPG/PNG/WebP/AVIF/GIF/SVG) and PDFs only, max 25 MB.
- Images are served straight from S3, so the bucket must allow public read on the upload prefix.
  Brochure downloads use short-lived signed links.
- On Vercel, request bodies are limited to ~4.5 MB, so larger brochures would need direct-to-S3 uploads.

The previous page-builder code is kept in `_legacy-sitecraft/` (not used by the app).
