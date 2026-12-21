# SiteCraft — Website Builder & CMS starter

SiteCraft is a Next.js + Tailwind starter for a WordPress-inspired website platform. It now includes separate public, client and super-admin experiences while retaining the original visual and HTML editor.

## Main routes

### Public website
- `/` — marketing homepage, feature overview, workflow, templates and CTA
- `/login` — sign-in / registration demo with client and admin entry
- `/site/[slug]` — public website preview route

### Client workspace
- `/dashboard` — workspace overview, sample statistics and recent activity
- `/dashboard/sites` — website cards, search and create-website interaction
- `/dashboard/templates` — template library
- `/dashboard/analytics` — sample traffic analytics
- `/dashboard/settings` — editable workspace preferences
- `/editor` — original drag-and-drop + HTML editor

### Super admin
- `/admin` — platform overview
- `/admin?tab=clients` — client records
- `/admin?tab=websites` — all websites
- `/admin?tab=templates` — template management view
- `/admin?tab=plans` — subscription plans overview
- `/admin?tab=activity` — activity log view

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas

## Install

```bash
npm install
cd server
npm install
cd ..
cp .env.example .env
```

Set `MONGODB_URI` in `.env`.

## Run

Terminal 1 — API:

```bash
npm run server
```

Terminal 2 — Next.js:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Editor features retained
- Add Hero, Heading, Text, Image, Video, Button, Columns and Features blocks
- Drag-and-drop and move controls
- Select a block and edit content, background, text color, padding and font size
- Undo/redo
- HTML editor with sandboxed live iframe preview
- Save to MongoDB when API is available, otherwise browser-local fallback
- Publish endpoint integration when API is available

## Important implementation notes

This ZIP is a functional UI starter, not a production-ready WordPress replacement. Login and role selection are demo-only and stored in browser localStorage. Dashboard statistics, admin tables, templates, analytics, and billing are sample UI data. The current Express API stores page documents but does not yet enforce ownership or roles.

Before public production use, implement server-side authentication (e.g. secure sessions/JWT with httpOnly cookies), role-based authorization on every API route, per-user website ownership, validation, rate limiting, CSRF protections, audit logs, backups, proper media storage, payment-provider integration, and a safe HTML publishing strategy. Do not treat localStorage role selection as access control.

The public `/site/[slug]` route loads saved/published page HTML from the API, with a same-browser local preview fallback. For a production deployment, use a server-rendered page model and a dedicated, hardened publishing domain/origin.
