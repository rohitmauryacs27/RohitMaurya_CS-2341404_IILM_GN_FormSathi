// ===== HOME PAGE - FAQ Accordion =====
document.querySelectorAll(".faq-question").forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.parentElement;
    const isOpen = item.classList.contains("open");

    document.querySelectorAll(".faq-item").forEach((faqItem) => {
      faqItem.classList.remove("open");
    });

    if (!isOpen) item.classList.add("open");
  });
});

// ===== HOME PAGE - Finder Search =====
const homeSearchForm = document.getElementById("home-search-form");
const homeSearchInput = document.getElementById("home-search-input");

if (homeSearchForm && homeSearchInput) {
  homeSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = String(homeSearchInput.value || "").trim();
    const target = query
      ? "/international-opportunities?search=" + encodeURIComponent(query)
      : "/international-opportunities";
    window.location.href = target;
  });
}
