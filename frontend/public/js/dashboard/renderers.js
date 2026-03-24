function showDashboardError(message) {
  const loading = document.getElementById("dash-loading");
  if (!loading) return;
  loading.innerHTML =
    '<p style="color:var(--red)">Error: ' +
    escapeHtml(message) +
    '</p><p style="margin-top:8px"><a href="/login">Try logging in again</a></p>';
}

function getBestName(profile, currentUser) {
  if (profile?.full_name) return String(profile.full_name);
  if (currentUser?.full_name) return String(currentUser.full_name);
  if (currentUser?.email && String(currentUser.email).includes("@")) {
    return String(currentUser.email).split("@")[0];
  }
  return "User";
}

function renderWelcome(profile, currentUser) {
  const name = getBestName(profile, currentUser);
  document.getElementById("welcome-name").textContent = "Welcome, " + name + "!";
}

function renderProfile(profile, currentUser) {
  const grid = document.getElementById("profile-grid");
  if (!profile) {
    grid.innerHTML =
      '<p class="empty-state">No profile data. <a href="/signup">Complete your profile</a></p>';
    return;
  }

  const fields = [
    { label: "Name", value: getBestName(profile, currentUser) || "-" },
    { label: "Age", value: profile.age ?? "-" },
    { label: "Gender", value: profile.gender || "-" },
    { label: "Income", value: formatMoney(profile.income) },
    { label: "State", value: profile.state || "-" },
    { label: "Category", value: profile.category || "-" },
    { label: "Occupation", value: profile.occupation || "-" },
  ];

  grid.innerHTML = fields
    .map(
      (field) =>
        `<div class="profile-item"><label>${escapeHtml(field.label)}</label><span>${escapeHtml(
          field.value
        )}</span></div>`
    )
    .join("");
}

function renderApplicationSummary(summary, applications) {
  const summaryContainer = document.getElementById("app-summary");
  const safeSummary = summary || {};

  const saved = Number(safeSummary.Saved) || 0;
  const filled = Number(safeSummary.Filled) || 0;
  const applied = Number(safeSummary.Applied) || 0;

  summaryContainer.innerHTML = `
    <div class="app-summary-item saved"><span>Saved</span><strong>${saved}</strong></div>
    <div class="app-summary-item filled"><span>Filled</span><strong>${filled}</strong></div>
    <div class="app-summary-item applied"><span>Applied</span><strong>${applied}</strong></div>
    <div class="app-summary-item total"><span>Total</span><strong>${asArray(applications).length}</strong></div>`;
}

function renderApplications(applications, summary) {
  const container = document.getElementById("app-container");
  const safeApplications = asArray(applications);
  document.getElementById("app-count").textContent = String(safeApplications.length);
  renderApplicationSummary(summary, safeApplications);

  if (safeApplications.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><p>No tracked scholarships yet. Use Save/Filled/Applied actions from eligibility page or dashboard.</p></div>';
    return;
  }

  const statusClass = {
    Saved: "status-saved",
    Filled: "status-filled",
    Applied: "status-applied",
  };

  container.innerHTML = `
    <table class="app-table">
      <thead><tr><th>Scholarship / Scheme</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead>
      <tbody>
        ${safeApplications
          .map((application) => {
            const scheme = application.scheme_name || "Unnamed Scheme";
            const status = application.status || "Applied";
            return `
          <tr>
            <td style="font-weight:600">${escapeHtml(scheme)}</td>
            <td><span class="status-badge ${statusClass[status] || ""}">${escapeHtml(status)}</span></td>
            <td>${escapeHtml(formatDate(application.updated_at || application.applied_at))}</td>
            <td>
              <div class="status-actions">
                <button class="status-btn" data-app-id="${escapeHtml(application.id)}" data-status="Saved">Saved</button>
                <button class="status-btn" data-app-id="${escapeHtml(application.id)}" data-status="Filled">Filled</button>
                <button class="status-btn" data-app-id="${escapeHtml(application.id)}" data-status="Applied">Applied</button>
              </div>
            </td>
          </tr>`;
          })
          .join("")}
      </tbody>
    </table>`;
}

function renderDocuments(documents) {
  const list = document.getElementById("doc-list");
  const safeDocuments = asArray(documents);
  document.getElementById("doc-count").textContent = String(safeDocuments.length);

  if (safeDocuments.length === 0) {
    list.innerHTML = '<div class="empty-state"><p>No documents yet. Add your documents to wallet below.</p></div>';
    return;
  }

  const now = new Date();
  list.innerHTML = safeDocuments
    .map((document) => {
      let expiryHtml = "";
      let itemClass = "";

      if (document.expiry_date) {
        const expiryDate = new Date(document.expiry_date);
        if (!Number.isNaN(expiryDate.getTime())) {
          const daysLeft = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
          const dayClass = daysLeft <= 7 ? "warn" : "ok";
          const dayText = daysLeft + " days left";
          itemClass = daysLeft <= 7 ? "expiring" : "";
          expiryHtml = `<div class="doc-expiry"><span class="days ${dayClass}">${escapeHtml(
            dayText
          )}</span><small>Deadline: ${escapeHtml(formatDate(document.expiry_date))}</small></div>`;
        }
      }

      const fileUrl = String(document.file_url || "").trim();
      const fileLinkHtml = fileUrl
        ? `<button type="button" class="doc-open" data-doc-url="${escapeHtml(
            fileUrl
          )}">Open Soft Copy</button>`
        : '<span class="doc-link missing">No soft copy link</span>';

      return `
        <div class="doc-item ${itemClass}">
          <div class="doc-info">
            <h4>${escapeHtml(document.doc_name || "Document")}</h4>
            <small>${escapeHtml(document.doc_type || "Document")}</small>
            ${fileLinkHtml}
          </div>
          ${expiryHtml}
          <button class="doc-delete" data-doc-id="${escapeHtml(document.id)}">Delete</button>
        </div>`;
    })
    .join("");
}

function renderExpiryAlerts(expiringDocuments) {
  const list = document.getElementById("expiry-list");
  const safeDocuments = asArray(expiringDocuments).filter(
    (document) => !document.is_expired
  );
  document.getElementById("expiry-count").textContent = String(safeDocuments.length);

  if (safeDocuments.length === 0) {
    list.innerHTML = '<div class="empty-state"><p>No document deadlines in next 30 days.</p></div>';
    return;
  }

  list.innerHTML = safeDocuments
    .map((document) => {
      const daysRemaining = Number(document.days_remaining) || 0;
      return `
        <div class="doc-item expiring">
          <div class="doc-info"><h4>${escapeHtml(document.doc_name || "Document")}</h4><small>${escapeHtml(
        document.doc_type || "Document"
      )}</small></div>
          <div class="doc-expiry"><span class="days warn">${escapeHtml(
            String(daysRemaining)
          )} days left</span><small>${escapeHtml(formatDate(document.expiry_date))}</small></div>
        </div>`;
    })
    .join("");
}

function updateAlertBadge(count) {
  const badge = document.getElementById("alert-badge");
  const number = Number(count) || 0;
  if (number > 0) {
    badge.style.display = "inline-flex";
    document.getElementById("alert-count").textContent = String(number);
  } else {
    badge.style.display = "none";
    document.getElementById("alert-count").textContent = "0";
  }
}
