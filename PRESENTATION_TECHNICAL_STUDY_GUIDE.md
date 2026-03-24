# FormSathi Technical Study Guide (For Presentation)

Use this file to quickly learn what the project does, which library is used where, how database flow works, and how to explain technical terms to your teacher.

## 1. One-Line Project Summary

FormSathi is a full-stack web app where users sign up, check government scheme eligibility, track application status, manage document deadlines, and explore international opportunities.

## 2. Tech Stack and Libraries

### Runtime and Backend

| Library / Tech | Where Used | Why Used |
|---|---|---|
| Node.js | Backend runtime | Runs server-side JavaScript |
| Express.js | `backend/src/app.js`, route files | API routing, middleware, static file serving |
| dotenv | `backend/src/app.js` | Loads environment variables from `.env` |
| cors | `backend/src/app.js` | Cross-origin request support |
| @supabase/supabase-js | `backend/src/config/supabaseClients.js` | Database + Auth client |
| undici | `backend/src/config/dnsDispatcher.js` | Custom network dispatcher / DNS behavior |
| pg | `package.json` dependency | PostgreSQL driver dependency (currently not directly used in source code) |

### Frontend

| Tech | Where Used | Why Used |
|---|---|---|
| HTML + CSS + Vanilla JS | `frontend/public/*.html`, `frontend/public/js/*` | Main frontend pages and interactions |
| React 18 + ReactDOM 18 (CDN) | `frontend/public/international-opportunities.html` + `js/international-opportunities/app.jsx` | International opportunities page UI |
| Babel Standalone (CDN) | `frontend/public/international-opportunities.html` | Transpiles JSX in browser |

## 3. Project Structure (What Each Main File Does)

### Root files

| File | Purpose |
|---|---|
| `package.json` | Project scripts and dependency list |
| `index.js` | Legacy entry that loads `backend/server.js` |
| `README.md` | Basic project overview |
| `PRESENTATION_10_SLIDES_FORMSATHI.md` | Slide-by-slide presentation script |
| `INTERNATIONAL_OPPORTUNITIES_SETUP.md` | SQL and policy setup for international opportunities tables |

### Backend core

| File | Purpose |
|---|---|
| `backend/server.js` | Starts Express app on configured port |
| `backend/src/app.js` | Creates app, configures middleware, static folder, and mounts all routes |
| `backend/src/config/env.js` | Port and app URL helpers, frontend public path |
| `backend/src/config/dnsDispatcher.js` | Forces IPv4-first DNS resolution and custom dispatcher |
| `backend/src/config/supabaseClients.js` | Creates Supabase clients, user-scoped client, and DB connection test |
| `backend/src/middleware/authMiddleware.js` | Verifies Bearer token and attaches `req.user` and `req.token` |

### Backend routes

| File | Endpoints | Purpose |
|---|---|---|
| `backend/src/routes/pageRoutes.js` | `/`, `/eligibility`, `/login`, `/signup`, `/dashboard`, `/international-opportunities` | Serves main pages |
| `backend/src/routes/authRoutes.js` | `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout` | Authentication flow |
| `backend/src/routes/profileRoutes.js` | `GET/PUT /api/profile` | Fetch and update user profile |
| `backend/src/routes/dashboardRoutes.js` | `GET /api/dashboard` | Aggregated dashboard data |
| `backend/src/routes/documentRoutes.js` | `GET/POST/DELETE /api/documents`, `GET /api/documents/expiring` | Document wallet CRUD + alerts |
| `backend/src/routes/applicationRoutes.js` | `GET/POST /api/applications`, `POST /api/applications/upsert`, `PUT /api/applications/:id/status` | Track Saved/Filled/Applied state |
| `backend/src/routes/eligibilityRoutes.js` | `POST /check-eligibility` | Scheme eligibility matching |
| `backend/src/routes/internationalOpportunitiesRoutes.js` | `GET /api/international-opportunities`, saved-opportunity endpoints | Global opportunities filtering and saving |

### Backend services and utils

