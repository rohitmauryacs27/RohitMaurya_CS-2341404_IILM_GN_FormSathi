if (!getToken()) {
  window.location.href = "/login";
} else {
  bindDashboardEvents();
  loadDashboard();
}
