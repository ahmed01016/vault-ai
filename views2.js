/* Vault AI — views: generator, security, settings */
window.VA = window.VA || {};

VA.Views.generator = function () {
  var g = VA.state.gen;
  var val = g.value || "";
  var st = VA.strength(val);
  var out =
    '<div class="gen-out"><code id="gen-out">' + VA.esc(val) + "</code>" +
    '<button class="icon-btn" data-action="gen-copy" aria-label="copy">' + VA.icon("copy") + "</button></div>" +
    '<div id="gen-meter">' + VA.UI.meter(st.score, st.bits) + "</div>" +
    '<div class="btn-row" style="margin-top:14px">' +
    '<button class="btn btn-sm" data-action="gen-regen">' + VA.icon("refresh") + " " + VA.esc(VA.t("gen.regen")) + "</button>" +
    '<button class="btn btn-sm btn-primary" data-action="gen-use">' + VA.icon("plus") + " " + VA.esc(VA.t("gen.use")) + "</button></div>" +
    '<div class="btn-row" style="margin-top:10px">' +
    '<button class="toggle" data-action="gen-mode" data-mode="password" aria-pressed="' + (g.mode === "password") + '"><span>' + VA.esc(VA.t("gen.password")) + "</span><span class=\"sw\"></span></button>" +
    '<button class="toggle" data-action="gen-mode" data-mode="passphrase" aria-pressed="' + (g.mode === "passphrase") + '"><span>' + VA.esc(VA.t("gen.passphrase")) + "</span><span class=\"sw\"></span></button></div>";

  var controls;
  if (g.mode === "password") {
    controls =
      '<div class="card" style="margin-top:14px">' +
      '<div class="row" style="justify-content:space-between"><span class="small" style="font-weight:600">' + VA.esc(VA.t("gen.length")) + "</span>" +
      '<span class="slider-val" id="len-val">' + g.len + "</span></div>" +
      '<div class="slider-row" style="margin-top:10px"><input id="gen-len" type="range" min="8" max="64" step="1" value="' + g.len + '"></div>' +
      '<div class="toggle-grid" style="margin-top:14px">' +
      VA.Views.toggle("gen-upper", "gen.upper", "gen.upper", g.upper) +
      VA.Views.toggle("gen-lower", "gen.lower", "gen.lower", g.lower) +
      VA.Views.toggle("gen-digits", "gen.digits", "gen.digits", g.digits) +
      VA.Views.toggle("gen-symbols", "gen.symbols", "gen.symbols", g.symbols) +
      "</div></div>";
  } else {
    controls =
      '<div class="card" style="margin-top:14px">' +
      '<div class="row" style="justify-content:space-between"><span class="small" style="font-weight:600">' + VA.esc(VA.t("gen.words")) + "</span>" +
      '<span class="slider-val" id="words-val">' + g.words + "</span></div>" +
      '<div class="slider-row" style="margin-top:10px"><input id="gen-words" type="range" min="3" max="8" step="1" value="' + g.words + '"></div>' +
      '<div class="field"><label for="gen-sep">' + VA.esc(VA.t("gen.sep")) + "</label>" +
      '<input id="gen-sep" type="text" maxlength="3" value="' + VA.esc(g.sep) + '"></div>' +
      '<div class="toggle-grid" style="margin-top:6px">' +
      VA.Views.toggle("gen-cap", "gen.cap", "gen.cap", g.cap) +
      VA.Views.toggle("gen-num", "gen.num", "gen.num", g.num) +
      "</div></div>";
  }

  return '<div class="card">' + out + "</div>" + controls +
    '<p class="small muted" style="margin:16px 4px 0">' + VA.esc(VA.t("gen.lead")) + "</p>";
};

VA.Views.toggle = function (id, action, labelKey, on) {
  return '<button class="toggle" id="' + id + '" data-action="' + action + '" aria-pressed="' + !!on + '">' +
    "<span>" + VA.esc(VA.t(labelKey)) + '</span><span class="sw"></span></button>';
};

