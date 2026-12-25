window.i18n = {
  lang: "de",
  locale: {},
  t(key) {
    return this.locale[key] ?? key;
  },
  async init() {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("lang");
    const stored = localStorage.getItem("language");
    const browser = (navigator.language || "de").toLowerCase();
    this.lang = ["de", "en"].includes(requested) ? requested :
      ["de", "en"].includes(stored) ? stored :
      browser.startsWith("de") ? "de" : "en";
    localStorage.setItem("language", this.lang);

    const localeBase = window.location.pathname.includes("/pages/")
      ? "../assets/locales"
      : "assets/locales";
    const response = await fetch(`${localeBase}/${this.lang}.json`);
    if (!response.ok) throw new Error(`Locale could not be loaded: ${this.lang}`);
    this.locale = await response.json();
    document.documentElement.lang = this.lang;

    document.querySelectorAll("[data-i18n]").forEach(element => {
      element.textContent = this.t(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
      element.placeholder = this.t(element.dataset.i18nPlaceholder);
    });
    ["title", "aria", "ariaLabel"].forEach(attribute => {
      document.querySelectorAll(`[data-i18n-${attribute}]`).forEach(element => {
        element.setAttribute(attribute === "ariaLabel" ? "aria-label" : attribute,
          this.t(element.dataset[`i18n${attribute[0].toUpperCase()}${attribute.slice(1)}`]));
      });
    });
    document.querySelectorAll("[data-language]").forEach(link => {
      link.classList.toggle("active", link.dataset.language === this.lang);
      const params = new URLSearchParams(window.location.search);
      params.set("lang", link.dataset.language);
      link.href = `?${params.toString()}`;
    });
    document.querySelectorAll('a[href$=".html"]').forEach(link => {
      if (link.hasAttribute("data-language")) return;
      const url = new URL(link.getAttribute("href"), window.location.href);
      url.searchParams.set("lang", this.lang);
      const original = link.getAttribute("href").split("#")[0].split("?")[0];
      link.setAttribute("href", `${original}${url.search}`);
    });
    document.dispatchEvent(new Event("localechange"));
  }
};
