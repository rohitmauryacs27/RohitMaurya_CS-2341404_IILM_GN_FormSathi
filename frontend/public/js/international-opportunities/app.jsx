const { useEffect, useMemo, useState } = React;

const DEGREE_OPTIONS = ["Any", "High School", "Bachelor", "Master", "PhD"];
const STATUS_OPTIONS = ["Any", "Student", "Working Professional"];
const FIELD_OPTIONS = [
  "Any",
  "Computer Science",
  "Engineering",
  "Business",
  "Medicine",
  "Data Science",
  "Law",
  "Arts",
  "Humanities",
];
const OPPORTUNITY_OPTIONS = ["Any", "Scholarship", "Internship", "Job Abroad", "Research", "Fellowship"];
const COUNTRY_OPTIONS = ["Any", "USA", "UK", "Germany", "Canada", "Australia", "France", "Japan", "Singapore"];
const EXPERIENCE_OPTIONS = ["Any", "0-1 years", "1-3 years", "3+ years"];
const LOCAL_SAVE_KEY = "formsathi_saved_opportunities";
const TOKEN_KEY = "formsathi_token";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function opportunityKey(opportunity) {
  return `${String(opportunity.title || "").toLowerCase()}|${String(opportunity.country || "").toLowerCase()}|${String(
    opportunity.category || ""
  ).toLowerCase()}`;
}

function shortText(value, max = 180) {
  const text = String(value || "");
  if (text.length <= max) return text;
  return text.slice(0, max) + "...";
}

function formatDeadline(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
}

function buildQuery(criteria, filters, search) {
  const params = new URLSearchParams({
    degreeLevel: criteria.degreeLevel,
    currentStatus: criteria.currentStatus,
    field: criteria.field,
    opportunityType: criteria.opportunityType,
    preferredCountry: criteria.preferredCountry,
    experienceLevel: criteria.experienceLevel,
    filterCountry: filters.country,
    filterCategory: filters.category,
    filterFundingType: filters.fundingType,
    search: search || "",
  });
  return params.toString();
}

