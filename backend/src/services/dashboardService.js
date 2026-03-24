function computeEligibilityScore(profile, scheme) {
  let total = 0;
  let matched = 0;

  if (scheme.age_min !== null || scheme.age_max !== null) {
    total += 1;
    if (profile.age !== null && profile.age !== undefined) {
      const ageMatches =
        (scheme.age_min === null || profile.age >= scheme.age_min) &&
        (scheme.age_max === null || profile.age <= scheme.age_max);
      if (ageMatches) matched += 1;
    }
  }

  if (scheme.income_max !== null) {
    total += 1;
    if (
      profile.income !== null &&
      profile.income !== undefined &&
      profile.income <= scheme.income_max
    ) {
      matched += 1;
    }
  }

  if (scheme.caste && scheme.caste !== "All") {
    total += 1;
    if (profile.category && profile.category === scheme.caste) matched += 1;
  }

  if (scheme.gender && scheme.gender !== "All") {
    total += 1;
    if (profile.gender && profile.gender === scheme.gender) matched += 1;
  }

  if (scheme.state && scheme.state !== "All") {
    total += 1;
    if (profile.state && profile.state === scheme.state) matched += 1;
  }

  if (scheme.student_required === true) {
    total += 1;
    if (profile.occupation === "Student") matched += 1;
  }

  if (scheme.farmer_required === true) {
    total += 1;
    if (profile.occupation === "Farmer") matched += 1;
  }

  return total > 0 ? Math.round((matched / total) * 100) : 50;
}

function scoreAndSortSchemes(schemes, profile) {
  return (schemes || [])
    .map((scheme) => ({
      ...scheme,
      eligibility_score: computeEligibilityScore(profile, scheme),
    }))
    .filter((scheme) => Number(scheme.eligibility_score) > 0)
    .sort((left, right) => Number(right.eligibility_score) - Number(left.eligibility_score));
}

async function purgeExpiredDocuments(supabaseForUser, userId) {
  const today = new Date();
  const todayIso = today.toISOString().slice(0, 10);

  const { data, error } = await supabaseForUser
    .from("documents")
    .delete()
    .eq("user_id", userId)
    .lt("expiry_date", todayIso)
    .select("id");

  if (error) throw error;
  return (data || []).length;
}

function buildExpiringDocuments(documents) {
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  return (documents || [])
    .filter((document) => {
      if (!document.expiry_date) return false;
      const expiryDate = new Date(document.expiry_date);
      return !Number.isNaN(expiryDate.getTime()) && expiryDate <= in30Days;
    })
    .map((document) => {
      const expiryDate = new Date(document.expiry_date);
      const daysRemaining = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
      return {
        ...document,
        days_remaining: daysRemaining,
        is_expired: daysRemaining < 0,
      };
    });
}

function buildApplicationStatusSummary(applications) {
  const summary = { Saved: 0, Filled: 0, Applied: 0 };
  (applications || []).forEach((application) => {
    const status = String(application.status || "").trim();
    if (summary[status] !== undefined) {
      summary[status] += 1;
    }
  });
  return summary;
}

module.exports = {
  scoreAndSortSchemes,
  purgeExpiredDocuments,
  buildExpiringDocuments,
  buildApplicationStatusSummary,
};
