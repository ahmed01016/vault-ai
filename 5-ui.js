/* Vault AI — small UI helpers and shared components */
window.VA = window.VA || {};
VA.UI = VA.UI || {};

VA.esc = function (s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
};

var ICONS = {
  lock: '<rect x="4" y="10.5" width="16" height="10.5" rx="3"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><circle cx="12" cy="15.8" r="1.2" fill="currentColor" stroke="none"/>',
  unlock: '<rect x="4" y="10.5" width="16" height="10.5" rx="3"/><path d="M8 10.5V7a4 4 0 0 1 7.5-2"/>',
  shield: '<path d="M12 3.2 5 6v6c0 4.2 2.9 7.3 7 8.8 4.1-1.5 7-4.6 7-8.8V6l-7-2.8Z"/><path d="m9.2 12.2 2 2 3.6-3.9"/>',
  shieldCheck: '<path d="M12 3.2 5 6v6c0 4.2 2.9 7.3 7 8.8 4.1-1.5 7-4.6 7-8.8V6l-7-2.8Z"/><path d="m9 12 2.2 2.2L15.4 10"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8"/><path d="m16.5 4.5 3 3"/><path d="m14 7 2.5 2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6.5A2.5 2.5 0 0 0 4 5.5v6A2.5 2.5 0 0 0 6.5 14"/>',
  eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M4 4l16 16"/><path d="M9.6 5.9A9.6 9.6 0 0 1 12 5.6c6 0 9.5 6.4 9.5 6.4a17 17 0 0 1-2.6 3.4"/><path d="M6.5 8.2A16.6 16.6 0 0 0 2.5 12S6 18.4 12 18.4c1.4 0 2.7-.3 3.8-.9"/><path d="M9.9 10a3 3 0 0 0 4.2 4.2"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-13.7-5.3L3 9"/><path d="M4 13a8 8 0 0 0 13.7 5.3L21 15"/><path d="M3 4v5h5"/><path d="M21 20v-5h-5"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V5.2A1.2 1.2 0 0 1 10.2 4h3.6A1.2 1.2 0 0 1 15 5.2V7"/><path d="M6.5 7 7.4 19a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8L17.5 7"/><path d="M10.5 11v5.5M13.5 11v5.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  wand: '<path d="m4 20 10.5-10.5"/><path d="m14 5.5.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z"/><path d="m18.5 3 .5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5.5-1.2Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
  moon: '<path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.3 2.3 3.5 5.3 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.3-3.5-8.5S9.7 5.8 12 3.5Z"/>',
  download: '<path d="M12 4v10"/><path d="m8 10.5 4 4 4-4"/><path d="M4.5 18.5h15"/>',
  upload: '<path d="M12 15V5"/><path d="m8 8.5 4-4 4 4"/><path d="M4.5 18.5h15"/>',
  alert: '<path d="M12 4.5 3 19.5h18L12 4.5Z"/><path d="M12 10v4"/><circle cx="12" cy="16.8" r=".9" fill="currentColor" stroke="none"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c1-3.6 3.8-5.4 7.2-5.4s6.2 1.8 7.2 5.4"/>',
  wifiOff: '<path d="M2 4l20 20"/><path d="M8.6 13.3a5 5 0 0 1 4-1.1"/><path d="M5 9.6a11 11 0 0 1 4.5-2.2"/><path d="M14.6 7.6A11 11 0 0 1 19 9.6"/><path d="M2.8 6.4A15 15 0 0 1 8 4"/><circle cx="12" cy="18.5" r="1.1" fill="currentColor" stroke="none"/>',
  install: '<rect x="6" y="2.8" width="12" height="18.4" rx="3"/><path d="M11 6.5h2"/><path d="M12 10v5"/><path d="m9.8 13 2.2 2.2 2.2-2.2"/>',
  external: '<path d="M14 4.5h5.5V10"/><path d="M19.5 4.5 11 13"/><path d="M18 14.5v4a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  text: '<path d="M5 6.5h14"/><path d="M5 12h14"/><path d="M5 17.5h9"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".9" fill="currentColor" stroke="none"/>'
};

VA.icon = function (name, cls) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' +
    (cls ? ' class="' + cls + '"' : "") + ' aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
};

VA.UI.meter = function (score, bits) {
  var s = Math.max(1, Math.min(4, score));
  return '<div class="meter" data-score="' + s + '"><i></i><i></i><i></i><i></i></div>' +
    '<div class="meter-label"><span>' + VA.esc(VA.t("str." + score)) + "</span>" +
    (bits ? "<span>" + VA.esc(VA.t("gen.bits", { n: bits })) + "</span>" : "") + "</div>";
};

VA.UI.fmtWhen = function (ts) {
  if (!ts) return "";
  var days = Math.floor((Date.now() - ts) / 86400000);
  if (days <= 0) return VA.t("common.today");
  if (days === 1) return VA.t("common.yesterday");
  if (days < 30) return VA.t("common.daysAgo", { n: days });
  return new Date(ts).toLocaleDateString(VA.state.lang === "ar" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

VA.UI.entryRow = function (e, badge) {
  var initial = (e.title || "?").trim().charAt(0).toUpperCase() || "?";
  var sub = e.username || e.url || "";
  return '<button class="entry" data-action="open-entry" data-id="' + VA.esc(e.id) + '">' +
    '<span class="avatar">' + VA.esc(initial) + "</span>" +
    '<span class="meta"><b class="truncate">' + VA.esc(e.title || "—") + "</b>" +
    '<span class="truncate">' + VA.esc(sub) + "</span></span>" +
    (badge ? '<span class="chip ' + badge.cls + '">' + VA.esc(badge.text) + "</span>" : "") +
    '<span class="chev">' + VA.icon("chevron") + "</span></button>";
};

VA.UI.toast = function (msg) {
  var el = document.getElementById("toast");
  if (!el) return;
  el.innerHTML = VA.icon("check") + "<span>" + VA.esc(msg) + "</span>";
  el.classList.add("in");
  clearTimeout(VA._toastTimer);
  VA._toastTimer = setTimeout(function () {
    el.classList.remove("in");
  }, 2400);
};

/* Bottom sheet plumbing */
VA.UI.openSheet = function (html) {
  var host = document.getElementById("sheet-host");
  host.innerHTML =
    '<div class="sheet-backdrop" data-action="close-sheet"></div>' +
    '<div class="sheet" role="dialog" aria-modal="true"><div class="sheet-grab"></div>' + html + "</div>";
  requestAnimationFrame(function () {
    var b = host.querySelector(".sheet-backdrop");
    var s = host.querySelector(".sheet");
    if (b) b.classList.add("in");
    if (s) s.classList.add("in");
  });
};

VA.UI.closeSheet = function () {
  var host = document.getElementById("sheet-host");
  var b = host.querySelector(".sheet-backdrop");
  var s = host.querySelector(".sheet");
  if (b) b.classList.remove("in");
  if (s) s.classList.remove("in");
  setTimeout(function () {
    host.innerHTML = "";
  }, 220);
  VA.state.sheet = null;
};
