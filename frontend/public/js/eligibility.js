const TOKEN_KEY = "formsathi_token";

const form = document.getElementById("eligibility-form");
const resultsDiv = document.getElementById("results");
const checkBtn = document.getElementById("check-btn");
const prefillStatus = document.getElementById("prefill-status");

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: "Bearer " + getToken(),
  };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readUserFromStorage() {
  const raw = localStorage.getItem("formsathi_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (_error) {
    return null;
  }
}

function setValueIfPresent(id, value) {
  if (value === null || value === undefined || value === "") return;
  const field = document.getElementById(id);
  if (!field) return;
  field.value = String(value);
}

function showPrefillMessage(message, isError) {
  prefillStatus.style.display = "block";
  prefillStatus.textContent = message;
  prefillStatus.classList.toggle("error", Boolean(isError));
}

async function prefillFromProfile() {
  const token = getToken();
  const localUser = readUserFromStorage();

  if (localUser?.user_metadata?.full_name || localUser?.email) {
    setValueIfPresent(
      "full_name",
      localUser?.user_metadata?.full_name ||
        (String(localUser?.email || "").includes("@")
          ? String(localUser.email).split("@")[0]
          : "")
    );
  }

  if (!token) return;

  try {
    const response = await fetch("/api/profile", { headers: authHeaders() });
    if (!response.ok) {
      showPrefillMessage("Login to auto-fill your profile details.", true);
      return;
    }

    const profile = await response.json();

    setValueIfPresent("full_name", profile.full_name);
    setValueIfPresent("age", profile.age);
    setValueIfPresent("gender", profile.gender);
    setValueIfPresent("income", profile.income);
    setValueIfPresent("caste", profile.category);
    setValueIfPresent("state", profile.state);

    const occupation = String(profile.occupation || "").toLowerCase();
    document.getElementById("student").checked = occupation.includes("student");
    document.getElementById("farmer").checked = occupation.includes("farmer");

    showPrefillMessage("Profile auto-filled from your account data.", false);
  } catch (_error) {
    showPrefillMessage("Could not auto-fill profile right now.", true);
  }
}

async function trackSchemeStatus(schemeName, schemeId, status, button) {
  const token = getToken();
  if (!token) {
    alert("Please login to track Saved/Filled/Applied status.");
    window.location.href = "/login";
    return;
  }

  button.disabled = true;
  const previousText = button.textContent;
  button.textContent = "Updating...";

  try {
    const payload = JSON.stringify({
      scheme_name: schemeName,
      scheme_id: schemeId,
      status,
    });

    let response = await fetch("/api/applications/upsert", {
      method: "POST",
      headers: authHeaders(),
      body: payload,
    });

    if (!response.ok && (response.status === 404 || response.status === 405)) {
      response = await fetch("/api/applications", {
        method: "POST",
        headers: authHeaders(),
        body: payload,
      });
    }

    if (!response.ok) {
      const errorText = await response.text();
      let message = "Failed to update status";
      try {
        const parsed = JSON.parse(errorText);
        message = parsed.error || parsed.message || message;
      } catch (_error) {
        message = errorText || message;
      }
      throw new Error(message);
    }

    button.textContent = "Marked " + status;
    setTimeout(() => {
      button.textContent = previousText;
      button.disabled = false;
    }, 900);
  } catch (error) {
    button.disabled = false;
    button.textContent = previousText;
    alert(error.message || "Failed to update status");
  }
}

