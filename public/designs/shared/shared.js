/*!
 * Shared behaviour for the static design pages (/designs/...) and the versions hub (/versions/...).
 * Vanilla, no dependencies, safe with <script defer>, safe to load or run twice.
 *
 *   [data-theme-toggle]  button that flips html[data-theme] (light | dark) and stores it in "cn:design-theme"
 *   [data-version-menu]  placeholder that receives the "Versions" disclosure with the six site versions
 *   [data-lang-switch]   link that receives the URL of this same page in the other language
 *
 * Reads from <html>: lang ("en" | "es"), data-design ("editorial" | "mission-control" | "producto" | "versions"),
 * data-native-theme ("light" | "dark" | "auto"), data-theme (set before first paint by the inline head snippet).
 */
(function () {
  "use strict";
  if (window.__cnDesignShared) {
    window.__cnDesignShared.init();
    return;
  }

  var STORAGE_KEY = "cn:design-theme";
  var root = document.documentElement;
  var ES = (root.getAttribute("lang") || "en").toLowerCase().indexOf("es") === 0;
  var DESIGN = root.getAttribute("data-design") || "";
  var uid = 0;

  var T = ES
    ? {
        versions: "Versiones",
        heading: "Versiones de esta web",
        all: "Todas las versiones",
        current: "Estás aquí",
        dark: "Tema oscuro",
        toLight: "Cambiar a tema claro",
        toDark: "Cambiar a tema oscuro",
        otherLang: "English",
      }
    : {
        versions: "Versions",
        heading: "Versions of this site",
        all: "All versions",
        current: "You are here",
        dark: "Dark theme",
        toLight: "Switch to light theme",
        toDark: "Switch to dark theme",
        otherLang: "Español",
      };

  /* The six versions. `id` matches html[data-design] for the three static designs. */
  var VERSIONS = [
    {
      id: "current",
      name: "Mission Control",
      tag: ES ? "Actual" : "Current",
      en: "/?v=new",
      es: "/es/?v=new",
    },
    {
      id: "editorial",
      name: "Editorial",
      tag: ES ? "Nuevo" : "New",
      en: "/designs/editorial/index.html",
      es: "/designs/editorial/es/index.html",
    },
    {
      id: "mission-control",
      name: "Mission Control 2.0",
      tag: ES ? "Nuevo" : "New",
      en: "/designs/mission-control/index.html",
      es: "/designs/mission-control/es/index.html",
    },
    {
      id: "producto",
      name: "Producto",
      tag: ES ? "Nuevo" : "New",
      en: "/designs/producto/index.html",
      es: "/designs/producto/es/index.html",
    },
    {
      id: "previous",
      name: ES ? "Versión anterior" : "Previous",
      tag: "2026",
      en: "/v2/index.html",
      es: "/v2/es/index.html",
    },
    {
      id: "legacy",
      name: "2024",
      tag: "2024",
      en: "/?v=legacy",
      es: "/es/?v=legacy",
    },
  ];
  var HUB = { en: "/versions/index.html", es: "/versions/es/index.html" };

  /* ---------------------------------------------------------------- theme */

  function nativeTheme() {
    var n = root.getAttribute("data-native-theme");
    if (n === "light" || n === "dark") return n;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function storedTheme() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      return v === "light" || v === "dark" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function currentTheme() {
    var v = root.getAttribute("data-theme");
    return v === "light" || v === "dark" ? v : storedTheme() || nativeTheme();
  }

  var SUN =
    '<svg class="cn-tt__icon cn-tt__icon--sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  var MOON =
    '<svg class="cn-tt__icon cn-tt__icon--moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.2A8.5 8.5 0 0 1 9.8 3.8a8.5 8.5 0 1 0 10.4 10.4z"/></svg>';

  function paintToggles() {
    var dark = currentTheme() === "dark";
    var action = dark ? T.toLight : T.toDark;
    var list = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      /* A stable name ("Dark theme") plus aria-pressed: the state changes, the name does not. */
      el.setAttribute("aria-pressed", dark ? "true" : "false");
      el.setAttribute("aria-label", T.dark);
      el.setAttribute("title", action);
      var label = el.querySelector("[data-theme-label]");
      if (label) label.textContent = action;
    }
  }

  function applyTheme(theme, save) {
    if (theme !== "light" && theme !== "dark") return;
    root.setAttribute("data-theme", theme);
    if (save) {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme);
      } catch (e) {
        /* private mode: the choice lasts for this page only */
      }
    }
    paintToggles();
    try {
      document.dispatchEvent(new CustomEvent("cn:themechange", { detail: { theme: theme } }));
    } catch (e) {
      /* very old browser: no event */
    }
  }

  function initToggles() {
    if (!root.getAttribute("data-theme")) root.setAttribute("data-theme", currentTheme());
    var list = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.getAttribute("data-cn-ready") === "1") continue;
      el.setAttribute("data-cn-ready", "1");
      if (el.tagName === "BUTTON" && !el.getAttribute("type")) el.setAttribute("type", "button");
      if (!el.firstElementChild && !el.textContent.replace(/\s+/g, "")) {
        el.classList.add("cn-tt");
        el.innerHTML = SUN + MOON;
      }
      el.addEventListener("click", function () {
        applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
      });
    }
    paintToggles();
  }

  /* ----------------------------------------------------------- language */

  function otherLangUrl() {
    var toEs = !ES;
    var base;
    if (DESIGN === "versions") base = toEs ? HUB.es : HUB.en;
    else if (DESIGN === "editorial" || DESIGN === "mission-control" || DESIGN === "producto")
      base = "/designs/" + DESIGN + (toEs ? "/es/index.html" : "/index.html");
    else base = toEs ? "/es/" : "/";
    return base;
  }

  function initLangLinks() {
    var list = document.querySelectorAll("[data-lang-switch]");
    var other = ES ? "en" : "es";
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      el.setAttribute("href", otherLangUrl() + (window.location.hash || ""));
      el.setAttribute("hreflang", other);
      el.setAttribute("lang", other);
      if (!el.textContent.replace(/\s+/g, "") && !el.firstElementChild) el.textContent = T.otherLang;
    }
  }

  /* -------------------------------------------------------- version menu */

  var openMenus = [];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function closeMenu(menu, focusButton) {
    var btn = menu.querySelector(".cn-vm__btn");
    var panel = menu.querySelector(".cn-vm__panel");
    if (!btn || !panel || panel.hidden) return;
    panel.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    menu.removeAttribute("data-open");
    var at = openMenus.indexOf(menu);
    if (at > -1) openMenus.splice(at, 1);
    if (focusButton) btn.focus();
  }

  function openMenu(menu) {
    var btn = menu.querySelector(".cn-vm__btn");
    var panel = menu.querySelector(".cn-vm__panel");
    if (!btn || !panel) return;
    for (var i = openMenus.length - 1; i >= 0; i--) if (openMenus[i] !== menu) closeMenu(openMenus[i], false);
    panel.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    menu.setAttribute("data-open", "");
    if (openMenus.indexOf(menu) === -1) openMenus.push(menu);
    /* Keep the panel inside the viewport: flip the side and the direction when it would overflow. */
    menu.removeAttribute("data-flip-x");
    menu.removeAttribute("data-flip-y");
    var r = panel.getBoundingClientRect();
    var vw = root.clientWidth;
    var vh = window.innerHeight;
    if (r.left < 8 || r.right > vw - 8) menu.setAttribute("data-flip-x", "");
    if (r.bottom > vh - 8 && btn.getBoundingClientRect().top > r.height + 16) menu.setAttribute("data-flip-y", "");
    else if (r.top < 8) menu.setAttribute("data-flip-y", "");
  }

  function renderMenu(menu) {
    if (menu.getAttribute("data-cn-ready") === "1") return;
    menu.setAttribute("data-cn-ready", "1");
    menu.classList.add("cn-vm");
    var id = "cn-vm-" + ++uid;
    var lang = ES ? "es" : "en";
    var items = "";
    for (var i = 0; i < VERSIONS.length; i++) {
      var v = VERSIONS[i];
      var here = v.id === DESIGN;
      items +=
        '<li><a class="cn-vm__link" href="' +
        esc(v[lang]) +
        '"' +
        (here ? ' aria-current="page"' : "") +
        '><span class="cn-vm__name">' +
        esc(v.name) +
        "</span>" +
        '<span class="cn-vm__tag">' +
        esc(here ? T.current : v.tag) +
        "</span></a></li>";
    }
    var hubHere = DESIGN === "versions";
    menu.innerHTML =
      '<button type="button" class="cn-vm__btn" aria-expanded="false" aria-controls="' +
      id +
      '">' +
      '<svg class="cn-vm__icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M10 2.8 17 6.4l-7 3.6-7-3.6z"/><path d="m3 10 7 3.6 7-3.6M3 13.6l7 3.6 7-3.6" stroke-linecap="round"/></svg>' +
      '<span class="cn-vm__label">' +
      esc(T.versions) +
      "</span>" +
      '<svg class="cn-vm__chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 4.5 3.5 3.5 3.5-3.5"/></svg>' +
      "</button>" +
      '<div class="cn-vm__panel" id="' +
      id +
      '" hidden>' +
      '<p class="cn-vm__heading">' +
      esc(T.heading) +
      "</p>" +
      '<ul class="cn-vm__list">' +
      items +
      "</ul>" +
      '<a class="cn-vm__all" href="' +
      esc(HUB[lang]) +
      '"' +
      (hubHere ? ' aria-current="page"' : "") +
      ">" +
      esc(T.all) +
      ' <span aria-hidden="true">&rarr;</span></a>' +
      "</div>";

    var btn = menu.querySelector(".cn-vm__btn");
    btn.addEventListener("click", function () {
      if (btn.getAttribute("aria-expanded") === "true") closeMenu(menu, false);
      else openMenu(menu);
    });
    menu.addEventListener("keydown", function (e) {
      var key = e.key;
      if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Home" && key !== "End") return;
      var links = menu.querySelectorAll(".cn-vm__panel a");
      if (!links.length) return;
      var panel = menu.querySelector(".cn-vm__panel");
      if (panel.hidden) {
        if (document.activeElement !== btn || (key !== "ArrowDown" && key !== "ArrowUp")) return;
        openMenu(menu);
      }
      e.preventDefault();
      var at = Array.prototype.indexOf.call(links, document.activeElement);
      var next;
      if (key === "Home") next = 0;
      else if (key === "End") next = links.length - 1;
      else if (key === "ArrowDown") next = at < 0 ? 0 : (at + 1) % links.length;
      else next = at < 0 ? links.length - 1 : (at - 1 + links.length) % links.length;
      links[next].focus();
    });
    /* Tabbing out of the menu closes it. */
    menu.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !menu.contains(e.relatedTarget)) closeMenu(menu, false);
    });
  }

  function initMenus() {
    var list = document.querySelectorAll("[data-version-menu]");
    for (var i = 0; i < list.length; i++) renderMenu(list[i]);
  }

  /* ------------------------------------------------------------- global */

  var bound = false;
  function bindGlobal() {
    if (bound) return;
    bound = true;
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" && e.key !== "Esc") return;
      if (!openMenus.length) return;
      var menu = openMenus[openMenus.length - 1];
      closeMenu(menu, menu.contains(document.activeElement));
      for (var i = openMenus.length - 1; i >= 0; i--) closeMenu(openMenus[i], false);
    });
    document.addEventListener("pointerdown", function (e) {
      for (var i = openMenus.length - 1; i >= 0; i--) if (!openMenus[i].contains(e.target)) closeMenu(openMenus[i], false);
    });
    /* Another tab changed the theme: follow it. */
    window.addEventListener("storage", function (e) {
      if (e.key === STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) applyTheme(e.newValue, false);
    });
    /* Back/forward cache: the stored theme may have changed while the page was frozen. */
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      var s = storedTheme();
      if (s && s !== root.getAttribute("data-theme")) applyTheme(s, false);
      for (var i = openMenus.length - 1; i >= 0; i--) closeMenu(openMenus[i], false);
    });
  }

  function init() {
    initToggles();
    initLangLinks();
    initMenus();
    bindGlobal();
  }

  window.__cnDesignShared = {
    init: init,
    setTheme: function (theme) {
      applyTheme(theme, true);
    },
    getTheme: currentTheme,
    versions: VERSIONS,
    hub: HUB,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
