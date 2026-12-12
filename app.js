/* Vault AI — app state, storage, events */
window.VA = window.VA || {};
VA.App = {};

var RECORD_KEY = "vaultai.record.v1";
var PREFS_KEY = "vaultai.prefs.v1";

VA.state = {
  screen: "welcome",
  route: "vault",
  lang: "en",
  theme: "dark",
  autolock: 3,
  search: "",
  entries: null,
  key: null,
  unlocked: false,
  hasVault: false,
  editing: null,
  gen: {
    mode: "password",
    len: 20,
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
    words: 4,
    sep: "-",
    cap: false,
    num: true,
    value: ""
  }
};

/* ---------------- storage ---------------- */

function readRecord() {
  try {
    var raw = localStorage.getItem(RECORD_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function writeRecord(rec) {
  localStorage.setItem(RECORD_KEY, JSON.stringify(rec));
}

function clearRecord() {
  try {
    localStorage.removeItem(RECORD_KEY);
  } catch (err) { /* ignore */ }
}

VA.App.loadPrefs = function () {
  try {
    var p = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    if (p.lang === "ar" || p.lang === "en") VA.state.lang = p.lang;
    if (p.theme === "dark" || p.theme === "light") VA.state.theme = p.theme;
    if ([1, 3, 5, 10, 15].indexOf(p.autolock) !== -1) VA.state.autolock = p.autolock;
  } catch (err) { /* ignore */ }
};

VA.App.savePrefs = function () {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      lang: VA.state.lang,
      theme: VA.state.theme,
      autolock: VA.state.autolock
    }));
  } catch (err) { /* ignore */ }
};

/* ---------------- vault lifecycle ---------------- */

VA.App.createVault = async function (pw) {
  var salt = VA.bytesToB64(VA.randomBytes(VA.KDF.saltBytes));
  var key = await VA.deriveKey(pw, salt, VA.KDF.iterations);
  var entries = [];
  var enc = await VA.encryptJSON(key, { v: 1, entries: entries, createdAt: Date.now() });
  writeRecord({
    v: 1,
    kdf: { algo: VA.KDF.algo, iterations: VA.KDF.iterations, salt: salt },
    iv: enc.iv,
    ct: enc.ct
  });
  VA.state.key = key;
  VA.state.entries = entries;
  VA.state.unlocked = true;
  VA.state.hasVault = true;
  VA.state.screen = "main";
  VA.state.route = "vault";
  VA.App.regen();
  VA.Views.render();
  VA.App.resetIdle();
};

VA.App.unlock = async function () {
  var input = document.getElementById("up1");
  var errEl = document.getElementById("unlock-error");
  var btn = document.getElementById("unlock-btn");
  if (!input || !btn) return;
  var pw = input.value;
  if (!pw) { if (errEl) errEl.textContent = VA.t("auth.wrong"); return; }
  var rec = readRecord();
  if (!rec) { VA.App.toUnlockOrWelcome(); return; }
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> ' + VA.esc(VA.t("auth.unlocking"));
  if (errEl) errEl.textContent = "";
  try {
    var key = await VA.deriveKey(pw, rec.kdf.salt, rec.kdf.iterations);
    var data = await VA.decryptJSON(key, rec.iv, rec.ct);
    VA.state.key = key;
    VA.state.entries = data.entries || [];
    VA.state.unlocked = true;
    VA.state.screen = "main";
    VA.state.route = "vault";
    input.value = "";
    VA.Views.render();
    VA.App.resetIdle();
  } catch (err) {
    if (errEl) errEl.textContent = VA.t("auth.wrong");
    input.value = "";
    input.focus();
    btn.disabled = false;
    btn.textContent = VA.t("auth.unlock");
  }
};

VA.App.persist = async function () {
  var rec = readRecord();
  if (!rec || !VA.state.key) return;
  var enc = await VA.encryptJSON(VA.state.key, {
    v: 1,
    entries: VA.state.entries || [],
    createdAt: Date.now()
  });
  writeRecord({ v: 1, kdf: rec.kdf, iv: enc.iv, ct: enc.ct });
};

VA.App.lock = function (silent) {
  if (!VA.state.unlocked) return;
  VA.state.unlocked = false;
  VA.state.key = null;
  VA.state.entries = null;
  VA.state.search = "";
  VA.state.editing = null;
  VA.UI.closeSheet();
  VA.App.clearClipboardNow(true);
  VA.App.toUnlockOrWelcome();
  if (!silent) VA.UI.toast(VA.t("toast.locked"));
};

