function parseNullableInt(value) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return null;
  return Math.trunc(parsed);
}

function getNameFromEmail(email) {
  if (!email || !String(email).includes("@")) return "";
  return String(email).split("@")[0];
}

function buildProfileFallback(user) {
  const metadata = user.user_metadata || {};
  return {
    full_name: String(
      metadata.full_name || metadata.name || getNameFromEmail(user.email) || ""
    ).trim(),
    age: parseNullableInt(metadata.age),
    income: parseNullableInt(metadata.income),
    state: String(metadata.state || "").trim(),
    category: String(metadata.category || "General").trim() || "General",
    occupation: String(metadata.occupation || "").trim(),
    gender: String(metadata.gender || "").trim(),
  };
}

module.exports = {
  parseNullableInt,
  getNameFromEmail,
  buildProfileFallback,
};
