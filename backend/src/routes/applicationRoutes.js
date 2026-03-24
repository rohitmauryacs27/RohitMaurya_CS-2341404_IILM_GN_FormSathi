const express = require("express");
const { authMiddleware } = require("../middleware/authMiddleware");
const { getSupabaseForUser } = require("../config/supabaseClients");

const router = express.Router();
const TRACKABLE_STATUSES = new Set(["Saved", "Filled", "Applied"]);

function normalizeStatus(status) {
  const normalized = String(status || "").trim();
  return TRACKABLE_STATUSES.has(normalized) ? normalized : "Applied";
}

async function findExistingApplication(supabaseForUser, userId, schemeName, schemeId) {
  const { data, error } = await supabaseForUser
    .from("applications")
    .select("*")
    .eq("user_id", userId);

  if (error) throw error;

  const requestedId = schemeId === null || schemeId === undefined ? null : Number(schemeId);
  const requestedName = String(schemeName || "").trim().toLowerCase();

  return (data || []).find((application) => {
    if (requestedId !== null && !Number.isNaN(requestedId)) {
      return Number(application.scheme_id) === requestedId;
    }
    return String(application.scheme_name || "").trim().toLowerCase() === requestedName;
  });
}

async function safeUpdateApplicationStatus(supabaseForUser, userId, applicationId, status) {
  const payload = {
    status,
    updated_at: new Date().toISOString(),
  };

  const firstTry = await supabaseForUser
    .from("applications")
    .update(payload)
    .eq("id", applicationId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (!firstTry.error) return firstTry;

  const message = String(firstTry.error.message || "").toLowerCase();
  if (status !== "Applied" && message.includes("check")) {
    return supabaseForUser
      .from("applications")
      .update({ ...payload, status: "Applied" })
      .eq("id", applicationId)
      .eq("user_id", userId)
      .select("*")
      .single();
  }

  return firstTry;
}

async function safeInsertApplication(supabaseForUser, userId, schemeName, schemeId, status) {
  const insertPayload = {
    user_id: userId,
    scheme_name: schemeName,
    scheme_id: schemeId || null,
    status,
  };

  const firstTry = await supabaseForUser
    .from("applications")
    .insert(insertPayload)
    .select("*")
    .single();

  if (!firstTry.error) return firstTry;

  const message = String(firstTry.error.message || "").toLowerCase();
  if (status !== "Applied" && message.includes("check")) {
    return supabaseForUser
      .from("applications")
      .insert({ ...insertPayload, status: "Applied" })
      .select("*")
      .single();
  }

  return firstTry;
}

router.get("/api/applications", authMiddleware, async (req, res) => {
  try {
    const supabaseForUser = getSupabaseForUser(req.token);
    const { data, error } = await supabaseForUser
      .from("applications")
      .select("*")
      .eq("user_id", req.user.id)
      .order("applied_at", { ascending: false });

    if (error) throw error;
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post("/api/applications", authMiddleware, async (req, res) => {
  try {
    const { scheme_name, scheme_id, status } = req.body;
    const normalizedScheme = String(scheme_name || "").trim();
    const normalizedStatus = normalizeStatus(status);

    if (!normalizedScheme) {
      return res.status(400).json({ error: "Scheme name is required." });
    }

    const supabaseForUser = getSupabaseForUser(req.token);
    const existing = await findExistingApplication(
      supabaseForUser,
      req.user.id,
      normalizedScheme,
      scheme_id
    );

    if (existing) {
      const { data, error } = await safeUpdateApplicationStatus(
        supabaseForUser,
        req.user.id,
        existing.id,
        normalizedStatus
      );

      if (error) throw error;
      return res.json(data);
    }

    const { data, error } = await safeInsertApplication(
      supabaseForUser,
      req.user.id,
      normalizedScheme,
      scheme_id,
      normalizedStatus
    );

    if (error) throw error;
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post("/api/applications/upsert", authMiddleware, async (req, res) => {
  try {
    const { scheme_name, scheme_id, status } = req.body;
    const normalizedScheme = String(scheme_name || "").trim();
    const normalizedStatus = normalizeStatus(status);

    if (!normalizedScheme) {
      return res.status(400).json({ error: "Scheme name is required." });
    }

    const supabaseForUser = getSupabaseForUser(req.token);
    const existing = await findExistingApplication(
      supabaseForUser,
      req.user.id,
      normalizedScheme,
      scheme_id
    );

    if (existing) {
      const { data, error } = await safeUpdateApplicationStatus(
        supabaseForUser,
        req.user.id,
        existing.id,
        normalizedStatus
      );

      if (error) throw error;
      return res.json(data);
    }

    const { data, error } = await safeInsertApplication(
      supabaseForUser,
      req.user.id,
      normalizedScheme,
      scheme_id,
      normalizedStatus
    );

    if (error) throw error;
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put("/api/applications/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const normalizedStatus = normalizeStatus(status);
    const supabaseForUser = getSupabaseForUser(req.token);

    const { data, error } = await safeUpdateApplicationStatus(
      supabaseForUser,
      req.user.id,
      req.params.id,
      normalizedStatus
    );

    if (error) throw error;
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
