const { buildProfileFallback } = require("../utils/profileUtils");

async function ensureUserProfile(supabaseForUser, user) {
  const fallback = buildProfileFallback(user);

  const { data: existingProfile, error: fetchError } = await supabaseForUser
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchError) throw fetchError;

  if (existingProfile) {
    const updates = {};

    if (!existingProfile.full_name && fallback.full_name) {
      updates.full_name = fallback.full_name;
    }
    if (
      (existingProfile.age === null || existingProfile.age === undefined) &&
      fallback.age !== null
    ) {
      updates.age = fallback.age;
    }
    if (
      (existingProfile.income === null || existingProfile.income === undefined) &&
      fallback.income !== null
    ) {
      updates.income = fallback.income;
    }
    if (!existingProfile.state && fallback.state) updates.state = fallback.state;
    if (!existingProfile.category && fallback.category) {
      updates.category = fallback.category;
    }
    if (!existingProfile.occupation && fallback.occupation) {
      updates.occupation = fallback.occupation;
    }
    if (!existingProfile.gender && fallback.gender) {
      updates.gender = fallback.gender;
    }

    if (Object.keys(updates).length === 0) return existingProfile;

    const { data: updatedProfile, error: updateError } = await supabaseForUser
      .from("profiles")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", user.id)
      .select("*")
      .single();

    if (updateError) throw updateError;
    return updatedProfile;
  }

  const payload = {
    id: user.id,
    full_name: fallback.full_name,
    age: fallback.age,
    income: fallback.income,
    state: fallback.state,
    category: fallback.category,
    occupation: fallback.occupation,
    gender: fallback.gender,
  };

  const { data: createdProfile, error: insertError } = await supabaseForUser
    .from("profiles")
    .insert(payload)
    .select("*")
    .single();

  if (insertError) throw insertError;
  return createdProfile;
}

module.exports = { ensureUserProfile };