VA.Views.security = function () {
  var an = VA.analyze(VA.state.entries || []);
  if (!an.total) {
    return '<div class="empty">' + VA.icon("shieldCheck") + "<div>" + VA.esc(VA.t("sec.empty")) + "</div></div>";
  }
  var pct = an.score / 100;
  var C = 2 * Math.PI * 62;
  var color = an.score >= 80 ? "var(--ok)" : an.score >= 55 ? "var(--warn)" : "var(--danger)";
  var ring =
    '<div class="score-ring">' +
    '<svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="62" fill="none" stroke="var(--surface-3)" stroke-width="10"/>' +
    '<circle cx="75" cy="75" r="62" fill="none" stroke="' + color + '" stroke-width="10" stroke-linecap="round" ' +
    'stroke-dasharray="' + (C * pct).toFixed(1) + " " + C.toFixed(1) + '"/></svg>' +
    '<div class="val"><b style="color:' + color + '">' + an.score + "</b><span>" + VA.esc(VA.t("sec.of100")) + "</span></div></div>";

  function issue(kind, icon, title, desc, list) {
    var cls = kind === "bad" ? "bad" : kind === "warn" ? "warn" : "good";
    var chips = (list || []).slice(0, 8).map(function (x) {
      return '<button class="chip ' + (kind === "good" ? "" : cls) + '" data-action="open-entry" data-id="' + VA.esc(x.entry.id) + '">' +
        VA.esc(x.entry.title || "—") + "</button>";
    }).join("");
    return '<div class="issue"><span class="badge ' + cls + '">' + VA.icon(icon) + "</span><div class=\"grow\">" +
      "<b>" + VA.esc(title) + "</b><p>" + VA.esc(desc) + "</p>" +
      (chips ? '<div class="chips">' + chips + "</div>" : "") + "</div></div>";
  }

  var body = '<div class="card" style="padding-top:8px">' + ring +
    '<p class="center small muted" style="margin:2px 0 0">' + VA.esc(an.total === 1 ? VA.t("sec.summary1") : VA.t("sec.summary", { n: an.total })) + "</p></div>";

  body += '<div class="card">';
  if (an.clean) {
    body += issue("good", "check", VA.t("sec.allGood"), VA.t("sec.allGoodDesc"), []);
  } else {
    if (an.weak.length) body += issue("bad", "alert", VA.t("sec.weak") + " · " + an.weak.length, VA.t("sec.weakDesc"), an.weak);
    if (an.reused.length) body += issue("warn", "copy", VA.t("sec.reused") + " · " + an.reused.length, VA.t("sec.reusedDesc"), an.reused);
    if (an.old.length) body += issue("warn", "clock", VA.t("sec.old") + " · " + an.old.length, VA.t("sec.oldDesc"), an.old);
  }
  body += "</div>";

  body += '<div class="section-title">' + VA.esc(VA.t("sec.tips")) + "</div>" +
    '<div class="card"><div class="issue"><span class="badge good">' + VA.icon("key") + '</span><div><b>' + VA.esc(VA.t("sec.tip1")) + "</b></div></div>" +
    '<div class="issue"><span class="badge good">' + VA.icon("text") + '</span><div><b>' + VA.esc(VA.t("sec.tip2")) + "</b></div></div>" +
    '<div class="issue"><span class="badge good">' + VA.icon("refresh") + '</span><div><b>' + VA.esc(VA.t("sec.tip3")) + "</b></div></div>" +
    '<div class="issue"><span class="badge good">' + VA.icon("shield") + '</span><div><b>' + VA.esc(VA.t("sec.tip4")) + "</b></div></div></div>";
  return body;
};

