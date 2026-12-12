/* Vault AI — views: auth, shell, vault list, entry sheet */
window.VA = window.VA || {};
VA.Views = {};

VA.Views.welcome = function () {
  return '<div class="screen"><div class="hero">' +
    '<div class="logo">' + VA.icon("shield") + "</div>" +
    "<h1>" + VA.esc(VA.t("appName")) + "</h1>" +
    '<p class="lead">' + VA.esc(VA.t("welcome.lead")) + "</p>" +
    '<div class="feature"><span class="dot">' + VA.icon("lock") + "</span><div><b>" + VA.esc(VA.t("welcome.f1t")) + "</b><span>" + VA.esc(VA.t("welcome.f1s")) + "</span></div></div>" +
    '<div class="feature"><span class="dot">' + VA.icon("wand") + "</span><div><b>" + VA.esc(VA.t("welcome.f2t")) + "</b><span>" + VA.esc(VA.t("welcome.f2s")) + "</span></div></div>" +
    '<div class="feature"><span class="dot">' + VA.icon("shieldCheck") + "</span><div><b>" + VA.esc(VA.t("welcome.f3t")) + "</b><span>" + VA.esc(VA.t("welcome.f3s")) + "</span></div></div>" +
    '<div class="feature"><span class="dot">' + VA.icon("wifiOff") + "</span><div><b>" + VA.esc(VA.t("welcome.f4t")) + "</b><span>" + VA.esc(VA.t("welcome.f4s")) + "</span></div></div>" +
    '<div style="height:18px"></div>' +
    '<button class="btn btn-primary" data-action="go-setup">' + VA.esc(VA.t("welcome.create")) + "</button>" +
    '<div style="height:10px"></div>' +
    '<button class="btn btn-ghost" data-action="go-unlock">' + VA.esc(VA.t("welcome.have")) + "</button>" +
    '<div style="height:8px"></div>' +
    VA.Views.langThemeRow() +
    "</div></div>";
};

VA.Views.langThemeRow = function () {
  return '<div class="btn-row" style="margin-top:6px">' +
    '<button class="btn btn-sm" data-action="toggle-lang">' + VA.icon("globe") + " " +
    VA.esc(VA.state.lang === "ar" ? "English" : "العربية") + "</button>" +
    '<button class="btn btn-sm" data-action="toggle-theme">' +
    VA.icon(VA.state.theme === "dark" ? "sun" : "moon") + " " +
    VA.esc(VA.t(VA.state.theme === "dark" ? "set.light" : "set.dark")) + "</button></div>";
};

VA.Views.setup = function () {
  return '<div class="screen"><div class="auth">' +
    '<div class="logo">' + VA.icon("key") + "</div>" +
    "<h2>" + VA.esc(VA.t("setup.title")) + "</h2>" +
    "<p>" + VA.esc(VA.t("setup.lead")) + "</p>" +
    '<div class="field"><label for="mp1">' + VA.esc(VA.t("setup.pw")) + "</label>" +
    '<div class="input-wrap"><input id="mp1" type="password" autocomplete="new-password" placeholder="' + VA.esc(VA.t("setup.ph")) + '">' +
    '<span class="suffix"><button class="icon-btn" data-action="toggle-pw" data-target="mp1" aria-label="show">' + VA.icon("eye") + "</button></span></div>" +
    '<div id="mp1-meter">' + VA.UI.meter(0, 0) + "</div></div>" +
    '<div class="field"><label for="mp2">' + VA.esc(VA.t("setup.pw2")) + "</label>" +
    '<div class="input-wrap"><input id="mp2" type="password" autocomplete="new-password" placeholder="' + VA.esc(VA.t("setup.ph2")) + '">' +
    '<span class="suffix"><button class="icon-btn" data-action="toggle-pw" data-target="mp2" aria-label="show">' + VA.icon("eye") + "</button></span></div></div>" +
    '<div id="setup-error" class="small" style="color:var(--danger);margin-top:10px;min-height:18px"></div>' +
    '<div class="banner warn" style="margin-top:6px">' + VA.icon("alert") + "<div>" + VA.esc(VA.t("setup.warning")) + "</div></div>" +
    '<div style="height:14px"></div>' +
    '<button class="btn btn-primary" id="setup-btn" data-action="create-vault">' + VA.esc(VA.t("setup.create")) + "</button>" +
    '<div style="height:10px"></div>' +
    '<button class="btn btn-ghost" data-action="go-welcome">' + VA.esc(VA.t("common.back")) + "</button>" +
    "</div></div>";
};