VA.App.toUnlockOrWelcome = function () {
  VA.state.hasVault = !!readRecord();
  VA.state.screen = VA.state.hasVault ? "unlock" : "welcome";
  VA.Views.render();
};

/* ---------------- idle auto-lock ---------------- */

VA.App.resetIdle = function () {
  clearTimeout(VA._idleTimer);
  if (!VA.state.unlocked) return;
  var ms = (VA.state.autolock || 3) * 60000;
  VA._idleTimer = setTimeout(function () {
    VA.App.lock();
  }, ms);
};

/* ---------------- clipboard ---------------- */

VA.App.copy = function (text, label) {
  if (!text) return;
  var done = function () {
    VA.UI.toast(label || VA.t("toast.copied"));
    clearTimeout(VA._clipTimer);
    VA._clipValue = text;
    VA._clipTimer = setTimeout(function () {
      VA.App.clearClipboardNow(false);
    }, 30000);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function () {
      VA.App.fallbackCopy(text);
      done();
    });
  } else {
    VA.App.fallbackCopy(text);
    done();
  }
};

VA.App.fallbackCopy = function (text) {
  var ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); } catch (err) { /* ignore */ }
  document.body.removeChild(ta);
};

VA.App.clearClipboardNow = function (silent) {
  clearTimeout(VA._clipTimer);
  if (!VA._clipValue) return;
  VA._clipValue = null;
  var clear = function () { /* noop */ };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(" ").then(function () {
      if (!silent) VA.UI.toast(VA.t("toast.cleared"));
    }).catch(clear);
  }
};

/* ---------------- generator ---------------- */

VA.App.regen = function () {
  var g = VA.state.gen;
  g.value = g.mode === "password" ? VA.generatePassword(g) : VA.generatePassphrase(g);
  var out = document.getElementById("gen-out");
  if (out) {
    out.textContent = g.value;
    var st = VA.strength(g.value);
    var m = document.getElementById("gen-meter");
    if (m) m.innerHTML = VA.UI.meter(st.score, st.bits);
  }
};

/* ---------------- entries ---------------- */

VA.App.openEntry = function (id) {
  var entry = null;
  if (id && VA.state.entries) {
    entry = VA.state.entries.filter(function (e) { return e.id === id; })[0] || null;
  }
  VA.state.editing = entry ? JSON.parse(JSON.stringify(entry)) : null;
  VA.UI.openSheet(VA.Views.entrySheet(entry));
  var pwField = document.getElementById("f-password");
  if (pwField) {
    pwField.addEventListener("input", function () {
      var st = VA.strength(pwField.value);
      var m = document.getElementById("entry-meter");
      if (m) m.innerHTML = VA.UI.meter(st.score, st.bits);
    });
  }
  var titleField = document.getElementById("f-title");
  if (titleField && !entry) setTimeout(function () { titleField.focus(); }, 260);
};

VA.App.saveEntry = async function (id) {
  var title = (document.getElementById("f-title") || {}).value || "";
  var username = (document.getElementById("f-username") || {}).value || "";
  var password = (document.getElementById("f-password") || {}).value || "";
  var url = (document.getElementById("f-url") || {}).value || "";
  var notes = (document.getElementById("f-notes") || {}).value || "";
  var errEl = document.getElementById("entry-error");
  if (!title.trim() || !password) {
    if (errEl) errEl.textContent = VA.t("entry.required");
    return;
  }
  var now = Date.now();
  if (id) {
    VA.state.entries = (VA.state.entries || []).map(function (e) {
      if (e.id !== id) return e;
      return {
        id: e.id,
        title: title.trim(),
        username: username.trim(),
        password: password,
        url: url.trim(),
        notes: notes,
        createdAt: e.createdAt || now,
        updatedAt: now
      };
    });
  } else {
    VA.state.entries = (VA.state.entries || []).concat([{
      id: VA.uid(),
      title: title.trim(),
      username: username.trim(),
      password: password,
      url: url.trim(),
      notes: notes,
      createdAt: now,
      updatedAt: now
    }]);
  }
  await VA.App.persist();
  VA.UI.closeSheet();
  VA.Views.render();
  VA.UI.toast(VA.t("toast.saved"));
  VA.App.resetIdle();
};

