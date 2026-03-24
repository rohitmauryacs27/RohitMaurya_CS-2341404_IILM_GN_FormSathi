# FormSathi Presentation (10 Slides)

Use this file as your full slide script. Replace placeholders with your details.

---

## Slide 1: Title Slide (Your Details)
**Title:** FormSathi - Smart Scholarship and Opportunity Guidance Platform  
**Subtitle:** Technical Presentation

**Add these details on slide:**
- Presented by: `[Your Name]`
- Teacher/Mentor: `[Teacher Name]`
- College: `[College Name]`
- Department: `[Department Name]`
- Date: `[Presentation Date]`
- College logo: Place at top-right
- Project logo: `frontend/public/logo/Formsathi_logo.png`

**Visual layout idea:**
- Left side: text details
- Right side: college logo + FormSathi logo
- Background image keyword: `students using laptop in campus`

---

## Slide 2: Problem Statement and Why This Matters
**Title:** Real Problems Faced by Students, Youth, and Citizens

**Slide content:**
- People miss government schemes due to lack of awareness.
- Students struggle to find relevant scholarships and global opportunities.
- Applicants face confusion in eligibility rules (age, income, state, category).
- Document deadlines are often missed (income certificate, caste certificate, etc.).
- Tracking application progress manually is difficult.

**Impact statement:**
- FormSathi reduces information gap and helps users take action faster.

**Visual suggestion:**
- 3-column icon layout:
  - Awareness gap
  - Eligibility confusion
  - Deadline and tracking issues

**Chart suggestion:**
- Pie chart: "Common user pain points"
  - Awareness gap: 35%
  - Eligibility confusion: 30%
  - Documentation issues: 20%
  - Application tracking issues: 15%

---

## Slide 3: Solution Overview (What FormSathi Provides)
**Title:** FormSathi as an End-to-End Guidance System

**Core modules:**
- User authentication (signup/login with secure session).
- Eligibility checker for government schemes.
- Personal dashboard for profile and tracked applications.
- Document wallet with expiry/deadline alerts.
- International opportunities finder (scholarships, internships, fellowships, jobs abroad).

**Value for target users:**
- Students: better scholarship discovery and tracking.
- Youth/job seekers: global opportunities by profile.
- Citizens/families: scheme access based on actual eligibility.

**Visual suggestion:**
- Hub-and-spoke diagram with "FormSathi" in center and 5 modules around it.

---

## Slide 4: Technical Architecture
**Title:** System Architecture (Frontend + Backend + Database)

**Tech stack:**
- Frontend: HTML, CSS, JavaScript, React (for international opportunities page).
- Backend: Node.js + Express.js API.
- Database/Auth: Supabase (PostgreSQL + Auth + Row Level Security policies).
- Data flow: Browser -> API routes -> Supabase tables -> API response -> UI.

**Architecture flowchart (use in slide):**
```mermaid
flowchart LR
  U[User Browser] --> F[Frontend Pages]
  F --> A[Express API Server]
  A --> S[Supabase Auth]
  A --> D[(Supabase PostgreSQL)]
  D --> A
  A --> F
  F --> U
```

**Optional image keywords:**
- `web app architecture diagram`
- `api client server database illustration`

---

## Slide 5: Eligibility Engine (Technical Logic)
**Title:** How Eligibility Matching Works

**Backend route:** `/check-eligibility`  
**Main logic:** `backend/src/services/eligibilityService.js`

**Matching parameters used:**
- Age range (`age_min`, `age_max`)
- Income cap (`income_max`)
- Caste/category
- Gender
- State
- Flags: student, farmer, BPL, disability

**Deduplication:**
- Removes repeated schemes using normalized scheme name.

**Flowchart (use in slide):**
```mermaid
flowchart TD
  A[User submits eligibility form] --> B[POST /check-eligibility]
  B --> C[Fetch all schemes from DB]
  C --> D[Apply eligibility filters]
  D --> E[Remove duplicate schemes]
  E --> F[Return matched schemes]
  F --> G[User sees eligible schemes]
```

**Technical takeaway line:**
- The engine converts user profile into rule-based filtering for transparent decision-making.

---

## Slide 6: International Opportunities Recommendation Engine
**Title:** Smart Filtering and Match Scoring for Global Opportunities