| File | Purpose |
|---|---|
| `backend/src/services/profileService.js` | Ensures profile exists; auto-fills missing fields from auth metadata |
| `backend/src/services/dashboardService.js` | Eligibility score helper, expiring-doc logic, status summary, purge expired docs |
| `backend/src/services/eligibilityService.js` | Rule-based matching and deduplication for schemes |
| `backend/src/services/internationalOpportunitiesService.js` | Filtering, normalization, scoring, recommendation list |
| `backend/src/utils/profileUtils.js` | Helpers for integer parsing and profile fallback object |

### Frontend main pages/scripts

| File | Purpose |
|---|---|
| `frontend/public/index.html` + `js/home.js` | Home page, FAQ toggle, search redirect |
| `frontend/public/login.html` + `js/auth.js` | Login UI and API call |
| `frontend/public/signup.html` + `js/auth.js` | Signup UI and API call |
| `frontend/public/eligibility.html` + `js/eligibility.js` | Eligibility form + result cards + status tracking |
| `frontend/public/dashboard.html` + `js/dashboard/*` | Dashboard rendering, document wallet actions, status updates |
| `frontend/public/international-opportunities.html` + `js/international-opportunities/app.jsx` | React-based global opportunities finder |

## 4. How Database Works in This Project

## 4.1 Main idea

1. User logs in or signs up through Supabase Auth.
2. Backend verifies token with Supabase.
3. Backend queries Supabase PostgreSQL tables.
4. Supabase RLS policies ensure each user accesses only allowed rows.
5. API returns JSON to frontend.

## 4.2 Core tables used

From setup files and route/service usage:

| Table | Used For |
|---|---|
| `profiles` | User profile data (name, age, income, state, category, occupation, gender) |
| `documents` | Document wallet with expiry date |
| `applications` | Scheme tracking status: Saved/Filled/Applied |
| `schemes` | Government schemes source used by eligibility engine |
| `international_opportunities` | Scholarships/internships/jobs/research opportunities |
| `saved_opportunities` | Logged-in user's saved global opportunities |

## 4.3 Important DB behavior in code

- User-scoped Supabase client is created with Bearer token, so RLS applies correctly.
- `purgeExpiredDocuments` auto-deletes past-deadline documents.
- `ensureUserProfile` auto-creates profile if missing.
- Application insert/update has fallback logic when DB status check constraints reject values.

## 5. API Flow You Can Explain in Viva

### Auth flow

1. Frontend sends signup/login request.
2. Backend calls Supabase Auth.
3. Backend returns session token.
4. Frontend saves token in `localStorage`.

### Protected route flow

1. Frontend sends `Authorization: Bearer <token>`.
2. `authMiddleware` validates token.
3. Route runs DB query for current user.
4. JSON response returns to UI.

### Eligibility flow

1. User submits age/income/category/gender/state + flags.
2. Backend reads all schemes from `schemes` table.
3. `schemeMatchesRequest` applies rule filters.
4. `filterUniqueSchemes` removes duplicate scheme names.
5. UI shows matched scheme cards.

### International opportunities flow

1. Frontend sends criteria/query params.
2. Backend loads opportunities from DB.
3. Service normalizes fields (funding/deadline/description).
4. Service computes `match_score`.
5. Returns filtered list + recommended list + available filters.

## 6. Technical Terms From Presentation (Simple Meanings)

Use these as teacher-ready definitions.

