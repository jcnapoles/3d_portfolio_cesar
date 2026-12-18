/*!
 * Floating "Versions" menu for the versions of the site that have no header menu of their own:
 * the current site, the 2024 site (same page, ?v=legacy) and the archived previous build (/v2/).
 * The three static designs and the hub use /designs/shared/shared.js instead; this file skips them.
 * Vanilla, no dependencies, carries its own styles, safe to load twice.
 */
(function () {
  "use strict";
  if (window.__cnVersionSwitcher) return;
  window.__cnVersionSwitcher = true;

  var root = document.documentElement;
  if (root.getAttribute("data-design")) return;

  var ES = (root.getAttribute("lang") || "en").toLowerCase().indexOf("es") === 0;
  var V2 = /^\/v2(\/|$)/.test(window.location.pathname);
  var L = ES ? "es" : "en";
  var T = ES
    ? { versions: "Versiones", heading: "Versiones de esta web", all: "Todas las versiones", here: "Estás aquí", neu: "Nuevo", cur: "Actual", prev: "Versión anterior" }
    : { versions: "Versions", heading: "Versions of this site", all: "All versions", here: "You are here", neu: "New", cur: "Current", prev: "Previous" };

  var VERSIONS = [
    { id: "current", name: "Mission Control", tag: T.cur, en: "/?v=new", es: "/es/?v=new" },
    { id: "editorial", name: "Editorial", tag: T.neu, en: "/designs/editorial/index.html", es: "/designs/editorial/es/index.html" },
    { id: "mission-control", name: "Mission Control 2.0", tag: T.neu, en: "/designs/mission-control/index.html", es: "/designs/mission-control/es/index.html" },
    { id: "producto", name: "Producto", tag: T.neu, en: "/designs/producto/index.html", es: "/designs/producto/es/index.html" },
    { id: "previous", name: T.prev, tag: "2026", en: "/v2/index.html", es: "/v2/es/index.html" },
    { id: "legacy", name: "2024", tag: "2024", en: "/?v=legacy", es: "/es/?v=legacy" },
  ];
  var HUB = ES ? "/versions/es/index.html" : "/versions/index.html";

  /* Which version is on screen. The current site and the 2024 site share one page and swap without a reload,
     so this is read from the DOM each time the menu opens: the 2024 site shows its "back to 2026" pill. */
  function here() {
    if (V2) return "previous";
    return document.querySelector(".cn-era-return") ? "legacy" : "current";
  }

  var CSS =
    ".cn-vs{position:fixed;left:16px;bottom:max(16px,env(safe-area-inset-bottom));z-index:2147483000;font:500 14px/1.3 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:left}" +
    "@media (min-width:768px){.cn-vs{left:24px;bottom:24px}}" +
    /* 2024 site: sit above its own return pill. */
    "body:has(.cn-era-return) .cn-vs{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 54px)}" +
    "@media (min-width:640px){body:has(.cn-era-return) .cn-vs{bottom:80px}}" +
    /* Previous build: its old 'go to the current site' pill is replaced by this menu. */
    ".cn-vs--v2{bottom:calc(84px + env(safe-area-inset-bottom))}" +
    "@media (min-width:768px){.cn-vs--v2{bottom:24px}}" +
    "div.fixed.left-4:has(> a.text-gold-hot.rounded-pill){display:none!important}" +
    ".cn-vs__btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:0;padding:0 14px;border:1px solid rgba(244,184,96,.5);border-radius:999px;background:rgba(11,14,24,.94);color:#f7d9a3;font:inherit;cursor:pointer;white-space:nowrap;box-shadow:0 10px 30px -12px rgba(0,0,0,.8);-webkit-tap-highlight-color:transparent}" +
    ".cn-vs__btn:hover,.cn-vs[data-open] .cn-vs__btn{border-color:#f4b860;background:#141a2b}" +
    ".cn-vs__btn:focus-visible,.cn-vs__panel a:focus-visible{outline:2px solid #f4b860;outline-offset:2px}" +
    ".cn-vs__btn svg{flex:none;display:block}" +
    /* Phones: icon only, so it covers as little of the page as possible (the button keeps its aria-label). */
    "@media (max-width:639px){.cn-vs__btn{width:44px;padding:0;justify-content:center}.cn-vs__btn span,.cn-vs__btn .cn-vs__chev{display:none}}" +
    ".cn-vs[data-open] .cn-vs__chev{transform:rotate(180deg)}" +
    ".cn-vs__panel{position:absolute;left:0;bottom:calc(100% + 8px);width:max-content;min-width:264px;max-width:min(320px,calc(100vw - 32px));max-height:calc(100vh - 120px);overflow:auto;padding:8px;border:1px solid #2f3750;border-radius:14px;background:#10141f;color:#f1f3f8;box-shadow:0 18px 48px -16px rgba(0,0,0,.8)}" +
    ".cn-vs__panel[hidden]{display:none}" +
    ".cn-vs__heading{margin:0;padding:6px 10px 8px;color:#a3aabb;font-size:13px;font-weight:500}" +
    ".cn-vs__list{list-style:none;margin:0;padding:0}" +
    ".cn-vs__list li{margin:0;padding:0}" +
    ".cn-vs__link,.cn-vs__all{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px;padding:6px 10px;border-radius:8px;color:#f1f3f8;text-decoration:none;font-weight:500}" +
    ".cn-vs__link:hover,.cn-vs__all:hover{background:rgba(255,255,255,.08);color:#fff;text-decoration:none}" +
    ".cn-vs__tag{color:#a3aabb;font-size:13px;font-weight:400;white-space:nowrap}" +
    ".cn-vs__link[aria-current=page]{box-shadow:inset 2px 0 0 #f4b860;background:rgba(255,255,255,.08)}" +
    ".cn-vs__link[aria-current=page] .cn-vs__tag{color:#f7d9a3}" +
    ".cn-vs__all{margin-top:6px;border-top:1px solid #2f3750;border-radius:0 0 8px 8px;justify-content:flex-start;gap:6px}" +
    "@media print{.cn-vs{display:none}}";

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function build() {
    if (document.querySelector(".cn-vs")) return;
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    var wrap = document.createElement("div");
    wrap.className = "cn-vs" + (V2 ? " cn-vs--v2" : "");
    wrap.innerHTML =
      '<div class="cn-vs__panel" id="cn-vs-panel" hidden><p class="cn-vs__heading">' +
      esc(T.heading) +
      '</p><ul class="cn-vs__list"></ul><a class="cn-vs__all" href="' +
      HUB +
      '">' +
      esc(T.all) +
      ' <span aria-hidden="true">&rarr;</span></a></div>' +
      '<button type="button" class="cn-vs__btn" aria-expanded="false" aria-controls="cn-vs-panel" aria-label="' +
      esc(T.heading) +
      '">' +
      '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M10 2.8 17 6.4l-7 3.6-7-3.6z"/><path d="m3 10 7 3.6 7-3.6M3 13.6l7 3.6 7-3.6" stroke-linecap="round"/></svg>' +
      "<span>" +
      esc(T.versions) +
      "</span>" +
      '<svg class="cn-vs__chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 7.5 3.5-3.5 3.5 3.5"/></svg>' +
      "</button>";
    document.body.appendChild(wrap);

    var btn = wrap.querySelector(".cn-vs__btn");
    var panel = wrap.querySelector(".cn-vs__panel");
    var list = wrap.querySelector(".cn-vs__list");

    function paint() {
      var at = here();
      var html = "";
      for (var i = 0; i < VERSIONS.length; i++) {
        var v = VERSIONS[i];
        var on = v.id === at;
        html +=
          '<li><a class="cn-vs__link" href="' +
          v[L] +
          '"' +
          (on ? ' aria-current="page"' : "") +
          '><span>' +
          esc(v.name) +
          '</span><span class="cn-vs__tag">' +
          esc(on ? T.here : v.tag) +
          "</span></a></li>";
      }
      list.innerHTML = html;
    }
    function close(focus) {
      if (panel.hidden) return;
      panel.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      wrap.removeAttribute("data-open");
      if (focus) btn.focus();
    }
    function open() {
      paint();
      panel.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      wrap.setAttribute("data-open", "");
    }

    btn.addEventListener("click", function () {
      if (panel.hidden) open();
      else close(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" || e.key === "Esc") close(wrap.contains(document.activeElement));
    });
    document.addEventListener("pointerdown", function (e) {
      if (!wrap.contains(e.target)) close(false);
    });
    wrap.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !wrap.contains(e.relatedTarget)) close(false);
    });
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) close(false);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