**Backend route:** `/api/international-opportunities`  
**Service:** `backend/src/services/internationalOpportunitiesService.js`

**How scoring works:**
- +2 for degree level match
- +2 for field match
- +2 for category/opportunity type match
- +2 for preferred country match
- +1 for status/experience match

**Extra intelligence:**
- Funding type normalization (Fully Funded / Partially Funded / Stipend).
- Search across title, category, country, field, eligibility, benefits.
- Recommended list (top high-score opportunities).

**Chart suggestion:**
- Horizontal bar chart: `match_score` of top 5 recommended opportunities.

**Visual suggestion:**
- Screenshot of opportunities cards with tags:
  - country
  - funding type
  - deadline
  - save status

---

## Slide 7: Security, Data Privacy, and Reliability
**Title:** Safe and Reliable Design Choices

**Security controls implemented:**
- Token-based authentication (Bearer token).
- Protected APIs with middleware (`authMiddleware`).
- Supabase Row Level Security (RLS) policies for per-user access.
- Input checks on document and profile endpoints.

**Reliability features:**
- Graceful fallback to local save for opportunities if server save fails.
- Error handling with user-friendly messages.
- Profile auto-creation/update to reduce broken user states.

**Visual suggestion:**
- Shield diagram with 4 labels:
  - Auth
  - Access Control
  - Validation
  - Fault Handling

---

## Slide 8: User Journey and UX Impact
**Title:** End-to-End User Workflow

**Journey:**
1. User signs up and creates profile.
2. User checks scheme eligibility.
3. User marks scheme as Saved/Filled/Applied.
4. User uploads documents to wallet.
5. User gets deadline alerts and tracks progress in dashboard.
6. User explores international opportunities and saves them.

**Who benefits most:**
- Students preparing scholarship applications.
- Youth applying for internships and jobs abroad.
- Families needing organized document and scheme support.

**Flowchart for slide:**
```mermaid
flowchart LR
  A[Signup/Login] --> B[Profile Auto-fill]
  B --> C[Eligibility Check]
  C --> D[Track Application Status]
  D --> E[Document Wallet]
  E --> F[Expiry Alerts]
  F --> G[International Opportunities]
```

---

## Slide 9: Measurable Impact and Charts
**Title:** Expected Outcomes and Social Impact

**Impact dimensions to present:**
- Time saving in finding relevant schemes/opportunities.
- Better conversion from "searching" to "applied" status.
- Fewer missed document deadlines.
- Higher awareness among underrepresented users.

**Suggested charts for this slide:**
- Funnel chart:
  - Users registered
  - Eligibility checks completed
  - Schemes saved
  - Applications filled
  - Applications submitted
- Before vs After bar chart:
  - Avg discovery time (manual vs FormSathi)
  - Missed deadlines (manual vs FormSathi)

**Sample demo numbers (replace with your real data):**
- Registered users: 500
- Eligibility checks: 380
- Saved schemes/opportunities: 290
- Filled applications: 210
- Submitted applications: 160
- Document deadline misses reduced: 35%

---

## Slide 10: Conclusion, Future Scope, and Q&A
**Title:** Conclusion and Next Steps

**Conclusion points:**
- FormSathi combines eligibility intelligence, tracking, and global opportunity discovery.
- It is technically scalable and socially meaningful.
- It directly supports students, youth, and families in real decision-making.

**Future scope:**
- AI chatbot for scheme Q&A in regional languages.
- Push notifications (email/WhatsApp) for deadlines and new matches.
- Advanced analytics dashboard for institutions/colleges.
- Mobile app release for wider adoption.

**Final line on slide:**
- "FormSathi aims to make opportunities accessible, understandable, and actionable for everyone."

**End section:**
- Thank You
- Questions?

---

## Optional Visual Resources (You Can Build Externally)
If you want to create visuals outside PPT:
- Flowcharts: diagrams.net or Mermaid Live Editor
- Icons: Flaticon, Icons8
- Photos: Unsplash, Pexels
- Charts: Excel, Google Sheets, Canva charts

Search keywords:
- `student scholarship presentation infographic`
- `web application architecture education platform`
- `application funnel chart template`
- `document management workflow chart`
