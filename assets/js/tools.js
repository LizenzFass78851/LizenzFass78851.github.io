const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]
);

async function boot() {
  await window.i18n.init();
  initTools();
}

function parsePullRequest(value) {
  const trimmed = value.trim();
  const direct = /^([\w.-]+)\/([\w.-]+)#(\d+)$/i.exec(trimmed);
  if (direct) return { owner: direct[1], repo: direct[2], number: direct[3] };

  let url;
  try {
    url = new URL(trimmed);
  } catch {
    const path = /^([\w.-]+)\/([\w.-]+)\/pull\/(\d+)$/i.exec(trimmed);
    if (path) return { owner: path[1], repo: path[2], number: path[3] };
    return null;
  }

  if (url.hostname !== "github.com") return null;
  const match = /^\/([\w.-]+)\/([\w.-]+)\/pull\/(\d+)\/?$/.exec(url.pathname);
  return match ? { owner: match[1], repo: match[2], number: match[3] } : null;
}

function initTools() {
  const form = document.getElementById("prForm");
  const input = document.getElementById("prInput");
  const status = document.getElementById("prStatus");
  const results = document.getElementById("prResults");
  const params = new URLSearchParams(window.location.search);

  const example = params.get("pr");
  if (example) input.value = example;

  form.addEventListener("submit", event => {
    event.preventDefault();
    loadPullRequest(input.value.trim());
  });

  if (input.value) loadPullRequest(input.value, true);

  async function loadPullRequest(value, requireConsent = false) {
    const pr = parsePullRequest(value);
    if (!pr) {
      results.hidden = true;
      status.hidden = false;
      status.className = "panel pr-error";
      status.textContent = window.i18n.t("tools.invalid");
      return;
    }

    const { owner, repo, number } = pr;
    const prUrl = `https://github.com/${owner}/${repo}/pull/${number}`;
    const apiBase = `https://api.github.com/repos/${owner}/${repo}/pulls/${number}`;
    status.className = "panel";
    status.hidden = false;
    status.textContent = window.i18n.t("tools.loading");
    results.hidden = true;

    try {
      const prResponse = await window.githubConsent.fetch(apiBase, {
        headers: { Accept: "application/vnd.github+json" }
      }, { requireConsent });
      if (!prResponse.ok) throw new Error(`${prResponse.status} ${prResponse.statusText}`);

      const data = await prResponse.json();
      const files = [];
      for (let page = 1; page <= 30; page++) {
        const filesResponse = await window.githubConsent.fetch(`${apiBase}/files?per_page=100&page=${page}`, {
          headers: { Accept: "application/vnd.github+json" }
        }, { requireConsent });
        if (!filesResponse.ok) throw new Error(`${filesResponse.status} ${filesResponse.statusText}`);
        const batch = await filesResponse.json();
        files.push(...batch);
        if (batch.length < 100) break;
      }
      status.hidden = true;
      results.hidden = false;
      renderPullRequest(pr, data, files, prUrl);

      const search = new URLSearchParams(params);
      search.set("pr", `${owner}/${repo}#${number}`);
      search.set("lang", window.i18n.lang);
      history.replaceState(null, "", `${window.location.pathname}?${search}`);
    } catch (error) {
      results.hidden = true;
      status.className = "panel pr-error";
      status.textContent = `${window.i18n.t("tools.error")} ${escapeHtml(error.message)}`;
    }
  }

  function renderPullRequest(pr, data, files, prUrl) {
    document.getElementById("prTitle").textContent = data.title || `#${pr.number}`;
    document.getElementById("prMeta").textContent =
      `${pr.owner}/${pr.repo} · #${pr.number} · ${data.state || "unknown"} · ${data.head?.label || ""} → ${data.base?.label || ""}`;

    const summary = [
      [window.i18n.t("tools.changedFiles"), data.changed_files ?? files.length],
      [window.i18n.t("tools.additions"), data.additions ?? 0],
      [window.i18n.t("tools.deletions"), data.deletions ?? 0]
    ];
    document.getElementById("prSummary").innerHTML = summary.map(([label, value]) =>
      `<div>${escapeHtml(label)}<strong>${escapeHtml(value)}</strong></div>`
    ).join("");

    const rawPatch = `https://patch-diff.githubusercontent.com/raw/${encodeURIComponent(pr.owner)}/${encodeURIComponent(pr.repo)}/pull/${pr.number}.patch`;
    const rawDiff = `https://patch-diff.githubusercontent.com/raw/${encodeURIComponent(pr.owner)}/${encodeURIComponent(pr.repo)}/pull/${pr.number}.diff`;
    const githubPatch = `${prUrl}.patch`;
    const githubDiff = `${prUrl}.diff`;
    const links = [
      [window.i18n.t("tools.openGithub"), prUrl],
      [window.i18n.t("tools.filesView"), `${prUrl}/files`],
      [window.i18n.t("tools.commitsView"), `${prUrl}/commits`],
      [window.i18n.t("tools.checksView"), `${prUrl}/checks`],
      [window.i18n.t("tools.patch"), rawPatch],
      [window.i18n.t("tools.diff"), rawDiff]
    ];
    document.getElementById("prLinks").innerHTML =
      links.map(([label, url]) => `<a class="github-link" href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(label)} ↗</a>`).join("") +
      `<button class="github-link copy-action" type="button" data-copy="${escapeHtml(rawPatch)}">${escapeHtml(window.i18n.t("tools.copyPatch"))}</button>` +
      `<button class="github-link copy-action" type="button" data-download="${escapeHtml(githubPatch)}">${escapeHtml(window.i18n.t("tools.downloadPatch"))}</button>` +
      `<button class="github-link copy-action" type="button" data-download="${escapeHtml(githubDiff)}">${escapeHtml(window.i18n.t("tools.downloadDiff"))}</button>`;

    document.querySelectorAll("[data-copy]").forEach(button => {
      button.addEventListener("click", () => navigator.clipboard.writeText(button.dataset.copy));
    });
    document.querySelectorAll("[data-download]").forEach(button => {
      button.addEventListener("click", () => downloadFile(button.dataset.download));
    });

    renderFiles(files, pr, data.head?.sha);
  }

  function renderFiles(files, pr, headSha) {
    const target = document.getElementById("prFiles");
    if (!files.length) {
      target.innerHTML = `<div class="loading">${escapeHtml(window.i18n.t("tools.noFiles"))}</div>`;
      return;
    }
    target.innerHTML = files.map((file, index) => {
      const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(pr.owner)}/${encodeURIComponent(pr.repo)}/${encodeURIComponent(headSha || "HEAD")}/${file.filename.split("/").map(encodeURIComponent).join("/")}`;
      const blobUrl = `https://github.com/${pr.owner}/${pr.repo}/blob/${headSha || "HEAD"}/${file.filename.split("/").map(encodeURIComponent).join("/")}`;
      return `<article class="pr-file" data-file-index="${index}">
        <div class="pr-file-header">
          <span class="pr-file-name">${escapeHtml(file.status === "renamed" ? `${file.previous_filename} → ${file.filename}` : file.filename)}</span>
          <span class="pr-file-stats">+${file.additions} -${file.deletions}</span>
        </div>
        <div class="pr-file-actions">
          <a class="action" href="${escapeHtml(blobUrl)}" target="_blank" rel="noreferrer">${escapeHtml(window.i18n.t("tools.viewFile"))} ↗</a>
          <a class="action" href="${escapeHtml(rawUrl)}" target="_blank" rel="noreferrer">${escapeHtml(window.i18n.t("tools.rawFile"))} ↗</a>
          ${file.patch ? `<button class="action copy-action" type="button" data-toggle-patch="${index}">${escapeHtml(window.i18n.t("tools.viewPatch"))}</button>` : ""}
        </div>
        ${file.patch ? `<pre class="pr-file-patch">${escapeHtml(file.patch)}</pre>` : ""}
      </article>`;
    }).join("");

    document.querySelectorAll("[data-toggle-patch]").forEach(button => {
      button.addEventListener("click", () => {
        const card = document.querySelector(`[data-file-index="${button.dataset.togglePatch}"]`);
        card?.classList.toggle("open");
      });
    });
  }

  async function downloadFile(url) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = url.endsWith(".diff") ? "pull-request.diff" : "pull-request.patch";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      window.open(url, "_blank", "noopener");
    }
  }
}

boot();