VA.Views.unlock = function () {
  return '<div class="screen"><div class="auth">' +
    '<div class="logo">' + VA.icon("lock") + "</div>" +
    "<h2>" + VA.esc(VA.t("auth.unlockTitle")) + "</h2>" +
    "<p>" + VA.esc(VA.t("auth.unlockLead")) + "</p>" +
    '<div class="field"><label for="up1">' + VA.esc(VA.t("setup.pw")) + "</label>" +
    '<div class="input-wrap"><input id="up1" type="password" autocomplete="current-password" placeholder="' + VA.esc(VA.t("setup.ph")) + '">' +
    '<span class="suffix"><button class="icon-btn" data-action="toggle-pw" data-target="up1" aria-label="show">' + VA.icon("eye") + "</button></span></div></div>" +
    '<div id="unlock-error" class="small" style="color:var(--danger);margin-top:10px;min-height:18px"></div>' +
    '<button class="btn btn-primary" id="unlock-btn" data-action="unlock">' + VA.esc(VA.t("auth.unlock")) + "</button>" +
    '<div style="height:16px"></div>' +
    '<button class="btn btn-ghost btn-sm" data-action="wipe-ask" style="color:var(--muted)">' + VA.esc(VA.t("auth.forgot")) + "</button>" +
    '<div style="height:6px"></div>' + VA.Views.langThemeRow() +
    "</div></div>";
};

VA.Views.shell = function (title, body, opts) {
  opts = opts || {};
  var tabs = [
    ["vault", "lock", "nav.vault"],
    ["generator", "wand", "nav.generator"],
    ["security", "shieldCheck", "nav.security"],
    ["settings", "settings", "nav.settings"]
  ];
  return '<div class="screen">' +
    '<header class="topbar"><h1>' + VA.esc(title) + "</h1><div class=\"spacer\"></div>" +
    (VA.state.route === "vault" ? '<button class="icon-btn" data-action="lock" aria-label="lock">' + VA.icon("lock") + "</button>" : "") +
    "</header>" +
    '<main class="content" id="content">' + body + "</main>" +
    (opts.hideTabs ? "" :
      '<nav class="tabbar">' + tabs.map(function (t) {
        return '<button data-action="tab" data-tab="' + t[0] + '" class="' + (VA.state.route === t[0] ? "active" : "") + '">' +
          VA.icon(t[1]) + "<span>" + VA.esc(VA.t(t[2])) + "</span></button>";
      }).join("") + "</nav>") +
    "</div>";
};

VA.Views.vault = function () {
  var s = VA.state;
  var body =
    '<div class="search">' + VA.icon("search") +
    '<input id="search" type="text" inputmode="search" placeholder="' + VA.esc(VA.t("vault.search")) + '" value="' + VA.esc(s.search) + '" autocomplete="off" spellcheck="false"></div>' +
    '<div id="list-wrap">' + VA.Views.listHTML() + "</div>" +
    '<button class="fab" data-action="new-entry" aria-label="' + VA.esc(VA.t("vault.add")) + '">' + VA.icon("plus") + "</button>";
  return VA.Views.shell(VA.t("vault.title"), body);
};

