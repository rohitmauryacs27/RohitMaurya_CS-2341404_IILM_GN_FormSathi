# International Opportunities Table Setup (Supabase)

You are seeing:

`Could not find the table 'public.international_opportunities' in the schema cache`

This means the table does not exist yet (or your API key cannot access it).

## 1. Create the required table

Open **Supabase Dashboard -> SQL Editor** and run:

```sql
create table if not exists public.international_opportunities (
  id bigserial primary key,
  title text not null,
  category text not null,
  country text not null,
  degree_level text not null,
  field text not null,
  eligibility text,
  benefits text,
  official_link text not null,
  description text,
  funding_type text,
  deadline date,
  created_at timestamptz not null default now()
);

create index if not exists idx_international_opportunities_category
  on public.international_opportunities (category);

create index if not exists idx_international_opportunities_country
  on public.international_opportunities (country);
```

## 2. Add sample data (optional but recommended)

```sql
insert into public.international_opportunities
  (title, category, country, degree_level, field, eligibility, benefits, official_link, description, funding_type, deadline)
values
  (
    'DAAD Scholarship',
    'Scholarship',
    'Germany',
    'Master',
    'Engineering',
    'Student with strong academic record',
    'Tuition waiver + monthly stipend',
    'https://www.daad.de/en/study-and-research-in-germany/scholarships/',
    'Scholarship for international students pursuing masters studies in Germany.',
    'Fully Funded',
    '2026-12-15'
  ),
  (
    'Mitacs Globalink Internship',
    'Internship',
    'Canada',
    'Bachelor',
    'Computer Science',
    'Undergraduate student in approved university',
    'Travel support + stipend',
    'https://www.mitacs.ca/our-programs/globalink-research-internship-students/',
    'Research internship in Canadian universities for international students.',
    'Partially Funded',
    '2026-09-30'
  ),
  (
    'Australia Research Training Program',
    'Research',
    'Australia',
    'PhD',
    'Medicine',
    'Research proposal and supervisor acceptance',
    'Tuition + stipend',
    'https://www.education.gov.au/research-block-grants/research-training-program',
    'Government-supported PhD research funding in Australia.',
    'Fully Funded',
    '2026-10-20'
  );
```

## 3. Allow API access (important)

If using `SUPABASE_ANON_KEY`, enable read access with RLS policy:

```sql
alter table public.international_opportunities enable row level security;

create policy "public_read_international_opportunities"
on public.international_opportunities
for select
to anon, authenticated
using (true);
```

If RLS is already enabled, just ensure you have a `SELECT` policy for `anon`/`authenticated`.

## 4. Optional: table for saved opportunities

Run this if you want `/api/saved-opportunities` to work:

```sql
create table if not exists public.saved_opportunities (
  id bigserial primary key,
  user_id uuid not null,
  title text not null,
  category text,
  country text,
  official_link text,
  funding_type text,
  deadline date,
  saved_at timestamptz not null default now()
);

alter table public.saved_opportunities enable row level security;

create policy "users_can_view_own_saved_opportunities"
on public.saved_opportunities
for select
to authenticated
using (auth.uid() = user_id);

create policy "users_can_insert_own_saved_opportunities"
on public.saved_opportunities
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "users_can_delete_own_saved_opportunities"
on public.saved_opportunities
for delete
to authenticated
using (auth.uid() = user_id);
```

## 5. Verify in Supabase

1. Go to **Table Editor** and confirm `international_opportunities` exists in `public`.
2. Run:

```sql
select count(*) from public.international_opportunities;
```

3. Restart your backend server:

```bash
npm start
```

## 6. If error still appears

- Double-check you are using the correct project `SUPABASE_URL` and key in `.env`.
- Confirm table name is exactly `international_opportunities` in schema `public`.
- Confirm policy allows `select` for the role used by your key.
- Restart backend after schema changes.
