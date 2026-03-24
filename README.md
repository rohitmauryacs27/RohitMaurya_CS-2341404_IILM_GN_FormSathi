# FormSathi Project Structure

The project is now split into two clear directories:

- `frontend/`: all UI pages, CSS, JS, images, and static assets.
- `backend/`: Express server, API routes, middleware, services, and DB setup SQL.

## Folder Overview

```
frontend/
  public/
    css/
    js/
    categories/
    images/
    logo/
    *.html
  legacy/
    index.html
    eligibility-form.html
    images/
    logo/

backend/
  server.js
  db/setup.sql
  src/
    app.js
    config/
    middleware/
    routes/
    services/
    utils/
```

## How Frontend and Backend Interact

- Backend serves frontend files from `frontend/public`.
- Frontend calls backend APIs on the same origin:
  - `/api/auth/*`
  - `/api/profile`
  - `/api/dashboard`
  - `/api/documents*`
  - `/api/applications*`
  - `/check-eligibility`
  - `/api/international-opportunities`
  - `/api/saved-opportunities*`

## New Page

- URL: `http://localhost:5000/international-opportunities`
- Purpose: Search global scholarships, internships, jobs abroad, research programs, and fellowships.
- Frontend: React page at `frontend/public/international-opportunities.html`
- Backend route: `backend/src/routes/internationalOpportunitiesRoutes.js`

## Supabase Tables For This Page

1. `international_opportunities`
   Required columns:
   - `title`
   - `category`
   - `country`
   - `degree_level`
   - `field`
   - `eligibility`
   - `benefits`
   - `official_link`
   Optional columns used if present:
   - `funding_type`
   - `deadline`
   - `description`

2. `saved_opportunities` (for logged-in save feature)
   Suggested columns:
   - `id` (primary key)
   - `user_id`
   - `title`
   - `category`
   - `country`
   - `official_link`
   - `funding_type`
   - `deadline`
   - `saved_at` (default `now()`)

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Create `.env` in project root:

```bash
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_optional
USE_ADMIN_SIGNUP=false
PORT=5000
APP_URL=http://localhost:5000
```

3. Start server:

```bash
npm start
```

4. Open:
- `http://localhost:5000/`
- `http://localhost:5000/eligibility`

## Notes

- Legacy root entry `index.js` is kept as a compatibility launcher.
- Main server entry is `backend/server.js`.
