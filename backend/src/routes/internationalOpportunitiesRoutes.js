const express = require("express");
const { ensureSupabaseClient, getSupabaseForUser } = require("../config/supabaseClients");
const { authMiddleware } = require("../middleware/authMiddleware");
const {
  filterAndScoreOpportunities,
} = require("../services/internationalOpportunitiesService");

const router = express.Router();

function readCriteria(query) {
  return {
    degreeLevel: query.degreeLevel || "Any",
    currentStatus: query.currentStatus || "Any",
    field: query.field || "Any",
    opportunityType: query.opportunityType || "Any",
    preferredCountry: query.preferredCountry || "Any",
    experienceLevel: query.experienceLevel || "Any",
    filterCountry: query.filterCountry || "Any",
    filterCategory: query.filterCategory || "Any",
    filterFundingType: query.filterFundingType || "Any",
    search: query.search || "",
  };
}

router.get("/api/international-opportunities", async (req, res) => {
  try {
    const supabase = ensureSupabaseClient();
    const criteria = readCriteria(req.query);

    const { data, error } = await supabase
      .from("international_opportunities")
      .select("*");

    if (error) throw error;

    const result = filterAndScoreOpportunities(data || [], criteria);
    return res.json(result);
  } catch (error) {
    console.error("International opportunities query failed:", error.message);
    return res.status(500).json({ error: error.message });
  }
});

router.get("/api/saved-opportunities", authMiddleware, async (req, res) => {
  try {
    const supabaseForUser = getSupabaseForUser(req.token);
    const { data, error } = await supabaseForUser
      .from("saved_opportunities")
      .select("*")
      .eq("user_id", req.user.id)
      .order("saved_at", { ascending: false });

    if (error) throw error;
    return res.json(data || []);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post("/api/saved-opportunities", authMiddleware, async (req, res) => {
  try {
    const supabaseForUser = getSupabaseForUser(req.token);
    const { title, category, country, official_link, funding_type, deadline } = req.body;

    const { data, error } = await supabaseForUser
      .from("saved_opportunities")
      .insert({
        user_id: req.user.id,
        title,
        category,
        country,
        official_link: official_link || null,
        funding_type: funding_type || null,
        deadline: deadline || null,
      })
      .select("*")
      .single();

    if (error) throw error;
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete("/api/saved-opportunities/:id", authMiddleware, async (req, res) => {
  try {
    const supabaseForUser = getSupabaseForUser(req.token);
    const { error } = await supabaseForUser
      .from("saved_opportunities")
      .delete()
      .eq("id", req.params.id)
      .eq("user_id", req.user.id);

    if (error) throw error;
    return res.json({ message: "Saved opportunity removed" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
