(function () {
const USER = "LizenzFass78851";
document.body.dataset.lang = document.body.dataset.lang ||
  (window.location.pathname.includes("/en/") ? "en" : "de");
const lang = document.body.dataset.lang ||
  (window.location.pathname.includes("/en/") ? "en" : "de");
const state = { repos: [], language: "all", search: "" };
const t = {
  de: {
    followers: "Follower", gists: "Gists", other: "Andere", all: "Alle Sprachen",
    of: "von", repos: "Repositories", noDescription: "Keine Beschreibung hinterlegt.",
    noResults: "Keine Treffer gefunden.", public: "Öffentlich", loading: "Lade Projekte…",
    error: "GitHub-Daten konnten nicht geladen werden.", updated: "Stand",
    issues: "Offene Issues"
  },
  en: {
    followers: "Followers", gists: "Gists", other: "Other", all: "All languages",
    of: "of", repos: "Repositories", noDescription: "No description provided.",
    noResults: "No results found.", public: "Public", loading: "Loading projects…",
    error: "GitHub data could not be loaded.", updated: "Updated",
    issues: "Open issues"
  }
}[lang];

const languageColors = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5",
  HTML: "#e34c26", CSS: "#563d7c", Shell: "#89e051", Lua: "#000080",
  Java: "#b07219", C: "#555555", "C++": "#f34b7d", "C#": "#178600",
  PHP: "#4F5D95", Go: "#00ADD8", Rust: "#dea584", Dockerfile: "#384d54"
};

const formatNumber = value =>
  new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US", {
    notation: value >= 10000 ? "compact" : "standard"
  }).format(value);

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]
);

async function fetchAllRepos() {
  const repos = [];
  for (let page = 1; page <= 10; page++) {
    const response = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&page=${page}&sort=updated`);
    if (!response.ok) throw new Error(`GitHub API: ${response.status}`);
    const batch = await response.json();
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos.filter(repo => !repo.archived);
}

function renderRepos() {
  const grid = document.getElementById("repoGrid");
  const query = state.search.toLowerCase();
  const filtered = state.repos.filter(repo => {
    const matchesLanguage = state.language === "all" ||
      (state.language === "Other" ? !repo.language : repo.language === state.language);
    const haystack = `${repo.name} ${repo.description || ""} ${(repo.topics || []).join(" ")}`.toLowerCase();
    return matchesLanguage && haystack.includes(query);
  });

  document.getElementById("resultCount").textContent =
    `${filtered.length} ${t.of} ${state.repos.length} ${t.repos}`;
  if (!filtered.length) {
    grid.innerHTML = `<div class="loading">${t.noResults}</div>`;
    return;
  }

  grid.innerHTML = filtered.map(repo => {
    const language = repo.language || t.other;
    const detailUrl = `repository.html?repo=${encodeURIComponent(repo.name)}`;
    return `
      <article class="repo-card">
        <div class="repo-title">
          <a class="repo-name" href="${detailUrl}">${escapeHtml(repo.name)}</a>
          <span class="visibility">${repo.private ? escapeHtml(repo.visibility) : t.public}</span>
        </div>
        <p class="description">${escapeHtml(repo.description || t.noDescription)}</p>
        <div class="repo-meta">
          <span class="meta-item"><span class="language-dot" style="background:${languageColors[language] || "#91a4bb"}"></span>${escapeHtml(language)}</span>
          <span class="meta-item" title="Stars">★ ${formatNumber(repo.stargazers_count)}</span>
          <span class="meta-item" title="Forks">⑂ ${formatNumber(repo.forks_count)}</span>
          <span class="meta-item" title="${t.issues}">◷ ${formatNumber(repo.open_issues_count)}</span>
        </div>
      </article>`;
  }).join("");
}

function populateLanguageFilter(repos) {
  const languages = [...new Set(repos.map(repo => repo.language).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, lang));
  const select = document.getElementById("languageFilter");
  select.innerHTML = `<option value="all">${t.all}</option>` +
    languages.map(language => `<option value="${escapeHtml(language)}">${escapeHtml(language)}</option>`).join("") +
    (repos.some(repo => !repo.language) ? `<option value="Other">${t.other}</option>` : "");
}

async function init() {
  const repoGrid = document.getElementById("repoGrid");
  if (!repoGrid) return;
  try {
    const [profileResponse, repos] = await Promise.all([
      fetch(`https://api.github.com/users/${USER}`),
      fetchAllRepos()
    ]);
    if (!profileResponse.ok) throw new Error(`GitHub API: ${profileResponse.status}`);
    const profile = await profileResponse.json();

    document.getElementById("avatar").src = profile.avatar_url;
    document.getElementById("profileBio").textContent =
      profile.bio || (lang === "de" ? "Open-Source-Projekte und Entwicklungsressourcen" : "Open-source projects and development resources");
    document.getElementById("profileMeta").innerHTML =
      (profile.location ? `<span class="pill">⌖ ${escapeHtml(profile.location)}</span>` : "") +
      `<span class="pill">${formatNumber(profile.followers)} ${t.followers}</span>`;

    state.repos = repos.sort((a, b) =>
      b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at)
    );
    document.getElementById("repoStat").textContent = formatNumber(repos.length);
    document.getElementById("starStat").textContent =
      formatNumber(repos.reduce((sum, repo) => sum + repo.stargazers_count, 0));
    document.getElementById("forkStat").textContent =
      formatNumber(repos.reduce((sum, repo) => sum + repo.forks_count, 0));
    document.getElementById("gistStat").textContent = formatNumber(profile.public_gists);

    populateLanguageFilter(repos);
    renderRepos();
    document.getElementById("updated").textContent =
      `${t.updated}: ${new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date())}`;
  } catch (error) {
    document.getElementById("repoGrid").innerHTML =
      `<div class="error">${t.error}<br>${escapeHtml(error.message)}</div>`;
    document.getElementById("resultCount").textContent = t.error;
  }
}

const searchInput = document.getElementById("search");
const languageFilter = document.getElementById("languageFilter");
const gridView = document.getElementById("gridView");
const listView = document.getElementById("listView");
if (searchInput) searchInput.addEventListener("input", event => {
  state.search = event.target.value;
  renderRepos();
});
if (languageFilter) languageFilter.addEventListener("change", event => {
  state.language = event.target.value;
  renderRepos();
});
if (gridView) gridView.addEventListener("click", () => {
  document.getElementById("repoGrid").classList.remove("list");
  gridView.classList.add("active");
  listView?.classList.remove("active");
});
if (listView) listView.addEventListener("click", () => {
  document.getElementById("repoGrid").classList.add("list");
  listView.classList.add("active");
  gridView?.classList.remove("active");
});

const initializeApp = () => {
  if (document.getElementById("repoGrid")) init();
};

initializeApp();
if (typeof document$ !== "undefined") document$.subscribe(initializeApp);


document.querySelectorAll("[data-scroll]").forEach(link => {
  link.addEventListener("click", event => {
    const target = document.getElementById(link.dataset.scroll);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});
})();
