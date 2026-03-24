async function loadDashboard() {
  try {
    const response = await fetch("/api/dashboard", { headers: authHeaders() });

    if (response.status === 401) {
      clearSession();
      window.location.href = "/login";
      return;
    }

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to load dashboard"));
    }

    const data = await response.json();

    document.getElementById("dash-loading").style.display = "none";
    document.getElementById("dash-content").style.display = "grid";

    renderWelcome(data.profile || null, data.current_user || null);
    renderProfile(data.profile || null, data.current_user || null);
    renderApplications(data.applications, data.application_summary || null);
    renderDocuments(data.documents);
    renderExpiryAlerts(data.expiring_documents);
    updateAlertBadge(data.alert_count);
  } catch (error) {
    showDashboardError(error.message || "Failed to load dashboard");
  }
}

async function addDocument() {
  const form = document.getElementById("add-doc-form");
  const docName = document.getElementById("doc-name").value.trim();
  const docType = document.getElementById("doc-type").value.trim();
  const fileUrlInput = document.getElementById("doc-file-url").value.trim();
  const fileInput = document.getElementById("doc-file");
  const selectedFile = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
  const expiryDate = document.getElementById("doc-expiry").value;

  if (!docName || !docType || !expiryDate) {
    alert("Document name, type, and deadline date are required.");
    return;
  }

  if (!fileUrlInput && !selectedFile) {
    alert("Please provide either a soft-copy URL or upload a file.");
    return;
  }

  let resolvedFileUrl = fileUrlInput;
  if (!resolvedFileUrl && selectedFile) {
    resolvedFileUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Unable to read selected file"));
      reader.readAsDataURL(selectedFile);
    });
  }

  const response = await fetch("/api/documents", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      doc_name: docName,
      doc_type: docType,
      file_url: resolvedFileUrl,
      expiry_date: expiryDate,
    }),
  });

  if (response.status === 413) {
    throw new Error("Selected file is too large. Please upload a smaller file.");
  }

  if (!response.ok) throw new Error(await readErrorMessage(response, "Failed to add document"));

  form.reset();
  await loadDashboard();
}

async function deleteDocument(docId) {
  if (!confirm("Delete this document from wallet?")) return;

  const response = await fetch("/api/documents/" + encodeURIComponent(docId), {
    method: "DELETE",
    headers: authHeaders(),
  });

  if (!response.ok) throw new Error(await readErrorMessage(response, "Failed to delete document"));
  await loadDashboard();
}

function openDocument(fileUrl) {
  const rawUrl = String(fileUrl || "").trim();
  if (!rawUrl) {
    alert("Soft copy URL is missing for this document.");
    return;
  }

  if (!rawUrl.startsWith("data:")) {
    window.open(rawUrl, "_blank", "noopener,noreferrer");
    return;
  }

  try {
    const commaIndex = rawUrl.indexOf(",");
    if (commaIndex <= 0) throw new Error("Invalid data URL.");

    const meta = rawUrl.slice(0, commaIndex);
    const base64Data = rawUrl.slice(commaIndex + 1);
    const mimeMatch = meta.match(/^data:(.*?);base64$/i);
    const mimeType = mimeMatch && mimeMatch[1] ? mimeMatch[1] : "application/octet-stream";

    const binary = atob(base64Data);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }

    const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
    window.open(blobUrl, "_blank", "noopener,noreferrer");

    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 60 * 1000);
  } catch (_error) {
    alert("Could not open this file preview. Please re-upload the document.");
  }
}

async function updateApplicationStatus(applicationId, status) {
  const response = await fetch(
    "/api/applications/" + encodeURIComponent(applicationId) + "/status",
    {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    }
  );

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Failed to update status"));
  }

  await loadDashboard();
}

function bindDashboardEvents() {
  const logoutButton = document.getElementById("logout-btn");
  logoutButton.addEventListener("click", async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: authHeaders(),
      });
    } catch (_error) {
      // Ignore logout call errors and still clear local session.
    }
    clearSession();
    window.location.href = "/login";
  });

  const walletButton = document.getElementById("wallet-btn");
  walletButton.addEventListener("click", () => {
    const walletSection = document.getElementById("wallet-section");
    walletSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const addDocForm = document.getElementById("add-doc-form");
  addDocForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await addDocument();
    } catch (error) {
      alert("Error: " + (error.message || "Failed to add document"));
    }
  });

  const docList = document.getElementById("doc-list");
  docList.addEventListener("click", async (event) => {
    const openButton = event.target.closest(".doc-open");
    if (openButton) {
      const fileUrl = openButton.getAttribute("data-doc-url");
      openDocument(fileUrl);
      return;
    }

    const deleteButton = event.target.closest(".doc-delete");
    if (!deleteButton) return;

    const docId = deleteButton.getAttribute("data-doc-id");
    if (!docId) return;

    try {
      await deleteDocument(docId);
    } catch (error) {
      alert("Error: " + (error.message || "Failed to delete document"));
    }
  });

  const appContainer = document.getElementById("app-container");
  appContainer.addEventListener("click", async (event) => {
    const statusButton = event.target.closest(".status-btn");
    if (!statusButton) return;

    const applicationId = statusButton.getAttribute("data-app-id");
    const status = statusButton.getAttribute("data-status");
    if (!applicationId || !status) return;

    try {
      await updateApplicationStatus(applicationId, status);
    } catch (error) {
      alert("Error: " + (error.message || "Failed to update application status"));
    }
  });
}