resultsDiv.addEventListener("click", async (event) => {
  const trackButton = event.target.closest(".btn-track");
  if (!trackButton) return;

  const schemeName = trackButton.getAttribute("data-scheme-name") || "Government Scheme";
  const rawId = trackButton.getAttribute("data-scheme-id");
  const schemeId = rawId ? Number(rawId) : null;
  const status = trackButton.getAttribute("data-track-status") || "Applied";

  await trackSchemeStatus(
    schemeName,
    Number.isNaN(schemeId) ? null : schemeId,
    status,
    trackButton
  );
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const age = Number.parseInt(document.getElementById("age").value, 10);
  const income = Number.parseInt(document.getElementById("income").value, 10);
  const caste = document.getElementById("caste").value;
  const gender = document.getElementById("gender").value;
  const stateVal = document.getElementById("state").value;
  const state = stateVal === "Select State" ? "" : stateVal;
  const student = document.getElementById("student").checked;
  const farmer = document.getElementById("farmer").checked;
  const bpl = document.getElementById("bpl").checked;
  const disabled = document.getElementById("disabled").checked;

  if (!age || Number.isNaN(age)) {
    resultsDiv.innerHTML =
      '<div class="error-msg"><p>Please enter your age to check eligibility.</p></div>';
    resultsDiv.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (!income && income !== 0) {
    resultsDiv.innerHTML =
      '<div class="error-msg"><p>Please enter your annual family income.</p></div>';
    resultsDiv.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (!state) {
    resultsDiv.innerHTML =
      '<div class="error-msg"><p>Please select your state/UT for accurate results.</p></div>';
    resultsDiv.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  checkBtn.disabled = true;
  checkBtn.textContent = "Searching...";
  resultsDiv.innerHTML =
    '<div class="loading-state"><div class="spinner"></div><p>Searching government schemes for your profile...</p></div>';
  resultsDiv.scrollIntoView({ behavior: "smooth", block: "center" });

  try {
    const response = await fetch("/check-eligibility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ age, income, caste, gender, state, student, farmer, bpl, disabled }),
    });

    if (!response.ok) {
      throw new Error("Server responded with " + response.status);
    }

    const schemes = await response.json();

    if (!Array.isArray(schemes) || schemes.length === 0) {
      resultsDiv.innerHTML = `
        <div class="no-results">
          <p><strong>No matching schemes found</strong></p>
          <p style="margin-top:4px;color:var(--gray-300)">Try adjusting your details or check back later for new schemes.</p>
        </div>`;
    } else {
      let html = `
        <div class="results-header">
          <h2>Eligible Schemes</h2>
          <span class="results-count">${schemes.length} found</span>
        </div>
        <div class="scheme-grid">`;

      schemes.forEach((scheme) => {
        const name = scheme.name || scheme.scheme_name || "Government Scheme";
        const description = scheme.description || scheme.details || "No description available.";
        const stateTag =
          scheme.state && scheme.state !== "All"
            ? `<span class="tag tag-blue">State: ${escapeHtml(scheme.state)}</span>`
            : '<span class="tag">Central</span>';
        const casteTag = scheme.caste
          ? `<span class="tag tag-blue">Caste: ${escapeHtml(scheme.caste)}</span>`
          : "";
        const genderTag = scheme.gender
          ? `<span class="tag">Gender: ${escapeHtml(scheme.gender)}</span>`
          : "";
        const incomeTag = scheme.income_max
          ? `<span class="tag">Max Income: Rs ${Number(scheme.income_max).toLocaleString("en-IN")}</span>`
          : "";
        let ageTag = "";
        if (scheme.age_min !== null && scheme.age_min !== undefined) {
          if (scheme.age_max !== null && scheme.age_max !== undefined) {
            ageTag = `<span class="tag tag-blue">Age: ${escapeHtml(String(scheme.age_min))}-${escapeHtml(
              String(scheme.age_max)
            )}</span>`;
          } else {
            ageTag = `<span class="tag tag-blue">Age: ${escapeHtml(String(scheme.age_min))}+</span>`;
          }
        }
        const applyTag = scheme.official_link
          ? `<a href="${escapeHtml(scheme.official_link)}" target="_blank" rel="noopener noreferrer" class="tag" style="background:var(--navy);color:#fff;text-decoration:none">Apply</a>`
          : "";

        const schemeIdAttr =
          scheme.id === null || scheme.id === undefined
            ? ""
            : ` data-scheme-id="${escapeHtml(String(scheme.id))}"`;

        html += `
          <div class="scheme-card">
            <h3>${escapeHtml(name)}</h3>
            <p>${escapeHtml(description)}</p>
            <div class="scheme-tags">
              ${stateTag}
              ${casteTag}
              ${genderTag}
              ${incomeTag}
              ${ageTag}
              ${applyTag}
            </div>
            <div class="scheme-track-actions">
              <button class="btn-track" data-track-status="Saved" data-scheme-name="${escapeHtml(
                name
              )}"${schemeIdAttr}>Save</button>
              <button class="btn-track" data-track-status="Filled" data-scheme-name="${escapeHtml(
                name
              )}"${schemeIdAttr}>Mark Filled</button>
              <button class="btn-track" data-track-status="Applied" data-scheme-name="${escapeHtml(
                name
              )}"${schemeIdAttr}>Mark Applied</button>
            </div>
          </div>`;
      });

      html += "</div>";
      resultsDiv.innerHTML = html;
    }

    resultsDiv.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    resultsDiv.innerHTML = `
      <div class="error-msg">
        <p>Failed to fetch schemes: ${escapeHtml(error.message)}</p>
      </div>`;
  } finally {
    checkBtn.disabled = false;
    checkBtn.textContent = "Check Eligibility";
  }
});

prefillFromProfile();
