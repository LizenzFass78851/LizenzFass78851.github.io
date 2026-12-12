(function () {
const USER = "LizenzFass78851";
document.body.dataset.lang = document.body.dataset.lang ||
  (window.location.pathname.includes("/en/") ? "en" : "de");
const lang = document.body.dataset.lang ||
  (window.location.pathname.includes("/en/") ? "en" : "de");
const t = lang === "de"
  ? { error: "GitHub-Daten konnten nicht geladen werden.", loading: "Lade Repository…",
      stars: "Stars", forks: "Forks", issues: "Issues", watchers: "Watcher",
      branches: "Branches", releases: "Releases", contributors: "Contributors",
      languages: "Sprachen", topics: "Themen", overview: "Übersicht",
      license: "Lizenz", created: "Erstellt", updated: "Aktualisiert",
      noData: "Keine Daten", openGitHub: "Auf GitHub öffnen", noTopics: "Keine Themen hinterlegt" }
  : { error: "GitHub data could not be loaded.", loading: "Loading repository…",
      stars: "Stars", forks: "Forks", issues: "Issues", watchers: "Watchers",
      branches: "Branches", releases: "Releases", contributors: "Contributors",
      languages: "Languages", topics: "Topics", overview: "Overview",
      license: "License", created: "Created", updated: "Updated",
      noData: "No data", openGitHub: "Open on GitHub", noTopics: "No topics provided" };

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]
);
const formatNumber = value => new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US").format(value);
async function fetchJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

const initializeDetail = () => {
  if (document.getElementById("detailContent")) initRepository();
};

initializeDetail();
if (typeof document$ !== "undefined") document$.subscribe(initializeDetail);

async function initRepository() {
  const params = new URLSearchParams(window.location.search);
  const repoName = params.get("repo");
  const content = document.getElementById("detailContent");
  if (!repoName) {
    content.innerHTML = `<div class="error">${t.noData}</div>`;
    return;
  }
  content.innerHTML = `<div class="loading">${t.loading}</div>`;

  try {
    const [repo, languages, branches, releases, contributors] = await Promise.all([
      fetchJson(`https://api.github.com/repos/${USER}/${encodeURIComponent(repoName)}`),
      fetchJson(`https://api.github.com/repos/${USER}/${encodeURIComponent(repoName)}/languages`),
      fetchJson(`https://api.github.com/repos/${USER}/${encodeURIComponent(repoName)}/branches?per_page=100`),
      fetchJson(`https://api.github.com/repos/${USER}/${encodeURIComponent(repoName)}/releases?per_page=100`),
      fetchJson(`https://api.github.com/repos/${USER}/${encodeURIComponent(repoName)}/contributors?per_page=100`)
    ]);
    const totalBytes = Object.values(languages).reduce((sum, value) => sum + value, 0);
    const languageRows = Object.entries(languages)
      .sort((a, b) => b[1] - a[1])
      .map(([name, bytes]) => {
        const percent = totalBytes ? (bytes / totalBytes * 100).toFixed(1) : "0";
        return `<div class="language-row"><span>${escapeHtml(name)}</span><div class="bar-track"><div class="bar" style="width:${percent}%"></div></div><span class="language-count">${percent}%</span></div>`;
      }).join("") || `<span class="panel-subtitle">${t.noData}</span>`;
    const topics = repo.topics?.length
      ? repo.topics.map(topic => `<span class="topic">${escapeHtml(topic)}</span>`).join("")
      : `<span class="panel-subtitle">${t.noTopics}</span>`;
    const date = value => value
      ? new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-US", { dateStyle: "medium" }).format(new Date(value))
      : "—";

    document.title = `${repo.name} — ${USER}`;
    const title = document.getElementById("detailTitle");
    if (title) title.textContent = repo.name;
    content.innerHTML = `
      <div class="detail-grid">
        <div class="detail-card"><span>${t.stars}</span><strong>★ ${formatNumber(repo.stargazers_count)}</strong></div>
        <div class="detail-card"><span>${t.forks}</span><strong>⑂ ${formatNumber(repo.forks_count)}</strong></div>
        <div class="detail-card"><span>${t.issues}</span><strong>◷ ${formatNumber(repo.open_issues_count)}</strong></div>
        <div class="detail-card"><span>${t.watchers}</span><strong>◉ ${formatNumber(repo.watchers_count)}</strong></div>
      </div>
      <div class="detail-layout">
        <section class="panel">
          <h2>${t.overview}</h2>
          <p class="panel-subtitle">${escapeHtml(repo.description || t.noData)}</p>
          <div class="detail-list">
            <p><span>${t.languages}</span><strong>${escapeHtml(repo.language || t.noData)}</strong></p>
            <p><span>${t.license}</span><strong>${escapeHtml(repo.license?.spdx_id || t.noData)}</strong></p>
            <p><span>${t.created}</span><strong>${date(repo.created_at)}</strong></p>
            <p><span>${t.updated}</span><strong>${date(repo.updated_at)}</strong></p>
            <p><span>${t.branches}</span><strong>${formatNumber(branches.length)}</strong></p>
            <p><span>${t.releases}</span><strong>${formatNumber(releases.length)}</strong></p>
            <p><span>${t.contributors}</span><strong>${formatNumber(contributors.length)}</strong></p>
          </div>
        </section>
        <aside>
          <section class="panel"><h2>${t.languages}</h2><div class="language-list">${languageRows}</div></section>
          <section class="panel" style="margin-top:12px"><h2>${t.topics}</h2><div class="topic-list">${topics}</div></section>
          <a class="github-link" style="display:flex;justify-content:center;margin-top:12px" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noreferrer">${t.openGitHub} ↗</a>
        </aside>
      </div>`;
  } catch (error) {
    content.innerHTML = `<div class="error">${t.error}<br>${escapeHtml(error.message)}</div>`;
  }
}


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