VA.App.deleteEntry = async function (id) {
  if (!id) return;
  if (!window.confirm(VA.t("entry.deleteQ"))) return;
  VA.state.entries = (VA.state.entries || []).filter(function (e) { return e.id !== id; });
  await VA.App.persist();
  VA.UI.closeSheet();
  VA.Views.render();
  VA.UI.toast(VA.t("toast.deleted"));
};

/* ---------------- master password change ---------------- */

VA.App.changeMaster = async function () {
  var cur = (document.getElementById("m-cur") || {}).value || "";
  var next = (document.getElementById("m-new") || {}).value || "";
  var conf = (document.getElementById("m-conf") || {}).value || "";
  var errEl = document.getElementById("m-error");
  var rec = readRecord();
  if (!rec) return;
  if (!cur) { if (errEl) errEl.textContent = VA.t("master.wrong"); return; }
  if (next.length < 10) { if (errEl) errEl.textContent = VA.t("setup.short"); return; }
  if (next !== conf) { if (errEl) errEl.textContent = VA.t("setup.mismatch"); return; }
  if (VA.strength(next).score < 1) { if (errEl) errEl.textContent = VA.t("setup.weak"); return; }
  try {
    var oldKey = await VA.deriveKey(cur, rec.kdf.salt, rec.kdf.iterations);
    await VA.decryptJSON(oldKey, rec.iv, rec.ct);
  } catch (err) {
    if (errEl) errEl.textContent = VA.t("master.wrong");
    return;
  }
  var salt = VA.bytesToB64(VA.randomBytes(VA.KDF.saltBytes));
  var newKey = await VA.deriveKey(next, salt, VA.KDF.iterations);
  var enc = await VA.encryptJSON(newKey, { v: 1, entries: VA.state.entries || [], createdAt: Date.now() });
  writeRecord({
    v: 1,
    kdf: { algo: VA.KDF.algo, iterations: VA.KDF.iterations, salt: salt },
    iv: enc.iv,
    ct: enc.ct
  });
  VA.state.key = newKey;
  VA.UI.closeSheet();
  VA.UI.toast(VA.t("toast.pwChanged"));
  VA.App.resetIdle();
};

/* ---------------- backup ---------------- */

VA.App.exportBackup = function () {
  var rec = readRecord();
  if (!rec) return;
  var payload = JSON.stringify({
    app: "vault-ai",
    version: 1,
    exportedAt: new Date().toISOString(),
    record: rec
  }, null, 2);
  VA.UI.openSheet(
    '<div class="sheet-head"><h3>' + VA.esc(VA.t("set.export")) + "</h3><div style=\"flex:1\"></div>" +
    '<button class="icon-btn" data-action="close-sheet">' + VA.icon("x") + "</button></div>" +
    '<div class="sheet-body"><p class="small muted">' + VA.esc(VA.t("set.exportDesc")) + "</p>" +
    '<textarea id="backup-text" readonly style="min-height:180px;font-family:ui-monospace,monospace;font-size:12px">' + VA.esc(payload) + "</textarea>" +
    '<div class="btn-row" style="margin-top:12px"><button class="btn btn-primary" data-action="copy-backup">' + VA.esc(VA.t("common.copy")) + "</button></div>" +
    "</div>"
  );
};

VA.App.openImport = function () {
  VA.UI.openSheet(
    '<div class="sheet-head"><h3>' + VA.esc(VA.t("set.import")) + "</h3><div style=\"flex:1\"></div>" +
    '<button class="icon-btn" data-action="close-sheet">' + VA.icon("x") + "</button></div>" +
    '<div class="sheet-body"><p class="small muted">' + VA.esc(VA.t("set.importDesc")) + "</p>" +
    '<div class="field"><label for="import-text">Backup JSON</label>' +
    '<textarea id="import-text" placeholder=\'{"app":"vault-ai",...}\' style="min-height:150px;font-family:ui-monospace,monospace;font-size:12px"></textarea></div>' +
    '<div class="field"><label for="import-file">' + VA.esc(VA.t("set.import")) + "</label>" +
    '<input id="import-file" type="file" accept="application/json,.json" style="padding:12px;background:var(--surface-2);border:1px solid var(--line);border-radius:13px;width:100%"></div>' +
    '<div id="import-error" class="small" style="color:var(--danger);min-height:18px"></div>' +
    '<button class="btn btn-primary" data-action="do-import">' + VA.esc(VA.t("set.import")) + "</button></div>"
  );
  var file = document.getElementById("import-file");
  if (file) {
    file.addEventListener("change", function () {
      if (!file.files || !file.files[0]) return;
      var reader = new FileReader();
      reader.onload = function () {
        var ta = document.getElementById("import-text");
        if (ta) ta.value = String(reader.result || "");
      };
      reader.readAsText(file.files[0]);
    });
  }
};

