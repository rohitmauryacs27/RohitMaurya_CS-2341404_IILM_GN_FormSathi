const express = require("express");
const { authMiddleware } = require("../middleware/authMiddleware");
const {
  supabase,
  adminSupabase,
  useAdminSignup,
  ensureSupabaseClient,
} = require("../config/supabaseClients");
const { getAppBaseUrl } = require("../config/env");
const { parseNullableInt } = require("../utils/profileUtils");

const router = express.Router();

router.post("/api/auth/signup", async (req, res) => {
  try {
    const {
      email,
      password,
      full_name,
      age,
      income,
      state,
      category,
      occupation,
      gender,
    } = req.body;

    const userSupabase = ensureSupabaseClient();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const emailRedirectTo = `${getAppBaseUrl()}/login`;

    const signupMetadata = {
      full_name: full_name || "",
      age: parseNullableInt(age),
      income: parseNullableInt(income),
      state: state || "",
      category: category || "General",
      occupation: occupation || "",
      gender: gender || "",
    };

    let authData;
    let authError;

    if (useAdminSignup) {
      const adminResult = await adminSupabase.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
        user_metadata: signupMetadata,
      });

      authData = adminResult.data;
      authError = adminResult.error;

      if (!authError) {
        const userId = authData.user?.id;
        if (userId) {
          const { error: profileError } = await adminSupabase
            .from("profiles")
            .upsert({
              id: userId,
              full_name: signupMetadata.full_name,
              age: signupMetadata.age,
              income: signupMetadata.income,
              state: signupMetadata.state,
              category: signupMetadata.category,
              occupation: signupMetadata.occupation,
              gender: signupMetadata.gender,
            });

          if (profileError) {
            console.warn("Profile upsert warning:", profileError.message);
          }
        }
      }

      if (!authError) {
        const signInResult = await userSupabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (signInResult.error) throw signInResult.error;
        authData = {
          ...authData,
          user: signInResult.data.user || authData.user,
          session: signInResult.data.session,
        };
      }
    } else {
      const signupResult = await userSupabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo,
          data: signupMetadata,
        },
      });

      authData = signupResult.data;
      authError = signupResult.error;
    }

    if (authError) throw authError;

    if (!authData.user?.id) {
      return res.json({
        message: "Signup successful. Please check your email to confirm your account.",
        needsConfirmation: true,
      });
    }

    return res.json({
      message: "Signup successful.",
      user: authData.user,
      session: authData.session,
    });
  } catch (error) {
    console.warn("Signup error:", error.message);
    const message = String(error.message || "");
    if (/rate limit/i.test(message) || /email rate/i.test(message)) {
      return res.status(429).json({
        error: "Supabase email rate limit exceeded. Wait a few minutes, then retry once.",
      });
    }
    return res.status(400).json({ error: error.message });
  }
});

router.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const userSupabase = ensureSupabaseClient();
    const { data, error } = await userSupabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    return res.json({
      message: "Login successful.",
      user: data.user,
      session: data.session,
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(400).json({ error: error.message });
  }
});

router.post("/api/auth/logout", authMiddleware, async (_req, res) => {
  try {
    if (supabase) {
      await supabase.auth.signOut();
    }
    return res.json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
