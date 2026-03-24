const express = require("express");
const { ensureSupabaseClient } = require("../config/supabaseClients");
const {
  schemeMatchesRequest,
  filterUniqueSchemes,
} = require("../services/eligibilityService");

const router = express.Router();

router.post("/check-eligibility", async (req, res) => {
  try {
    const supabase = ensureSupabaseClient();
    const { age, income, caste, gender, state, student, farmer, bpl, disabled } = req.body;

    const parsedAge = Number(age);
    const parsedIncome = Number(income);
    const requestPayload = {
      age: parsedAge,
      income: parsedIncome,
      caste,
      gender,
      state,
      student,
      farmer,
      bpl,
      disabled,
    };

    const { data, error } = await supabase.from("schemes").select("*");
    if (error) throw error;

    const matchedSchemes = (data || []).filter((scheme) =>
      schemeMatchesRequest(scheme, requestPayload)
    );
    const uniqueSchemes = filterUniqueSchemes(matchedSchemes);

    return res.json(uniqueSchemes);
  } catch (error) {
    console.error("Eligibility query error:", error.message);
    return res.status(500).json({ error: `Server error: ${error.message}` });
  }
});

module.exports = router;
