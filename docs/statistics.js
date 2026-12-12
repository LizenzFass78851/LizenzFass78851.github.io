(function () {
const USER = "LizenzFass78851";
document.body.dataset.lang = document.body.dataset.lang ||
  (window.location.pathname.includes("/en/") ? "en" : "de");
const lang = document.body.dataset.lang ||
  (window.location.pathname.includes("/en/") ? "en" : "de");
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]
);
const formatNumber = value => new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US").format(value);
const languageColors = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", HTML: "#e34c26",
  CSS: "#563d7c", Shell: "#89e051", Lua: "#000080", Java: "#b07219", C: "#555555",
  "C++": "#f34b7d", "C#": "#178600", PHP: "#4F5D95", Go: "#00ADD8", Rust: "#dea584"
};

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

async function initLanguages() {
  const target = document.getElementById("languageDistribution");
  try {
    let repos = [];
    for (let page = 1; page <= 10; page++) {
      const batch = await fetchJson(`https://api.github.com/users/${USER}/repos?per_page=100&page=${page}&sort=updated`);
      repos.push(...batch);
      if (batch.length < 100) break;
    }
    repos = repos.filter(repo => !repo.archived);
    const totals = {};
    for (const repo of repos) {
      if (!repo.language) continue;
      totals[repo.language] = (totals[repo.language] || 0) + 1;
    }
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const max = entries[0]?.[1] || 1;
    target.innerHTML = entries.map(([name, count]) =>
      `<div class="language-row">
        <span><span class="language-dot" style="display:inline-block;margin-right:8px;background:${languageColors[name] || "#91a4bb"}"></span>${escapeHtml(name)}</span>
        <div class="bar-track"><div class="bar" style="width:${count / max * 100}%;background:${languageColors[name] || "#55d6be"}"></div></div>
        <span class="language-count">${formatNumber(count)}</span>
      </div>`
    ).join("");
  } catch (error) {
    target.innerHTML = `<div class="error">${escapeHtml(error.message)}</div>`;
  }
}

const isLanguagesPage = document.getElementById("languageDistribution");
const isActionsPage = document.getElementById("actionsGrid");
const initializeStatistics = () => {
  if (document.getElementById("languageDistribution")) initLanguages();
  if (document.getElementById("actionsGrid")) initActions();
};

initializeStatistics();
if (typeof document$ !== "undefined") document$.subscribe(initializeStatistics);

async function initActions() {
  const target = document.getElementById("actionsGrid");
  try {
    let repos = [];
    for (let page = 1; page <= 10; page++) {
      const batch = await fetchJson(`https://api.github.com/users/${USER}/repos?per_page=100&page=${page}&sort=updated`);
      repos.push(...batch);
      if (batch.length < 100) break;
    }
    repos = repos.filter(repo => !repo.archived);
    const results = await Promise.all(repos.map(async repo => {
      try {
        const data = await fetchJson(`https://api.github.com/repos/${USER}/${encodeURIComponent(repo.name)}/actions/runs?per_page=1`);
        return { repo, run: data.workflow_runs?.[0] || null };
      } catch {
        return { repo, run: null };
      }
    }));
    const populated = results.filter(item => item.run);
    document.getElementById("actionsCount").textContent =
      `${populated.length} ${lang === "de" ? "Repositories mit Runs" : "repositories with runs"}`;
    target.innerHTML = populated.map(({ repo, run }) => {
      const conclusion = run.conclusion || run.status;
      const failed = conclusion === "failure" || conclusion === "cancelled" || conclusion === "timed_out";
      const date = new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(run.created_at));
      return `<article class="workflow-card">
        <div class="workflow-title"><a href="${escapeHtml(run.html_url)}" target="_blank" rel="noreferrer">${escapeHtml(repo.name)} ↗</a><span class="workflow-state ${failed ? "failure" : ""}">${escapeHtml(conclusion)}</span></div>
        <div class="workflow-meta">${escapeHtml(run.name || run.display_title || "Workflow")} · ${date}</div>
      </article>`;
    }).join("") || `<div class="loading">${lang === "de" ? "Keine öffentlichen Workflow-Runs gefunden." : "No public workflow runs found."}</div>`;
  } catch (error) {
    target.innerHTML = `<div class="error">${escapeHtml(error.message)}</div>`;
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