VA.Views.settings = function () {
  var s = VA.state;
  var rows = function (items) { return '<div class="rows">' + items.join("") + "</div>"; };
  function row(action, icon, title, desc, extra, cls) {
    return '<button class="srow ' + (cls || "") + '" data-action="' + action + '">' +
      '<span class="ico">' + VA.icon(icon) + "</span>" +
      '<span class="lbl"><b>' + VA.esc(title) + "</b>" + (desc ? "<span>" + VA.esc(desc) + "</span>" : "") + "</span>" +
      (extra || "") + "</button>";
  }

  var appearance = rows([
    row("toggle-theme", s.theme === "dark" ? "moon" : "sun", VA.t("set.theme"), null,
      '<span class="val">' + VA.esc(VA.t(s.theme === "dark" ? "set.dark" : "set.light")) + "</span>"),
    row("toggle-lang", "globe", VA.t("set.language"), null,
      '<span class="val">' + VA.esc(s.lang === "ar" ? "العربية" : "English") + "</span>")
  ]);

  var autolock = '<div class="rows"><div class="srow" style="cursor:default">' +
    '<span class="ico">' + VA.icon("clock") + "</span>" +
    '<span class="lbl"><b>' + VA.esc(VA.t("set.autolock")) + "</b><span>" + VA.esc(VA.t("set.autolockDesc")) + "</span></span>" +
    '<select id="autolock" style="background:var(--surface-2);border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-size:14px">' +
    [1, 3, 5, 10, 15].map(function (m) {
      return '<option value="' + m + '"' + (s.autolock === m ? " selected" : "") + ">" + VA.esc(VA.t("set.min", { n: m })) + "</option>";
    }).join("") + "</select></div></div>";

  var security = rows([
    row("lock", "lock", VA.t("set.lock"), VA.t("set.lockDesc")),
    row("open-master", "key", VA.t("set.changeMaster"), VA.t("set.changeMasterDesc")),
    row("export", "download", VA.t("set.export"), VA.t("set.exportDesc")),
    row("import", "upload", VA.t("set.import"), VA.t("set.importDesc")),
    row("delete-vault", "trash", VA.t("set.deleteVault"), VA.t("set.deleteDesc"), null, "danger")
  ]);

  var about = rows([
    row("none", "shield", VA.t("set.kdf"), VA.t("set.kdfVal", { n: VA.KDF.iterations.toLocaleString("en-US") })),
    row("none", "lock", VA.t("set.cipher"), VA.t("set.cipherVal")),
    row("none", "install", VA.t("set.storage"), VA.t("set.storageVal"))
  ]);

  var limits = '<div class="banner warn" style="margin-top:12px">' + VA.icon("info") +
    "<div><b>" + VA.esc(VA.t("set.limits")) + "</b><br>" + VA.esc(VA.t("set.limitsText")) + "</div></div>" +
    '<div class="banner">' + VA.icon("install") +
    "<div><b>" + VA.esc(VA.t("set.install")) + "</b><br>" + VA.esc(VA.t("set.installText")) + "</div></div>" +
    '<p class="center tiny muted" style="margin:18px 0 4px">' + VA.esc(VA.t("appName")) + " · " + VA.esc(VA.t("set.version")) + "</p>" +
    '<input id="import-file" type="file" accept="application/json,.json" class="sr-only">';

  return '<div class="section-title" style="margin-top:8px">' + VA.esc(VA.t("set.appearance")) + "</div>" + appearance +
    '<div class="section-title">' + VA.esc(VA.t("set.autolock")) + "</div>" + autolock +
    '<div class="section-title">' + VA.esc(VA.t("set.security")) + "</div>" + security +
    '<div class="section-title">' + VA.esc(VA.t("set.about")) + "</div>" + about + limits;
};

/* Wire non-delegated listeners for the current route */
VA.Views.wireRoute = function () {
  var s = VA.state;

  var len = document.getElementById("gen-len");
  if (len) {
    len.addEventListener("input", function () {
      s.gen.len = parseInt(len.value, 10);
      var lv = document.getElementById("len-val");
      if (lv) lv.textContent = len.value;
      VA.App.regen();
    });
  }
  var words = document.getElementById("gen-words");
  if (words) {
    words.addEventListener("input", function () {
      s.gen.words = parseInt(words.value, 10);
      var wv = document.getElementById("words-val");
      if (wv) wv.textContent = words.value;
      VA.App.regen();
    });
  }
  var sep = document.getElementById("gen-sep");
  if (sep) {
    sep.addEventListener("input", function () {
      s.gen.sep = sep.value || "-";
      VA.App.regen();
    });
  }
  var al = document.getElementById("autolock");
  if (al) {
    al.addEventListener("change", function () {
      s.autolock = parseInt(al.value, 10);
      VA.App.savePrefs();
      VA.App.resetIdle();
      VA.UI.toast(VA.t("set.autolock") + ": " + VA.t("set.min", { n: s.autolock }));
    });
  }
  var imp = document.getElementById("import-file");
  if (imp) {
    imp.addEventListener("change", function () {
      if (imp.files && imp.files[0]) VA.App.importBackup(imp.files[0]);
    });
  }
};
