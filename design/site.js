// Generated from src/main.ts. Run npm run compile after editing.
"use strict";
(() => {
  // src/device-preview.ts
  var link = document.querySelector(".sr-connected");
  var screen = link?.querySelector("img");
  document.addEventListener("sr-hardware", (event) => {
    if (!link || !screen) return;
    const id = String(event.detail ?? "").trim().toLowerCase();
    const view = /^esp32-s3-touch-amoled-1-8-(portrait|landscape)$/.exec(id)?.[1];
    link.hidden = !view;
    if (!view) {
      delete link.dataset.view;
      screen.removeAttribute("src");
      link.href = "https://drlechk.github.io/smartrosary-howto/howto/guide.html";
      return;
    }
    link.dataset.view = view;
    screen.src = "design/rosary-" + view + ".webp";
    const url = new URL(link.href);
    url.searchParams.set("device", id);
    url.searchParams.set("lang", document.documentElement.lang);
    link.href = url.href;
  });

  // src/theme.ts
  var modes = {
    en: ["Light mode", "Dark mode"],
    pl: ["Tryb jasny", "Tryb ciemny"],
    de: ["Heller Modus", "Dunkler Modus"],
    fr: ["Mode clair", "Mode sombre"],
    es: ["Modo claro", "Modo oscuro"],
    pt: ["Modo claro", "Modo escuro"],
    it: ["Modalit\xE0 chiara", "Modalit\xE0 scura"],
    la: ["Modus clarus", "Modus obscurus"]
  };
  function locale() {
    const language = document.documentElement.lang.split("-")[0] ?? "";
    return Object.hasOwn(modes, language) ? language : "en";
  }
  function translated(render) {
    render(locale());
    new MutationObserver(() => render(locale())).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });
  }
  function enableTheme() {
    const root = document.documentElement;
    const previous = document.querySelector("#themeToggle");
    const button = document.querySelector("#sr-mode");
    if (!button) return;
    const preference = matchMedia("(prefers-color-scheme: dark)");
    const key = "dashboard-theme";
    let saved = null;
    try {
      saved = localStorage.getItem(key);
    } catch {
    }
    if (saved !== "light" && saved !== "dark") saved = null;
    let dark = false;
    function refreshLabel(lang) {
      if (!button) return;
      button.title = modes[lang][dark ? 0 : 1];
      button.setAttribute("aria-label", button.title);
      button.textContent = dark ? "\u2600" : "\u263E";
    }
    function apply() {
      dark = saved ? saved === "dark" : preference.matches;
      const mode = dark ? "dark" : "light";
      root.dataset.srTheme = mode;
      root.dataset.theme = mode;
      root.classList.toggle("theme-light", !dark);
      document.body.classList.toggle("theme-light", !dark);
      document.body.classList.toggle("dark", dark);
      refreshLabel(locale());
      document.dispatchEvent(new CustomEvent("sr-theme", { detail: mode }));
    }
    apply();
    previous?.setAttribute("hidden", "");
    button.hidden = false;
    translated(refreshLabel);
    button.addEventListener("click", () => {
      saved = dark ? "light" : "dark";
      try {
        localStorage.setItem(key, saved);
      } catch {
      }
      apply();
    });
    preference.addEventListener("change", () => {
      if (!saved) apply();
    });
  }

  // src/browser-hint.ts
  var hints = {
    "en": "Device connection needs Web Bluetooth. Try Chrome on a compatible device.",
    "de": "Die Ger\xE4teverbindung ben\xF6tigt Web Bluetooth. Verwende daf\xFCr zum Beispiel Chrome auf einem kompatiblen Ger\xE4t.",
    "fr": "La connexion \xE0 l\u2019appareil n\xE9cessite Web Bluetooth. Utilisez par exemple Chrome sur un appareil compatible.",
    "es": "La conexi\xF3n con el dispositivo requiere Web Bluetooth. Prueba Chrome en un dispositivo compatible.",
    "pt": "A liga\xE7\xE3o ao dispositivo requer Web Bluetooth. Experimente o Chrome num dispositivo compat\xEDvel.",
    "pl": "Po\u0142\u0105czenie z urz\u0105dzeniem wymaga Web Bluetooth. U\u017Cyj na przyk\u0142ad Chrome na zgodnym urz\u0105dzeniu.",
    "it": "Per collegare il dispositivo serve Web Bluetooth. Prova Chrome su un dispositivo compatibile."
  };
  window.addEventListener("DOMContentLoaded", () => {
    if ("bluetooth" in navigator && window.isSecureContext) return;
    const hint = document.createElement("p");
    hint.className = "sr-browser-hint";
    document.querySelector(".sr-messages")?.append(hint);
    translated((lang) => {
      hint.textContent = hints[lang] ?? hints.en;
    });
  });

  // src/language-links.ts
  function localizeLinks() {
    const root = document.documentElement;
    const lang = root.lang.split("-")[0];
    if (!lang || !/^(de|en|pl|es|fr|pt|it|la)$/.test(lang)) return;
    for (const anchor of document.querySelectorAll("a[href]:not([download])")) {
      if (anchor.getAttribute("href")?.startsWith("#")) continue;
      const url = new URL(anchor.href, location.href);
      const published = url.hostname === "drlechk.github.io" && /^\/smartrosary(?:-(?:dashboard|web-installer|howto|history-editor|intentions(?:-editor)?|audio))?\//.test(url.pathname);
      const local = root.dataset.site === "landing-page" && url.origin === location.origin;
      if (!(published || local) || !/(?:\/|\.html)$/.test(url.pathname)) continue;
      url.searchParams.set(url.pathname.includes("/smartrosary-audio/") ? "ui" : "lang", lang);
      if (anchor.href !== url.href) anchor.href = url.href;
    }
    const current = new URL(location.href);
    const parameter = root.dataset.site === "audio" ? "ui" : "lang";
    if (current.searchParams.has(parameter) && current.searchParams.get(parameter) !== lang) {
      current.searchParams.set(parameter, lang);
      try {
        history.replaceState(history.state, "", current);
      } catch {
      }
    }
  }
  window.addEventListener("DOMContentLoaded", () => setTimeout(() => {
    new MutationObserver(localizeLinks).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    localizeLinks();
  }, 0));
  window.addEventListener("pageshow", localizeLinks);

  // src/main.ts
  function installationTabs() {
    const grid = document.querySelector(".action-grid");
    if (!grid) return;
    const nav = document.createElement("div");
    nav.className = "sr-tabs";
    const buttons = /* @__PURE__ */ new Map();
    function select(mode) {
      buttons.forEach((button, id) => button.setAttribute("aria-pressed", String(mode === id)));
      grid?.setAttribute("data-transport", mode);
    }
    for (const id of ["Bluetooth", "USB"]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = id;
      button.addEventListener("click", () => select(id));
      buttons.set(id, button);
      nav.append(button);
    }
    grid.before(nav);
    select(location.hash === "#usbBox" ? "USB" : "Bluetooth");
    addEventListener("hashchange", () => {
      if (location.hash === "#usbBox") select("USB");
      else if (location.hash.startsWith("#ota")) select("Bluetooth");
    });
  }
  addEventListener("DOMContentLoaded", () => {
    enableTheme();
    installationTabs();
  });
})();
