/**
 * Project AquaGrid — Application Bootstrap & Global State Coordinator
 * Coordinates top-level tab navigation, bilingual English / हिंदी toggle,
 * and cross-module actions (e.g., Ward -> Problem Resolver handoff).
 */

(function () {
  "use strict";

  const { TRANSLATIONS } = window.AquaGridData;
  let currentLang = "en";

  function applyTranslations() {
    const dict = TRANSLATIONS[currentLang];
    document.documentElement.lang = currentLang === "hi" ? "hi" : "en";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key]) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    document.getElementById("lang-en-btn")?.classList.toggle("active", currentLang === "en");
    document.getElementById("lang-hi-btn")?.classList.toggle("active", currentLang === "hi");

    window.AquaGridResolver.refreshLanguage();
    window.AquaGridModules.refreshLanguage();
  }

  function switchTab(tabName) {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    document.querySelectorAll(".tab-panel").forEach((panel) => {
      const isMatch = panel.id === `panel-${tabName}`;
      panel.hidden = !isMatch;
      panel.classList.toggle("active", isMatch);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.AquaGridResolver.init({
      getLang: () => currentLang,
      onCaseLogged: (dossier) => {
        window.AquaGridModules.addCase(dossier);
      },
      onViewTracker: () => {
        switchTab("tracker");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    window.AquaGridModules.init({
      getLang: () => currentLang,
      onSelectWardForResolve: (ward) => {
        window.AquaGridResolver.prefillFromWard(ward);
        switchTab("resolver");
        document.getElementById("resolver-form-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    // Header Tab Navigation
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.dataset.tab);
      });
    });

    // Bilingual English / हिंदी Toggle
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.dataset.lang;
        if (nextLang && nextLang !== currentLang) {
          currentLang = nextLang;
          applyTranslations();
        }
      });
    });

    applyTranslations();
  });
})();