VA.Views.listHTML = function () {
  var s = VA.state;
  var entries = (s.entries || []).slice().sort(function (a, b) {
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });
  var q = (s.search || "").trim().toLowerCase();
  if (q) {
    entries = entries.filter(function (e) {
      return (e.title || "").toLowerCase().indexOf(q) !== -1 ||
        (e.username || "").toLowerCase().indexOf(q) !== -1 ||
        (e.url || "").toLowerCase().indexOf(q) !== -1;
    });
  }
  if (!entries.length) {
    var empty = (s.entries && s.entries.length)
      ? '<div class="empty">' + VA.icon("search") + "<div>" + VA.esc(VA.t("vault.noResults")) + "</div></div>"
      : '<div class="empty">' + VA.icon("key") + "<div><b>" + VA.esc(VA.t("vault.empty")) + "</b><br><span class=\"small\">" + VA.esc(VA.t("vault.emptyHint")) + "</span></div></div>";
    return empty;
  }
  var an = VA.analyze(s.entries);
  var weakIds = {}, reuseIds = {};
  an.weak.forEach(function (w) { weakIds[w.entry.id] = 1; });
  an.reused.forEach(function (r) { reuseIds[r.entry.id] = 1; });
  return entries.map(function (e) {
    var badge = null;
    if (weakIds[e.id]) badge = { cls: "bad", text: VA.t("sec.weakShort") };
    else if (reuseIds[e.id]) badge = { cls: "warn", text: VA.t("sec.reusedShort") };
    return VA.UI.entryRow(e, badge);
  }).join("");
};

/* ---------------- entry sheet ---------------- */

VA.Views.entrySheet = function (entry) {
  var e = entry || {};
  var isNew = !entry;
  var pw = e.password || "";
  var st = VA.strength(pw);
  return '<div class="sheet-head"><h3>' + VA.esc(VA.t(isNew ? "entry.new" : "entry.edit")) + "</h3>" +
    '<div class="spacer" style="flex:1"></div>' +
    '<button class="icon-btn" data-action="close-sheet" aria-label="close">' + VA.icon("x") + "</button></div>" +
    '<div class="sheet-body">' +
    '<div class="field"><label for="f-title">' + VA.esc(VA.t("entry.title")) + "</label>" +
    '<input id="f-title" type="text" autocomplete="off" placeholder="' + VA.esc(VA.t("entry.titlePh")) + '" value="' + VA.esc(e.title || "") + '"></div>' +
    '<div class="field"><label for="f-username">' + VA.esc(VA.t("entry.username")) + "</label>" +
    '<div class="input-wrap"><input id="f-username" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="' + VA.esc(VA.t("entry.userPh")) + '" value="' + VA.esc(e.username || "") + '">' +
    '<span class="suffix"><button class="icon-btn" data-action="copy-field" data-field="f-username" aria-label="copy">' + VA.icon("copy") + "</button></span></div></div>" +
    '<div class="field"><label for="f-password">' + VA.esc(VA.t("entry.password")) + "</label>" +
    '<div class="input-wrap"><input id="f-password" type="password" autocomplete="new-password" autocapitalize="none" spellcheck="false" placeholder="' + VA.esc(VA.t("entry.pwPh")) + '" value="' + VA.esc(pw) + '">' +
    '<span class="suffix">' +
    '<button class="icon-btn" data-action="toggle-pw" data-target="f-password" aria-label="show">' + VA.icon("eye") + "</button>" +
    '<button class="icon-btn" data-action="copy-field" data-field="f-password" aria-label="copy">' + VA.icon("copy") + "</button>" +
    "</span></div>" +
    '<div id="entry-meter">' + VA.UI.meter(st.score, st.bits) + "</div>" +
    '<button class="btn btn-sm" data-action="gen-into-entry" style="margin-top:10px">' + VA.icon("wand") + " " + VA.esc(VA.t("entry.generate")) + "</button></div>" +
    '<div class="field"><label for="f-url">' + VA.esc(VA.t("entry.url")) + "</label>" +
    '<input id="f-url" type="url" autocomplete="off" autocapitalize="none" spellcheck="false" inputmode="url" placeholder="' + VA.esc(VA.t("entry.urlPh")) + '" value="' + VA.esc(e.url || "") + '"></div>' +
    '<div class="field"><label for="f-notes">' + VA.esc(VA.t("entry.notes")) + "</label>" +
    '<textarea id="f-notes" placeholder="' + VA.esc(VA.t("entry.notesPh")) + '">' + VA.esc(e.notes || "") + "</textarea></div>" +
    '<div id="entry-error" class="small" style="color:var(--danger);min-height:18px;margin-top:8px"></div>' +
    (isNew || !e.url ? "" : '<a class="btn btn-ghost btn-sm" style="width:100%;margin-top:4px" href="' + VA.esc(VA.Views.safeUrl(e.url)) + '" target="_blank" rel="noopener noreferrer">' + VA.icon("external") + " " + VA.esc(VA.t("entry.open")) + "</a>") +
    "</div>" +
    '<div class="sheet-foot">' +
    (isNew ? "" : '<button class="btn btn-danger" data-action="delete-entry" data-id="' + VA.esc(e.id) + '">' + VA.esc(VA.t("common.delete")) + "</button>") +
    '<button class="btn btn-primary" data-action="save-entry" data-id="' + VA.esc(e.id || "") + '">' + VA.esc(VA.t("entry.save")) + "</button>" +
    "</div>";
};

