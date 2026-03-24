const express = require("express");
const { authMiddleware } = require("../middleware/authMiddleware");
const { ensureSupabaseClient, getSupabaseForUser } = require("../config/supabaseClients");
const { ensureUserProfile } = require("../services/profileService");
const {
  purgeExpiredDocuments,
  buildExpiringDocuments,
  buildApplicationStatusSummary,
} = require("../services/dashboardService");

const router = express.Router();

router.get("/api/dashboard", authMiddleware, async (req, res) => {
  try {
    ensureSupabaseClient();
    const supabaseForUser = getSupabaseForUser(req.token);
    const profile = await ensureUserProfile(supabaseForUser, req.user);

    await purgeExpiredDocuments(supabaseForUser, req.user.id);

    const [applicationsRes, documentsRes] = await Promise.all([
      supabaseForUser
        .from("applications")
        .select("*")
        .eq("user_id", req.user.id)
        .order("updated_at", { ascending: false }),
      supabaseForUser
        .from("documents")
        .select("*")
        .eq("user_id", req.user.id)
        .order("uploaded_at", { ascending: false }),
    ]);

    const warnings = [];

    const applications = applicationsRes.data || [];
    if (applicationsRes.error) {
      warnings.push("Applications unavailable");
      console.warn("Dashboard applications query failed:", applicationsRes.error.message);
    }

    const documents = documentsRes.data || [];
    if (documentsRes.error) {
      warnings.push("Documents unavailable");
      console.warn("Dashboard documents query failed:", documentsRes.error.message);
    }

    const expiringDocuments = buildExpiringDocuments(documents);
    const applicationSummary = buildApplicationStatusSummary(applications);

    return res.json({
      profile,
      applications,
      application_summary: applicationSummary,
      documents,
      expiring_documents: expiringDocuments,
      alert_count: expiringDocuments.length,
      warnings,
      current_user: {
        email: req.user.email || "",
        full_name: req.user.user_metadata?.full_name || "",
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
