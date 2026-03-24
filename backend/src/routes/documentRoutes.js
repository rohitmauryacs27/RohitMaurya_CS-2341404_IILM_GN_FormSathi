const express = require("express");
const { authMiddleware } = require("../middleware/authMiddleware");
const { getSupabaseForUser } = require("../config/supabaseClients");
const {
  purgeExpiredDocuments,
  buildExpiringDocuments,
} = require("../services/dashboardService");

const router = express.Router();

router.get("/api/documents", authMiddleware, async (req, res) => {
  try {
    const supabaseForUser = getSupabaseForUser(req.token);
    await purgeExpiredDocuments(supabaseForUser, req.user.id);

    const { data, error } = await supabaseForUser
      .from("documents")
      .select("*")
      .eq("user_id", req.user.id)
      .order("uploaded_at", { ascending: false });

    if (error) throw error;
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post("/api/documents", authMiddleware, async (req, res) => {
  try {
    const { doc_name, doc_type, file_url, expiry_date } = req.body;
    const normalizedName = String(doc_name || "").trim();
    const normalizedType = String(doc_type || "").trim();
    const normalizedFileUrl = String(file_url || "").trim();
    const normalizedExpiry = String(expiry_date || "").trim();

    if (!normalizedName) {
      return res.status(400).json({ error: "Document name is required." });
    }
    if (!normalizedType) {
      return res.status(400).json({ error: "Document type is required." });
    }
    if (!normalizedFileUrl) {
      return res.status(400).json({ error: "Document soft-copy URL is required." });
    }
    if (!normalizedExpiry) {
      return res.status(400).json({ error: "Document deadline date is required." });
    }

    const expiryDate = new Date(normalizedExpiry);
    if (Number.isNaN(expiryDate.getTime())) {
      return res.status(400).json({ error: "Invalid deadline date." });
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    if (normalizedExpiry < todayIso) {
      return res.status(400).json({ error: "Deadline date cannot be in the past." });
    }

    const supabaseForUser = getSupabaseForUser(req.token);

    const { data, error } = await supabaseForUser
      .from("documents")
      .insert({
        user_id: req.user.id,
        doc_name: normalizedName,
        doc_type: normalizedType,
        file_url: normalizedFileUrl,
        expiry_date: normalizedExpiry,
      })
      .select("*")
      .single();

    if (error) throw error;
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete("/api/documents/:id", authMiddleware, async (req, res) => {
  try {
    const supabaseForUser = getSupabaseForUser(req.token);
    const { error } = await supabaseForUser
      .from("documents")
      .delete()
      .eq("id", req.params.id)
      .eq("user_id", req.user.id);

    if (error) throw error;
    return res.json({ message: "Document deleted" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get("/api/documents/expiring", authMiddleware, async (req, res) => {
  try {
    const supabaseForUser = getSupabaseForUser(req.token);
    await purgeExpiredDocuments(supabaseForUser, req.user.id);

    const { data, error } = await supabaseForUser
      .from("documents")
      .select("*")
      .eq("user_id", req.user.id)
      .order("expiry_date", { ascending: true });

    if (error) throw error;
    return res.json(buildExpiringDocuments(data || []));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
