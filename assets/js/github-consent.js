(() => {
  const storageKey = "githubApiConsentUntil";
  const duration = 30 * 60 * 1000;
  const activeRequests = new Set();
  const waitingRequests = [];
  const nativeFetch = window.fetch.bind(window);
  let grantedUntil = 0;
  let expiryTimer;
  let storageError = false;

  const panel = document.createElement("section");
  panel.className = "api-consent";
  panel.setAttribute("aria-label", "GitHub API");
  panel.innerHTML = `
    <div class="api-consent-header">
      <p class="api-consent-title" data-i18n="consent.title"></p>
      <button id="apiConsentCollapse" type="button" aria-expanded="true" aria-controls="apiConsentContent"></button>
    </div>
    <div id="apiConsentContent">
      <p class="api-consent-description" data-i18n="consent.description"></p>
      <div class="api-consent-controls">
        <label class="api-consent-switch">
          <input id="apiConsentToggle" type="checkbox" role="switch" />
          <span class="api-consent-slider" aria-hidden="true"></span>
          <span data-i18n="consent.enable"></span>
        </label>
        <button id="apiConsentRevoke" type="button" data-i18n="consent.revoke" hidden></button>
      </div>
      <p id="apiConsentStatus" class="api-consent-status" aria-live="polite"></p>
    </div>`;
  document.body.append(panel);

  const content = panel.querySelector("#apiConsentContent");
  const collapseButton = panel.querySelector("#apiConsentCollapse");
  const toggle = panel.querySelector("#apiConsentToggle");
  const revokeButton = panel.querySelector("#apiConsentRevoke");
  const status = panel.querySelector("#apiConsentStatus");

  function t(key) {
    return window.i18n?.t(`consent.${key}`) ?? key;
  }

  function readStoredConsent() {
    try {
      return Number(localStorage.getItem(storageKey)) || 0;
    } catch {
      storageError = true;
      return 0;
    }
  }

  function hasConsent() {
    return grantedUntil > Date.now();
  }

  function setCollapsed(collapsed) {
    content.hidden = collapsed;
    panel.classList.toggle("collapsed", collapsed);
    collapseButton.setAttribute("aria-expanded", String(!collapsed));
    collapseButton.textContent = t(collapsed ? "open" : "minimize");
  }

  function abortActiveRequests() {
    for (const controller of activeRequests) controller.abort();
  }

  function resolveWaitingRequests() {
    while (waitingRequests.length) waitingRequests.shift()();
  }

  function updateStatus() {
    if (storageError) {
      status.textContent = t(hasConsent() ? "storageError" : "storageErrorInactive");
    } else if (hasConsent()) {
      const expiry = new Intl.DateTimeFormat(window.i18n?.lang === "de" ? "de-DE" : "en-US", {
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date(grantedUntil));
      status.textContent = t("active").replace("{time}", expiry);
    } else {
      status.textContent = t("inactive");
    }
    toggle.checked = hasConsent();
    revokeButton.hidden = !hasConsent();
    collapseButton.textContent = t(panel.classList.contains("collapsed") ? "open" : "minimize");
  }

  function scheduleExpiry() {
    clearTimeout(expiryTimer);
    if (!hasConsent()) return;
    expiryTimer = setTimeout(() => {
      if (hasConsent()) {
        scheduleExpiry();
        return;
      }
      grantedUntil = 0;
      abortActiveRequests();
      updateStatus();
    }, Math.max(0, grantedUntil - Date.now()));
  }

  function setConsent(enabled) {
    if (enabled) {
      grantedUntil = Date.now() + duration;
      try {
        localStorage.setItem(storageKey, String(grantedUntil));
        storageError = false;
      } catch {
        storageError = true;
      }
    } else {
      grantedUntil = 0;
      try {
        localStorage.removeItem(storageKey);
        storageError = false;
      } catch {
        storageError = true;
      }
    }

    if (hasConsent()) resolveWaitingRequests();
    else abortActiveRequests();
    scheduleExpiry();
    updateStatus();
    if (enabled && hasConsent()) setCollapsed(true);
  }

  function waitForConsent() {
    if (hasConsent()) return Promise.resolve();
    return new Promise(resolve => waitingRequests.push(resolve));
  }

  toggle.addEventListener("change", () => setConsent(toggle.checked));
  collapseButton.addEventListener("click", () => {
    setCollapsed(!panel.classList.contains("collapsed"));
  });
  revokeButton.addEventListener("click", () => {
    toggle.checked = false;
    setConsent(false);
  });

  window.addEventListener("storage", event => {
    if (event.key !== storageKey) return;
    const hadConsent = hasConsent();
    grantedUntil = readStoredConsent();
    if (hasConsent()) resolveWaitingRequests();
    else if (hadConsent) abortActiveRequests();
    scheduleExpiry();
    updateStatus();
  });
  document.addEventListener("localechange", updateStatus);

  grantedUntil = readStoredConsent();
  if (grantedUntil <= Date.now()) {
    grantedUntil = 0;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      storageError = true;
    }
  }
  setCollapsed(hasConsent());
  scheduleExpiry();
  updateStatus();

  window.githubConsent = {
    async fetch(input, options = {}, { requireConsent = true } = {}) {
      const url = new URL(input instanceof Request ? input.url : input, window.location.href);
      if (url.hostname !== "api.github.com" || !requireConsent) {
        return nativeFetch(input, options);
      }

      await waitForConsent();
      if (!hasConsent()) return this.fetch(input, options);

      const controller = new AbortController();
      activeRequests.add(controller);
      let abortListener;
      if (options.signal) {
        if (options.signal.aborted) controller.abort();
        else {
          abortListener = () => controller.abort();
          options.signal.addEventListener("abort", abortListener, { once: true });
        }
      }
      try {
        return await nativeFetch(input, { ...options, signal: controller.signal });
      } finally {
        if (abortListener) options.signal.removeEventListener("abort", abortListener);
        activeRequests.delete(controller);
      }
    }
  };
})();
