function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function includesNormalized(source, target) {
  const sourceText = normalizeText(source);
  const targetText = normalizeText(target);
  if (!targetText) return true;
  return sourceText.includes(targetText);
}

function normalizeFundingType(opportunity) {
  if (opportunity.funding_type) return String(opportunity.funding_type);
  const benefitText = normalizeText(opportunity.benefits);
  if (benefitText.includes("fully funded")) return "Fully Funded";
  if (benefitText.includes("partially funded")) return "Partially Funded";
  if (benefitText.includes("stipend")) return "Stipend";
  return "Not Specified";
}

function normalizeDeadline(opportunity) {
  return (
    opportunity.deadline ||
    opportunity.last_date ||
    opportunity.application_deadline ||
    null
  );
}

function normalizeDescription(opportunity) {
  return opportunity.description || opportunity.eligibility || "";
}

function isFullyFunded(opportunity) {
  return normalizeText(normalizeFundingType(opportunity)).includes("fully funded");
}

function computeMatchScore(opportunity, criteria) {
  let score = 0;

  if (criteria.degreeLevel && includesNormalized(opportunity.degree_level, criteria.degreeLevel)) {
    score += 2;
  }
  if (criteria.field && includesNormalized(opportunity.field, criteria.field)) {
    score += 2;
  }
  if (criteria.opportunityType && includesNormalized(opportunity.category, criteria.opportunityType)) {
    score += 2;
  }
  if (
    criteria.preferredCountry &&
    criteria.preferredCountry !== "Any" &&
    includesNormalized(opportunity.country, criteria.preferredCountry)
  ) {
    score += 2;
  }
  if (criteria.currentStatus && includesNormalized(opportunity.eligibility, criteria.currentStatus)) {
    score += 1;
  }
  if (criteria.experienceLevel && includesNormalized(opportunity.eligibility, criteria.experienceLevel)) {
    score += 1;
  }

  return score;
}

function matchOpportunity(opportunity, criteria) {
  if (
    criteria.degreeLevel &&
    criteria.degreeLevel !== "Any" &&
    !includesNormalized(opportunity.degree_level, criteria.degreeLevel)
  ) {
    return false;
  }

  if (
    criteria.field &&
    criteria.field !== "Any" &&
    !includesNormalized(opportunity.field, criteria.field)
  ) {
    return false;
  }

  if (
    criteria.opportunityType &&
    criteria.opportunityType !== "Any" &&
    !includesNormalized(opportunity.category, criteria.opportunityType)
  ) {
    return false;
  }

  if (
    criteria.preferredCountry &&
    criteria.preferredCountry !== "Any" &&
    !includesNormalized(opportunity.country, criteria.preferredCountry)
  ) {
    return false;
  }

  if (
    criteria.currentStatus &&
    criteria.currentStatus !== "Any" &&
    !includesNormalized(opportunity.eligibility, criteria.currentStatus)
  ) {
    return false;
  }

  if (
    criteria.experienceLevel &&
    criteria.experienceLevel !== "Any" &&
    !includesNormalized(opportunity.eligibility, criteria.experienceLevel)
  ) {
    return false;
  }

  if (
    criteria.filterCountry &&
    criteria.filterCountry !== "Any" &&
    !includesNormalized(opportunity.country, criteria.filterCountry)
  ) {
    return false;
  }

  if (
    criteria.filterCategory &&
    criteria.filterCategory !== "Any" &&
    !includesNormalized(opportunity.category, criteria.filterCategory)
  ) {
    return false;
  }

  const fundingType = normalizeFundingType(opportunity);
  if (
    criteria.filterFundingType &&
    criteria.filterFundingType !== "Any" &&
    !includesNormalized(fundingType, criteria.filterFundingType)
  ) {
    return false;
  }

  if (criteria.search) {
    const haystack = [
      opportunity.title,
      opportunity.category,
      opportunity.country,
      opportunity.field,
      opportunity.eligibility,
      opportunity.benefits,
    ]
      .map(normalizeText)
      .join(" ");
    if (!haystack.includes(normalizeText(criteria.search))) return false;
  }

  return true;
}

function mapOpportunity(opportunity, criteria) {
  const fundingType = normalizeFundingType(opportunity);
  return {
    ...opportunity,
    description: normalizeDescription(opportunity),
    funding_type: fundingType,
    deadline: normalizeDeadline(opportunity),
    is_fully_funded: isFullyFunded(opportunity),
    match_score: computeMatchScore(opportunity, criteria),
  };
}

function buildAvailableFilters(opportunities) {
  const countries = new Set();
  const categories = new Set();
  const fundingTypes = new Set();

  opportunities.forEach((opportunity) => {
    if (opportunity.country) countries.add(String(opportunity.country));
    if (opportunity.category) categories.add(String(opportunity.category));
    fundingTypes.add(String(opportunity.funding_type || "Not Specified"));
  });

  return {
    countries: Array.from(countries).sort(),
    categories: Array.from(categories).sort(),
    fundingTypes: Array.from(fundingTypes).sort(),
  };
}

function sortByRelevance(left, right) {
  if (right.match_score !== left.match_score) return right.match_score - left.match_score;
  const leftFunded = left.is_fully_funded ? 1 : 0;
  const rightFunded = right.is_fully_funded ? 1 : 0;
  return rightFunded - leftFunded;
}

function filterAndScoreOpportunities(opportunities, criteria) {
  const mapped = (opportunities || []).map((opportunity) => mapOpportunity(opportunity, criteria));
  const filtered = mapped.filter((opportunity) => matchOpportunity(opportunity, criteria));
  filtered.sort(sortByRelevance);

  const recommended = mapped
    .filter((opportunity) => opportunity.match_score >= 3)
    .sort(sortByRelevance)
    .slice(0, 6);

  return {
    opportunities: filtered,
    recommended,
    availableFilters: buildAvailableFilters(mapped),
  };
}

module.exports = {
  filterAndScoreOpportunities,
};
