function schemeMatchesRequest(scheme, requestData) {
  const {
    age,
    income,
    caste,
    gender,
    state,
    student,
    farmer,
    bpl,
    disabled,
  } = requestData;

  if (scheme.age_min !== null && age < scheme.age_min) return false;
  if (scheme.age_max !== null && age > scheme.age_max) return false;
  if (scheme.income_max !== null && income > scheme.income_max) return false;
  if (scheme.caste && scheme.caste !== "All" && scheme.caste !== caste) return false;
  if (scheme.gender && scheme.gender !== "All" && scheme.gender !== gender) return false;
  if (state && scheme.state && scheme.state !== "All" && scheme.state !== state) return false;
  if (scheme.student_required === true && !student) return false;
  if (scheme.farmer_required === true && !farmer) return false;
  if (scheme.bpl_required === true && !bpl) return false;
  if (scheme.disability_required === true && !disabled) return false;

  return true;
}

function filterUniqueSchemes(schemes) {
  const seen = new Set();
  return schemes.filter((scheme) => {
    const key = String(scheme.name || scheme.scheme_name || "")
      .toLowerCase()
      .trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

module.exports = {
  schemeMatchesRequest,
  filterUniqueSchemes,
};