| Term | Simple Meaning | How FormSathi Uses It |
|---|---|---|
| Full-stack | Frontend + backend + database together | HTML/JS UI + Express API + Supabase DB |
| API | URL endpoints frontend calls for data | `/api/*` routes |
| Endpoint | One specific API URL | Example: `/api/dashboard` |
| Middleware | Code between request and route logic | `authMiddleware` checks token |
| Authentication | Verifying user identity | Supabase login/signup + token check |
| Authorization | Deciding what user can access | RLS + user_id filters |
| Bearer Token | Access token sent in headers | Used in protected APIs |
| RLS (Row Level Security) | Per-row access control in DB | Users can read only their own rows |
| Policy | Rule for DB access | Supabase `CREATE POLICY` rules |
| CRUD | Create, Read, Update, Delete data operations | Documents, profile, applications |
| Upsert | Update existing row or insert new row | Applications track endpoint behavior |
| Validation | Checking input before saving | Required fields in document/profile routes |
| Deduplication | Removing duplicates | Eligibility service removes repeated schemes |
| Normalization | Converting data into a standard format | Funding type and text cleanup logic |
| Match Score | Numeric relevance score | International opportunity ranking |
| Recommendation Engine | Logic that suggests best options | Top opportunities by score |
| Fallback | Backup behavior when main path fails | Local save when saved-opportunity API fails |
| Query Params | URL filters | Country/category/funding/search filters |
| JSON | Data exchange format | API request/response body |
| Environment Variables | Config values outside code | `SUPABASE_URL`, `PORT`, etc. |
| Static Files | Directly served frontend files | HTML/CSS/JS from `frontend/public` |
| CORS | Cross-origin request policy control | Enabled in Express app |
| DNS Resolver | Resolves domain to IP | Custom IPv4-first dispatcher |

## 7. Slide-to-Code Mapping (Very Useful for Explanation)

| Presentation Topic | Real Code References |
|---|---|
| System Architecture | `backend/src/app.js`, route files, frontend pages |
| Eligibility Engine | `backend/src/routes/eligibilityRoutes.js`, `backend/src/services/eligibilityService.js` |
| International Recommendation | `backend/src/routes/internationalOpportunitiesRoutes.js`, `backend/src/services/internationalOpportunitiesService.js`, `frontend/public/js/international-opportunities/app.jsx` |
| Security and Privacy | `backend/src/middleware/authMiddleware.js`, `backend/db/setup.sql` RLS policies |
| Dashboard and Tracking | `backend/src/routes/dashboardRoutes.js`, `backend/src/routes/applicationRoutes.js`, `frontend/public/js/dashboard/*` |
| Document Wallet and Alerts | `backend/src/routes/documentRoutes.js`, `backend/src/services/dashboardService.js` |

## 8. Ready-Made Speaking Lines (Short and Clear)

You can say these lines directly:

1. "FormSathi is a rule-based guidance platform built on Express and Supabase."
2. "The frontend sends requests to REST APIs, and APIs fetch filtered data from PostgreSQL tables."
3. "Security is handled by Supabase token authentication plus Row Level Security policies."
4. "Eligibility matching is transparent because each filter is explicit: age, income, category, gender, state, and profile flags."
5. "International opportunities are ranked using match scoring and displayed with dynamic filters."
6. "The dashboard combines profile, applications, and document expiry alerts in one view."
7. "If server-side saving fails, the app uses local browser fallback so user work is not lost."

## 9. Quick Viva Questions and Answers

### Q1. Why did you use Supabase?
Because it gives PostgreSQL, authentication, and RLS in one platform, so development is faster and secure per-user access is easier.

### Q2. How do you secure private APIs?
By checking Bearer token in middleware and executing user-scoped database queries under RLS policies.

### Q3. Is eligibility AI-based?
Current implementation is rule-based filtering, which is explainable and transparent for government scheme criteria.

### Q4. How are recommendations generated?
Using weighted score logic (degree, field, category, country, status/experience) and sorting by relevance.

### Q5. What reliability features exist?
Expired document cleanup, profile auto-create/update fallback, status update fallback, and local save fallback for opportunities.

## 10. Optional Improvement Points (If Teacher Asks Future Scope)

1. Move React page from CDN+Babel to a build setup (Vite/webpack) for production performance.
2. Add automated tests for route/service logic.
3. Add pagination and caching for large opportunities datasets.
4. Add notification services (email/WhatsApp) for deadline reminders.
5. Add multilingual UI and chatbot assistance.

---

If you want, I can also make a second file: `PRESENTATION_SPEAKING_SCRIPT.md` with slide-wise Hindi-English speaking notes for 5-minute and 10-minute formats.
