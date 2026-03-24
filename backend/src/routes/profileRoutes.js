const express = require("express");
const { authMiddleware } = require("../middleware/authMiddleware");
const { getSupabaseForUser } = require("../config/supabaseClients");
const { ensureUserProfile } = require("../services/profileService");

const router = express.Router();

router.get("/api/profile", authMiddleware, async (req, res) => {
  try {
    const supabaseForUser = getSupabaseForUser(req.token);
    const profile = await ensureUserProfile(supabaseForUser, req.user);
    return res.json(profile);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put("/api/profile", authMiddleware, async (req, res) => {
  try {
    const { full_name, age, income, state, category, occupation, gender } = req.body;
    const supabaseForUser = getSupabaseForUser(req.token);

    const { data, error } = await supabaseForUser
      .from("profiles")
      .update({
        full_name,
        age: Number.parseInt(age, 10),
        income: Number.parseInt(income, 10),
        state,
        category,
        occupation,
        gender,
        updated_at: new Date().toISOString(),
      })
      .eq("id", req.user.id)
      .select("*")
      .single();

    if (error) throw error;
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
