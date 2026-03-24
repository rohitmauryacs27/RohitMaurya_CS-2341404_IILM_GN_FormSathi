-- ============================================
-- FormSathi — Database Setup
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Profiles table (stores user details for scheme matching)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  age INTEGER,
  income INTEGER,
  state TEXT,
  category TEXT,       -- General/OBC/SC/ST
  occupation TEXT,
  gender TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 2. Documents table (uploaded documents with expiry tracking)
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_name TEXT NOT NULL,
  doc_type TEXT,       -- Aadhaar/PAN/Income Certificate/Caste Certificate/Domicile etc.
  file_url TEXT,
  expiry_date DATE,
  uploaded_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own docs" ON documents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own docs" ON documents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own docs" ON documents FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own docs" ON documents FOR DELETE USING (auth.uid() = user_id);

-- 3. Applications table (scheme application tracking)
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  scheme_name TEXT NOT NULL,
  scheme_id INTEGER,
  status TEXT DEFAULT 'Applied' CHECK (status IN ('Saved','Filled','Applied')),
  applied_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- If table already exists with old status values, run this migration:
-- ALTER TABLE applications DROP CONSTRAINT IF EXISTS applications_status_check;
-- ALTER TABLE applications
--   ADD CONSTRAINT applications_status_check
--   CHECK (status IN ('Saved','Filled','Applied'));

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own apps" ON applications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own apps" ON applications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own apps" ON applications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own apps" ON applications FOR DELETE USING (auth.uid() = user_id);

-- Done! All tables created with Row Level Security.
