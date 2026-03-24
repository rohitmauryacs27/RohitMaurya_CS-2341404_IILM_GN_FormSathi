const { createClient } = require("@supabase/supabase-js");

function createOptionalSupabaseClient(url, key) {
  if (!url || !key) return null;
  return createClient(url, key);
}

const supabase = createOptionalSupabaseClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const adminSupabase = createOptionalSupabaseClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const useAdminSignup = process.env.USE_ADMIN_SIGNUP === "true" && !!adminSupabase;

function ensureSupabaseClient() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in .env."
    );
  }
  return supabase;
}

function getSupabaseForUser(token) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    throw new Error(
      "Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in .env."
    );
  }

  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

async function testDatabaseConnection() {
  if (!supabase) {
    console.warn(
      "Database connection test skipped: SUPABASE_URL or SUPABASE_ANON_KEY is missing."
    );
    return;
  }

  try {
    const { data, error } = await supabase.from("schemes").select("id").limit(1);
    if (error) throw error;
    console.log("Database connected. Found", data.length, "test row(s)");
  } catch (error) {
    console.warn("Database connection test failed:", error.message);
    console.warn("Server will still start. API calls may fail until DB is reachable.");
  }
}

module.exports = {
  supabase,
  adminSupabase,
  useAdminSignup,
  ensureSupabaseClient,
  getSupabaseForUser,
  testDatabaseConnection,
};