function InternationalOpportunitiesApp() {
  const queryParams = new URLSearchParams(window.location.search);
  const initialSearch = String(queryParams.get("search") || "").trim();

  const [criteria, setCriteria] = useState({
    degreeLevel: "Any",
    currentStatus: "Any",
    field: "Any",
    opportunityType: "Any",
    preferredCountry: "Any",
    experienceLevel: "Any",
  });
  const [filters, setFilters] = useState({ country: "Any", category: "Any", fundingType: "Any" });
  const [search, setSearch] = useState(initialSearch);
  const [hasSearched, setHasSearched] = useState(Boolean(initialSearch));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [results, setResults] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [availableFilters, setAvailableFilters] = useState({
    countries: [],
    categories: [],
    fundingTypes: [],
  });
  const [savedMap, setSavedMap] = useState({});

  const token = getToken();

  const savedCount = useMemo(() => Object.keys(savedMap).length, [savedMap]);

  useEffect(() => {
    const localSaved = JSON.parse(localStorage.getItem(LOCAL_SAVE_KEY) || "[]");
    const map = {};
    localSaved.forEach((item) => {
      map[opportunityKey(item)] = { ...item, source: "local" };
    });
    setSavedMap(map);
  }, []);

  useEffect(() => {
    if (!hasSearched) return;
    const timer = setTimeout(() => {
      fetchOpportunities();
    }, 300);
    return () => clearTimeout(timer);
  }, [filters, search, hasSearched]);

  async function fetchSavedFromServer() {
    if (!token) return;
    try {
      const response = await fetch("/api/saved-opportunities", {
        headers: { Authorization: "Bearer " + token },
      });
      if (!response.ok) return;
      const payload = await response.json();
      const serverMap = {};
      payload.forEach((item) => {
        serverMap[opportunityKey(item)] = { ...item, source: "server", serverId: item.id };
      });
      setSavedMap((prev) => ({ ...prev, ...serverMap }));
    } catch (_error) {
      // silent fallback to local-only saves
    }
  }

  useEffect(() => {
    fetchSavedFromServer();
  }, []);

  async function fetchOpportunities() {
    setIsLoading(true);
    setError("");
    setInfo("");
    try {
      const query = buildQuery(criteria, filters, search);
      const response = await fetch(`/api/international-opportunities?${query}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Failed to fetch opportunities");

      setResults(payload.opportunities || []);
      setRecommended(payload.recommended || []);
      setAvailableFilters(payload.availableFilters || { countries: [], categories: [], fundingTypes: [] });
      if ((payload.opportunities || []).length === 0) {
        setInfo("No opportunities found for these criteria. Try broadening your filters.");
      }
    } catch (fetchError) {
      setError(fetchError.message || "Failed to fetch opportunities");
    } finally {
      setIsLoading(false);
    }
  }

  function handleCriteriaChange(event) {
    const { name, value } = event.target;
    setCriteria((prev) => ({ ...prev, [name]: value }));
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    setHasSearched(true);
    fetchOpportunities();
  }

  function persistLocalSave(nextMap) {
    const localItems = Object.values(nextMap).map(({ source, serverId, ...rest }) => rest);
    localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(localItems));
  }

  async function trackApplicationStatus(opportunity, status) {
    if (!token) {
      setInfo("Please login to track Saved/Filled/Applied in dashboard.");
      return;
    }

    const schemeName = String(opportunity.title || "International Opportunity").trim();
    if (!schemeName) return;

    try {
      const requestPayload = JSON.stringify({
        scheme_name: schemeName,
        scheme_id: null,
        status,
      });

      let response = await fetch("/api/applications/upsert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: requestPayload,
      });

      if (!response.ok && (response.status === 404 || response.status === 405)) {
        response = await fetch("/api/applications", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: requestPayload,
        });
      }

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const fallback =
          payload && typeof payload === "object"
            ? payload.error || payload.message
            : `Unable to mark as ${status}.`;
        throw new Error(fallback || `Unable to mark as ${status}.`);
      }

      setInfo(`${schemeName} marked as ${status}. Check dashboard application status.`);
    } catch (error) {
      setError(error.message || "Failed to update status");
    }
  }

  async function handleSaveToggle(opportunity) {
    const key = opportunityKey(opportunity);
    const saved = savedMap[key];

    if (saved) {
      try {
        if (saved.source === "server" && saved.serverId && token) {
          const response = await fetch(`/api/saved-opportunities/${encodeURIComponent(saved.serverId)}`, {
            method: "DELETE",
            headers: { Authorization: "Bearer " + token },
          });
          if (!response.ok) throw new Error("Unable to remove saved opportunity.");
        }
      } catch (_error) {
        // Continue with local removal to keep UX smooth.
      }

      const nextMap = { ...savedMap };
      delete nextMap[key];
      setSavedMap(nextMap);
      persistLocalSave(nextMap);
      return;
    }

    const savePayload = {
      title: opportunity.title,
      category: opportunity.category,
      country: opportunity.country,
      official_link: opportunity.official_link,
      funding_type: opportunity.funding_type,
      deadline: opportunity.deadline || null,
    };

    let nextEntry = { ...savePayload, source: "local" };
    if (token) {
      try {
        const response = await fetch("/api/saved-opportunities", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify(savePayload),
        });
        const payload = await response.json();
        if (response.ok) {
          nextEntry = { ...payload, source: "server", serverId: payload.id };
        } else {
          setInfo("Saved to local browser storage. Backend save table may not be configured yet.");
        }
      } catch (_error) {
        setInfo("Saved to local browser storage due to server issue.");
      }
    }

    const nextMap = { ...savedMap, [key]: nextEntry };
    setSavedMap(nextMap);
    persistLocalSave(nextMap);
  }

  function renderOpportunityCard(opportunity) {
    const key = opportunityKey(opportunity);
    const saved = Boolean(savedMap[key]);

    return (
      <article className="io-card" key={key}>
        <h3>{opportunity.title || "Untitled Opportunity"}</h3>
        <div className="io-meta">
          <span className="io-pill">{opportunity.country || "Global"}</span>
          <span className="io-pill">{opportunity.category || "General"}</span>
          <span className="io-pill">{opportunity.funding_type || "Not Specified"}</span>
          {opportunity.is_fully_funded ? <span className="io-pill io-pill-funded">Fully Funded</span> : null}
          {opportunity.deadline ? (
            <span className="io-pill io-pill-deadline">Deadline: {formatDeadline(opportunity.deadline)}</span>
          ) : null}
        </div>
        <p>{shortText(opportunity.description || opportunity.eligibility || "No description provided.")}</p>
        <p>
          <strong>Benefits:</strong> {shortText(opportunity.benefits || "Not specified", 120)}
        </p>
        <div className="io-card-actions">
          <a
            href={opportunity.official_link || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="io-btn io-btn-primary io-btn-link"
          >
            View Official Link
          </a>
          <button className="io-btn io-btn-ghost" onClick={() => handleSaveToggle(opportunity)}>
            {saved ? "Saved" : "Save Opportunity"}
          </button>
        </div>
        <div className="io-status-actions">
          <button className="io-btn io-btn-status" onClick={() => trackApplicationStatus(opportunity, "Saved")}>
            Save
          </button>
          <button className="io-btn io-btn-status" onClick={() => trackApplicationStatus(opportunity, "Filled")}>
            Mark Filled
          </button>
          <button className="io-btn io-btn-status" onClick={() => trackApplicationStatus(opportunity, "Applied")}>
            Mark Applied
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className="io-page">
      <section className="io-hero">
        <h1>International Opportunities Finder</h1>
        <p>Discover scholarships, internships, jobs abroad, fellowships and research programs with smart matching.</p>
      </section>

      <section className="io-panel">
        <form onSubmit={handleSearchSubmit}>
          <div className="io-grid">
            <div className="io-field">
              <label>Degree Level</label>
              <select name="degreeLevel" value={criteria.degreeLevel} onChange={handleCriteriaChange}>
                {DEGREE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="io-field">
              <label>Current Status</label>
              <select name="currentStatus" value={criteria.currentStatus} onChange={handleCriteriaChange}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="io-field">
              <label>Field of Study</label>
              <select name="field" value={criteria.field} onChange={handleCriteriaChange}>
                {FIELD_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="io-field">
              <label>Opportunity Type</label>
              <select name="opportunityType" value={criteria.opportunityType} onChange={handleCriteriaChange}>
                {OPPORTUNITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="io-field">
              <label>Preferred Country</label>
              <select name="preferredCountry" value={criteria.preferredCountry} onChange={handleCriteriaChange}>
                {COUNTRY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="io-field">
              <label>Experience Level</label>
              <select name="experienceLevel" value={criteria.experienceLevel} onChange={handleCriteriaChange}>
                {EXPERIENCE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="io-actions">
            <button type="submit" className="io-btn io-btn-primary">
              Find Opportunities
            </button>
          </div>
        </form>
      </section>

      <section className="io-panel">
        <div className="io-toolbar">
          <input
            placeholder="Search opportunities by keyword..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select value={filters.country} onChange={(event) => setFilters((prev) => ({ ...prev, country: event.target.value }))}>
            <option value="Any">Filter by Country</option>
            {availableFilters.countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
          <select
            value={filters.category}
            onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}
          >
            <option value="Any">Filter by Category</option>
            {availableFilters.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <select
            value={filters.fundingType}
            onChange={(event) => setFilters((prev) => ({ ...prev, fundingType: event.target.value }))}
          >
            <option value="Any">Filter by Funding Type</option>
            {availableFilters.fundingTypes.map((fundingType) => (
              <option key={fundingType} value={fundingType}>
                {fundingType}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error ? <div className="io-error">{error}</div> : null}
      {info ? <div className="io-info">{info}</div> : null}

      {hasSearched && recommended.length > 0 ? (
        <section className="io-panel">
          <h2>Recommended For You</h2>
          <div className="io-list">{recommended.map((opportunity) => renderOpportunityCard(opportunity))}</div>
        </section>
      ) : null}

      <section className="io-panel">
        <h2>Results {savedCount > 0 ? `• Saved: ${savedCount}` : ""}</h2>
        {!hasSearched ? <div className="io-empty">Enter criteria and click "Find Opportunities".</div> : null}
        {isLoading ? <div className="io-empty">Loading opportunities...</div> : null}
        {hasSearched && !isLoading && results.length === 0 ? (
          <div className="io-empty">No opportunities found. Try adjusting the filters.</div>
        ) : null}
        {results.length > 0 ? <div className="io-list">{results.map((opportunity) => renderOpportunityCard(opportunity))}</div> : null}
      </section>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("international-opportunities-root"));
root.render(<InternationalOpportunitiesApp />);