VA.Views.safeUrl = function (url) {
  if (!url) return "#";
  if (/^https?:\/\//i.test(url)) return url;
  return "https://" + url;
};

/* ---------------- master password sheet ---------------- */

VA.Views.masterSheet = function () {
  return '<div class="sheet-head"><h3>' + VA.esc(VA.t("set.changeMaster")) + "</h3>" +
    '<div class="spacer" style="flex:1"></div>' +
    '<button class="icon-btn" data-action="close-sheet" aria-label="close">' + VA.icon("x") + "</button></div>" +
    '<div class="sheet-body">' +
    '<div class="field"><label for="m-cur">' + VA.esc(VA.t("master.current")) + "</label>" +
    '<input id="m-cur" type="password" autocomplete="current-password"></div>' +
    '<div class="field"><label for="m-new">' + VA.esc(VA.t("master.new")) + "</label>" +
    '<input id="m-new" type="password" autocomplete="new-password">' +
    '<div id="m-meter">' + VA.UI.meter(0, 0) + "</div></div>" +
    '<div class="field"><label for="m-conf">' + VA.esc(VA.t("master.confirm")) + "</label>" +
    '<input id="m-conf" type="password" autocomplete="new-password"></div>' +
    '<div id="m-error" class="small" style="color:var(--danger);min-height:18px;margin-top:8px"></div>' +
    "</div>" +
    '<div class="sheet-foot"><button class="btn btn-primary" data-action="change-master">' + VA.esc(VA.t("master.save")) + "</button></div>";
};

/* ---------------- dispatcher ---------------- */

VA.Views.render = function () {
  var s = VA.state;
  var html;
  if (s.screen === "welcome") html = VA.Views.welcome();
  else if (s.screen === "setup") html = VA.Views.setup();
  else if (s.screen === "unlock") html = VA.Views.unlock();
  else if (s.route === "generator") html = VA.Views.shell(VA.t("gen.title"), VA.Views.generator());
  else if (s.route === "security") html = VA.Views.shell(VA.t("sec.title"), VA.Views.security());
  else if (s.route === "settings") html = VA.Views.shell(VA.t("set.title"), VA.Views.settings());
  else html = VA.Views.vault();

  var app = document.getElementById("app");
  app.innerHTML = html;
  document.documentElement.setAttribute("dir", s.lang === "ar" ? "rtl" : "ltr");
  document.documentElement.setAttribute("lang", s.lang);
  document.documentElement.setAttribute("data-theme", s.theme);
  var themeMeta = document.querySelector('meta[name="theme-color"]:not([media])');
  if (themeMeta) themeMeta.setAttribute("content", s.theme === "dark" ? "#080b11" : "#f3f5fa");

  var search = document.getElementById("search");
  if (search && s.route === "vault") {
    search.addEventListener("input", function () {
      s.search = search.value;
      var wrap = document.getElementById("list-wrap");
      if (wrap) wrap.innerHTML = VA.Views.listHTML();
    });
  }
  var mp1 = document.getElementById("mp1");
  if (mp1) {
    mp1.addEventListener("input", function () {
      var st = VA.strength(mp1.value);
      var m = document.getElementById("mp1-meter");
      if (m) m.innerHTML = VA.UI.meter(st.score, st.bits);
    });
  }
  var up1 = document.getElementById("up1");
  if (up1) {
    up1.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") VA.App.unlock();
    });
  }
  VA.Views.wireRoute();
};
