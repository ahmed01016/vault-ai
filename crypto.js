/* Vault AI — crypto, generator, strength analysis (all local) */
window.VA = window.VA || {};

VA.KDF = {
  algo: "PBKDF2-SHA256",
  iterations: 600000,
  saltBytes: 16
};

VA.bytesToB64 = function (bytes) {
  var s = "";
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
};

VA.b64ToBytes = function (b64) {
  var s = atob(b64);
  var out = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
};

VA.randomBytes = function (n) {
  var b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
};

/* Unbiased integer in [0, max) */
VA.randomInt = function (max) {
  if (max <= 0) return 0;
  var limit = Math.floor(4294967296 / max) * max;
  var buf = new Uint32Array(1);
  var v;
  do {
    crypto.getRandomValues(buf);
    v = buf[0];
  } while (v >= limit);
  return v % max;
};

VA.deriveKey = async function (password, saltB64, iterations) {
  var enc = new TextEncoder();
  var base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: VA.b64ToBytes(saltB64),
      iterations: iterations || VA.KDF.iterations,
      hash: "SHA-256"
    },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
};

/* Encrypt a JS object. Returns { iv, ct } as base64. */
VA.encryptJSON = async function (key, obj) {
  var iv = VA.randomBytes(12);
  var data = new TextEncoder().encode(JSON.stringify(obj));
  var ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, data);
  return { iv: VA.bytesToB64(iv), ct: VA.bytesToB64(new Uint8Array(ct)) };
};

/* Throws if the key is wrong or the blob was tampered with (GCM auth tag). */
VA.decryptJSON = async function (key, ivB64, ctB64) {
  var plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: VA.b64ToBytes(ivB64) },
    key,
    VA.b64ToBytes(ctB64)
  );
  return JSON.parse(new TextDecoder().decode(plain));
};

VA.uid = function () {
  if (crypto.randomUUID) return crypto.randomUUID();
  return "id-" + VA.bytesToB64(VA.randomBytes(9)).replace(/[^a-zA-Z0-9]/g, "");
};

/* ---------------- generator ---------------- */

VA.WORDS = (
  "amber anchor apple arrow autumn badge baker bamboo banjo barley basket beacon beetle bishop blanket blossom bottle " +
  "boulder branch breeze bridge bronze bubble bucket butter button cabin cactus camel candle canyon carbon carpet castle " +
  "cattle cellar cherry chimney cinder circle citrus clover cobalt coffee comet copper coral cotton country coyote cradle " +
  "crane crater cricket crystal cycle dagger dairy dapper dawn delta desert diamond dinner dolphin donkey dragon drawer " +
  "drum dust eagle earth ember engine fabric falcon feather fence ferry fiber field finch fire flame flute forest " +
  "fossil fountain fox frost garden garlic gecko giant ginger glacier glass globe granite grape gravel guitar hammer harbor " +
  "hazel helmet heron honey horizon horse hunter island ivory jacket jaguar jasmine jungle kettle kidney kitten ladder lagoon " +
  "lantern lemon leopard lettuce lever lilac linen lizard lobster lotus lunar magnet mango maple marble meadow melon " +
  "meteor mirror mist molar monkey mosaic moss motion mountain muffin mustard nectar needle nickel night noble noodle " +
  "north nutmeg oasis ocean olive onion opal orbit orchid otter owl paddle palace panther paper parcel parrot pasta " +
  "pebble pecan pelican pepper piano pigeon pilot pine planet plasma plum pocket polar pony poppy portal potato " +
  "prairie prism pumpkin puzzle quartz quiver rabbit radar rafter rainbow raven ribbon riddle river rocket rooftop " +
  "rooster rubber ruby saddle saffron sailor salmon sandal sapphire satin scale school scooter season shadow shell " +
  "shelter shield shrimp signal silver sketch sky sled smoke snail socket solar sparrow spider sponge spring sprout " +
  "spruce squash squid stable statue steam steel stone storm sugar summer summit sunset swan syrup table tangle " +
  "teapot temple thistle thunder ticket tiger timber toaster tomato torch tortoise tower tractor traffic trail tunnel " +
  "turtle tundra turnip umbrella valley vanilla velvet vessel violet violin volcano voyage walnut wander wasp " +
  "watermelon whale wheat whisker willow window winter wizard wombat wonder wool yacht yogurt zephyr zigzag zipper"
).split(/\s+/).filter(Boolean);

var SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/";
var UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
var LOWER = "abcdefghijklmnopqrstuvwxyz";
var DIGITS = "0123456789";

function pick(str) {
  return str.charAt(VA.randomInt(str.length));
}

function shuffle(arr) {
  for (var i = arr.length - 1; i > 0; i--) {
    var j = VA.randomInt(i + 1);
    var t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
  }
  return arr;
}

VA.generatePassword = function (opts) {
  var sets = [];
  if (opts.upper) sets.push(UPPER);
  if (opts.lower) sets.push(LOWER);
  if (opts.digits) sets.push(DIGITS);
  if (opts.symbols) sets.push(SYMBOLS);
  if (!sets.length) sets.push(LOWER);
  var len = Math.max(4, Math.min(64, opts.len || 20));
  var pool = sets.join("");
  var out = [];
  // Guarantee one character from every enabled class
  sets.forEach(function (s) {
    if (out.length < len) out.push(pick(s));
  });
  while (out.length < len) out.push(pick(pool));
  return shuffle(out).join("");
};

VA.generatePassphrase = function (opts) {
  var count = Math.max(3, Math.min(8, opts.words || 4));
  var parts = [];
  for (var i = 0; i < count; i++) {
    var w = VA.WORDS[VA.randomInt(VA.WORDS.length)];
    if (opts.cap) w = w.charAt(0).toUpperCase() + w.slice(1);
    parts.push(w);
  }
  if (opts.num) parts[VA.randomInt(parts.length)] += String(VA.randomInt(90) + 10);
  return parts.join(opts.sep || "-");
};

/* ---------------- strength ---------------- */

var COMMON = (
  "password 123456 123456789 qwerty 12345678 111111 1234567 dragon 123123 baseball abc123 " +
  "football monkey letmein shadow master 666666 qwertyuiop 123321 password1 iloveyou admin " +
  "welcome login passw0rd starwars sunshine princess football charlie donald whatever trustno1"
).split(/\s+/);

VA.strength = function (pw) {
  if (!pw) return { score: 0, bits: 0, label: VA.t("str.0") };
  var pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
  var bits = pw.length * Math.log2(pool || 1);

  var low = pw.toLowerCase();
  if (COMMON.indexOf(low) !== -1) bits = Math.min(bits, 12);
  if (/^(.)\1+$/.test(pw)) bits = Math.min(bits, 8);
  if (/(.)\1{2,}/.test(pw)) bits -= 8;
  if (/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv|9876)/i.test(pw)) bits -= 12;
  if (/(19|20)\d{2}/.test(pw)) bits -= 6;
  if (/^[a-z]+$/i.test(pw) && pw.length < 9) bits -= 6;
  bits = Math.max(0, Math.round(bits));

  var score = bits < 28 ? 0 : bits < 45 ? 1 : bits < 62 ? 2 : bits < 82 ? 3 : 4;
  return { score: score, bits: bits, label: VA.t("str." + score) };
};

/* ---------------- security analysis ---------------- */

VA.OLD_DAYS = 180;

VA.analyze = function (entries, now) {
  now = now || Date.now();
  var list = entries || [];
  var byPw = {};
  list.forEach(function (e) {
    if (!e.password) return;
    (byPw[e.password] = byPw[e.password] || []).push(e.id);
  });

  var weak = [], reused = [], old = [];
  list.forEach(function (e) {
    var s = VA.strength(e.password);
    if (e.password && s.score <= 1) weak.push({ entry: e, score: s.score, bits: s.bits });
    var group = byPw[e.password];
    if (e.password && group && group.length > 1) reused.push({ entry: e, groupSize: group.length });
    var ts = e.updatedAt || e.createdAt || 0;
    var days = ts ? Math.floor((now - ts) / 86400000) : 0;
    if (ts && days >= VA.OLD_DAYS) old.push({ entry: e, days: days });
  });

  var reusedGroups = 0;
  Object.keys(byPw).forEach(function (k) {
    if (byPw[k].length > 1) reusedGroups += byPw[k].length - 1;
  });

  var score = null;
  if (list.length) {
    score = 100 - weak.length * 16 - reusedGroups * 18 - old.length * 6;
    score = Math.max(0, Math.min(100, Math.round(score)));
  }

  return {
    total: list.length,
    score: score,
    weak: weak,
    reused: reused,
    reusedGroups: reusedGroups,
    old: old,
    clean: list.length > 0 && weak.length === 0 && reused.length === 0 && old.length === 0
  };
};