VA.App.doImport = function () {
  var ta = document.getElementById("import-text");
  var errEl = document.getElementById("import-error");
  var text = ta ? ta.value.trim() : "";
  var parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    if (errEl) errEl.textContent = VA.t("toast.badFile");
    return;
  }
  var rec = parsed && parsed.record ? parsed.record : parsed;
  if (!rec || !rec.kdf || !rec.kdf.salt || !rec.iv || !rec.ct) {
    if (errEl) errEl.textContent = VA.t("toast.badFile");
    return;
  }
  if (!window.confirm(VA.t("set.importQ"))) return;
  writeRecord({ v: 1, kdf: rec.kdf, iv: rec.iv, ct: rec.ct });
  VA.state.unlocked = false;
  VA.state.key = null;
  VA.state.entries = null;
  VA.UI.closeSheet();
  VA.App.toUnlockOrWelcome();
  VA.UI.toast(VA.t("toast.imported"));
};

/* ---------------- actions ---------------- */

function closestAction(el) {
  while (el && el !== document.body) {
    if (el.dataset && el.dataset.action) return el;
    el = el.parentElement;
  }
  return null;
}

document.addEventListener("click", function (ev) {
  var el = closestAction(ev.target);
  if (!el) return;
  var action = el.dataset.action;
  var s = VA.state;

  switch (action) {
    case "go-setup":
      s.screen = "setup";
      VA.Views.render();
      break;
    case "go-unlock":
      s.screen = "unlock";
      VA.Views.render();
      break;
    case "go-welcome":
      s.screen = "welcome";
      VA.Views.render();
      break;
    case "create-vault": {
      var pw1 = (document.getElementById("mp1") || {}).value || "";
      var pw2 = (document.getElementById("mp2") || {}).value || "";
      var errEl = document.getElementById("setup-error");
      if (pw1.length < 10) { if (errEl) errEl.textContent = VA.t("setup.short"); return; }
      if (pw1 !== pw2) { if (errEl) errEl.textContent = VA.t("setup.mismatch"); return; }
      if (VA.strength(pw1).score < 1) { if (errEl) errEl.textContent = VA.t("setup.weak"); return; }
      var btn = document.getElementById("setup-btn");
      if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> ' + VA.esc(VA.t("setup.creating")); }
      if (errEl) errEl.textContent = "";
      VA.App.createVault(pw1).catch(function () {
        if (errEl) errEl.textContent = VA.t("toast.error");
        if (btn) { btn.disabled = false; btn.textContent = VA.t("setup.create"); }
      });
      break;
    }
    case "unlock":
      VA.App.unlock();
      break;
    case "wipe-ask":
      if (window.confirm(VA.t("auth.wipeQ"))) {
        clearRecord();
        VA.App.toUnlockOrWelcome();
        VA.UI.toast(VA.t("auth.wiped"));
      }
      break;
    case "tab":
      s.route = el.dataset.tab;
      s.search = "";
      if (s.route === "generator" && !s.gen.value) VA.App.regen();
      VA.Views.render();
      VA.App.resetIdle();
      break;
    case "lock":
      VA.App.lock();
      break;
    case "new-entry":
      VA.App.openEntry(null);
      VA.App.resetIdle();
      break;
    case "open-entry":
      VA.App.openEntry(el.dataset.id);
      VA.App.resetIdle();
      break;
    case "close-sheet":
      VA.UI.closeSheet();
      break;
    case "save-entry":
      VA.App.saveEntry(el.dataset.id || null);
      break;
    case "delete-entry":
      VA.App.deleteEntry(el.dataset.id);
      break;
    case "toggle-pw": {
      var target = document.getElementById(el.dataset.target);
      if (target) {
        var show = target.type === "password";
        target.type = show ? "text" : "password";
        el.innerHTML = VA.icon(show ? "eyeOff" : "eye");
      }
      break;
    }
    case "copy-field": {
      var f = document.getElementById(el.dataset.field);
      if (f) VA.App.copy(f.value, VA.t("toast.copied"));
      break;
    }
    case "gen-into-entry": {
      var pwField = document.getElementById("f-password");
      if (pwField) {
        var g = VA.state.gen;
        pwField.value = g.mode === "password" ? VA.generatePassword(g) : VA.generatePassphrase(g);
        pwField.type = "text";
        var st = VA.strength(pwField.value);
        var m = document.getElementById("entry-meter");
        if (m) m.innerHTML = VA.UI.meter(st.score, st.bits);
      }
      break;
    }
    case "gen-regen":
      VA.App.regen();
      VA.App.resetIdle();
      break;
    case "gen-copy":
      VA.App.copy(VA.state.gen.value, VA.t("toast.copied"));
      break;
    case "gen-use":
      s.route = "vault";
      VA.Views.render();
      VA.App.openEntry(null);
      setTimeout(function () {
        var pf = document.getElementById("f-password");
        if (pf) {
          pf.value = VA.state.gen.value;
          var st = VA.strength(pf.value);
          var m = document.getElementById("entry-meter");
          if (m) m.innerHTML = VA.UI.meter(st.score, st.bits);
        }
      }, 280);
      break;
    case "gen-mode":
      s.gen.mode = el.dataset.mode;
      VA.Views.render();
      VA.App.regen();
      break;
    case "gen-upper": case "gen-lower": case "gen-digits": case "gen-symbols": {
      var key = action.replace("gen-", "");
      var turningOff = s.gen[key] && ["upper", "lower", "digits", "symbols"].filter(function (k) { return s.gen[k]; }).length === 1;
      if (turningOff) { VA.UI.toast(VA.t("gen.atLeastOne")); return; }
      s.gen[key] = !s.gen[key];
      el.setAttribute("aria-pressed", String(s.gen[key]));
      VA.App.regen();
      break;
    }
    case "gen-cap": case "gen-num": {
      var k2 = action.replace("gen-", "");
      s.gen[k2] = !s.gen[k2];
      el.setAttribute("aria-pressed", String(s.gen[k2]));
      VA.App.regen();
      break;
    }
    case "toggle-theme":
      s.theme = s.theme === "dark" ? "light" : "dark";
      VA.App.savePrefs();
      VA.Views.render();
      break;
    case "toggle-lang":
      s.lang = s.lang === "ar" ? "en" : "ar";
      VA.App.savePrefs();
      VA.Views.render();
      break;
    case "open-master":
      VA.UI.openSheet(VA.Views.masterSheet());
      var mNew = document.getElementById("m-new");
      if (mNew) {
        mNew.addEventListener("input", function () {
          var st = VA.strength(mNew.value);
          var m = document.getElementById("m-meter");
          if (m) m.innerHTML = VA.UI.meter(st.score, st.bits);
        });
      }
      break;
    case "change-master":
      VA.App.changeMaster();
      break;
    case "export":
      VA.App.exportBackup();
      break;
    case "copy-backup": {
      var bt = document.getElementById("backup-text");
      if (bt) VA.App.copy(bt.value, VA.t("toast.exported"));
      break;
    }
    case "import":
      VA.App.openImport();
      break;
    case "do-import":
      VA.App.doImport();
      break;
    case "delete-vault":
      if (window.confirm(VA.t("set.deleteDesc") + "\n\n" + VA.t("auth.wipeQ"))) {
        clearRecord();
        VA.state.unlocked = false;
        VA.state.key = null;
        VA.state.entries = null;
        VA.App.toUnlockOrWelcome();
        VA.UI.toast(VA.t("auth.wiped"));
      }
      break;
    case "none":
      break;
    default:
      break;
  }
});

/* activity resets the idle timer */
["pointerdown", "keydown", "touchstart"].forEach(function (evt) {
  document.addEventListener(evt, function () { VA.App.resetIdle(); }, { passive: true });
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden && VA.state.unlocked) VA.App.lock(true);
});
window.addEventListener("pagehide", function () {
  if (VA.state.unlocked) VA.App.lock(true);
});

/* ---------------- boot ---------------- */

VA.App.boot = function () {
  VA.App.loadPrefs();
  VA.state.hasVault = !!readRecord();
  VA.state.screen = VA.state.hasVault ? "unlock" : "welcome";
  VA.App.regen();
  VA.Views.render();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").then(function (reg) {
      if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
    }).catch(function () { /* offline install unavailable */ });
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", VA.App.boot);
} else {
  VA.App.boot();
}
