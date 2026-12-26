// Generated from src/main.ts. Run npm run compile after editing.
"use strict";
(() => {
  // src/project-links.ts
  var projectLabels = {
    "en": [
      "Privacy",
      "About us"
    ],
    "de": [
      "Datenschutz",
      "\xDCber uns"
    ],
    "pl": [
      "Prywatno\u015B\u0107",
      "O nas"
    ],
    "fr": [
      "Confidentialit\xE9",
      "\xC0 propos"
    ],
    "es": [
      "Privacidad",
      "Sobre nosotros"
    ],
    "pt": [
      "Privacidade",
      "Sobre n\xF3s"
    ],
    "it": [
      "Privacy",
      "Chi siamo"
    ],
    "la": [
      "De notitiis privatis",
      "De nobis"
    ]
  };
  function projectLinks() {
    const language = document.documentElement.lang.toLowerCase().split("-")[0] || "en";
    const page = ["en", "pl", "de", "fr", "pt", "es"].includes(language) ? language : "en";
    const labels = projectLabels[language] ?? projectLabels.en;
    const base = "https://drlechk.github.io/smartrosary/";
    for (const group of document.querySelectorAll(".sr-project-links")) {
      const links = group.querySelectorAll("a");
      for (const [i, prefix] of ["", "privacy-", "about-"].entries()) {
        const link = links[i];
        if (!link) continue;
        link.textContent = ["Smart Rosary", ...labels][i];
        link.href = base + prefix + page + ".html";
        link.hreflang = page;
      }
    }
  }
  addEventListener("DOMContentLoaded", () => {
    projectLinks();
    new MutationObserver(projectLinks).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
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

  // src/skill.ts
  var copy = {
    "de": {
      "optional": "Optional \xB7 unabh\xE4ngig von der Firmware",
      "title": "KI-Skill & MCP",
      "example": "Beispielansicht in ChatGPT",
      "purpose": "Lade den Smart Rosary Skill herunter. Damit kannst du deinen verbundenen Rosary \xFCber das Dashboard von deinem KI-Assistenten verwalten lassen.",
      "open": "Downloads & Anleitung",
      "success": "Installation abgeschlossen",
      "access": "Verbinde den Rosary mit dem Dashboard und aktiviere WebMCP. Dein Assistent braucht Zugriff auf diese Werkzeuge. \xC4nderungen best\xE4tigst du im Dashboard.",
      "latest": "Aktuelle Version",
      "download": "Skill herunterladen (ZIP)",
      "bundle": "Codex mit Skill und lokaler MCP-Br\xFCcke (ZIP)",
      "guide": "Einrichtung und Beispiele \u2197",
      "later": "Sp\xE4ter"
    },
    "en": {
      "optional": "Optional \xB7 independent of firmware",
      "title": "AI skill & MCP",
      "example": "Example in ChatGPT",
      "purpose": "Download the Smart Rosary skill to let your chosen AI assistant manage your connected Rosary through the Dashboard.",
      "open": "Downloads & guide",
      "success": "Installation complete",
      "access": "Connect your Rosary to the Dashboard and enable WebMCP. Your assistant needs access to these tools. Confirm changes in the Dashboard.",
      "latest": "Latest version",
      "download": "Download skill (ZIP)",
      "bundle": "Codex skill and local MCP bridge (ZIP)",
      "guide": "Setup and examples \u2197",
      "later": "Later"
    },
    "pl": {
      "optional": "Opcjonalnie \xB7 niezale\u017Cnie od oprogramowania",
      "title": "Skill AI i MCP",
      "example": "Przyk\u0142ad w ChatGPT",
      "purpose": "Pobierz skill Smart Rosary, aby wybrany asystent AI m\xF3g\u0142 zarz\u0105dza\u0107 po\u0142\u0105czonym r\xF3\u017Ca\u0144cem przez panel.",
      "open": "Pobieranie i instrukcja",
      "success": "Instalacja zako\u0144czona",
      "access": "Po\u0142\u0105cz r\xF3\u017Caniec z panelem i w\u0142\u0105cz WebMCP. Asystent potrzebuje dost\u0119pu do tych narz\u0119dzi. Zmiany zatwierdzasz w panelu.",
      "latest": "Najnowsza wersja",
      "download": "Pobierz skill (ZIP)",
      "bundle": "Skill do Codex i lokalny most MCP (ZIP)",
      "guide": "Konfiguracja i przyk\u0142ady \u2197",
      "later": "P\xF3\u017Aniej"
    },
    "fr": {
      "optional": "Facultatif \xB7 ind\xE9pendant du micrologiciel",
      "title": "Comp\xE9tence IA et MCP",
      "example": "Exemple dans ChatGPT",
      "purpose": "T\xE9l\xE9chargez la comp\xE9tence Smart Rosary pour confier la gestion du chapelet connect\xE9 \xE0 votre assistant IA via le tableau de bord.",
      "open": "T\xE9l\xE9chargements et guide",
      "success": "Installation termin\xE9e",
      "access": "Connectez le chapelet au tableau de bord et activez WebMCP. Votre assistant doit avoir acc\xE8s \xE0 ces outils. Vous confirmez les modifications dans le tableau de bord.",
      "latest": "Derni\xE8re version",
      "download": "T\xE9l\xE9charger la comp\xE9tence (ZIP)",
      "bundle": "Comp\xE9tence Codex et passerelle MCP locale (ZIP)",
      "guide": "Configuration et exemples \u2197",
      "later": "Plus tard"
    },
    "es": {
      "optional": "Opcional \xB7 independiente del firmware",
      "title": "Habilidad de IA y MCP",
      "example": "Ejemplo en ChatGPT",
      "purpose": "Descarga la habilidad Smart Rosary para que tu asistente de IA gestione el rosario conectado desde el panel.",
      "open": "Descargas y gu\xEDa",
      "success": "Instalaci\xF3n completada",
      "access": "Conecta el rosario al panel y activa WebMCP. Tu asistente necesita acceso a estas herramientas. Confirma los cambios en el panel.",
      "latest": "\xDAltima versi\xF3n",
      "download": "Descargar habilidad (ZIP)",
      "bundle": "Habilidad para Codex y puente MCP local (ZIP)",
      "guide": "Configuraci\xF3n y ejemplos \u2197",
      "later": "M\xE1s tarde"
    },
    "pt": {
      "optional": "Opcional \xB7 independente do firmware",
      "title": "Compet\xEAncia de IA e MCP",
      "example": "Exemplo no ChatGPT",
      "purpose": "Descarrega a compet\xEAncia Smart Rosary para que o teu assistente de IA possa gerir o ter\xE7o ligado atrav\xE9s do painel.",
      "open": "Transfer\xEAncias e guia",
      "success": "Instala\xE7\xE3o conclu\xEDda",
      "access": "Liga o ter\xE7o ao painel e ativa o WebMCP. O assistente precisa de acesso a estas ferramentas. Confirmas as altera\xE7\xF5es no painel.",
      "latest": "Vers\xE3o mais recente",
      "download": "Descarregar compet\xEAncia (ZIP)",
      "bundle": "Compet\xEAncia para Codex e ponte MCP local (ZIP)",
      "guide": "Configura\xE7\xE3o e exemplos \u2197",
      "later": "Mais tarde"
    },
    "it": {
      "optional": "Facoltativo \xB7 indipendente dal firmware",
      "title": "Skill IA e MCP",
      "example": "Esempio in ChatGPT",
      "purpose": "Scarica la skill Smart Rosary per far gestire il rosario connesso dal tuo assistente IA tramite il pannello.",
      "open": "Download e guida",
      "success": "Installazione completata",
      "access": "Collega il rosario al pannello e attiva WebMCP. Il tuo assistente deve avere accesso a questi strumenti. Conferma le modifiche nel pannello.",
      "latest": "Ultima versione",
      "download": "Scarica la skill (ZIP)",
      "bundle": "Skill per Codex e ponte MCP locale (ZIP)",
      "guide": "Configurazione ed esempi \u2197",
      "later": "Pi\xF9 tardi"
    }
  };
  function skillDownloads() {
    const dialog = document.querySelector("#skillDialog");
    const heading = document.getElementById("skillTitle");
    const version = document.getElementById("skillVersion");
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = "skillTab";
    tab.setAttribute("aria-haspopup", "dialog");
    let words = copy.en;
    let completed = false;
    translated((locale2) => {
      const lang = locale2 === "la" ? "en" : locale2;
      words = copy[lang];
      for (const node of document.querySelectorAll("[data-skill]")) {
        node.textContent = words[node.dataset.skill];
      }
      for (const image of document.querySelectorAll("#skillExample img")) {
        image.src = "design/skill/" + lang + "-list-" + image.dataset.mode + ".png";
      }
      document.querySelector("#skillGuide").href = "https://drlechk.github.io/smartrosary-howto/howto/dashboard-" + lang + ".html#webmcp-skill";
      tab.textContent = words.title;
      heading.textContent = completed ? words.success : words.title;
    });
    async function show(success = false) {
      if (dialog.open) return;
      completed = success;
      heading.textContent = completed ? words.success : words.title;
      dialog.showModal();
      if (success || version.textContent) return;
      try {
        const response = await fetch(
          "https://api.github.com/repos/drlechk/smartrosary-mcp/releases/latest",
          { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(4500) }
        );
        if (!response.ok) return;
        const { tag_name } = await response.json();
        if (typeof tag_name === "string" && /^v\d+\.\d+\.\d+$/.test(tag_name)) version.textContent = tag_name;
      } catch {
      }
    }
    tab.onclick = () => show();
    document.getElementById("skillOpen").onclick = () => show();
    document.addEventListener("closed", (event) => {
      const installer = event.target;
      if (installer.localName === "ewt-install-dialog" && installer._installState?.state === "finished" && document.querySelector("main[data-new-device][data-setup=review]")) {
        queueMicrotask(() => show(true));
      }
    });
    return tab;
  }

  // src/setup.ts
  var headings = {
    computer: ["computerTitle", "computerText"],
    hardware: ["firmwareHardwareLabel", "hardwareHelp"],
    language: ["usbLanguage", "guideLanguage"],
    tones: ["tonesLabel", "guideTones"],
    audio: ["audioLanguageLabel", "guideVoice"],
    wallpaper: ["usbPictures", "guideWalls"],
    intentions: ["usbIntentions", "guideIntentions"],
    review: ["usbFull", "guideReview"]
  };
  var steps = Object.keys(headings);
  function setupWizard(main) {
    const get = (id) => document.getElementById(id);
    const select = (id) => get(id);
    const model = select("firmwareHardware");
    const choices = get("setupRoutes");
    const title = get("stepTitle");
    const other = get("otherModels");
    const next = get("stepNext");
    const back = get("stepBack");
    const sample = get("voiceSamples").querySelector("audio");
    const failure = get("voiceSamples").querySelector("p");
    const phone = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    let android = false;
    if (phone) {
      get("guided").querySelector("strong").dataset.copy = "computerTitle";
      get("guided").querySelector("span").dataset.copy = "computerText";
      get("expert").hidden = true;
    }
    let page;
    const hasAudio = () => model.value !== "esp32-c3-01";
    const route = () => steps.filter((step) => step !== "audio" && step !== "tones" || hasAudio());
    const round = () => !model.value.includes("1-8-");
    const selected = (id) => select(id).selectedOptions[0]?.textContent ?? "";
    const row = (id) => get(id).closest("tr");
    function preview() {
      const voice = selectedAudioItem("audioLanguage");
      const src = page === "audio" && voice ? voice.path.replace(/audio-rosary\.bin$/, select("sampleClip").value + ".mp3") : "";
      if ((sample.getAttribute("src") || "") === src) return;
      sample.pause();
      failure.hidden = true;
      if (src) sample.src = src;
      else sample.removeAttribute("src");
      sample.load();
    }
    sample.onerror = () => {
      if (sample.hasAttribute("src")) failure.hidden = false;
    };
    select("sampleClip").onchange = preview;
    function review() {
      const list = get("setupReview");
      list.replaceChildren();
      function add(label, value) {
        const term = document.createElement("dt"), detail = document.createElement("dd");
        term.textContent = t(label).replace(/\s*:$/, "");
        detail.textContent = value;
        list.append(term, detail);
        return detail;
      }
      add("firmwareHardwareLabel", selected(model.id));
      add("usbLanguage", selected("language"));
      if (hasAudio()) {
        const tones = get("usbBox").querySelectorAll("[data-tones] input:checked + span");
        if (tones.length) add("tonesLabel", [...tones].map((name) => name.textContent).join(", "));
        add("usbAudio", selected("audioLanguage") || t("usbNeedAudio"));
      }
      add("usbPictures", selected("wallpaperUsb"));
      const intentions = [...get("intentions").querySelectorAll("input:checked")];
      const packages = add("usbIntentions", intentions.map((input) => input.parentElement?.textContent).join(", ") || "\u2014");
      for (const input of intentions) {
        const original = input.parentElement?.parentElement?.querySelector("a[data-original]");
        if (original) packages.append(document.createElement("br"), original.cloneNode(true));
      }
    }
    function render() {
      get("roundHint").hidden = !round();
      for (const note of main.querySelectorAll('[data-copy="halfTurn"]')) note.hidden = round();
      choices.hidden = page !== "choice";
      get("routeTitle").textContent = t(android ? "androidTitle" : "routeTitle");
      get("routeOptions").hidden = get("routeNote").hidden = android;
      get("androidGuide").hidden = !android;
      get("useAndroid").hidden = page !== "computer";
      const lang = document.documentElement.lang.split("-")[0] ?? "en";
      const localized = /^(de|en|pl|fr|es|pt)$/.test(lang) ? lang : "en";
      get("androidDownload").href = "https://drlechk.github.io/smartrosary/app-" + localized + ".html";
      const guided = !!page && page !== "choice";
      get("setupHeader").hidden = !guided;
      get("setupActions").hidden = !guided || phone;
      get("voiceSamples").hidden = page !== "audio";
      get("modelChoices").hidden = page !== "hardware";
      get("setupLaptop").toggleAttribute("hidden", page !== "computer");
      get("setupReview").hidden = page !== "review";
      const showStorage = page === "review" && !round() && !phone;
      get("sdExpand").hidden = !showStorage;
      if (showStorage) {
        const manual = new URL("https://drlechk.github.io/smartrosary-howto/howto/guide.html");
        manual.searchParams.set("lang", document.documentElement.lang);
        manual.searchParams.set("device", model.value);
        manual.hash = "sdGuide";
        get("sdManual").href = manual.href;
      }
      const rows = {
        language: "language",
        intentions: "intentions",
        audioBackendUsb: "audio",
        audioLanguage: page === "tones" ? "tones" : "audio",
        wallpaperUsb: "wallpaper",
        usbErase: "review"
      };
      for (const tr of get("usbBox").querySelectorAll(".controls-table tr")) tr.classList.remove("setup-current");
      for (const [id, step] of Object.entries(rows)) if (step === page) row(id).classList.add("setup-current");
      preview();
      if (!page || page === "choice") return;
      const sequence = route();
      const count = sequence.indexOf(page) + 1;
      const bar = get("stepBar");
      bar.max = sequence.length;
      bar.value = count;
      get("stepCount").textContent = count + " / " + sequence.length;
      get("stepCount").hidden = bar.hidden = phone;
      const [label, body] = headings[page];
      title.textContent = t(label).replace(/\s*:$/, "");
      get("stepText").textContent = t(phone ? "firstComputer" : body);
      for (const button of main.querySelectorAll("[data-model]")) {
        button.setAttribute("aria-pressed", String(button.dataset.model === model.value));
      }
      if (page === "review") review();
      next.hidden = page === "review";
      next.disabled = (page === "audio" || page === "tones") && (!selectedAudioItem("audioLanguage") || get("usbBox").querySelector("[data-tones]")?.getAttribute("aria-busy") === "true");
      if (page === "wallpaper") {
        next.disabled = get("wallpaperUsb").disabled || !get("wallpaperEmpty").hidden;
      }
      if (page === "intentions") {
        try {
          selectedIntentionsBundle("intentions");
        } catch {
          next.disabled = true;
        }
      }
    }
    function show(step, viaApp = false) {
      android = viaApp;
      page = step;
      if (page) main.dataset.setup = page;
      else delete main.dataset.setup;
      if (page === "hardware") other.open = round();
      if ((page === "audio" || page === "tones") && !selectedAudioItem("audioLanguage")) {
        void loadAudioManifest().then((result) => {
          if (!result && (page === "audio" || page === "tones")) get("stepText").textContent = t("usbNeedAudio");
        });
      }
      if (page === "tones") get("usbBox").querySelector("details[data-tones]").open = true;
      if (page !== "tones") get("usbBox").querySelector("[data-tones] audio")?.pause();
      render();
      const target = page === "choice" ? get("routeTitle") : page ? title : model;
      target.focus({ preventScroll: true });
      (page === "choice" ? choices : get("usbBox")).scrollIntoView({ block: "start", behavior: "instant" });
    }
    function translate() {
      for (const el of main.querySelectorAll("[data-copy]")) el.textContent = t(el.dataset.copy);
      render();
    }
    get("guided").onclick = () => show("computer");
    get("androidSetup").onclick = get("useAndroid").onclick = () => show("choice", true);
    get("androidBack").onclick = () => show("choice");
    get("expert").onclick = () => show(void 0);
    for (const button of main.querySelectorAll("[data-model]")) {
      button.onclick = () => {
        if (model.value === button.dataset.model) return;
        model.value = button.dataset.model;
        model.dispatchEvent(new Event("change", { bubbles: true }));
        if (!round()) other.open = false;
      };
    }
    other.ontoggle = () => {
      if (round() && page === "hardware") other.open = true;
    };
    get("intentions").addEventListener("change", render);
    document.addEventListener("wallpaper-packing", render);
    get("wallpaperUsb").addEventListener("change", () => queueMicrotask(render));
    model.addEventListener("change", render);
    document.addEventListener("usb-locale", translate);
    document.addEventListener("audio-selection-change", render);
    new MutationObserver(render).observe(select("audioLanguage"), { childList: true });
    next.onclick = () => {
      if (!page || page === "choice" || page === "review") return;
      show(route()[route().indexOf(page) + 1]);
    };
    back.onclick = () => {
      if (!page || page === "choice" || get("globalProg").classList.contains("is-active")) return;
      show(route()[route().indexOf(page) - 1] ?? "choice");
    };
    translate();
    return {
      open: () => show("choice"),
      clear: () => {
        page = void 0;
        delete main.dataset.setup;
        render();
      }
    };
  }

  // src/installation.ts
  var instructions = {
    "en": {
      "battery": "Install the battery \xB7 Waveshare video",
      "title": "Installation guide",
      "prepare": "Bluetooth opens first. For a wired update, select USB and choose the components to update. Back up your data before reinstalling. For USB use Chrome or Edge on a computer with a USB data cable. For Bluetooth updates see below.",
      "select": "Check the model printed on the board. Under Hardware select",
      "rect": "For the rectangular Waveshare ESP32-S3 Touch AMOLED 1.8, check for V2. Order the version with a case (1.8-EN) and a battery. Choose portrait for an upright display or landscape for a wide one. In Auto mode, turn the device 180\xB0 and the display follows. Portrait stays vertical and landscape stays horizontal. The two layouts use different firmware.",
      "round": "Portrait is preselected. For a round model, open \u201CI have a different Rosary\u201D in guided setup. Only a few round models are in circulation for testing. They are not publicly available. Unless you have one, stay with the Waveshare 1.8 V2. Use the C3 option for the round ESP32-C3 only. For the round 1.75\u2033 AMOLED select ESP32-S3 Touch AMOLED 1.75.",
      "language": "The device language sets the menus, prayer names and mysteries on the display.",
      "wallpapers": "On AMOLED devices the tenth slot is free for another picture. Choose the painted or graphic set, or build your own in Wallpaper gallery. Quick Start restores the painted set with five images on C3 or nine on AMOLED, including the four mystery groups. Check the preview. Selecting wallpapers replaces all existing wallpapers.",
      "intentions": "Spiritual Adoption is available in eight languages. The Pope\u2019s 2027 intentions are available in seven languages. Open the PDF beside the package to check the original text. Choose a language, then select one or more intentions. If you don\u2019t need any, select Next. You can create your own intentions in the editor at any time. For monthly packages you can use the dates for the specified year.",
      "schedule": "When updating without erasing, USB preserves existing slots and schedules and skips identical prayers. Current Bluetooth firmware appends entries. Full erasure resets the schedule. To import months and years too, use Bluetooth or the new device setup.",
      "voice": "In guided setup, first choose up to three sound themes. Three are preselected. Clear a checkbox to swap a theme. In the next step choose the audio language and listen to the voices. OmniVoice is preselected. You can also use Chatterbox. The transfer replaces the voice and all sound themes. After restart choose the active theme in the dashboard.",
      "example": "You can choose the spoken language separately. You can keep the menus in English and hear the prayers in Latin.",
      "voiceUpdate": "You can install a missing voice or replace it at any time without reinstalling the firmware. In the web installer, open Bluetooth, then \u201CUpload audio via Bluetooth\u201D. Choose the audio set, language and voice. Click \u201CConnect & Upload\u201D, select your Smart Rosary and approve the transfer on its display. Wait for confirmation. On an installed S3 AMOLED with firmware 2.04 or newer, choose Existing device, then USB or Bluetooth. Under Status and notification sounds choose one to three themes. Listen to the samples, select Upload sounds, and allow the connection on the Rosary. Wait for confirmation. This replaces only the internal themes. Your voice and microSD files are preserved.",
      "voiceAction": "Install or change a voice",
      "silent": "The C3 has no speech output. USB installation skips audio on this model.",
      "write": "Check \u201CErase the entire device before flashing\u201D before you continue. Clear it to skip a full erase. A full erase deletes all device data, including prayer history, settings and intentions. Click Connect & Upload.",
      "portTitle": "Which USB port should I choose?",
      "portPick": "If your browser asks for a serial port, select the entry for your rosary, often called \u201CUSB JTAG/serial debug unit\u201D, then click Connect. Names and numbers vary.",
      "portCheck": "Unsure? Before starting the transfer, unplug the rosary and reconnect it. Choose the port that disappears and returns. Keep the cable connected throughout installation.",
      "confirm": "Check the model and erase option before confirming. With selected components, answer No to keep your choices or Yes for a full installation with erase. Empty flash or a recognized Waveshare V2 demo selects full installation automatically. Confirm only if you want to delete all data. Cancel to stop before writing.",
      "finish": "Keep the cable connected until installation completes. Restart if needed, check the language and connect the app to set the clock. If no port appears, try another data cable or USB port.",
      "update": "Bluetooth is for an existing installation. Select the desired update, choose the correct Smart Rosary and approve access on its display. Install complete wallpaper sets by USB only. This replaces all wallpapers, including personal pictures. For individual pictures such as PMK D\xFCsseldorf, use Bluetooth in the dashboard or the Smart Rosary app. If the Bluetooth firmware upload fails, simply try again. The current firmware stays active until the new version has been fully uploaded and verified.",
      "firstUSB": "\u201CGuided installation\u201D takes you through each choice and a final review. \u201CI know my way around\u201D opens all settings on one page. Use Chrome or Edge on a computer with a USB data cable. Back up existing data first. For a new device only USB is available. Full installation and erasing all data are preselected. Erasing all data requires separate confirmation. Connect the board to a computer with a USB data cable. Use Chrome or Edge and close any other serial tools.",
      "components": "For updates, \u201CSelected components only\u201D is preset with every available component checked. Uncheck anything you want to keep."
    },
    "de": {
      "battery": "Akku einbauen \xB7 Waveshare-Video",
      "title": "Installationsanleitung",
      "prepare": "Zuerst \xF6ffnet sich die Bluetooth-Ansicht. F\xFCr ein Update per Kabel w\xE4hle USB und dann die gew\xFCnschten Bereiche. Sichere deine Daten vor einer Neuinstallation. Verwende f\xFCr USB am Computer Chrome oder Edge und ein USB-Datenkabel. Hinweise zu Bluetooth-Updates findest du weiter unten.",
      "select": "Pr\xFCfe die Modellbezeichnung auf der Platine. W\xE4hle unter Hardware",
      "rect": "Pr\xFCfe beim rechteckigen Waveshare ESP32-S3 Touch AMOLED 1.8 die Kennzeichnung V2. Bestelle die Variante mit Geh\xE4use (1.8-EN) und Akku. W\xE4hle \u201Eportrait\u201C f\xFCr Hochformat oder \u201Elandscape\u201C f\xFCr Querformat. Im Modus \u201EAuto\u201C dreht sich die Anzeige mit, wenn du das Ger\xE4t um 180\xB0 drehst. Hochformat bleibt hochkant, Querformat bleibt waagerecht. F\xFCr den Wechsel zwischen beiden brauchst du wegen der unterschiedlichen Bildschirmaufteilung die andere Firmware.",
      "round": "Das Hochformat ist vorausgew\xE4hlt. F\xFCr einen runden Rosary \xF6ffne in der gef\xFChrten Installation \u201EIch habe einen anderen Rosary\u201C. Die runden Modelle sind nur in kleiner St\xFCckzahl f\xFCr Tests im Umlauf und nicht \xF6ffentlich erh\xE4ltlich. Wenn du keines davon hast, bleib beim Waveshare 1.8 V2. W\xE4hle die C3-Option nur f\xFCr den runden ESP32-C3. F\xFCr das runde 1,75-Zoll-Modell w\xE4hle ESP32-S3 Touch AMOLED 1.75.",
      "language": "Die Ger\xE4tesprache gilt f\xFCr Men\xFCs, Gebetsnamen und Geheimnisse auf dem Display.",
      "wallpapers": "Auf dem AMOLED bleibt der zehnte Platz f\xFCr ein weiteres Bild frei. W\xE4hle das malerische oder grafische Paket oder stelle in der Bildergalerie dein eigenes zusammen. Quick Start l\xE4dt die malerischen Standardbilder. Auf dem C3 sind es f\xFCnf, auf AMOLED neun inklusive der vier Geheimnisgruppen. Pr\xFCfe die Vorschau. Bei Auswahl eines Hintergrundpakets werden alle bisherigen Hintergrundbilder ersetzt.",
      "intentions": "Die Geistige Adoption gibt es in acht Sprachen. Die Gebetsanliegen des Papstes f\xFCr 2027 gibt es in sieben Sprachen. \xD6ffne das PDF beim Paket, um den Wortlaut zu pr\xFCfen. W\xE4hle die Sprache und markiere dann eine oder mehrere Intentionen. Wenn du keine brauchst, klicke einfach auf \u201EWeiter\u201C. Eigene Intentionen kannst du jederzeit im Editor erstellen. Bei Monatspaketen kannst du die Termine f\xFCr das angegebene Jahr \xFCbernehmen.",
      "schedule": "Beim Aktualisieren ohne L\xF6schen beh\xE4lt USB die bisherigen Pl\xE4tze und Zuordnungen im Zeitplan und \xFCberspringt identische Gebete. Die aktuelle Bluetooth-Firmware h\xE4ngt Eintr\xE4ge an. Vollst\xE4ndiges L\xF6schen setzt den Zeitplan zur\xFCck. F\xFCr die \xDCbernahme von Monat und Jahr nutze Bluetooth oder die Neueinrichtung.",
      "voice": "In der gef\xFChrten Installation w\xE4hlst du zuerst bis zu drei Klangthemen. Drei sind vorausgew\xE4hlt. Entferne ein H\xE4kchen, um ein anderes Thema zu w\xE4hlen. Im n\xE4chsten Schritt w\xE4hlst du Audiosprache und Stimme und h\xF6rst die Sprachproben an. OmniVoice ist vorausgew\xE4hlt. Alternativ gibt es Chatterbox. Die \xDCbertragung ersetzt die Stimme und alle Klangthemen. Nach dem Neustart w\xE4hlst du das aktive Thema im Dashboard.",
      "example": "Die Sprache der Sprachausgabe w\xE4hlst du separat. Du kannst zum Beispiel das Men\xFC auf Deutsch nutzen und die Gebete auf Latein h\xF6ren.",
      "voiceUpdate": "Du kannst eine Stimme jederzeit nachinstallieren oder wechseln. Die Firmware musst du daf\xFCr nicht neu installieren. \xD6ffne im Web-Installer unter \u201EBluetooth\u201C den Bereich \u201EAudio per Bluetooth hochladen\u201C. W\xE4hle Audioset, Sprache und Stimme. Klicke auf \u201EVerbinden & Hochladen\u201C, w\xE4hle deinen Smart Rosary und best\xE4tige den Zugriff auf dem Ger\xE4t. Warte auf die Erfolgsmeldung. W\xE4hle beim S3 AMOLED ab Firmware 2.04 \u201EVorhandenes Ger\xE4t\u201C und dann USB oder Bluetooth. \xD6ffne \u201EStatus- und Hinweist\xF6ne\u201C, h\xF6re die Beispiele an und w\xE4hle ein bis drei Klangthemen. Tippe auf \u201ET\xF6ne \xFCbertragen\u201C, erlaube die Verbindung am Rosary und warte auf die Best\xE4tigung. Dabei werden nur die internen Klangthemen ersetzt. Stimme und microSD bleiben unver\xE4ndert.",
      "voiceAction": "Stimme installieren oder wechseln",
      "silent": "Der C3 hat keine Sprachausgabe. Die USB-Installation \xFCberspringt bei diesem Modell die Audiodaten.",
      "write": "Pr\xFCfe das H\xE4kchen bei \u201EVor dem Flashen vollst\xE4ndig l\xF6schen\u201C. Entferne es, wenn du den Speicher nicht vollst\xE4ndig l\xF6schen m\xF6chtest. Beim vollst\xE4ndigen L\xF6schen gehen alle Daten auf dem Ger\xE4t verloren, auch der Gebetsverlauf, die Einstellungen und die Intentionen. Klicke auf \u201EVerbinden & Hochladen\u201C.",
      "portTitle": "Welcher USB-Anschluss ist der richtige?",
      "portPick": "Fragt der Browser nach einem seriellen Port, w\xE4hle den Eintrag deines Rosenkranzes und klicke auf \u201EVerbinden\u201C. Oft hei\xDFt er \u201EUSB JTAG/serial debug unit\u201C. Name und Nummer k\xF6nnen abweichen.",
      "portCheck": "Unsicher? Ziehe vor Beginn der \xDCbertragung das USB-Kabel ab und stecke es wieder ein. W\xE4hle den Anschluss, der verschwindet und wieder erscheint. Lass das Kabel w\xE4hrend der Installation eingesteckt.",
      "confirm": "Pr\xFCfe vor der Best\xE4tigung das Modell und die L\xF6schoption. Bei \u201ENur ausgew\xE4hlte Bereiche\u201C beh\xE4lt \u201ENein\u201C deine Auswahl. \u201EJa\u201C wechselt zur Komplettinstallation mit L\xF6schen. Bei leerem Speicher oder erkannter Waveshare-V2-Demo ist diese bereits vorausgew\xE4hlt. Best\xE4tige nur, wenn alle Daten gel\xF6scht werden d\xFCrfen. Mit \u201EAbbrechen\u201C wird nichts geschrieben.",
      "finish": "Lass das Kabel bis zur Erfolgsmeldung angeschlossen. Starte das Ger\xE4t bei Bedarf neu, pr\xFCfe die Sprache und verbinde die App zum Stellen der Uhr. Fehlt der Anschluss, probiere ein anderes Datenkabel oder einen anderen USB-Port.",
      "update": "Bluetooth ist f\xFCr bereits installierte Ger\xE4te gedacht. W\xE4hle das gew\xFCnschte Update, dann den passenden Smart Rosary und best\xE4tige den Zugriff auf seinem Display. Ganze Hintergrundpakete installierst du nur per USB. Dabei werden alle Hintergrundbilder ersetzt, auch eigene. Einzelne Bilder wie PMK D\xFCsseldorf \xFCbertr\xE4gst du per Bluetooth mit dem Dashboard oder der Smart Rosary App. Falls der Firmware-Upload per Bluetooth fehlschl\xE4gt, versuche es einfach noch einmal. Die bisherige Firmware bleibt aktiv, bis die neue Version vollst\xE4ndig \xFCbertragen und gepr\xFCft wurde.",
      "firstUSB": "\u201EGef\xFChrte Installation\u201C f\xFChrt dich durch die Auswahl bis zur Schlusskontrolle. \u201EIch kenne mich aus\u201C zeigt alle Einstellungen auf einer Seite. Verwende Chrome oder Edge am Computer und ein USB-Datenkabel. Sichere vorhandene Daten vorher. Bei einem neuen Ger\xE4t ist nur USB verf\xFCgbar. Komplettinstallation und vollst\xE4ndiges L\xF6schen sind vorausgew\xE4hlt. Das L\xF6schen aller Daten musst du separat best\xE4tigen. Verbinde das Ger\xE4t per USB-Datenkabel mit dem Computer. Verwende Chrome oder Edge und schlie\xDFe andere Programme, die den Anschluss verwenden.",
      "components": "F\xFCr Updates ist \u201ENur ausgew\xE4hlte Bereiche\u201C mit allen verf\xFCgbaren H\xE4kchen voreingestellt. Entferne die H\xE4kchen bei allem, was du behalten m\xF6chtest."
    },
    "pl": {
      "battery": "Monta\u017C akumulatora \xB7 Film Waveshare",
      "title": "Instrukcja instalacji",
      "prepare": "Najpierw otworzy si\u0119 zak\u0142adka Bluetooth. Aby u\u017Cy\u0107 kabla, wybierz USB i zaznacz sk\u0142adniki do aktualizacji. Przed ponown\u0105 instalacj\u0105 zapisz kopi\u0119 danych. Do instalacji przez USB u\u017Cyj Chrome lub Edge na komputerze i kabla do transmisji danych. Wskaz\xF3wki dotycz\u0105ce Bluetooth znajdziesz poni\u017Cej.",
      "select": "Sprawd\u017A model na p\u0142ytce. W polu sprz\u0119tu wybierz",
      "rect": "Na prostok\u0105tnym Waveshare ESP32-S3 Touch AMOLED 1.8 sprawd\u017A oznaczenie V2. Zam\xF3w wersj\u0119 z obudow\u0105 (1.8-EN) i akumulatorem. Wybierz \u201Eportrait\u201D dla uk\u0142adu pionowego lub \u201Elandscape\u201D dla poziomego. W trybie \u201EAuto\u201D ekran obraca si\u0119 wraz z urz\u0105dzeniem o 180\xB0. Uk\u0142ad pionowy pozostaje pionowy, a poziomy pozostaje poziomy. Zmiana uk\u0142adu wymaga innej wersji oprogramowania.",
      "round": "Domy\u015Blnie wybrano uk\u0142ad pionowy. Je\u015Bli masz okr\u0105g\u0142y model, w instalacji z przewodnikiem wybierz \u201EMam inny r\xF3\u017Caniec\u201D. Okr\u0105g\u0142e modele powsta\u0142y w niewielkiej liczbie wy\u0142\u0105cznie do test\xF3w i nie s\u0105 og\xF3lnie dost\u0119pne. Je\u015Bli takiego nie masz, pozosta\u0144 przy Waveshare 1.8 V2. Opcja C3 jest tylko dla okr\u0105g\u0142ego ESP32-C3. Dla okr\u0105g\u0142ego ekranu 1,75\u2033 wybierz ESP32-S3 Touch AMOLED 1.75.",
      "language": "J\u0119zyk urz\u0105dzenia okre\u015Bla j\u0119zyk menu, nazw modlitw i tajemnic na ekranie.",
      "wallpapers": "W modelach AMOLED dziesi\u0105te miejsce pozostaje wolne na dodatkowy obraz. Wybierz zestaw malarski lub graficzny albo utw\xF3rz w\u0142asny w galerii tapet. Quick Start przywraca zestaw malarski. C3 ma pi\u0119\u0107 obraz\xF3w, a AMOLED dziewi\u0119\u0107, w tym cztery cz\u0119\u015Bci r\xF3\u017Ca\u0144ca. Sprawd\u017A podgl\u0105d. Instalacja pakietu tapet zast\u0119puje wszystkie zapisane tapety.",
      "intentions": "Duchowa Adopcja jest dost\u0119pna w o\u015Bmiu j\u0119zykach. Papieskie intencje na rok 2027 s\u0105 dost\u0119pne w siedmiu j\u0119zykach. Otw\xF3rz plik PDF przy pakiecie, aby sprawdzi\u0107 oryginalny tekst. Wybierz j\u0119zyk, a nast\u0119pnie zaznacz jedn\u0105 lub kilka intencji. Je\u015Bli \u017Cadnej nie potrzebujesz, kliknij \u201EDalej\u201D. W\u0142asne intencje mo\u017Cesz w ka\u017Cdej chwili utworzy\u0107 w edytorze. Mo\u017Cesz zastosowa\u0107 daty z pakietu na wskazany rok.",
      "schedule": "Przy aktualizacji bez kasowania USB zachowuje miejsca i harmonogram, pomijaj\u0105c identyczne modlitwy. Aktualne oprogramowanie przez Bluetooth dopisuje intencje. Pe\u0142ne kasowanie usuwa harmonogram. Aby przej\u0105\u0107 miesi\u0105ce i lata, u\u017Cyj Bluetooth lub konfiguracji nowego urz\u0105dzenia.",
      "voice": "W instalacji krok po kroku wybierz najpierw do trzech motyw\xF3w d\u017Awi\u0119kowych. Trzy s\u0105 ju\u017C zaznaczone. Odznacz jeden, aby wybra\u0107 inny. W kolejnym kroku wybierz j\u0119zyk nagra\u0144 i pos\u0142uchaj g\u0142os\xF3w. Domy\u015Blnie wybrano OmniVoice. Mo\u017Cesz te\u017C wybra\u0107 Chatterbox. Przes\u0142anie zast\u0105pi g\u0142os i wszystkie motywy. Po ponownym uruchomieniu wybierz aktywny motyw w panelu.",
      "example": "J\u0119zyk nagra\u0144 mo\u017Cesz wybra\u0107 osobno. Mo\u017Cesz na przyk\u0142ad korzysta\u0107 z polskiego menu i s\u0142ucha\u0107 modlitw po \u0142acinie.",
      "voiceUpdate": "G\u0142os mo\u017Cesz doinstalowa\u0107 lub zmieni\u0107 w dowolnej chwili bez ponownej instalacji oprogramowania. W instalatorze internetowym wybierz Bluetooth i przejd\u017A do sekcji \u201EWgraj audio przez Bluetooth\u201D. Wybierz zestaw nagra\u0144, j\u0119zyk i g\u0142os. Kliknij \u201EPo\u0142\u0105cz i wgraj\u201D, wybierz sw\xF3j Smart Rosary i zezw\xF3l na dost\u0119p na ekranie urz\u0105dzenia. Poczekaj na potwierdzenie. Na S3 AMOLED z oprogramowaniem od 2.04 wybierz istniej\u0105ce urz\u0105dzenie, nast\u0119pnie USB lub Bluetooth. Otw\xF3rz \u201ED\u017Awi\u0119ki stanu i powiadomie\u0144\u201D, ods\u0142uchaj pr\xF3bki i wybierz od jednego do trzech motyw\xF3w. Naci\u015Bnij \u201EPrze\u015Blij d\u017Awi\u0119ki\u201D, zezw\xF3l na po\u0142\u0105czenie na r\xF3\u017Ca\u0144cu i poczekaj na potwierdzenie. Zast\u0105pisz tylko wewn\u0119trzne motywy. G\u0142os i pliki na karcie microSD pozostan\u0105 bez zmian.",
      "voiceAction": "Zainstaluj lub zmie\u0144 g\u0142os",
      "silent": "C3 nie obs\u0142uguje mowy. Instalator USB pomija nagrania dla tego modelu.",
      "write": "Sprawd\u017A opcj\u0119 \u201EWyczy\u015B\u0107 ca\u0142\u0105 pami\u0119\u0107 przed instalacj\u0105\u201D. Odznacz j\u0105, je\u015Bli nie chcesz kasowa\u0107 ca\u0142ej pami\u0119ci. Pe\u0142ne kasowanie usuwa wszystkie dane urz\u0105dzenia, w tym histori\u0119 modlitwy, ustawienia i intencje. Kliknij \u201EPo\u0142\u0105cz i wgraj\u201D.",
      "portTitle": "Kt\xF3ry port USB wybra\u0107?",
      "portPick": "Je\u015Bli przegl\u0105darka poprosi o port szeregowy, wybierz sw\xF3j r\xF3\u017Caniec i kliknij \u201EPo\u0142\u0105cz\u201D. Cz\u0119sto jest to \u201EUSB JTAG/serial debug unit\u201D. Nazwa i numer mog\u0105 si\u0119 r\xF3\u017Cni\u0107.",
      "portCheck": "Masz w\u0105tpliwo\u015Bci? Przed rozpocz\u0119ciem przesy\u0142ania od\u0142\u0105cz r\xF3\u017Caniec i pod\u0142\u0105cz go ponownie. Wybierz port, kt\xF3ry znika i pojawia si\u0119 ponownie. Nie od\u0142\u0105czaj kabla podczas instalacji.",
      "confirm": "Przed potwierdzeniem sprawd\u017A model i opcj\u0119 kasowania. Przy wybranych elementach \u201ENie\u201D zachowuje wyb\xF3r, a \u201ETak\u201D oznacza pe\u0142n\u0105 instalacj\u0119 z usuni\u0119ciem danych. Przy pustej pami\u0119ci lub rozpoznanej wersji demonstracyjnej Waveshare V2 instalator sam wybiera pe\u0142n\u0105 instalacj\u0119. Potwierd\u017A tylko wtedy, gdy chcesz usun\u0105\u0107 wszystkie dane. Anulowanie zatrzyma instalacj\u0119 przed zapisem.",
      "finish": "Nie od\u0142\u0105czaj kabla do zako\u0144czenia instalacji. W razie potrzeby uruchom urz\u0105dzenie ponownie. Sprawd\u017A j\u0119zyk i po\u0142\u0105cz aplikacj\u0119, aby ustawi\u0107 zegar. Je\u015Bli nie ma portu, wypr\xF3buj inny kabel lub port USB.",
      "update": "Bluetooth s\u0142u\u017Cy do aktualizacji po instalacji. Wybierz aktualizacj\u0119 i w\u0142a\u015Bciwy Smart Rosary, a nast\u0119pnie zezw\xF3l na dost\u0119p na ekranie urz\u0105dzenia. Ca\u0142e pakiety tapet instaluj tylko przez USB. Zast\u0105pi to wszystkie tapety, r\xF3wnie\u017C w\u0142asne. Pojedyncze tapety, np. PMK D\xFCsseldorf, prze\u015Blij przez Bluetooth w panelu lub aplikacji Smart Rosary. Je\u015Bli przesy\u0142anie oprogramowania przez Bluetooth si\u0119 nie powiedzie, spr\xF3buj ponownie. Obecna wersja pozostaje aktywna do czasu przes\u0142ania i sprawdzenia ca\u0142ej nowej wersji.",
      "firstUSB": "\u201EInstalacja z przewodnikiem\u201D prowadzi krok po kroku do podsumowania. \u201EZnam si\u0119 na tym\u201D pokazuje wszystkie opcje na jednej stronie. U\u017Cyj Chrome lub Edge na komputerze oraz kabla USB do transmisji danych. Najpierw wykonaj kopi\u0119 danych. Dla nowego urz\u0105dzenia dost\u0119pne jest tylko USB. Domy\u015Blnie wybrano pe\u0142n\u0105 instalacj\u0119 i usuni\u0119cie wszystkich danych. Usuni\u0119cie wszystkich danych wymaga osobnego potwierdzenia. Pod\u0142\u0105cz urz\u0105dzenie do komputera kablem USB do transmisji danych. U\u017Cyj Chrome lub Edge i zamknij inne programy korzystaj\u0105ce z portu.",
      "components": "Przy aktualizacji domy\u015Blnie zaznaczone s\u0105 wszystkie dost\u0119pne elementy w trybie \u201ETylko wybrane elementy\u201D. Odznacz te, kt\xF3re chcesz zachowa\u0107."
    },
    "fr": {
      "battery": "Installer la batterie \xB7 Vid\xE9o Waveshare",
      "title": "Guide d\u2019installation",
      "prepare": "L\u2019onglet Bluetooth s\u2019ouvre en premier. Pour une mise \xE0 jour par c\xE2ble, choisissez USB puis les \xE9l\xE9ments \xE0 mettre \xE0 jour. Sauvegardez vos donn\xE9es avant toute r\xE9installation. Pour l\u2019USB, utilisez Chrome ou Edge sur ordinateur et un c\xE2ble de donn\xE9es. Consultez les conseils Bluetooth ci-dessous.",
      "select": "V\xE9rifiez la r\xE9f\xE9rence sur la carte. Dans la liste du mat\xE9riel, choisissez",
      "rect": "Sur le Waveshare ESP32-S3 Touch AMOLED 1.8 rectangulaire, v\xE9rifiez la mention V2. Commandez la version avec bo\xEEtier (1.8-EN) et batterie. Choisissez \xAB portrait \xBB \xE0 la verticale ou \xAB landscape \xBB \xE0 l\u2019horizontale. En mode \xAB Auto \xBB, l\u2019\xE9cran suit une rotation de 180\xB0 de l\u2019appareil. Le mode portrait reste vertical et le paysage horizontal. Chaque disposition n\xE9cessite son propre micrologiciel.",
      "round": "Le mode portrait est pr\xE9s\xE9lectionn\xE9. Pour un mod\xE8le rond, ouvrez \xAB J\u2019ai un autre chapelet \xBB dans l\u2019installation guid\xE9e. Les rares mod\xE8les ronds sont r\xE9serv\xE9s aux essais et ne sont pas distribu\xE9s au public. Si vous n\u2019en avez pas, gardez le Waveshare 1.8 V2. R\xE9servez l\u2019option C3 au mod\xE8le rond ESP32-C3. Pour l\u2019\xE9cran rond de 1,75\u2033, choisissez ESP32-S3 Touch AMOLED 1.75.",
      "language": "La langue de l\u2019appareil d\xE9termine celle des menus, des noms des pri\xE8res et des myst\xE8res \xE0 l\u2019\xE9cran.",
      "wallpapers": "Sur les mod\xE8les AMOLED, la dixi\xE8me place reste libre pour une autre image. Choisissez un lot de peintures ou d\u2019illustrations ou cr\xE9ez le v\xF4tre dans la galerie de fonds. Quick Start r\xE9tablit les images peintes. Le C3 en propose cinq et les mod\xE8les AMOLED neuf, dont les quatre groupes de myst\xE8res. V\xE9rifiez l\u2019aper\xE7u. L\u2019installation d\u2019un pack remplace tous les fonds enregistr\xE9s.",
      "intentions": "L\u2019adoption spirituelle est disponible en huit langues. Les intentions du pape pour 2027 sont disponibles en sept langues. Ouvrez le PDF \xE0 c\xF4t\xE9 du pack pour v\xE9rifier le texte original. Choisissez une langue, puis cochez une ou plusieurs intentions. Si vous n\u2019en souhaitez aucune, passez \xE0 l\u2019\xE9tape suivante. Cr\xE9ez vos propres intentions \xE0 tout moment dans l\u2019\xE9diteur. Vous pouvez utiliser les dates du pack pour l\u2019ann\xE9e indiqu\xE9e.",
      "schedule": "Sans effacement, la mise \xE0 jour USB conserve les positions et le calendrier et ignore les pri\xE8res identiques. Le micrologiciel actuel ajoute les intentions par Bluetooth. Un effacement complet supprime le calendrier. Pour importer les mois et les ann\xE9es, utilisez Bluetooth ou la configuration initiale.",
      "voice": "En mode guid\xE9, choisissez d\u2019abord jusqu\u2019\xE0 trois th\xE8mes sonores. Trois sont pr\xE9s\xE9lectionn\xE9s. D\xE9cochez un th\xE8me pour le remplacer. \xC0 l\u2019\xE9tape suivante, choisissez la langue audio et \xE9coutez les voix. OmniVoice est pr\xE9s\xE9lectionn\xE9. Vous pouvez aussi choisir Chatterbox. Le transfert remplace la voix et tous les th\xE8mes. Apr\xE8s le red\xE9marrage, activez le th\xE8me voulu dans le tableau de bord.",
      "example": "La langue audio se choisit s\xE9par\xE9ment. Vous pouvez garder les menus en fran\xE7ais et \xE9couter les pri\xE8res en latin.",
      "voiceUpdate": "Vous pouvez installer ou remplacer une voix \xE0 tout moment sans r\xE9installer le micrologiciel. Dans l\u2019installateur web, ouvrez Bluetooth, puis \xAB T\xE9l\xE9verser l\u2019audio via Bluetooth \xBB. Choisissez le jeu audio, la langue et la voix. Cliquez sur \xAB Connecter et t\xE9l\xE9verser \xBB, s\xE9lectionnez votre Smart Rosary et autorisez le transfert sur son \xE9cran. Attendez la confirmation. Sur le S3 AMOLED \xE0 partir du micrologiciel 2.04, choisissez un appareil existant, puis USB ou Bluetooth. Ouvrez \xAB Sons d\u2019\xE9tat et de notification \xBB, \xE9coutez les extraits et s\xE9lectionnez un \xE0 trois th\xE8mes. Appuyez sur \xAB Transf\xE9rer les sons \xBB, autorisez la connexion sur le chapelet et attendez la confirmation. Seuls les th\xE8mes internes sont remplac\xE9s. La voix et la microSD restent intactes.",
      "voiceAction": "Installer ou changer de voix",
      "silent": "Le C3 ne propose pas de synth\xE8se vocale. L\u2019installation USB ignore les donn\xE9es audio de ce mod\xE8le.",
      "write": "V\xE9rifiez la case \xAB Tout effacer avant l\u2019installation \xBB. D\xE9cochez-la pour \xE9viter un effacement complet. L\u2019effacement complet supprime toutes les donn\xE9es, y compris l\u2019historique de pri\xE8re, les r\xE9glages et les intentions. Cliquez sur \xAB Connecter et t\xE9l\xE9verser \xBB.",
      "portTitle": "Quel port USB choisir ?",
      "portPick": "Si le navigateur demande un port s\xE9rie, s\xE9lectionnez votre chapelet et cliquez sur \xAB Connexion \xBB. Le port est souvent nomm\xE9 \xAB USB JTAG/serial debug unit \xBB. Le nom et le num\xE9ro peuvent varier.",
      "portCheck": "En cas de doute, d\xE9branchez puis rebranchez le chapelet avant le transfert. Choisissez le port qui dispara\xEEt puis r\xE9appara\xEEt. Laissez le c\xE2ble branch\xE9 pendant l\u2019installation.",
      "confirm": "V\xE9rifiez le mod\xE8le et l\u2019option d\u2019effacement avant de confirmer. Pour les \xE9l\xE9ments s\xE9lectionn\xE9s, \xAB Non \xBB conserve le choix et \xAB Oui \xBB lance une installation compl\xE8te avec effacement. Si la m\xE9moire est vide ou si la d\xE9mo Waveshare V2 est reconnue, ce mode est pr\xE9s\xE9lectionn\xE9. Confirmez uniquement pour supprimer toutes les donn\xE9es. Annuler emp\xEAche toute \xE9criture.",
      "finish": "Laissez le c\xE2ble branch\xE9 jusqu\u2019\xE0 la fin. Red\xE9marrez si n\xE9cessaire, v\xE9rifiez la langue et connectez l\u2019application pour r\xE9gler l\u2019heure. Si le port manque, essayez un autre c\xE2ble ou port USB.",
      "update": "Bluetooth sert aux mises \xE0 jour apr\xE8s installation. Choisissez la mise \xE0 jour et le bon Smart Rosary, puis autorisez l\u2019acc\xE8s sur son \xE9cran. Les packs complets s\u2019installent uniquement par USB. Toutes les images de fond sont remplac\xE9es, y compris les images personnelles. Pour une seule image comme PMK D\xFCsseldorf, utilisez le Bluetooth depuis le tableau de bord ou l\u2019application Smart Rosary. Si le transfert du micrologiciel par Bluetooth \xE9choue, r\xE9essayez simplement. La version actuelle reste active jusqu\u2019au transfert complet et \xE0 la v\xE9rification de la nouvelle version.",
      "firstUSB": "\xAB Installation guid\xE9e \xBB vous accompagne jusqu\u2019au r\xE9capitulatif. \xAB Je connais la proc\xE9dure \xBB regroupe les r\xE9glages sur une page. Utilisez Chrome ou Edge sur ordinateur avec un c\xE2ble de donn\xE9es USB. Sauvegardez vos donn\xE9es au pr\xE9alable. Pour un appareil neuf, seul le port USB est disponible. L\u2019installation compl\xE8te et l\u2019effacement de toutes les donn\xE9es sont pr\xE9s\xE9lectionn\xE9s. L\u2019effacement de toutes les donn\xE9es n\xE9cessite une confirmation distincte. Branchez l\u2019appareil \xE0 votre ordinateur avec un c\xE2ble USB de donn\xE9es. Utilisez Chrome ou Edge et fermez les autres applications qui utilisent le port.",
      "components": "Pour les mises \xE0 jour, le mode \xAB \xC9l\xE9ments s\xE9lectionn\xE9s uniquement \xBB coche tous les \xE9l\xE9ments disponibles par d\xE9faut. D\xE9cochez ceux \xE0 conserver."
    },
    "es": {
      "battery": "Instalar la bater\xEDa \xB7 V\xEDdeo de Waveshare",
      "title": "Gu\xEDa de instalaci\xF3n",
      "prepare": "Se abre primero la pesta\xF1a Bluetooth. Para actualizar por cable, elige USB y selecciona los componentes. Haz una copia de seguridad antes de reinstalar. Para USB usa Chrome o Edge en un ordenador y un cable de datos. Consulta las instrucciones de Bluetooth m\xE1s abajo.",
      "select": "Comprueba el modelo de la placa. En la lista de hardware elige",
      "rect": "En el Waveshare ESP32-S3 Touch AMOLED 1.8 rectangular comprueba la marca V2. Pide la versi\xF3n con carcasa (1.8-EN) y bater\xEDa. Elige \xABportrait\xBB en vertical o \xABlandscape\xBB en horizontal. En modo \xABAuto\xBB, la pantalla gira 180\xB0 al darle la vuelta al dispositivo. El formato vertical sigue siendo vertical y el horizontal sigue siendo horizontal. Cada dise\xF1o requiere su propio firmware.",
      "round": "Se preselecciona la orientaci\xF3n vertical. Para el modelo redondo, abre \xABTengo otro rosario\xBB en la instalaci\xF3n guiada. Solo circulan unos pocos modelos redondos para pruebas. No est\xE1n disponibles al p\xFAblico. Si no tienes uno, sigue con el Waveshare 1.8 V2. Usa C3 solo para el ESP32-C3 redondo. Para el modelo redondo de 1,75\u2033 elige ESP32-S3 Touch AMOLED 1.75.",
      "language": "El idioma del dispositivo determina el de los men\xFAs, los nombres de las oraciones y los misterios en pantalla.",
      "wallpapers": "En los modelos AMOLED queda libre el d\xE9cimo espacio para otra imagen. Elige el paquete pict\xF3rico o gr\xE1fico o crea uno en la galer\xEDa de fondos. Quick Start restaura las im\xE1genes pintadas. El C3 incluye cinco y los modelos AMOLED nueve, con los cuatro grupos de misterios. Revisa la vista previa. Instalar un paquete de fondos sustituye todos los fondos guardados.",
      "intentions": "La adopci\xF3n espiritual est\xE1 disponible en ocho idiomas. Las intenciones del papa para 2027 est\xE1n disponibles en siete idiomas. Abre el PDF junto al paquete para comprobar el texto original. Elige el idioma y marca una o varias intenciones. Si no necesitas ninguna, pasa al siguiente paso. Puedes crear tus propias intenciones en el editor en cualquier momento. Puedes usar las fechas del paquete para el a\xF1o indicado.",
      "schedule": "Al actualizar sin borrar, USB conserva las posiciones y la programaci\xF3n y omite oraciones id\xE9nticas. El firmware actual a\xF1ade entradas por Bluetooth. El borrado completo elimina la programaci\xF3n. Para importar los meses y a\xF1os, usa Bluetooth o la configuraci\xF3n inicial.",
      "voice": "En la instalaci\xF3n guiada, elige primero hasta tres temas sonoros. Hay tres preseleccionados. Desmarca uno para elegir otro. En el siguiente paso, elige el idioma del audio y escucha las voces. OmniVoice est\xE1 preseleccionado. Tambi\xE9n puedes usar Chatterbox. La transferencia sustituye la voz y todos los temas. Tras reiniciar, elige el tema activo en el panel.",
      "example": "Puedes elegir el idioma del audio por separado. Puedes usar el men\xFA en espa\xF1ol y escuchar las oraciones en lat\xEDn.",
      "voiceUpdate": "Puedes instalar o cambiar la voz en cualquier momento sin reinstalar el firmware. En el instalador web, abre Bluetooth y busca \xABSubir audio por Bluetooth\xBB. Elige el conjunto de audio, el idioma y la voz. Pulsa \xABConectar y subir\xBB, selecciona tu Smart Rosary y autoriza el acceso en la pantalla del dispositivo. Espera la confirmaci\xF3n. En un S3 AMOLED con firmware 2.04 o posterior, elige un dispositivo existente y USB o Bluetooth. Abre \xABSonidos de estado y avisos\xBB, escucha las muestras y elige de uno a tres temas. Pulsa \xABTransferir sonidos\xBB, permite la conexi\xF3n en el rosario y espera la confirmaci\xF3n. Solo se reemplazan los temas internos. Se conservan la voz y la microSD.",
      "voiceAction": "Instalar o cambiar la voz",
      "silent": "El C3 no tiene salida de voz. La instalaci\xF3n USB omite los datos de audio en este modelo.",
      "write": "Revisa la casilla \xABBorrar toda la memoria antes de instalar\xBB. Desm\xE1rcala si no quieres borrar toda la memoria. El borrado completo elimina todos los datos, incluidos el historial de oraci\xF3n, los ajustes y las intenciones. Pulsa \xABConectar y subir\xBB.",
      "portTitle": "\xBFQu\xE9 puerto USB debo elegir?",
      "portPick": "Si el navegador solicita un puerto serie, selecciona el del rosario y pulsa \xABConectar\xBB. Suele llamarse \xABUSB JTAG/serial debug unit\xBB. El nombre y el n\xFAmero pueden variar.",
      "portCheck": "Si tienes dudas, desconecta y vuelve a conectar el rosario antes de iniciar la transferencia. Elige el puerto que desaparece y vuelve a aparecer. Mant\xE9n el cable conectado durante la instalaci\xF3n.",
      "confirm": "Antes de confirmar, comprueba el modelo y la opci\xF3n de borrado. Con los componentes seleccionados, \xABNo\xBB mantiene la selecci\xF3n y \xABS\xED\xBB elige la instalaci\xF3n completa con borrado. Si la memoria est\xE1 vac\xEDa o se reconoce la demo de Waveshare V2, se preselecciona la instalaci\xF3n completa. Confirma solo si deseas borrar todos los datos. Cancelar evita la escritura.",
      "finish": "Mant\xE9n el cable conectado hasta que termine la instalaci\xF3n. Reinicia si hace falta, comprueba el idioma y conecta la aplicaci\xF3n para ajustar la hora. Si no aparece el puerto, prueba otro cable o puerto USB.",
      "update": "Bluetooth permite actualizar un dispositivo ya instalado. Elige la actualizaci\xF3n y el Smart Rosary correcto y autoriza el acceso en la pantalla. Los paquetes completos se instalan solo por USB. Se sustituyen todos los fondos, tambi\xE9n los personales. Env\xEDa im\xE1genes individuales como PMK D\xFCsseldorf por Bluetooth desde el panel o la aplicaci\xF3n Smart Rosary. Si falla la carga del firmware por Bluetooth, vuelve a intentarlo. La versi\xF3n actual sigue activa hasta que la nueva se haya transferido y verificado por completo.",
      "firstUSB": "\xABInstalaci\xF3n guiada\xBB te lleva paso a paso hasta el resumen final. \xABYa s\xE9 c\xF3mo hacerlo\xBB re\xFAne los ajustes en una p\xE1gina. Usa Chrome o Edge en un ordenador y un cable USB de datos. Guarda antes una copia de los datos. En un dispositivo nuevo solo se admite USB. La instalaci\xF3n completa y el borrado de todos los datos est\xE1n preseleccionados. Debes confirmar por separado el borrado de todos los datos. Conecta el dispositivo al ordenador con un cable USB de datos. Usa Chrome o Edge y cierra las dem\xE1s aplicaciones que utilicen el puerto.",
      "components": "Para actualizar, \xABSolo elementos seleccionados\xBB incluye todos los elementos disponibles de forma predeterminada. Desmarca los que quieras conservar."
    },
    "pt": {
      "battery": "Instalar a bateria \xB7 V\xEDdeo da Waveshare",
      "title": "Guia de instala\xE7\xE3o",
      "prepare": "O separador Bluetooth abre primeiro. Para atualizar por cabo, escolha USB e selecione os componentes. Fa\xE7a uma c\xF3pia dos dados antes de reinstalar. Para USB, use o Chrome ou o Edge no computador e um cabo de dados. Veja abaixo as instru\xE7\xF5es de Bluetooth.",
      "select": "Confirme o modelo na placa. Na lista de hardware escolha",
      "rect": "No Waveshare ESP32-S3 Touch AMOLED 1.8 retangular confirme a indica\xE7\xE3o V2. Encomende a vers\xE3o com caixa (1.8-EN) e bateria. Escolha \xABportrait\xBB na vertical ou \xABlandscape\xBB na horizontal. No modo \xABAuto\xBB, o ecr\xE3 acompanha a rota\xE7\xE3o de 180\xB0 do dispositivo. O formato vertical mant\xE9m-se vertical e o horizontal mant\xE9m-se horizontal. Cada disposi\xE7\xE3o requer o seu pr\xF3prio firmware.",
      "round": "A orienta\xE7\xE3o vertical est\xE1 pr\xE9-selecionada. Para os modelos redondos abre \xABTenho outro ter\xE7o\xBB na instala\xE7\xE3o guiada. H\xE1 poucos modelos redondos em circula\xE7\xE3o, apenas para testes. N\xE3o est\xE3o dispon\xEDveis ao p\xFAblico. Se n\xE3o tens um, mant\xE9m o Waveshare 1.8 V2. Use C3 apenas para o ESP32-C3 redondo. Para o modelo redondo de 1,75\u2033 escolha ESP32-S3 Touch AMOLED 1.75.",
      "language": "O idioma do dispositivo define o dos menus, dos nomes das ora\xE7\xF5es e dos mist\xE9rios no ecr\xE3.",
      "wallpapers": "Nos modelos AMOLED o d\xE9cimo espa\xE7o fica livre para outra imagem. Escolhe o pacote de pinturas ou ilustra\xE7\xF5es ou cria um na galeria de fundos. Quick Start rep\xF5e as imagens pintadas. S\xE3o cinco no C3 e nove nos modelos AMOLED, incluindo os quatro grupos de mist\xE9rios. Verifica a pr\xE9-visualiza\xE7\xE3o. A instala\xE7\xE3o de um pacote de fundos substitui todos os fundos guardados.",
      "intentions": "A ado\xE7\xE3o espiritual est\xE1 dispon\xEDvel em oito idiomas. As inten\xE7\xF5es do Papa para 2027 est\xE3o dispon\xEDveis em sete l\xEDnguas. Abre o PDF junto ao pacote para verificar o texto original. Escolhe o idioma e seleciona uma ou mais inten\xE7\xF5es. Se n\xE3o precisares de nenhuma, avan\xE7a para o passo seguinte. Podes criar as tuas pr\xF3prias inten\xE7\xF5es no editor a qualquer momento. Pode usar as datas do pacote para o ano indicado.",
      "schedule": "Ao atualizar sem apagar, o USB mant\xE9m as posi\xE7\xF5es e o agendamento e ignora ora\xE7\xF5es id\xEAnticas. O firmware atual acrescenta inten\xE7\xF5es por Bluetooth. Apagar tudo elimina o agendamento. Para importar os meses e anos, use Bluetooth ou a configura\xE7\xE3o inicial.",
      "voice": "Na instala\xE7\xE3o guiada, escolhe primeiro at\xE9 tr\xEAs temas sonoros. H\xE1 tr\xEAs pr\xE9-selecionados. Desmarca um para escolher outro. No passo seguinte, escolhe o idioma do \xE1udio e ouve as vozes. O OmniVoice est\xE1 pr\xE9-selecionado. Tamb\xE9m podes usar o Chatterbox. O envio substitui a voz e todos os temas. Ap\xF3s reiniciar, escolhe o tema ativo no painel.",
      "example": "Podes escolher o idioma do \xE1udio em separado. Pode manter os menus em portugu\xEAs e ouvir as ora\xE7\xF5es em latim.",
      "voiceUpdate": "Pode instalar ou mudar a voz a qualquer momento sem reinstalar o firmware. No instalador web, abra Bluetooth e procure \xABEnviar \xE1udio via Bluetooth\xBB. Escolha o conjunto de \xE1udio, o idioma e a voz. Prima \xABConectar e enviar\xBB, selecione o seu Smart Rosary e autorize o acesso no ecr\xE3 do dispositivo. Aguarde a confirma\xE7\xE3o. Num S3 AMOLED com firmware 2.04 ou posterior, escolha um dispositivo existente e USB ou Bluetooth. Abra \xABSons de estado e avisos\xBB, ou\xE7a as amostras e escolha um a tr\xEAs temas. Prima \xABTransferir sons\xBB, autorize a liga\xE7\xE3o no ros\xE1rio e aguarde a confirma\xE7\xE3o. S\xF3 os temas internos s\xE3o substitu\xEDdos. A voz e a microSD ficam intactas.",
      "voiceAction": "Instalar ou mudar a voz",
      "silent": "O C3 n\xE3o tem sa\xEDda de voz. A instala\xE7\xE3o USB ignora os dados de \xE1udio neste modelo.",
      "write": "Verifique a op\xE7\xE3o \xABApagar toda a mem\xF3ria antes de instalar\xBB. Desmarque-a para evitar a elimina\xE7\xE3o total. A elimina\xE7\xE3o completa apaga todos os dados, incluindo o hist\xF3rico de ora\xE7\xE3o, as defini\xE7\xF5es e as inten\xE7\xF5es. Prima \xABConectar e enviar\xBB.",
      "portTitle": "Que porta USB devo escolher?",
      "portPick": "Se o navegador pedir uma porta s\xE9rie, selecione a do ter\xE7o e clique em \xABLigar\xBB. O nome habitual \xE9 \xABUSB JTAG/serial debug unit\xBB. O nome e o n\xFAmero podem variar.",
      "portCheck": "Em caso de d\xFAvida, desligue e volte a ligar o ter\xE7o antes da transfer\xEAncia. Escolha a porta que desaparece e volta a aparecer. Mantenha o cabo ligado durante a instala\xE7\xE3o.",
      "confirm": "Verifique o modelo e a op\xE7\xE3o de apagar antes de confirmar. Com os componentes selecionados, \xABN\xE3o\xBB mant\xE9m a sele\xE7\xE3o e \xABSim\xBB escolhe a instala\xE7\xE3o completa com apagamento. Se a mem\xF3ria estiver vazia ou a demonstra\xE7\xE3o Waveshare V2 for reconhecida, a instala\xE7\xE3o completa fica pr\xE9-selecionada. Confirme apenas para apagar todos os dados. Cancelar impede a escrita.",
      "finish": "Mantenha o cabo ligado at\xE9 concluir. Reinicie se necess\xE1rio, confirme o idioma e ligue a aplica\xE7\xE3o para acertar o rel\xF3gio. Se n\xE3o aparecer a porta, tente outro cabo ou porta USB.",
      "update": "O Bluetooth permite atualizar um dispositivo j\xE1 instalado. Selecione a atualiza\xE7\xE3o e o Smart Rosary correto e autorize o acesso no ecr\xE3. Os pacotes completos instalam-se apenas por USB. Todos os fundos s\xE3o substitu\xEDdos, incluindo os pessoais. Transfira imagens individuais como PMK D\xFCsseldorf por Bluetooth no painel ou na aplica\xE7\xE3o Smart Rosary. Se o envio do firmware por Bluetooth falhar, tente novamente. A vers\xE3o atual mant\xE9m-se ativa at\xE9 a nova vers\xE3o ser totalmente transferida e verificada.",
      "firstUSB": "A \xABInstala\xE7\xE3o guiada\xBB leva-te passo a passo at\xE9 ao resumo. \xABJ\xE1 sei como fazer\xBB mostra todas as op\xE7\xF5es numa p\xE1gina. Usa o Chrome ou Edge num computador e um cabo USB de dados. Faz primeiro uma c\xF3pia dos dados. Num dispositivo novo, s\xF3 est\xE1 dispon\xEDvel a liga\xE7\xE3o USB. A instala\xE7\xE3o completa e a elimina\xE7\xE3o de todos os dados est\xE3o pr\xE9-selecionadas. A elimina\xE7\xE3o de todos os dados exige uma confirma\xE7\xE3o separada. Ligue o dispositivo ao computador com um cabo USB de dados. Use o Chrome ou o Edge e feche os outros programas que utilizem a porta.",
      "components": "Nas atualiza\xE7\xF5es, \xABApenas elementos selecionados\xBB come\xE7a com todos os elementos dispon\xEDveis marcados. Desmarque os que pretende manter."
    },
    "it": {
      "battery": "Montaggio della batteria \xB7 Video Waveshare",
      "title": "Guida all\u2019installazione",
      "prepare": "Si apre prima la scheda Bluetooth. Per aggiornare via cavo, scegli USB e seleziona i componenti. Salva i dati prima di reinstallare. Per USB usa Chrome o Edge sul computer e un cavo dati. Le istruzioni per Bluetooth sono riportate sotto.",
      "select": "Controlla il modello sulla scheda. Nell\u2019elenco dell\u2019hardware scegli",
      "rect": "Sul Waveshare ESP32-S3 Touch AMOLED 1.8 rettangolare verifica la sigla V2. Ordina la versione con custodia (1.8-EN) e batteria. Scegli \xABportrait\xBB in verticale o \xABlandscape\xBB in orizzontale. In modalit\xE0 \xABAuto\xBB lo schermo segue la rotazione di 180\xB0 del dispositivo. Il formato verticale resta verticale e quello orizzontale resta orizzontale. Ogni disposizione richiede un firmware diverso.",
      "round": "\xC8 preselezionata la modalit\xE0 verticale. Per un modello rotondo apri \xABHo un altro rosario\xBB nella procedura guidata. I pochi modelli rotondi in circolazione servono solo per i test e non sono disponibili al pubblico. Se non ne hai uno, mantieni il Waveshare 1.8 V2. Usa C3 solo per il modello rotondo ESP32-C3. Per il modello rotondo da 1,75\u2033 scegli ESP32-S3 Touch AMOLED 1.75.",
      "language": "La lingua del dispositivo determina quella dei menu, dei nomi delle preghiere e dei misteri sullo schermo.",
      "wallpapers": "Sui modelli AMOLED il decimo spazio resta libero per un\u2019altra immagine. Scegli il pacchetto pittorico o grafico o creane uno nella galleria sfondi. Quick Start ripristina le immagini dipinte. Sono cinque sul C3 e nove sui modelli AMOLED, compresi i quattro gruppi di misteri. Controlla l\u2019anteprima. Installare un pacchetto di sfondi sostituisce tutti gli sfondi salvati.",
      "intentions": "L\u2019adozione spirituale \xE8 disponibile in otto lingue. Le intenzioni del Papa per il 2027 sono disponibili in sette lingue. Apri il PDF accanto al pacchetto per verificare il testo originale. Scegli la lingua e seleziona una o pi\xF9 intenzioni. Se non ne desideri nessuna, passa alla fase successiva. Puoi creare le tue intenzioni nell\u2019editor in qualsiasi momento. Puoi usare le date del pacchetto per l\u2019anno indicato.",
      "schedule": "Aggiornando senza cancellare, USB mantiene le posizioni e il calendario e salta le preghiere identiche. Il firmware attuale aggiunge voci via Bluetooth. La cancellazione completa azzera il calendario. Per importare i mesi e gli anni usa Bluetooth o la configurazione iniziale.",
      "voice": "Nell\u2019installazione guidata scegli prima fino a tre temi sonori. Tre sono preselezionati. Deselezionane uno per sceglierne un altro. Nel passaggio successivo scegli la lingua audio e ascolta le voci. OmniVoice \xE8 preselezionato. Puoi anche usare Chatterbox. Il trasferimento sostituisce la voce e tutti i temi. Dopo il riavvio scegli il tema attivo nel pannello.",
      "example": "Puoi scegliere la lingua dell\u2019audio separatamente. Puoi usare i menu in italiano e ascoltare le preghiere in latino.",
      "voiceUpdate": "Puoi installare o cambiare la voce in qualsiasi momento senza reinstallare il firmware. Nel programma di installazione web apri Bluetooth, poi \xABCarica audio via Bluetooth\xBB. Scegli il set audio, la lingua e la voce. Premi \xABConnetti e carica\xBB, seleziona il tuo Smart Rosary e autorizza l\u2019accesso sullo schermo del dispositivo. Attendi la conferma. Su S3 AMOLED dal firmware 2.04 scegli un dispositivo esistente e USB o Bluetooth. Apri \xABSuoni di stato e avvisi\xBB, ascolta gli esempi e scegli da uno a tre temi. Premi \xABTrasferisci suoni\xBB, autorizza la connessione sul rosario e attendi la conferma. Vengono sostituiti solo i temi interni. Voce e microSD rimangono invariate.",
      "voiceAction": "Installa o cambia voce",
      "silent": "Il C3 non ha uscita vocale. L\u2019installazione USB salta i dati audio su questo modello.",
      "write": "Controlla la casella \xABCancella tutta la memoria prima di installare\xBB. Deselezionala per evitare la cancellazione completa. La cancellazione completa elimina tutti i dati, compresi la cronologia delle preghiere, le impostazioni e le intenzioni. Premi \xABConnetti e carica\xBB.",
      "portTitle": "Quale porta USB devo scegliere?",
      "portPick": "Se il browser chiede una porta seriale, seleziona quella del rosario e fai clic su \xABConnetti\xBB. Spesso si chiama \xABUSB JTAG/serial debug unit\xBB. Nome e numero possono variare.",
      "portCheck": "Hai dubbi? Prima del trasferimento scollega il rosario e ricollegalo. Scegli la porta che scompare e riappare. Lascia il cavo collegato durante l\u2019installazione.",
      "confirm": "Prima di confermare verifica il modello e l\u2019opzione di cancellazione. Con i componenti selezionati, \xABNo\xBB mantiene la scelta e \xABS\xEC\xBB seleziona l\u2019installazione completa con cancellazione. Se la memoria \xE8 vuota o viene riconosciuta la demo Waveshare V2, l\u2019installazione completa \xE8 preselezionata. Conferma solo per eliminare tutti i dati. Annulla per interrompere prima della scrittura.",
      "finish": "Lascia collegato il cavo fino al termine. Riavvia se necessario, verifica la lingua e collega l\u2019app per regolare l\u2019ora. Se la porta non appare, prova un altro cavo o un\u2019altra porta USB.",
      "update": "Bluetooth serve per aggiornare un dispositivo gi\xE0 configurato. Scegli l\u2019aggiornamento e lo Smart Rosary corretto, poi autorizza l\u2019accesso sullo schermo. I pacchetti completi si installano solo tramite USB. Tutti gli sfondi vengono sostituiti, anche quelli personali. Invia singole immagini come PMK D\xFCsseldorf tramite Bluetooth dalla dashboard o dall\u2019app Smart Rosary. Se il trasferimento del firmware via Bluetooth non riesce, riprova. La versione attuale resta attiva fino al trasferimento completo e alla verifica della nuova versione.",
      "firstUSB": "\xABInstallazione guidata\xBB ti accompagna fino al riepilogo. \xABSo come fare\xBB mostra tutte le opzioni su una pagina. Usa Chrome o Edge su un computer con un cavo dati USB. Salva prima i dati. Per un dispositivo nuovo \xE8 disponibile solo USB. L\u2019installazione completa e la cancellazione di tutti i dati sono preselezionate. La cancellazione di tutti i dati richiede una conferma separata. Collega il dispositivo al computer con un cavo USB dati. Usa Chrome o Edge e chiudi gli altri programmi che utilizzano la porta.",
      "components": "Per gli aggiornamenti, \xABSolo elementi selezionati\xBB include inizialmente tutti gli elementi disponibili. Deseleziona quelli da conservare."
    }
  };
  function initialTransport(newDevice, hash) {
    return newDevice || hash === "#usbBox" || hash === "#installation" ? "USB" : "Bluetooth";
  }
  function installation(language, id, name, newDevice = false) {
    const t2 = instructions[language] ?? instructions.en;
    const rectangular = id.startsWith("esp32-s3-touch-amoled-1-8-");
    const audio = id !== "esp32-c3-01";
    return {
      title: t2.title,
      port: { title: t2.portTitle, pick: t2.portPick, check: t2.portCheck },
      battery: rectangular ? { label: t2.battery, href: "https://www.youtube.com/watch?v=QyjqcGFo9sU" } : null,
      voice: audio && !newDevice ? { example: t2.example, update: t2.voiceUpdate, action: t2.voiceAction } : null,
      steps: [
        newDevice ? t2.firstUSB : t2.prepare,
        t2.select + " " + name + ". " + (rectangular ? t2.rect : t2.round),
        newDevice ? t2.language : t2.components + " " + t2.language,
        audio ? t2.voice + " " + t2.example : t2.silent,
        t2.wallpapers,
        t2.intentions,
        t2.write,
        t2.portPick + " Windows (COM3), macOS (cu.usbmodem\u2026), Linux (/dev/ttyACM0, /dev/ttyUSB0). " + t2.portCheck,
        t2.confirm,
        t2.finish
      ],
      update: newDevice ? "" : t2.update + " " + t2.schedule
    };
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
    let usbOnly = false;
    function select(mode) {
      if (usbOnly && mode === "Bluetooth") return;
      buttons.forEach((button, id) => button.setAttribute("aria-pressed", String(mode === id)));
      grid?.setAttribute("data-transport", mode);
    }
    for (const id of ["USB", "Bluetooth"]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = id;
      button.addEventListener("click", () => select(id));
      buttons.set(id, button);
      nav.append(button);
    }
    document.getElementById("openUsbWallpapers")?.addEventListener("click", () => {
      select("USB");
      const wallpaper = document.querySelector('#usbChoices input[value="wallpaper"]');
      if (document.querySelector("#usbMode")?.value === "partial" && !wallpaper?.checked) wallpaper?.click();
      document.getElementById("wallpaperUsb")?.focus({ preventScroll: true });
    });
    const skillTab = skillDownloads();
    nav.append(skillTab);
    grid.before(nav);
    function requestedTransport(newDevice) {
      const target = document.getElementById(location.hash.slice(1));
      return initialTransport(newDevice, target?.closest("#usbBox") ? "#usbBox" : location.hash);
    }
    select(requestedTransport(false));
    const start = document.querySelector("#deviceStart");
    const scope = document.querySelector("#usbMode");
    const main = start?.closest("main");
    const back = document.querySelector("#startBack");
    if (main && scope && back) {
      nav.prepend(back);
      const wizard = setupWizard(main);
      const progress = document.getElementById("globalProg");
      if (progress) {
        const updateBack = () => {
          back.disabled = progress.classList.contains("is-active");
        };
        new MutationObserver(updateBack).observe(progress, { attributes: true, attributeFilter: ["class"] });
        updateBack();
      }
      back.addEventListener("click", () => {
        if (progress?.classList.contains("is-active")) return;
        wizard.clear();
        const previous = usbOnly ? "full" : "partial";
        main.setAttribute("data-choosing", "");
        main.removeAttribute("data-new-device");
        usbOnly = false;
        const url = new URL(location.href);
        url.searchParams.delete("setup");
        url.hash = "";
        history.replaceState(history.state, "", url);
        scope.value = "partial";
        scope.dispatchEvent(new Event("change"));
        main.querySelector('[data-install="' + previous + '"]')?.focus({ preventScroll: true });
        start?.scrollIntoView({ block: "center" });
      });
      for (const option of main.querySelectorAll("[data-install]")) {
        option.addEventListener("click", () => {
          if (!main.hasAttribute("data-choosing")) return;
          const full = option.dataset.install === "full";
          usbOnly = full;
          main.toggleAttribute("data-new-device", full);
          const wireless = buttons.get("Bluetooth");
          if (full) wireless.remove();
          else nav.insertBefore(wireless, skillTab);
          scope.value = full ? "full" : "partial";
          scope.dispatchEvent(new Event("change"));
          const transport = requestedTransport(full);
          select(transport);
          main.removeAttribute("data-choosing");
          if (full && location.hash.startsWith("#ota")) history.replaceState(null, "", "#usbBox");
          if (full) {
            wizard.open();
            return;
          }
          const anchor = document.getElementById(location.hash.slice(1));
          if (anchor?.getClientRects().length) anchor.scrollIntoView({ block: "start" });
          const focus = location.hash === "#installation" ? document.querySelector("#installation summary") : transport === "Bluetooth" ? buttons.get("Bluetooth") : document.getElementById("firmwareHardware");
          focus?.focus({ preventScroll: true });
        });
      }
      const setup = new URLSearchParams(location.search).get("setup");
      if (setup === "android") {
        main.querySelector('[data-install="full"]')?.click();
        document.getElementById("androidSetup")?.click();
      } else if (setup === "existing") {
        main.querySelector('[data-install="partial"]')?.click();
      }
    }
    document.getElementById("installation")?.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement && event.target.hash === "#otaAudioBox") {
        select("Bluetooth");
      }
    });
    addEventListener("hashchange", () => {
      if (["#usbBox", "#installation"].includes(location.hash)) select("USB");
      else if (location.hash.startsWith("#ota")) select("Bluetooth");
      if (!usbOnly && location.hash === "#otaAudioBox") document.getElementById("otaAudioBox")?.scrollIntoView();
    });
  }
  addEventListener("DOMContentLoaded", () => {
    enableTheme();
    installationTabs();
    setupGuide();
  });
  var clockLabels = {
    "en": "Clock and history",
    "de": "Uhrzeit und Verlauf",
    "pl": "Zegar i historia",
    "fr": "Horloge et historique",
    "es": "Reloj e historial",
    "pt": "Rel\xF3gio e hist\xF3rico",
    "it": "Orologio e cronologia"
  };
  function setupGuide() {
    const guide = document.querySelector("#installation");
    const hardware = document.querySelector("#firmwareHardware");
    const device = new URLSearchParams(location.search).get("device");
    const index = Array.from(hardware.options).findIndex((option) => option.value === device);
    if (index >= 0 && index !== hardware.selectedIndex) {
      hardware.selectedIndex = index;
      hardware.dispatchEvent(new Event("change"));
    }
    function showGuide() {
      if (location.hash === "#installation") guide.open = true;
    }
    function render() {
      const lang = document.documentElement.lang;
      const id = hardware.value;
      const name = hardware.selectedOptions[0].text;
      const info = installation(lang, id, name, !!guide.closest("[data-new-device]"));
      document.getElementById("portTitle").textContent = info.port.title;
      document.getElementById("portPick").textContent = info.port.pick;
      document.getElementById("portCheck").textContent = info.port.check;
      guide.querySelector("summary span").textContent = info.title;
      guide.querySelector("small").textContent = name.replace("Waveshare 1.8", "Waveshare ESP32-S3 Touch AMOLED 1.8");
      guide.querySelector("ol").replaceChildren(...info.steps.map((step) => {
        const li = document.createElement("li");
        li.textContent = step;
        return li;
      }));
      if (info.battery) {
        const first = document.createElement("li");
        const video = document.createElement("a");
        video.href = info.battery.href;
        video.textContent = info.battery.label + " \u2197";
        video.target = "_blank";
        video.rel = "noopener noreferrer";
        first.append(video);
        if (guide.closest("[data-new-device]")) {
          const android = document.createElement("a");
          android.href = "?setup=android&lang=" + encodeURIComponent(lang);
          android.textContent = document.getElementById("androidSetup").querySelector("strong").textContent;
          first.append(" \xB7 ", android);
        }
        guide.querySelector("ol").prepend(first);
      }
      const update = guide.querySelector("p");
      update.hidden = !info.update;
      update.textContent = info.update;
      if (info.voice) {
        const audio = document.createElement("a");
        audio.href = "#otaAudioBox";
        audio.textContent = info.voice.action + " \u2193";
        update.append(document.createElement("br"), info.voice.update, document.createElement("br"), audio);
      }
      const link = guide.querySelector(":scope > a");
      link.textContent = (clockLabels[lang] ?? clockLabels.en) + " \u2197";
      const target = new URL(link.href);
      target.searchParams.set("device", id);
      target.searchParams.set("lang", lang);
      link.href = target.href;
    }
    document.querySelector("#usbMode")?.addEventListener("change", render);
    hardware.addEventListener("change", render);
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    addEventListener("hashchange", showGuide);
    render();
    showGuide();
  }
})();
