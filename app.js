(function () {
  "use strict";
  var LET = window.LETTERS, CONF = window.CONFUSABLE;
  var ZWJ = "‍", ZWNJ = "‌";
  var MK = {
    fatha: { ch: "َ", ml: "ഫത്ഹ്", snd: "അ", short: "അ" },
    kasra: { ch: "ِ", ml: "കസ്ർ", snd: "ഇ", short: "ഇ" },
    damma: { ch: "ُ", ml: "ളമ്മ്", snd: "ഉ", short: "ഉ" },
    sukun: { ch: "ْ", ml: "സുകൂൻ", snd: "സ്വരമില്ല", short: "സുകൂൻ" },
    tf: { ch: "ً", ml: "തൻവീൻ ഫത്ഹ്", snd: "അൻ" },
    tk: { ch: "ٍ", ml: "തൻവീൻ കസ്ർ", snd: "ഇൻ" },
    td: { ch: "ٌ", ml: "തൻവീൻ ളമ്മ്", snd: "ഉൻ" }
  };
  var STAGES_AM = ["പരിചയം", "കണ്ടെത്താം", "രൂപങ്ങൾ", "വാക്കുകൾ", "ചേർത്തെഴുത്ത്", "സ്വരങ്ങൾ", "സ്വരത്തോടെ എഴുതാം", "എഴുതാം"];
  var STAGES_W = ["വാക്ക് തിരഞ്ഞെടുക്കാം", "വാക്ക് എഴുതാം"];
  var STAGES = ["പരിചയം", "കണ്ടെത്താം", "രൂപങ്ങൾ", "വാക്കുകൾ", "ചേർത്തെഴുത്ത്", "ഹർകത്ത്", "ഹർകത്തോടെ", "എഴുതാം"];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var pick = function (a) { return a[rnd(a.length)]; };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var MAIN = window.LETTERS, AM = window.AM_LETTERS;
  var TR = "ar", PK = "prog", LK = "last";
  var idxOf = {}, ALL = [];
  var JOINALL = {}; MAIN.concat(AM).forEach(function (l) { JOINALL[l.c] = l.join; });
  var joinsNext = function (c) { return JOINALL[c] !== undefined ? JOINALL[c] : true; };
  var isDig = function (c) { return Array.from(c).filter(function (ch) { return !/[\u064B-\u065F\u0323]/.test(ch); }).length > 1; };
  function setTrack(t) {
    TR = t; var am = t !== "ar";
    LET = am ? AM : MAIN; CONF = am ? window.AM_CONF : window.CONFUSABLE;
    idxOf = {}; LET.forEach(function (l, i) { idxOf[l.c] = i; }); ALL = LET.map(function (l) { return l.c; });
    PK = t === "am" ? "progAm" : t === "w" ? "progW" : "prog"; LK = t === "am" ? "lastAm" : "last";
  }
  setTrack("ar");

  /* ---------- സേവ് ---------- */
  var KEY = "cva_state_v1";
  var S = { v: 1, prog: {}, progAm: {}, progW: {}, sound: true, stars: 0 };
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && o.v === 1) { S = o; if (!S.prog) S.prog = {}; if (!S.progAm) S.progAm = {}; if (!S.progW) S.progW = {}; } } catch (e) { /* ignore */ } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
  var P = function (i) { return S[PK][i] || (S[PK][i] = { st: 0, done: false, skipped: false }); };
  var listOf = function (t) { return t === "am" ? AM : MAIN; };
  var prOf = function (t) { return t === "am" ? S.progAm : S.prog; };
  var lastOf = function (t) { return t === "am" ? S.lastAm : S.last; };
  var firstOpen = function (t) { var L = listOf(t), pr = prOf(t), l0 = lastOf(t), st = (typeof l0 === "number" && l0 >= 0 && l0 < L.length) ? l0 : 0; for (var k = 0; k < L.length; k++) { var i = (st + k) % L.length; if (!(pr[i] && pr[i].done)) return i; } return L.length; };
  var doneCount = function (t) { var pr = prOf(t), n = 0; for (var i = 0; i < listOf(t).length; i++) if (pr[i] && pr[i].done && !pr[i].skipped) n++; return n; };
  var learned = function (idx) {
    if (TR !== "am") return ALL.slice(0, idx + 1);
    var main = MAIN.filter(function (l, i) { return S.prog[i] && S.prog[i].done; }).map(function (l) { return l.c; });
    if (main.length < 6) main = ["ا", "ب", "ت", "ن", "ي", "م", "ل", "س"];
    return ALL.slice(0, idx + 1).concat(main).filter(function (x, i, a) { return a.indexOf(x) === i; });
  };

  /* ---------- രൂപങ്ങൾ ---------- */
  var TW = "ـ"; /* ടത്വീൽ — അക്ഷരത്തിന്റെ വാൽ നീട്ടിക്കാണിക്കാൻ */
  function formsOf(c) { return joinsNext(c) ? [["ഒറ്റയ്ക്ക്", c], ["തുടക്കത്തിൽ", c + TW], ["നടുവിൽ", TW + c + TW], ["അവസാനം", TW + c]] : [["ഒറ്റയ്ക്ക്", c], ["അവസാനം", TW + c]]; }
  function similar(c) { var g = CONF.filter(function (x) { return x.indexOf(c) >= 0; })[0] || []; return g.filter(function (x) { return x !== c; }); }
  function distractLetters(c, n) {
    var pool = shuffle(similar(c)), out = pool.slice(0, n);
    var rest = shuffle(ALL.filter(function (x) { return x !== c && out.indexOf(x) < 0; }));
    while (out.length < n) out.push(rest.shift());
    return out;
  }
  var alifFor = function () { return "ا"; };
  var EXTRA = { "ا": [["أ", "അലിഫിന് മുകളിൽ ഹംസ — “അ / ഉ”"], ["إ", "അലിഫിന് താഴെ ഹംസ — “ഇ”"], ["آ", "മദ്ദ് — മുകളിൽ വളഞ്ഞ വര, “ആ” എന്ന് നീട്ടി"]], "و": [["ؤ", "വാവിന് മുകളിൽ ഹംസ"]], "ي": [["ئ", "യാഇന് മുകളിൽ ഹംസ (താഴെ പുള്ളി ഇല്ല)"], ["ى", "അലിഫ് മഖ്സൂറ — പുള്ളിയില്ലാത്ത യാഅ്, “ആ” ശബ്ദം"]], "ه": [["ة", "ടാഅ് മർബൂത്വ — മുകളിൽ രണ്ട് പുള്ളി, വാക്കിന്റെ അവസാനം മാത്രം"]], "ل": [["لا", "ലാം + അലിഫ് ചേർന്ന രൂപം"]] };
  var HAMZA_NOTE = [["ء", "ഹംസ — ഇരിപ്പിടമില്ലാതെ ഒറ്റയ്ക്ക്"], ["ؤ", "വാവിന് മുകളിൽ ഹംസ"], ["ئ", "യാഇന് മുകളിൽ ഹംസ"]];

  /* ---------- വാക്കുകൾ (അർത്ഥം ആവശ്യമില്ല) ---------- */
  function rndWord(allowed, len, must, mustNot) {
    var pool = allowed.filter(function (x) { return !mustNot || mustNot.indexOf(x) < 0; });
    if (!pool.length) pool = allowed.slice();
    for (var tries = 0; tries < 60; tries++) {
      var w = [];
      for (var i = 0; i < len; i++) w.push(pick(pool));
      if (must) { if (must.charAt && w.indexOf(must) < 0) w[rnd(len)] = must; }
      var s = w.join("");
      if (/(.)\1\1/.test(s)) continue;
      if (must && s.indexOf(must) < 0) continue;
      return w;
    }
    return w;
  }
  function uniqueWords(n, mk) {
    var out = [], seen = {}, g = 0;
    while (out.length < n && g++ < 400) { var w = mk(); var s = w.join ? w.join("") : w; if (!seen[s]) { seen[s] = 1; out.push(w); } }
    return out;
  }
  var wlen = function (allowed) { return allowed.length === 1 ? 2 : allowed.length === 2 ? 2 + rnd(2) : 2 + rnd(3); };

  /* ---------- ശബ്ദം ---------- */
  var actx = null;
  function tone(freqs, dur) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t0 = actx.currentTime;
      freqs.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = "sine"; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
        var st = t0 + i * (dur / freqs.length);
        g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(0.18, st + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, st + dur / freqs.length + 0.08);
        o.start(st); o.stop(st + dur / freqs.length + 0.1);
      });
    } catch (e) { /* ignore */ }
  }
  var sOk = function () { tone([523, 659, 784], 0.34); };
  var sBad = function () { tone([220, 175], 0.28); };
  var sWin = function () { tone([523, 659, 784, 1047], 0.7); };
  var voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voices = []; } }
  try { if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } } catch (e) { /* ignore */ }
  function speak(text, lang) {
    try {
      if (!window.speechSynthesis) return toast("ഈ ഫോണിൽ ശബ്ദം ലഭ്യമല്ല.");
      var want = lang || "ar", v = voices.filter(function (x) { return new RegExp("^" + want, "i").test(x.lang); })[0];
      if (!v) return toast(want === "ml" ? "ഈ ഫോണിൽ മലയാളം ശബ്ദം ഇല്ല." : "ഈ ഫോണിൽ അറബി ശബ്ദം ഇല്ല. ഉസ്താദിൽ നിന്ന് കേട്ട് പഠിക്കുക.");
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = v.lang; u.voice = v; u.rate = 0.7;
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }
  var toastT = null;
  function toast(m) { var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600); }
  function burst() {
    var b = document.createElement("div"); b.className = "burst";
    var cols = ["#f4a300", "#ef5b4c", "#14a38b", "#5b3a8c", "#3b82f6"];
    for (var i = 0; i < 22; i++) { var s = document.createElement("i"); s.style.cssText = "--x:" + (rnd(300) - 150) + "px;--y:" + (-(80 + rnd(220))) + "px;--r:" + rnd(360) + "deg;background:" + cols[i % cols.length] + ";animation-delay:" + (rnd(120)) + "ms"; b.appendChild(s); }
    document.body.appendChild(b); setTimeout(function () { b.remove(); }, 1400);
  }

  /* ---------- യാത്രാ മീറ്റർ (തീം വാഹനം മുന്നോട്ട്) ---------- */
  function journey(el, score, need) {
    if (!el) return;
    var th = theme();
    if (el.dataset.th !== th || !el.querySelector(".veh")) {
      el.dataset.th = th; el.dataset.sc = "0";
      el.innerHTML = '<div class="jr t-' + th + '"><div class="jl"></div><span class="flag">🏁</span><span class="veh" style="left:4px">' + THEMES[th].e + '</span></div><div class="jc"></div>';
    }
    var v = el.querySelector(".veh"), prev = Number(el.dataset.sc || 0);
    v.style.left = "calc((100% - 84px) * " + (score / need) + " + 4px)";
    if (score > prev) { v.classList.remove("hop", "bump"); void v.offsetWidth; v.classList.add("hop"); }
    else if (score < prev) { v.classList.remove("hop", "bump"); void v.offsetWidth; v.classList.add("bump"); }
    el.dataset.sc = String(score);
    el.querySelector(".jc").textContent = score + " / " + need;
  }
  var stg = function () { return flow && flow.track === "am" ? STAGES_AM : flow && flow.track === "w" ? STAGES_W : STAGES; };
  /* ---------- സ്ഥിതി ---------- */
  var root = null, flow = null, game = null, stopGame = null;
  function clearGame() { if (stopGame) { stopGame(); stopGame = null; } game = null; }

  /* ---------- ഹോം ---------- */
  function tilesFor(t) {
    var L = listOf(t), pr = prOf(t), lastT = S.lastTrack || "ar", last = lastOf(t);
    return L.map(function (l, i) {
      var p = pr[i], done = p && p.done && !p.skipped, isLast = lastT === t && last === i;
      return '<button type="button" class="tile ' + (done ? "done" : "open") + (isLast ? " last" : "") + '" data-act="open" data-t="' + t + '" data-i="' + i + '" aria-label="' + esc(l.name) + (done ? " — പൂർത്തിയായി" : isLast ? " — അവസാനം കളിച്ചത്" : "") + '">' +
        '<span class="ar' + (isDig(l.c) ? " two" : "") + '">' + l.c + '</span><small>' + esc(l.name) + '</small>' + (done ? '<b class="star y">★</b>' : isLast ? '<b class="star r">★</b>' : "") + "</button>";
    }).join("");
  }
  function home() {
    clearGame(); flow = null;
    var ct = S.lastTrack === "am" ? "am" : "ar", ot = ct === "am" ? "ar" : "am", cur = firstOpen(ct);
    if (cur >= listOf(ct).length) { ct = ot; cur = firstOpen(ct); }
    var dnA = doneCount("ar"), dnM = doneCount("am"), tot = MAIN.length + AM.length, pct = Math.round((dnA + dnM) / tot * 100), curL = cur < listOf(ct).length ? listOf(ct)[cur] : null;
    root.innerHTML =
      '<header class="hero"><div class="hero-top"><div class="brand">CV Arabic</div><button type="button" class="icon" data-act="settings" aria-label="ക്രമീകരണങ്ങൾ">⚙</button></div>' +
      '<h1>അറബി അക്ഷരങ്ങൾ<br>ഓരോന്നായി പഠിക്കാം</h1>' +
      '<div class="roadbar" aria-hidden="true"><div class="lane"></div><div class="mini-car"><span class="ar">' + (curL ? curL.c : "✓") + '</span></div></div>' +
      '<div class="prog"><div class="prog-bar"><i style="width:' + pct + '%"></i></div><span>അറബി ' + dnA + "/" + MAIN.length + " • മലയാളം " + dnM + "/" + AM.length + "</span></div>" +
      (curL ? '<button type="button" class="btn gold big" data-act="open" data-t="' + ct + '" data-i="' + cur + '">' + ((dnA + dnM) ? "തുടരാം" : "തുടങ്ങാം") + " — " + esc(curL.name) + " ▸</button>" : '<div class="allDone">എല്ലാ അക്ഷരങ്ങളും പഠിച്ചു! 🎉</div>') +
      '</header><main class="wrap"><h2>അറബി അക്ഷരമാല</h2><div class="grid" dir="rtl">' + tilesFor("ar") + "</div>" +
      '<h2>അറബി മലയാളം അക്ഷരങ്ങൾ</h2><p class="sub">മലയാള ശബ്ദങ്ങൾ അറബി അക്ഷരങ്ങളിൽ. ഓരോന്നിലും എ, ഒ അടയാളങ്ങളും സ്വരങ്ങളും പഠിക്കാം.</p><div class="grid" dir="rtl">' + tilesFor("am") + "</div>" +
      '<h2>മലയാള വാക്കുകൾ</h2><button type="button" class="wcard' + (S.wDone ? " done" : "") + '" data-act="open-w"><span class="ml">കല · മഴ · തേൻ</span><small>മലയാള വാക്ക് അറബി മലയാളത്തിൽ എഴുതാം</small>' + (S.wDone ? '<b class="star y">★</b>' : "") + "</button>" +
      '<h2>സർട്ടിഫിക്കറ്റ്</h2>' + certCard() + '<p class="note">ഇഷ്ടമുള്ള അക്ഷരം തിരഞ്ഞെടുത്ത് പഠിക്കാം. <b class="star y inl">★</b> മഞ്ഞ നക്ഷത്രം = കളിച്ച് പൂർത്തിയാക്കി (“അറിയാം” ഒഴിവാക്കിയവയ്ക്ക് നക്ഷത്രം ഇല്ല). <b class="star r inl">★</b> ചുവപ്പ് നക്ഷത്രം = അവസാനം കളിച്ചത്.</p></main>';
  }

    function settings() {
    openSheet('<h3>ക്രമീകരണങ്ങൾ</h3>' +
      '<label class="row"><span>ശബ്ദം (ശരി/തെറ്റ് ടോൺ)</span><input type="checkbox" id="sndChk" ' + (S.sound ? "checked" : "") + "></label>" +
      '<button type="button" class="btn ghost danger" data-act="reset">പുരോഗതി മുഴുവൻ മായ്ക്കുക</button>' +
      '<button type="button" class="btn" data-act="close">അടയ്ക്കുക</button>');
    $("#sndChk").addEventListener("change", function () { S.sound = this.checked; save(); });
  }
  function openSheet(html) { var s = $("#sheet"); s.innerHTML = '<div class="sheet-in">' + html + "</div>"; s.hidden = false; }
  function closeSheet() { $("#sheet").hidden = true; }

  /* ---------- അക്ഷര യാത്ര ---------- */
  function openLetter(i, t) { t = t || "ar"; clearGame(); setTrack(t); S.lastTrack = t; S[LK] = i; save(); flow = { track: t, idx: i, stage: P(i).done ? 0 : P(i).st }; stage(); }
  function openWords() { clearGame(); setTrack("w"); flow = { track: "w", idx: 0, stage: P(0).done ? 0 : Math.min(P(0).st, 1) }; stage(); }
  function top(extra) {
    var l = LET[flow.idx], st = flow.stage;
    var dots = stg().map(function (n, k) { return '<i class="' + (k < st ? "d" : k === st ? "c" : "") + '"></i>'; }).join("");
    return '<header class="bar"><button type="button" class="icon" data-act="home" aria-label="തിരികെ">‹</button>' +
      '<div class="ttl"><b>' + (flow.track === "w" ? "മലയാള വാക്കുകൾ" : (flow.idx + 1) + ". " + esc(l.name)) + '</b><span>' + stg()[st] + "</span></div>" +
      '' + (flow.track === "w" ? "<span></span>" : '<button type="button" class="skip" data-act="skip">അറിയാം ⏭</button>') + "</header><div class=\"steps\" aria-hidden=\"true\">" + dots + "</div>" + (extra || "");
  }
  function stage() {
    clearGame();
    var st = flow.stage;
    if (st >= stg().length) return finishLetter();
    (flow.track === "w" ? [wSelect, wCompose] : flow.track === "am" ? [learnCard, carsGame, formsQuiz, wordsQuiz, joinQuiz, amHark, amCompose, traceStage] : [learnCard, carsGame, formsQuiz, wordsQuiz, joinQuiz, harkQuiz, composeQuiz, traceStage])[st]();
  }
  function passStage() {
    var p = P(flow.idx); flow.stage++; if (flow.stage > p.st) p.st = flow.stage; save();
    sWin(); burst();
    if (flow.stage >= stg().length) { setTimeout(finishLetter, 600); return; }
    root.innerHTML = top() + '<main class="wrap center"><div class="card cele"><div class="big-emoji">🌟</div><h2>ഈ ഘട്ടം പൂർത്തിയായി!</h2><p>അടുത്തത്: <b>' + stg()[flow.stage] + '</b></p><button type="button" class="btn gold big" data-act="next-stage">തുടരാം ▸</button></div></main>';
  }
  function finishLetter() {
    clearGame();
    var p = P(flow.idx); p.done = true; p.skipped = false; p.st = stg().length; save();
    sWin(); burst();
    if (flow.track === "w") {
      S.wDone = true; save();
      root.innerHTML = '<header class="bar"><button type="button" class="icon" data-act="home">‹</button><div class="ttl"><b>അഭിനന്ദനങ്ങൾ</b></div><span></span></header><main class="wrap center"><div class="card cele"><div class="big-emoji">🏆</div><h2>മലയാള വാക്കുകൾ പൂർത്തിയായി!</h2>' + (certReady() ? '<button type="button" class="btn gold big" data-act="cert">🏅 സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ് ചെയ്യൂ</button>' : "") + '<button type="button" class="btn ghost" data-act="open-w">വീണ്ടും കളിക്കാം</button><button type="button" class="btn ghost" data-act="home">അക്ഷരമാലയിലേക്ക്</button></div></main>';
      return;
    }
    var next = flow.idx + 1, l = LET[flow.idx], tk = flow.track;
    root.innerHTML = '<header class="bar"><button type="button" class="icon" data-act="home">‹</button><div class="ttl"><b>അഭിനന്ദനങ്ങൾ</b></div><span></span></header>' +
      '<main class="wrap center"><div class="card cele"><div class="ar huge">' + l.c + '</div><h2>' + esc(l.name) + ' പൂർത്തിയായി! 🎉</h2>' +
      (next < LET.length ? '<p>അടുത്ത അക്ഷരം: <b>' + esc(LET[next].name) + '</b> <span class="ar inl">' + LET[next].c + '</span></p><button type="button" class="btn gold big" data-act="open" data-t="' + tk + '" data-i="' + next + '">അടുത്ത അക്ഷരം ▸</button>' : "<p>ഈ വിഭാഗത്തിലെ എല്ലാ അക്ഷരങ്ങളും പഠിച്ചു. മാഷാ അല്ലാഹ്!</p>") +
      '<button type="button" class="btn ghost" data-act="home">അക്ഷരമാലയിലേക്ക്</button></div></main>';
  }
  function skipLetter() {
    openSheet('<h3>ഈ അക്ഷരം നന്നായി അറിയാമോ?</h3><p>അറിയാമെങ്കിൽ ഈ അക്ഷരം ഒഴിവാക്കി അടുത്തതിലേക്ക് പോകാം. പിന്നീട് ആവശ്യമെങ്കിൽ ഇത് വീണ്ടും തുറന്ന് പഠിക്കാം.</p>' +
      '<button type="button" class="btn gold" data-act="skip-yes">അറിയാം, അടുത്തത്</button><button type="button" class="btn ghost" data-act="close">ഇല്ല, പഠിക്കാം</button>');
  }

  function extraCard(c) {
    var ex = EXTRA[c]; if (!ex) return "";
    var all = c === "ا" ? ex.concat(HAMZA_NOTE) : ex;
    return '<div class="card"><h3>ഇത് കൂടി അറിയണം — മറ്റു രൂപങ്ങൾ</h3><div class="extras">' + all.map(function (e) { return '<div class="ex"><span class="ar">' + e[0] + "</span><p>" + e[1] + "</p></div>"; }).join("") + "</div></div>";
  }
  /* ---------- 1. പരിചയം ---------- */
  function learnCard() {
    var l = LET[flow.idx];
    var forms = formsOf(l.c).map(function (f) { return '<div class="form"><span class="ar">' + f[1] + "</span><small>" + f[0] + "</small></div>"; }).join("");
    root.innerHTML = top() + '<main class="wrap"><div class="card learn"><div class="ar huge" id="bigL"' + (isDig(l.c) ? ' style="font-size:5rem"' : "") + '>' + l.c + '</div>' +
      '<div class="nm">' + esc(l.name) + '</div><div class="snd">ശബ്ദം: <b>“' + esc(l.snd || l.name) + '”</b></div>' +
      '<div class="say"><button type="button" class="btn ghost sm" data-act="say-name">🔊 പേര് കേൾക്കുക</button><button type="button" class="btn ghost sm" data-act="say-snd">🔊 ശബ്ദം കേൾക്കുക</button></div>' +
      '<p class="tip">' + esc(l.tip) + '</p></div>' +
      '<div class="card"><h3>എഴുതുമ്പോൾ ഈ അക്ഷരത്തിന്റെ രൂപങ്ങൾ</h3><div class="forms" dir="rtl">' + forms + "</div>" +
      (l.join ? "" : '<p class="tip">ഈ അക്ഷരം അടുത്ത അക്ഷരത്തോട് ചേർത്ത് എഴുതില്ല. അതുകൊണ്ട് “തുടക്കത്തിൽ”, “നടുവിൽ” രൂപങ്ങൾ ഇല്ല.</p>') + "</div>" +
      (flow.track === "am" ? amChartCard(l) : "") + extraCard(l.c) +
      '<button type="button" class="btn gold big" data-act="learn-ok">പഠിച്ചു, തുടരാം ▸</button></main>';
  }

  /* ---------- 2. കാർ ഗെയിം ---------- */
  var CAR_COLORS = ["#ef5b4c", "#14a38b", "#f4a300", "#7c4dbb", "#3b82f6", "#e0559c"];
  var THEMES = { car: { n: "കാർ", e: "🚗", l: "കാർ" }, boat: { n: "തോണി", e: "⛵", l: "തോണി" }, bird: { n: "പറവ", e: "🐦", l: "പറവ" }, train: { n: "ട്രെയിൻ", e: "🚂", l: "ട്രെയിൻ" } };
  var theme = function () { return THEMES[S.theme] ? S.theme : "car"; };
  function carSvg(col, th) {
    th = th || "car";
    if (th === "boat") return '<svg viewBox="0 0 140 70" width="140" height="70" aria-hidden="true"><path d="M8 46h124l-20 18H30z" fill="' + col + '"/><rect x="68" y="4" width="4" height="44" rx="2" fill="#6b4a2b"/><path d="M74 6c26 6 40 22 44 36H74z" fill="#fff8e1"/><path d="M66 12c-14 8-24 18-30 30h30z" fill="#ffe9a8"/><path d="M0 66q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0" stroke="#bfe6fb" stroke-width="4" fill="none" opacity=".8"/></svg>';
    if (th === "bird") return '<svg viewBox="0 0 140 70" width="140" height="70" aria-hidden="true"><path d="M30 38c0-14 18-22 40-22s44 8 56 22c-12 14-36 22-58 22S30 52 30 38z" fill="' + col + '"/><path d="M126 38l14-10v20z" fill="' + col + '"/><circle cx="30" cy="30" r="13" fill="' + col + '"/><path d="M19 28L2 34l17 4z" fill="#f4a300"/><circle cx="27" cy="27" r="3.4" fill="#1b2a30"/><path class="wing" d="M62 30c10-30 30-30 40-22-4 14-16 24-40 22z" fill="#ffffff" opacity=".55"/></svg>';
    if (th === "train") return '<svg viewBox="0 0 140 70" width="140" height="70" aria-hidden="true"><path d="M20 20h100c6 0 10 4 10 10v22H10V30c0-6 4-10 10-10z" fill="' + col + '"/><rect x="14" y="6" width="16" height="16" rx="3" fill="#2d3a40"/><rect x="92" y="8" width="34" height="12" rx="3" fill="#2d3a40"/><path d="M4 56h132v6H4z" fill="#2d3a40"/><circle cx="32" cy="58" r="9" fill="#1b2a30"/><circle cx="32" cy="58" r="3.5" fill="#c9d4d8"/><circle cx="74" cy="58" r="9" fill="#1b2a30"/><circle cx="74" cy="58" r="3.5" fill="#c9d4d8"/><circle cx="112" cy="58" r="9" fill="#1b2a30"/><circle cx="112" cy="58" r="3.5" fill="#c9d4d8"/></svg>';
    return '<svg viewBox="0 0 140 70" width="140" height="70" aria-hidden="true"><path d="M8 50c0-9 4-14 12-16l18-4 14-16c3-3 6-5 11-5h34c6 0 10 2 14 6l14 15 7 2c8 2 12 7 12 17v6H8z" fill="' + col + '"/>' +
      '<path d="M50 32l9-12c1-2 3-3 5-3h22c3 0 5 1 7 3l10 12z" fill="#e6f4ff" opacity=".92"/><circle cx="38" cy="54" r="11" fill="#1b2a30"/><circle cx="38" cy="54" r="4.5" fill="#c9d4d8"/><circle cx="108" cy="54" r="11" fill="#1b2a30"/><circle cx="108" cy="54" r="4.5" fill="#c9d4d8"/></svg>';
  }
  function carsGame() {
    var idx = flow.idx, T = LET[idx].c, need = 6;
    root.innerHTML = top() + '<main class="wrap"><div class="card tgt"><span id="tgtT"></span><div class="ar big" id="tgtL">' + T + '</div><button type="button" class="btn ghost sm" data-act="say-name">🔊</button></div>' +
      '<div class="meter" id="meter"></div><div class="themes" id="themes"></div><div class="road t-car" id="road"><div class="lines"></div><div class="lane-wrap" id="lanes"></div></div><p class="hint" id="hint"></p></main>';
    var g = game = { score: 0, need: need, over: false };
    var road = $("#road"), lanes = $("#lanes"), meter = $("#meter");
    var LANES = 3, lastLane = [0, 0, 0], lastT = Date.now(), timer = null;
    var drawMeter = function () { meter.innerHTML = Array.from({ length: need }, function (_, i) { return '<i class="' + (i < g.score ? "on" : "") + '">★</i>'; }).join(""); };
    drawMeter();
    var hintDef = function () { return THEMES[theme()].n + " പോകുന്നതിന് മുമ്പ് തൊടുക. തെറ്റായത് തൊട്ടാൽ ഒരു നക്ഷത്രം കുറയും."; };
    function applyTheme() {
      var th = theme(), t = THEMES[th];
      road.className = "road t-" + th + (document.hidden ? " paused" : "");
      lanes.innerHTML = "";
      $("#tgtT").textContent = "ഈ അക്ഷരമുള്ള " + t.n + " പിടിക്കുക";
      $("#hint").textContent = hintDef();
      $("#themes").innerHTML = Object.keys(THEMES).map(function (k) { return '<button type="button" class="thm' + (k === th ? " on" : "") + '" data-act="theme" data-th="' + k + '" aria-label="' + THEMES[k].n + '"><span>' + THEMES[k].e + "</span><small>" + THEMES[k].n + "</small></button>"; }).join("");
      lastLane = [0, 0, 0]; lastT = Date.now() - 2500;
    }
    g.setTheme = function (k) { if (!THEMES[k]) return; S.theme = k; save(); applyTheme(); spawn(); };
    applyTheme();
    function spawn() {
      if (g.over || document.hidden) return;
      var now = Date.now(), free = [];
      for (var i = 0; i < LANES; i++) if (now - lastLane[i] > 2700) free.push(i);
      if (!free.length) return;
      var lane = pick(free), isT = now - lastT > 2300 || Math.random() < 0.3;
      var ch = isT ? T : (Math.random() < 0.6 ? pick(distractLetters(T, 3)) : pick(ALL.filter(function (x) { return x !== T; })));
      if (isT) lastT = now; lastLane[lane] = now;
      var dur = Math.max(4.2, 5.8 - g.score * 0.3);
      var car = document.createElement("button"); car.type = "button"; car.className = "car"; car.dataset.t = ch === T ? "1" : "0";
      car.style.cssText = "top:" + (lane * 33.3 + 4) + "%;animation-duration:" + dur + "s";
      car.setAttribute("aria-label", THEMES[theme()].n);
      car.innerHTML = carSvg(pick(CAR_COLORS), theme()) + '<span class="plate ar">' + ch + "</span>";
      car.addEventListener("animationend", function () { if (car.dataset.t === "1" && !car.dataset.hit && !g.over) { $("#hint").textContent = "ആ " + THEMES[theme()].n + " പോയി. അടുത്തത് വരും, ശ്രദ്ധിക്കൂ!"; } car.remove(); });
      car.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        if (g.over || car.dataset.hit) return;
        car.dataset.hit = "1";
        if (car.dataset.t === "1") {
          g.score++; drawMeter(); sOk(); car.classList.add("ok");
          if (g.score >= g.need) { g.over = true; setTimeout(passStage, 650); }
        } else {
          g.score = Math.max(0, g.score - 1); drawMeter(); sBad(); car.classList.add("bad"); $("#hint").textContent = "ഇത് “" + LET[idx].name + "” അല്ല. ശ്രദ്ധിച്ച് നോക്കൂ.";
        }
        setTimeout(function () { car.remove(); }, 420);
      });
      lanes.appendChild(car);
    }
    spawn(); timer = setInterval(spawn, 650);
    var vis = function () { road.classList.toggle("paused", document.hidden); };
    document.addEventListener("visibilitychange", vis);
    stopGame = function () { clearInterval(timer); g.over = true; document.removeEventListener("visibilitychange", vis); };
  }

  /* ---------- പൊതു ക്വിസ് ---------- */
  function startQuiz(cfg) {
    // cfg: need, round(score) -> {prompt, sub, opts:[{h,ok}], multi, cols, explain, say}, floor(score)
    var g = game = { score: 0, need: cfg.need, cfg: cfg, round: null, lock: false, sel: {} };
    nextRound();
    function nextRound() {
      g.lock = false; g.sel = {};
      var r = g.round = cfg.round(g.score);
      var opts = r.opts.map(function (o, i) { return '<button type="button" class="opt ' + (r.cls || "") + '" data-oi="' + i + '" dir="rtl"><span class="' + (o.plain ? "" : "ar ") + 'txt">' + o.h + "</span></button>"; }).join("");
      root.innerHTML = top() + '<main class="wrap"><div class="meter jv"></div><div class="card q"><div class="qp">' + r.prompt + '</div>' + (r.sub ? '<div class="qs">' + r.sub + "</div>" : "") +
        '<div class="opts c' + (r.cols || 2) + '" id="opts">' + opts + '</div>' +
        (r.multi ? '<button type="button" class="btn gold" id="chk" data-act="quiz-check" disabled>പരിശോധിക്കുക</button>' : "") +
        '<div class="fb" id="fb" hidden></div></div></main>';
      journey($(".meter"), g.score, g.need);
    }
    function evaluate(correct, extra) {
      g.lock = true;
      var r = g.round;
      if (correct) { g.score++; sOk(); } else { g.score = Math.max(cfg.floor ? cfg.floor(g.score) : 0, g.score - 1); sBad(); }
      var fb = $("#fb"), meter = $(".meter"); journey(meter, g.score, g.need);
      fb.hidden = false;
      if (g.score >= g.need && correct) { fb.className = "fb ok"; fb.innerHTML = "<b>ശരി! ✓</b>"; setTimeout(passStage, 700); return; }
      if (correct) { fb.className = "fb ok"; fb.innerHTML = "<b>ശരി! ✓</b>"; setTimeout(nextRound, 800); }
      else { fb.className = "fb bad"; fb.innerHTML = "<b>ഇത് ശരിയല്ല.</b> " + (r.explain ? esc(r.explain) : "ശരിയായ ഉത്തരം പച്ച നിറത്തിൽ കാണുന്നു.") + '<button type="button" class="btn sm" data-act="quiz-next">അടുത്തത് ▸</button>'; }
    }
    g.pickOpt = function (i) {
      if (g.lock) return;
      var r = g.round, el = $('.opt[data-oi="' + i + '"]');
      if (r.multi) {
        g.sel[i] = !g.sel[i]; el.classList.toggle("sel", g.sel[i]);
        $("#chk").disabled = !Object.keys(g.sel).some(function (k) { return g.sel[k]; });
        return;
      }
      var ok = r.opts[i].ok;
      document.querySelectorAll(".opt").forEach(function (b, k) { b.classList.add(r.opts[k].ok ? "right" : (k === i ? "wrong" : "dim")); });
      evaluate(ok);
    };
    g.check = function () {
      if (g.lock) return;
      var r = g.round, ok = true;
      r.opts.forEach(function (o, i) { if (!!g.sel[i] !== !!o.ok) ok = false; });
      document.querySelectorAll(".opt").forEach(function (b, i) { var o = r.opts[i]; b.classList.add(o.ok ? "right" : (g.sel[i] ? "wrong" : "dim")); });
      $("#chk").hidden = true;
      evaluate(ok);
    };
    g.next = nextRound;
  }

  /* ---------- 3. രൂപങ്ങൾ ---------- */
  function formsQuiz() {
    var T = LET[flow.idx].c, tf = formsOf(T);
    startQuiz({ need: 6, round: function () {
      var ex = (EXTRA[T] || []).map(function (e) { return e[0]; });
      var want = Math.min(tf.length + ex.length, 2 + rnd(2)), good = ex.length ? [pick(ex)].concat(shuffle(tf).slice(0, want - 1).map(function (f) { return f[1]; })) : shuffle(tf).slice(0, want).map(function (f) { return f[1]; });
      var opts = good.map(function (s) { return { h: s, ok: true }; });
      var seen = {}; tf.forEach(function (f) { seen[f[1]] = 1; }); ex.forEach(function (e) { seen[e] = 1; });
      if (T === "ا") ["ؤ", "ئ"].forEach(function (h) { if (opts.length < 7) { seen[h] = 1; opts.push({ h: h, ok: false }); } });
      var d = distractLetters(T, 8), g = 0;
      while (opts.length < 8 && g++ < 60) {
        var c = d[g % d.length], f = pick(formsOf(c)); if (seen[f[1]]) continue; seen[f[1]] = 1; opts.push({ h: f[1], ok: false });
      }
      return { multi: true, cols: 4, cls: "tilebig", prompt: "<b>" + esc(LET[flow.idx].name) + '</b> <span class="ar inl">' + T + "</span> ന്റെ രൂപങ്ങൾ എല്ലാം തൊടുക", sub: ex.length ? "ഈ അക്ഷരത്തിന് ഹംസ/മദ്ദ് പോലുള്ള മറ്റു രൂപങ്ങളും ഉണ്ട്. അവയും തൊടുക." : "ഒരേ അക്ഷരം തുടക്കത്തിലും നടുവിലും അവസാനത്തിലും മാറിമാറി എഴുതും.", opts: shuffle(opts), explain: "ശരിയായ രൂപങ്ങൾ പച്ച നിറത്തിൽ കാണിച്ചിരിക്കുന്നു. പുള്ളികളും വളവും ശ്രദ്ധിക്കുക." };
    } });
  }

  /* ---------- 4. വാക്കുകൾ ---------- */
  function wordsQuiz() {
    var idx = flow.idx, T = LET[idx].c, onlyLearned = idx >= 2 || TR === "am", pool = onlyLearned ? learned(idx) : ALL;
    startQuiz({ need: 6, round: function () {
      var nG = 2 + rnd(2), good = uniqueWords(nG, function () { return rndWord(pool, wlen(pool), T, null); });
      var gs = good.map(function (w) { return w.join(""); });
      var bad = uniqueWords(6 - good.length + 3, function () { return rndWord(pool, wlen(pool), null, [T]); }).map(function (w) { return w.join(""); }).filter(function (s) { return gs.indexOf(s) < 0; }).slice(0, 6 - good.length);
      var opts = gs.map(function (s) { return { h: s, ok: true }; }).concat(bad.map(function (s) { return { h: s, ok: false }; }));
      return { multi: true, cols: 3, cls: "wordbig", prompt: '<span class="ar inl">' + T + "</span> ഉള്ള വാക്കുകൾ എല്ലാം തൊടുക", sub: "വാക്കിന് അർത്ഥം നോക്കേണ്ട, അക്ഷരം മാത്രം നോക്കുക.", opts: shuffle(opts), explain: "ഈ അക്ഷരം ഉള്ള വാക്കുകൾ പച്ച നിറത്തിൽ കാണിച്ചിരിക്കുന്നു." };
    } });
  }

  /* ---------- 5. ചേർത്തെഴുത്ത് ---------- */
  function joinQuiz() {
    var idx = flow.idx, T = LET[idx].c, pool = learned(idx);
    var hasPair = function (w) { for (var i = 0; i < w.length - 1; i++) if (joinsNext(w[i])) return true; return false; };
    var possible = pool.some(function (c) { return joinsNext(c); }) && pool.length > 1;
    if (!possible) {
      root.innerHTML = top() + '<main class="wrap"><div class="card cele"><div class="big-emoji">✍️</div><h2>ചേർത്തെഴുത്ത്</h2><p><span class="ar inl">' + T + "</span> അടുത്ത അക്ഷരത്തോട് ചേർത്ത് എഴുതില്ല. കൂടുതൽ അക്ഷരങ്ങൾ പഠിക്കുമ്പോൾ ഈ ഘട്ടത്തിൽ ചേർത്തെഴുത്ത് പരിശീലിക്കാം.</p>" +
        '<button type="button" class="btn gold big" data-act="auto-pass">മനസ്സിലായി, തുടരാം ▸</button></div></main>';
      return;
    }
    startQuiz({ need: 6, round: function () {
      var w, g = 0;
      do { w = rndWord(pool, 2 + rnd(3), T, null); } while (!hasPair(w) && g++ < 80);
      var good = w.join(""), kind = Math.random() < 0.5 ? "sep" : "stub", bad, why;
      if (kind === "sep" && hasPair(w)) { bad = w.join(ZWNJ); why = "ഈ അക്ഷരങ്ങൾ പരസ്പരം ചേർത്ത് എഴുതണം. വിട്ടെഴുതിയത് തെറ്റാണ്."; }
      else { bad = ZWJ + good; why = "ആദ്യ അക്ഷരത്തിന് മുമ്പ് ചേരാൻ ഒന്നുമില്ല. അനാവശ്യമായി ചേർത്തെഴുതിയത് തെറ്റാണ്."; }
      return { cols: 2, cls: "wordbig xl", prompt: "ശരിയായി എഴുതിയത് ഏത്?", sub: "അക്ഷരങ്ങൾ ചേരേണ്ടിടത്ത് ചേർന്നും വിടേണ്ടിടത്ത് വിട്ടും എഴുതിയതാണ് ശരി.", opts: shuffle([{ h: good, ok: true }, { h: bad, ok: false }]), explain: why };
    } });
  }

  /* ---------- 6. ഹർകത്ത് ---------- */
  function harkWord(idx, spec) {
    var pool = learned(idx), nonAlif = pool.filter(function (c) { return c !== "ا"; });
    if (idx === 0) {
      var m0 = spec.mark || pick(["fatha", "kasra", "damma"]);
      return { arr: [{ c: alifFor(m0), m: spec.type === "tan" ? MK[spec.tan || "tf"].ch : MK[m0].ch }], first: m0, sukun: false, tan: spec.type === "tan" };
    }
    var len = spec.type === "suk" ? 3 : 2 + rnd(2);
    if (idx === 1) len = Math.min(len, 3);
    var T = LET[idx].c, arr = [];
    for (var i = 0; i < len; i++) {
      var c = i === 0 ? (Math.random() < 0.6 ? T : pick(pool)) : pick(nonAlif.length ? nonAlif : pool);
      if (i === len - 1 && spec.type === "tan" && nonAlif.length) c = pick(nonAlif);
      arr.push({ c: c, m: "" });
    }
    arr.forEach(function (x, i) { x.m = MK[pick(["fatha", "kasra", "damma"])].ch; });
    if (spec.type === "suk") { var p = 1 + rnd(2); if (spec.good) arr[p].m = MK.sukun.ch; else arr.forEach(function (x, i) { if (i) x.m = MK[pick(["fatha", "kasra", "damma"])].ch; }); }
    if (spec.type === "tan") { arr[len - 1].m = spec.good ? MK[pick(["tf", "tk", "td"])].ch : MK[pick(["fatha", "kasra", "damma"])].ch; }
    if (spec.type === "first") {
      arr[0].m = MK[spec.mark].ch;
      var firstMarks = ["fatha", "kasra", "damma"];
      if (!spec.good) arr[0].m = MK[pick(firstMarks.filter(function (k) { return k !== spec.mark; }))].ch;
    }
    if (arr[0].c === "ا") { var mk0 = Object.keys(MK).filter(function (k) { return MK[k].ch === arr[0].m; })[0]; arr[0].c = alifFor(mk0); }
    return { arr: arr };
  }
  var drawHW = function (arr) { return arr.map(function (x) { return x.c + x.m; }).join(""); };
  function harkIntro(go) {
    var idx = flow.idx, base = LET[idx].c, ORD = ["fatha", "kasra", "damma", "sukun", "tf"], POS = { fatha: "മുകളിൽ", kasra: "താഴെ", damma: "മുകളിൽ", sukun: "മുകളിൽ", tf: "മുകളിൽ" }, cur = 0, timer = null, auto = true;
    var chips = ORD.map(function (k, i) { return '<button type="button" class="hchip" data-act="hk-pick" data-i="' + i + '">' + (k === "tf" ? "തൻവീൻ" : MK[k].ml) + "</button>"; }).join("");
    root.innerHTML = top() + '<main class="wrap"><div class="card hintro"><h3>ഹർകത്ത് — അക്ഷരത്തിന് ശബ്ദം നൽകുന്ന അടയാളങ്ങൾ</h3><div class="hdemo" id="hdemo"></div><div class="hchips">' + chips + '</div><button type="button" class="btn ghost sm" data-act="hk-say">🔊 കേൾക്കുക</button></div>' +
      '<button type="button" class="btn gold big" data-act="hk-go">മനസ്സിലായി, കളിക്കാം ▸</button></main>';
    function show(i) {
      cur = i; var k = ORD[i], tk = k === "tf" ? ["tf", "tk", "td"][Math.floor(Date.now() / 3000) % 3] : k;
      if (k === "tf") tk = "tf";
      var low = k === "kasra";
      $("#hdemo").innerHTML = '<div class="hstage"><span class="p0 ar">' + base + '</span><span class="p1 ar">' + base + MK[tk].ch + '</span><span class="harr ' + (low ? "lo" : "hi") + '">' + (low ? "⬆" : "⬇") + "</span></div>" +
        '<div class="hname">' + MK[tk].ml + '</div><div class="hsnd">“' + MK[tk].snd + '” — അടയാളം അക്ഷരത്തിന്റെ <b>' + POS[k] + "</b></div>";
      document.querySelectorAll(".hchip").forEach(function (c, j) { c.classList.toggle("on", j === i); });
    }
    show(0);
    timer = setInterval(function () { if (auto) show((cur + 1) % ORD.length); }, 3400);
    stopGame = function () { clearInterval(timer); };
    game = { hkPick: function (i) { auto = false; show(i); }, hkSay: function () { var k = ORD[cur]; speak(base + MK[k].ch); }, hkGo: function () { clearInterval(timer); go(); } };
  }
  function harkQuiz() { harkIntro(harkRun); }
  function harkRun() {
    var idx = flow.idx, seq = ["fatha", "fatha", "fatha", "kasra", "kasra", "kasra", "damma", "damma", "damma", "suk", "suk", "suk", "tan", "tan", "tan"];
    startQuiz({ need: seq.length, floor: function (s) { return Math.floor(s / 3) * 3; }, round: function (score) {
      var kind = seq[Math.min(score, seq.length - 1)], opts = [], prompt, sub;
      if (idx === 0) {
        var A3 = ["اَ", "اِ", "اُ"], S1 = "اْ", TN = ["اً", "اٍ", "اٌ"], good, bad, pr, sb;
        if (kind === "suk") { good = [S1]; bad = A3; pr = "<b>സുകൂൻ</b> <span class=\"ar inl\">ـْ</span> ഉള്ള അക്ഷരം തൊടുക"; sb = "സുകൂൻ ഉള്ള അക്ഷരത്തിന് സ്വരമില്ല."; }
        else if (kind === "tan") { good = TN.slice(0, 2); bad = A3; pr = "<b>തൻവീൻ</b> <span class=\"ar inl\">ـً ـٍ ـٌ</span> ഉള്ള അക്ഷരങ്ങൾ എല്ലാം തൊടുക"; sb = "തൻവീൻ = അൻ / ഇൻ / ഉൻ."; }
        else { good = [kind === "fatha" ? A3[0] : kind === "kasra" ? A3[1] : A3[2]]; bad = A3.concat([S1]).filter(function (x) { return good.indexOf(x) < 0; }); pr = "<b>" + MK[kind].ml + '</b> <span class="ar inl">ـ' + MK[kind].ch + "</span> ഉള്ള അക്ഷരം തൊടുക"; sb = MK[kind].ml + " = “" + MK[kind].snd + "” എന്ന ശബ്ദം."; }
        return { multi: true, cols: 2, cls: "wordbig xl", prompt: pr, sub: sb, opts: shuffle(good.map(function (h) { return { h: h, ok: true }; }).concat(bad.map(function (h) { return { h: h, ok: false }; }))), explain: "ശരിയായ അക്ഷരം പച്ച നിറത്തിൽ കാണിച്ചിരിക്കുന്നു. അടയാളം ഏത് സ്ഥാനത്താണെന്ന് ശ്രദ്ധിക്കുക." };
      }
      var strOf = function (spec) { return drawHW(harkWord(idx, spec).arr); };
      var seen = {};
      var add = function (spec, ok) { for (var t = 0; t < 30; t++) { var s = strOf(spec); if (!seen[s]) { seen[s] = 1; opts.push({ h: s, ok: ok }); return; } } };
      if (kind === "suk") {
        var ng = 2 + rnd(2); for (var i = 0; i < ng; i++) add({ type: idx === 0 ? "first" : "suk", good: true, mark: "fatha" }, true);
        if (idx === 0) { opts.length = 0; seen = {}; for (var a = 0; a < ng; a++) { var s1 = "ا" + MK.sukun.ch; if (!seen[s1 + a]) { seen[s1 + a] = 1; opts.push({ h: s1, ok: true }); } } }
        for (var j = opts.length; j < 6; j++) add({ type: idx === 0 ? "first" : "suk", good: false, mark: pick(["fatha", "kasra", "damma"]) }, false);
        prompt = "<b>സുകൂൻ</b> <span class=\"ar inl\">ـْ</span> ഉള്ള അക്ഷരമുള്ള വാക്കുകൾ എല്ലാം തൊടുക"; sub = "സുകൂൻ ഉള്ള അക്ഷരത്തിന് സ്വരമില്ല.";
      } else if (kind === "tan") {
        var ng2 = 2 + rnd(2); for (var k = 0; k < ng2; k++) add({ type: "tan", good: true }, true);
        for (var m = opts.length; m < 6; m++) add({ type: "tan", good: false }, false);
        prompt = "<b>തൻവീൻ</b> <span class=\"ar inl\">ـً ـٍ ـٌ</span> ഉള്ള വാക്കുകൾ എല്ലാം തൊടുക"; sub = "തൻവീൻ വാക്കിന്റെ അവസാന അക്ഷരത്തിലാണ് വരുക (അൻ / ഇൻ / ഉൻ).";
      } else {
        var ng3 = 2 + rnd(2); for (var q = 0; q < ng3; q++) add({ type: "first", mark: kind, good: true }, true);
        for (var z = opts.length; z < 6; z++) add({ type: "first", mark: kind, good: false }, false);
        prompt = "ആദ്യ അക്ഷരത്തിന് <b>" + MK[kind].ml + '</b> <span class="ar inl">ـ' + MK[kind].ch + "</span> ഉള്ള വാക്കുകൾ എല്ലാം തൊടുക"; sub = MK[kind].ml + " = “" + MK[kind].snd + "” എന്ന ശബ്ദം.";
      }
      return { multi: true, cols: 3, cls: "wordbig", prompt: prompt, sub: sub, opts: shuffle(opts), explain: "ശരിയായ വാക്കുകൾ പച്ച നിറത്തിൽ കാണിച്ചിരിക്കുന്നു. അടയാളം ഏത് അക്ഷരത്തിന്റെ മുകളിൽ/താഴെ ആണെന്ന് ശ്രദ്ധിക്കുക." };
    } });
  }

  /* ---------- 7. ഹർകത്തോടെ എഴുതാം ---------- */
  function composeQuiz() {
    var idx = flow.idx, T = LET[idx].c, pool = idx === 0 ? ["ا"] : learned(idx), marks = ["fatha", "kasra", "damma", "sukun", "tf", "tk", "td"];
    var built = "";
    var g = game = { score: 0, need: 6, lock: false, round: null };
    function newRound() {
      var mk = pick(marks), glyph = T;
      return { mk: mk, expected: glyph + MK[mk].ch, explain: "ശരിയായ രൂപം: " + glyph + MK[mk].ch };
    }
    function draw() {
      var r = g.round; built = "";
      var keys = pool.map(function (c) { return '<button type="button" class="key ar" data-act="key" data-v="' + c + '">' + c + "</button>"; }).join("");
      var mkeys = marks.map(function (k) { return '<button type="button" class="key mk" data-act="key" data-v="' + MK[k].ch + '"><span class="ar">ـ' + MK[k].ch + "</span><small>" + MK[k].ml + "</small></button>"; }).join("");
      root.innerHTML = top() + '<main class="wrap"><div class="meter jv"></div><div class="card q"><div class="qp"><span class="ar inl">' + T + "</span> ന് <b>" + MK[r.mk].ml + "</b> നൽകി എഴുതുക</div>" +
        '<div class="qs">ആദ്യം അക്ഷരം, പിന്നെ അടയാളം തൊടുക.</div><div class="slot ar" id="slot" dir="rtl">&nbsp;</div>' +
        '<div class="kb letters" dir="rtl">' + keys + '</div><div class="kb marks">' + mkeys + "</div>" +
        '<div class="row2"><button type="button" class="btn ghost sm" data-act="key-del">⌫ മായ്ക്കുക</button><button type="button" class="btn gold" data-act="key-check">പരിശോധിക്കുക</button></div><div class="fb" id="fb" hidden></div></div></main>';
      journey($(".meter"), g.score, g.need);
    }
    g.keyAdd = function (v) { if (g.lock) return; built += v; var sl = $("#slot"); sl.textContent = built; sl.classList.remove("pop"); void sl.offsetWidth; sl.classList.add("pop"); };
    g.keyDel = function () { if (g.lock) return; built = Array.from(built).slice(0, -1).join(""); $("#slot").innerHTML = built || "&nbsp;"; };
    g.keyCheck = function () {
      if (g.lock || !built) return;
      g.lock = true;
      var ok = built === g.round.expected, fb = $("#fb");
      fb.hidden = false;
      if (ok) {
        g.score++; sOk(); fb.className = "fb ok"; fb.innerHTML = "<b>ശരി! ✓</b>"; journey($(".meter"), g.score, g.need);
        if (g.score >= g.need) setTimeout(passStage, 700); else setTimeout(function () { g.round = newRound(); g.lock = false; draw(); }, 800);
      } else {
        g.score = Math.max(0, g.score - 1); sBad(); fb.className = "fb bad"; fb.innerHTML = "<b>ഇത് ശരിയല്ല.</b> " + esc(g.round.explain) + '<button type="button" class="btn sm" data-act="quiz-next">അടുത്തത് ▸</button>'; journey($(".meter"), g.score, g.need);
      }
    };
    g.next = function () { g.round = newRound(); g.lock = false; draw(); };
    g.round = newRound(); draw();
  }

  /* ---------- 8. എഴുതി നോക്കാം ---------- */
  function traceStage() {
    var idx = flow.idx, T = LET[idx].c, fs = formsOf(T), seq = fs.length === 4 ? [fs[0], fs[1], fs[3]] : [fs[0], fs[1], fs[0]], step = 0;
    var cvs, ctx, drawing = false, len = 0, last = null;
    function render() {
      var f = seq[step];
      root.innerHTML = top() + '<main class="wrap"><div class="meter jv"></div><div class="card q"><div class="qp"><b>' + esc(LET[idx].name) + "</b> — " + f[0] + ' രൂപം എഴുതുക</div><div class="qs">വിരൽ കൊണ്ട് ഇളം നിറത്തിലുള്ള അക്ഷരത്തിന് മുകളിലൂടെ എഴുതുക. ഏകദേശം ഈ രൂപം കിട്ടിയാൽ മതി. ഉസ്താദിനെ കാണിക്കാം.</div>' +
        '<div class="pad"><div class="guide ar" dir="rtl">' + f[1] + '</div><canvas id="cv" width="640" height="640"></canvas></div>' +
        '<div class="row2"><button type="button" class="btn ghost sm" data-act="tr-clear">↺ മായ്ക്കുക</button><button type="button" class="btn gold" id="trOk" data-act="tr-ok" disabled>എഴുതി ✓</button></div></div></main>';
      journey($(".meter"), step, seq.length);
      cvs = $("#cv"); ctx = cvs.getContext("2d"); ctx.lineWidth = 22; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#0e5a57"; len = 0;
      var pos = function (e) { var r = cvs.getBoundingClientRect(); return { x: (e.clientX - r.left) * cvs.width / r.width, y: (e.clientY - r.top) * cvs.height / r.height }; };
      cvs.addEventListener("pointerdown", function (e) { drawing = true; last = pos(e); try { cvs.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(last.x + 0.1, last.y + 0.1); ctx.stroke(); });
      cvs.addEventListener("pointermove", function (e) { if (!drawing) return; var p = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); len += Math.hypot(p.x - last.x, p.y - last.y); last = p; if (len > 130) $("#trOk").disabled = false; });
      var up = function () { drawing = false; };
      cvs.addEventListener("pointerup", up); cvs.addEventListener("pointercancel", up);
    }
    game = { trClear: function () { ctx.clearRect(0, 0, cvs.width, cvs.height); len = 0; $("#trOk").disabled = true; }, trOk: function () { step++; sOk(); if (step >= seq.length) passStage(); else render(); } };
    render();
  }

  /* ================= അറബി മലയാളം ================= */
  var VOW = {
    "-": { n: "സുകൂൻ (അടയാളം ഒന്നുമില്ല)", sg: "്" }, a: { n: "ഫത്ഹ്", sg: "" }, A: { n: "ഫത്ഹ് + അലിഫ്", sg: "ാ" },
    i: { n: "കസ്ർ", sg: "ി" }, I: { n: "കസ്ർ + യാഅ്", sg: "ീ" }, u: { n: "ളമ്മ്", sg: "ു" }, U: { n: "ളമ്മ് + വാവ്", sg: "ൂ" },
    e: { n: "എ-അടയാളം", sg: "െ" }, E: { n: "എ-അടയാളം + യാഅ്", sg: "േ" }, o: { n: "ഒ-അടയാളം", sg: "ൊ" }, O: { n: "ഒ-അടയാളം + വാവ്", sg: "ോ" }
  };
  var MKC = { a: "َ", i: "ِ", u: "ُ" };
  var MKN = { a: "ഫത്ഹ്", i: "കസ്ർ", u: "ളമ്മ്", e: "എ", o: "ഒ" };
  var COUNTER = { a: "A", A: "a", i: "I", I: "i", u: "U", U: "u", e: "E", E: "e", o: "O", O: "o", "-": "a" };
  var mlSyl = function (l, v) { return l.ml + VOW[v].sg; };
  function amCells(c, v) {
    var m = (v === "a" || v === "A") ? ["a"] : (v === "i" || v === "I") ? ["i"] : (v === "u" || v === "U") ? ["u"] : (v === "e" || v === "E") ? ["e"] : (v === "o" || v === "O") ? ["o"] : [];
    var cells = [{ c: c, m: m }];
    if (v === "A") cells.push({ c: "ا", m: [] });
    if (v === "I" || v === "E") cells.push({ c: "ي", m: [] });
    if (v === "U" || v === "O") cells.push({ c: "و", m: [] });
    return cells;
  }
  function cellsHtml(cells) {
    return cells.map(function (x) {
      var t = x.c, ov = "";
      x.m.forEach(function (k) { if (k === "e" || k === "o") ov += '<i class="mk ' + k + '"></i>'; else t += MKC[k]; });
      return ov ? '<span class="amx">' + t + ov + "</span>" : t;
    }).join("");
  }
  var amSyl = function (c, v) { return cellsHtml(amCells(c, v)); };
  var cellsKey = function (cells) { return cells.map(function (x) { return x.c + ":" + x.m.slice().sort().join(","); }).join("|"); };
  var SIGN = { "ാ": "A", "ി": "i", "ീ": "I", "ു": "u", "ൂ": "U", "െ": "e", "േ": "E", "ൊ": "o", "ോ": "O" };
  function parseWord(ml) {
    var out = [], ch = Array.from(ml), i = 0;
    while (i < ch.length) {
      var c = ch[i], ar = window.AM_MAP[c];
      if (ar) {
        var v = "a"; i++;
        if (ch[i] === "െ" && ch[i + 1] === "ാ") { v = "o"; i += 2; }
        else if (ch[i] === "േ" && ch[i + 1] === "ാ") { v = "O"; i += 2; }
        else if (SIGN[ch[i]]) { v = SIGN[ch[i]]; i++; }
        else if (ch[i] === "്") { v = "-"; i++; }
        out.push({ c: ar, v: v }); continue;
      }
      if (window.AM_CHILLU[c]) { out.push({ c: window.AM_CHILLU[c], v: "-" }); i++; continue; }
      if (c === "ം") { out.push({ c: "م", v: "-" }); i++; continue; }
      i++;
    }
    return out;
  }
  var wordCells = function (sy) { var cells = []; sy.forEach(function (s) { cells = cells.concat(amCells(s.c, s.v)); }); return cells; };
  var ALLV = ["-", "a", "i", "u", "e", "o", "A", "I", "U", "E", "O"];

  function amChartCard(l) {
    var order = ["-", "a", "A", "i", "I", "u", "U", "e", "E", "o", "O"];
    return '<div class="card"><h3>ഈ അക്ഷരം സ്വരങ്ങളോടൊപ്പം</h3><div class="chart" dir="rtl">' + order.map(function (v) {
      return '<div class="ex"><span class="ar">' + amSyl(l.c, v) + '</span><p class="mlt">' + mlSyl(l, v) + "</p></div>";
    }).join("") + '</div><p class="tip">ഒന്നും ഇടാത്ത രൂപം (സുകൂൻ) = സ്വരമില്ലാത്ത ശബ്ദം. ചുവന്ന അടയാളങ്ങൾ “എ”, “ഒ” എന്നിവയാണ്.</p></div>';
  }

  function amIntro(go) {
    var l = LET[flow.idx], c = l.c, cur = 0, timer = null, auto = true;
    var DESC = {
      "-": "അടയാളം ഒന്നുമില്ല = സുകൂൻ. സ്വരമില്ലാത്ത ശബ്ദം.", a: "ഫത്ഹ് (മുകളിൽ ഒരു വര) = “അ”", A: "ഫത്ഹ് + അലിഫ് = “ആ”",
      i: "കസ്ർ (താഴെ ഒരു വര) = “ഇ”", I: "കസ്ർ + യാഅ് = “ഈ”", u: "ളമ്മ് = “ഉ”", U: "ളമ്മ് + വാവ് = “ഊ”",
      e: "ചുവന്ന എ-അടയാളം = “എ”", E: "എ-അടയാളം + യാഅ് = “ഏ”", o: "ചുവന്ന ഒ-അടയാളം = “ഒ”", O: "ഒ-അടയാളം + വാവ് = “ഓ”"
    };
    var chips = ALLV.map(function (v, i) { return '<button type="button" class="hchip" data-act="hk-pick" data-i="' + i + '">' + mlSyl(l, v) + "</button>"; }).join("");
    root.innerHTML = top() + '<main class="wrap"><div class="card hintro"><h3>സ്വരങ്ങൾ — അക്ഷരത്തോടൊപ്പം വരുന്ന അടയാളങ്ങൾ</h3><div class="hdemo" id="hdemo"></div><div class="hchips">' + chips + '</div><button type="button" class="btn ghost sm" data-act="hk-say">🔊 കേൾക്കുക</button></div>' +
      '<button type="button" class="btn gold big" data-act="hk-go">മനസ്സിലായി, കളിക്കാം ▸</button></main>';
    function show(i) {
      cur = i; var v = ALLV[i], low = v === "i" || v === "I", fs = isDig(c) ? ' style="font-size:4.4rem"' : "";
      $("#hdemo").innerHTML = '<div class="hstage"><span class="p0 ar"' + fs + ">" + c + '</span><span class="p1 ar"' + fs + ">" + amSyl(c, v) + "</span>" + (v === "-" ? "" : '<span class="harr ' + (low ? "lo" : "hi") + '">' + (low ? "⬆" : "⬇") + "</span>") + '</div><div class="hname ml">' + mlSyl(l, v) + '</div><div class="hsnd">' + DESC[v] + "</div>";
      document.querySelectorAll(".hchip").forEach(function (b, j) { b.classList.toggle("on", j === i); });
    }
    show(0);
    timer = setInterval(function () { if (auto) show((cur + 1) % ALLV.length); }, 3600);
    stopGame = function () { clearInterval(timer); };
    game = { hkPick: function (i) { auto = false; show(i); }, hkSay: function () { speak(mlSyl(l, ALLV[cur]), "ml"); }, hkGo: function () { clearInterval(timer); go(); } };
  }
  function amHark() { amIntro(amHarkRun); }
  function amHarkRun() {
    var l = LET[flow.idx], c = l.c, others = ALL.filter(function (x) { return x !== c; });
    var seq = ["-", "-", "-", "a", "a", "a", "i", "i", "i", "u", "u", "u", "e", "e", "e", "o", "o", "o", "A", "I", "U", "E", "O"];
    startQuiz({ need: seq.length, floor: function (s) { return s >= 18 ? 18 : Math.floor(s / 3) * 3; }, round: function (score) {
      var v = seq[Math.min(score, seq.length - 1)], seen = {}, opts = [];
      var add = function (cc, vv, ok) { var h = amSyl(cc, vv); if (seen[h]) return; seen[h] = 1; opts.push({ h: h, ok: ok }); };
      add(c, v, true);
      add(c, COUNTER[v], false);
      shuffle(ALLV.filter(function (x) { return x !== v && x !== COUNTER[v]; })).slice(0, 2).forEach(function (x) { add(c, x, false); });
      var g = 0; while (opts.length < 4 && g++ < 20) add(pick(distractLetters(c, 2).concat(pick(others))), v, false);
      return { multi: false, cols: 2, cls: "wordbig xl", prompt: '<span class="mlbig">' + mlSyl(l, v) + "</span> — അറബി മലയാളത്തിൽ ഏതാണ്?", sub: VOW[v].n, opts: shuffle(opts), explain: "ശരിയായത് പച്ച നിറത്തിൽ. " + VOW[v].n + ": ചുവന്ന അടയാളവും അലിഫ്/യാഅ്/വാവ് ചേർന്നിട്ടുണ്ടോ എന്നും ശ്രദ്ധിക്കുക." };
    } });
  }

  /* അക്ഷരം + അടയാളം തൊട്ട് എഴുതുന്ന കീബോർഡ് */
  function composeEngine(cfg) {
    var g = game = { score: 0, need: cfg.need, lock: false, round: null }, cells = [];
    var markLbl = function (k) { return (k === "e" || k === "o") ? '<i class="mk ' + k + ' inl"></i>' : '<span class="ar">ـ' + MKC[k] + "</span>"; };
    function draw() {
      var r = g.round; cells = [];
      var keys = r.letters.map(function (c) { return '<button type="button" class="key ar" data-act="key" data-v="' + c + '">' + c + "</button>"; }).join("");
      var mkeys = r.marks.map(function (k) { return '<button type="button" class="key mk" data-act="key" data-m="' + k + '">' + markLbl(k) + "<small>" + MKN[k] + "</small></button>"; }).join("");
      root.innerHTML = top() + '<main class="wrap"><div class="meter jv"></div><div class="card q"><div class="qp">' + r.prompt + '</div><div class="qs">' + (r.sub || "") + '</div><div class="slot ar" id="slot" dir="rtl">&nbsp;</div>' +
        '<div class="kb letters" dir="rtl">' + keys + '</div><div class="kb marks">' + mkeys + "</div>" +
        '<div class="row2"><button type="button" class="btn ghost sm" data-act="key-del">⌫ മായ്ക്കുക</button><button type="button" class="btn gold" data-act="key-check">പരിശോധിക്കുക</button></div><div class="fb" id="fb" hidden></div></div></main>';
      journey($(".meter"), g.score, g.need);
    }
    function slot() { var sl = $("#slot"); sl.innerHTML = cells.length ? cellsHtml(cells) : "&nbsp;"; sl.classList.remove("pop"); void sl.offsetWidth; sl.classList.add("pop"); }
    g.keyAdd = function (v, m) {
      if (g.lock) return;
      if (m) { if (!cells.length) return toast("ആദ്യം അക്ഷരം തൊടുക"); var last = cells[cells.length - 1]; if (last.m.indexOf(m) < 0) last.m.push(m); }
      else cells.push({ c: v, m: [] });
      slot();
    };
    g.keyDel = function () { if (g.lock || !cells.length) return; var last = cells[cells.length - 1]; if (last.m.length) last.m.pop(); else cells.pop(); slot(); };
    g.keyCheck = function () {
      if (g.lock || !cells.length) return;
      g.lock = true;
      var r = g.round, ok = cellsKey(cells) === cellsKey(r.exp), fb = $("#fb"); fb.hidden = false;
      if (ok) {
        g.score++; sOk(); fb.className = "fb ok"; fb.innerHTML = "<b>ശരി! ✓</b>"; journey($(".meter"), g.score, g.need);
        if (g.score >= g.need) setTimeout(passStage, 700); else setTimeout(function () { g.round = cfg.newRound(); g.lock = false; draw(); }, 800);
      } else {
        g.score = Math.max(0, g.score - 1); sBad(); fb.className = "fb bad"; fb.innerHTML = '<b>ഇത് ശരിയല്ല.</b> ശരിയായ എഴുത്ത്: <span class="ar inl">' + cellsHtml(r.exp) + '</span><button type="button" class="btn sm" data-act="quiz-next">അടുത്തത് ▸</button>'; journey($(".meter"), g.score, g.need);
      }
    };
    g.next = function () { g.round = cfg.newRound(); g.lock = false; draw(); };
    g.round = cfg.newRound(); draw();
  }
  function amCompose() {
    var l = LET[flow.idx], c = l.c;
    composeEngine({ need: 6, newRound: function () {
      var v = pick(ALLV), extra = shuffle(ALL.filter(function (x) { return x !== c; })).slice(0, 2);
      var letters = shuffle([c, "ا", "و", "ي"].concat(extra).filter(function (x, i, a) { return a.indexOf(x) === i; }));
      return { prompt: '<span class="mlbig">' + mlSyl(l, v) + "</span> അറബി മലയാളത്തിൽ എഴുതുക", sub: "ആദ്യം അക്ഷരം, പിന്നെ അടയാളം; “ആ, ഈ, ഊ, ഏ, ഓ” ആണെങ്കിൽ അലിഫ്/യാഅ്/വാവ് കൂടി ചേർക്കണം.", letters: letters, marks: ["a", "i", "u", "e", "o"], exp: amCells(c, v) };
    } });
  }

  /* ---------- മലയാള വാക്കുകൾ ---------- */
  var lastWord = "";
  function pickWord() { var w, g = 0; do { w = pick(window.AM_WORDS); } while (w === lastWord && g++ < 10); lastWord = w; return w; }
  function wSelect() {
    startQuiz({ need: 6, round: function () {
      var ml = pickWord(), sy = parseWord(ml), good = cellsKey(wordCells(sy)), seen = {}, opts = [];
      seen[good] = 1; opts.push({ h: cellsHtml(wordCells(sy)), ok: true });
      var g = 0;
      while (opts.length < 4 && g++ < 60) {
        var m = sy.map(function (s) { return { c: s.c, v: s.v }; }), j = rnd(m.length);
        if (Math.random() < 0.65) m[j].v = Math.random() < 0.5 ? COUNTER[m[j].v] : pick(ALLV.filter(function (x) { return x !== m[j].v; }));
        else m[j].c = pick(distractLetters(m[j].c, 3));
        var k = cellsKey(wordCells(m)); if (seen[k]) continue; seen[k] = 1; opts.push({ h: cellsHtml(wordCells(m)), ok: false });
      }
      return { multi: false, cols: 1, cls: "wordbig", prompt: '<span class="mlbig">' + ml + "</span> — അറബി മലയാളത്തിൽ എങ്ങനെ എഴുതും?", sub: "ഓരോ അക്ഷരത്തിലെയും അടയാളം (ചുവപ്പ് ഉൾപ്പെടെ) ശ്രദ്ധിക്കുക.", opts: shuffle(opts), explain: "ശരിയായ എഴുത്ത് പച്ച നിറത്തിൽ കാണിച്ചിരിക്കുന്നു. “എ/ഏ”, “ഒ/ഓ” എന്നിവ തമ്മിലുള്ള വ്യത്യാസം ശ്രദ്ധിക്കുക." };
    } });
  }
  function wCompose() {
    composeEngine({ need: 5, newRound: function () {
      var ml = pickWord(), sy = parseWord(ml), cells = wordCells(sy);
      var need = []; cells.forEach(function (x) { if (need.indexOf(x.c) < 0) need.push(x.c); });
      var letters = shuffle(need.concat(["ا", "و", "ي"]).concat(shuffle(ALL).slice(0, 3)).filter(function (x, i, a) { return a.indexOf(x) === i; })).slice(0, 14);
      need.forEach(function (x) { if (letters.indexOf(x) < 0) letters.push(x); });
      return { prompt: '<span class="mlbig">' + ml + "</span> അറബി മലയാളത്തിൽ എഴുതുക", sub: "അക്ഷരം തൊട്ട ശേഷം അതിന്റെ അടയാളം തൊടുക. ആ/ഈ/ഊ/ഏ/ഓ ആണെങ്കിൽ അലിഫ്/യാഅ്/വാവ് ചേർക്കുക.", letters: letters, marks: ["a", "i", "u", "e", "o"], exp: cells };
    } });
  }


  /* ---------- താഴെ പുള്ളി (ഫോണ്ട് ആശ്രയിക്കാതെ വരയ്ക്കുന്നു) ---------- */
  var DOTPOS = { "ش": { x: 0.7, y: 0.17 }, "غ": { x: 0.5, y: -0.02 } };
  function placeDot(s) {
    var i = s.querySelector(".dtb"); if (!i) return;
    var pr = document.createElement("b"); pr.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    s.appendChild(pr); var base = pr.offsetTop; s.removeChild(pr);
    var fs = parseFloat(getComputedStyle(s).fontSize) || 16, cfg = DOTPOS[s.getAttribute("data-b")] || { x: 0.5, y: 0.15 };
    i.style.left = (cfg.x * 100) + "%"; i.style.top = (base + cfg.y * fs - fs * 0.0525) + "px";
  }
  function dotFix(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf("\u065C") >= 0) nodes.push(n);
    var made = [];
    nodes.forEach(function (t) {
      var parts = t.nodeValue.split(/([^\u065C]\u065C)/); if (parts.length < 2) return;
      var f = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (p.length === 2 && p.charAt(1) === "\u065C") {
          var sp = document.createElement("span"); sp.className = "amx dtl"; sp.setAttribute("data-b", p.charAt(0));
          sp.appendChild(document.createTextNode(p.charAt(0)));
          var d = document.createElement("i"); d.className = "dtb"; sp.appendChild(d); f.appendChild(sp); made.push(sp);
        } else if (p) f.appendChild(document.createTextNode(p));
      });
      t.parentNode.replaceChild(f, t);
    });
    made.forEach(placeDot);
  }
  function placeAllDots() { document.querySelectorAll(".dtl").forEach(placeDot); }


  /* ---------- സർട്ടിഫിക്കറ്റ് ---------- */
  var certReady = function () { return doneCount("am") >= AM.length && !!S.wDone; };
  function certCard() {
    var d = doneCount("am");
    if (certReady()) return '<button type="button" class="wcard cert ready" data-act="cert"><span class="ml">🏅 സർട്ടിഫിക്കറ്റ്</span><small>അഭിനന്ദനങ്ങൾ! നിങ്ങളുടെ സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ് ചെയ്യാം</small></button>';
    return '<div class="wcard cert lock"><span class="ml">🔒 സർട്ടിഫിക്കറ്റ്</span><small>അറബി മലയാളം ' + d + "/" + AM.length + " അക്ഷരങ്ങൾ • വാക്കുകൾ " + (S.wDone ? "✓" : "—") + " — എല്ലാം കളിച്ച് പൂർത്തിയാക്കിയാൽ കിട്ടും</small></div>";
  }
  function star5(ctx, cx, cy, r, col) {
    ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function wrapText(ctx, text, maxW) { var words = text.split(" "), lines = [], cur = ""; words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function drawArLetter(ctx, c, x, y, fs) {
    var dot = c.indexOf("\u065C") >= 0, base = c.replace(/\u065C/g, "");
    ctx.font = fs + 'px Amiri,"Noto Naskh Arabic","DejaVu Sans",serif'; ctx.fillText(base, x, y);
    if (dot) { var w = ctx.measureText(base).width, cfg = DOTPOS[base.charAt(0)] || { x: 0.5, y: 0.15 }; ctx.beginPath(); ctx.arc(x - w / 2 + w * (1 - cfg.x), y + cfg.y * fs + fs * 0.06, fs * 0.055, 0, 7); ctx.fill(); }
  }
  function drawCert(name) {
    var W = 1600, H = 1130, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var ctx = cv.getContext("2d");
    var ML = '"Baloo Chettan 2","Noto Sans Malayalam",sans-serif', COL = ["#f4a300", "#14a38b", "#ef5b4c", "#7c4dbb", "#3b82f6", "#e0559c"];
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#ffe9b8"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var seed = 7, rnd2 = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (var i = 0; i < 170; i++) { var x = rnd2() * W, y = rnd2() * H; ctx.globalAlpha = 0.28; ctx.fillStyle = COL[i % 6]; if (i % 3) { ctx.beginPath(); ctx.arc(x, y, 5 + rnd2() * 9, 0, 7); ctx.fill(); } else { ctx.save(); ctx.translate(x, y); ctx.rotate(rnd2() * 3); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); } }
    ctx.globalAlpha = 1;
    ctx.lineWidth = 22; ctx.strokeStyle = "#0e5a57"; rrect(ctx, 28, 28, W - 56, H - 56, 46); ctx.stroke();
    ctx.lineWidth = 7; ctx.strokeStyle = "#f4a300"; rrect(ctx, 58, 58, W - 116, H - 116, 30); ctx.stroke();
    ctx.lineWidth = 3; ctx.setLineDash([4, 14]); ctx.strokeStyle = "#ef5b4c"; rrect(ctx, 78, 78, W - 156, H - 156, 20); ctx.stroke(); ctx.setLineDash([]);
    [[120, 120], [W - 120, 120], [120, H - 120], [W - 120, H - 120]].forEach(function (p, k) { star5(ctx, p[0], p[1], 46, COL[k]); star5(ctx, p[0], p[1], 22, "#fff"); });
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    // ribbon
    ctx.fillStyle = "#0b4745"; ctx.beginPath(); ctx.moveTo(250, 215); ctx.lineTo(330, 215); ctx.lineTo(330, 305); ctx.lineTo(250, 305); ctx.lineTo(285, 260); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W - 250, 215); ctx.lineTo(W - 330, 215); ctx.lineTo(W - 330, 305); ctx.lineTo(W - 250, 305); ctx.lineTo(W - 285, 260); ctx.closePath(); ctx.fill();
    var rg = ctx.createLinearGradient(0, 170, 0, 280); rg.addColorStop(0, "#14a38b"); rg.addColorStop(1, "#0e5a57"); ctx.fillStyle = rg; rrect(ctx, 300, 170, W - 600, 110, 18); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 70px " + ML; ctx.fillText("🎉 അഭിനന്ദനങ്ങൾ! 🎉", W / 2, 250);
    ctx.fillStyle = "#0e5a57"; ctx.font = "800 118px " + ML; ctx.fillText("സർട്ടിഫിക്കറ്റ്", W / 2, 420);
    ctx.fillStyle = "#f4a300"; ctx.font = "700 30px sans-serif"; ctx.fillText("C E R T I F I C A T E   O F   A C H I E V E M E N T", W / 2, 490);
    ctx.fillStyle = "#4a5a5a"; ctx.font = "600 40px " + ML; ctx.fillText("ഈ സർട്ടിഫിക്കറ്റ് നൽകുന്നത്", W / 2, 550);
    var nm = (name || "").trim() || "പ്രിയ വിദ്യാർത്ഥി";
    ctx.fillStyle = "#ef5b4c"; ctx.font = "800 104px " + ML; var fs = 104; while (ctx.measureText(nm).width > 1200 && fs > 40) { fs -= 4; ctx.font = "800 " + fs + "px " + ML; }
    ctx.fillText(nm, W / 2, 650);
    ctx.strokeStyle = "#f4a300"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(380, 680); ctx.lineTo(W - 380, 680); ctx.stroke(); star5(ctx, W / 2, 680, 16, "#f4a300");
    ctx.fillStyle = "#1c2b2a"; ctx.font = "600 42px " + ML;
    wrapText(ctx, "അറബി മലയാള അക്ഷരങ്ങൾ എല്ലാം പഠിച്ച്, സ്വരങ്ങളും വാക്കുകളും എഴുതാൻ പഠിച്ചതിന്. ഈ വിജയത്തിൽ നിങ്ങൾക്ക് ഹൃദയം നിറഞ്ഞ അഭിനന്ദനങ്ങൾ!", 1180).forEach(function (l, k) { ctx.fillText(l, W / 2, 745 + k * 54); });
    // letter chips
    var n = AM.length, cw = 1260 / n, cx0 = (W - 1260) / 2 + cw / 2;
    AM.forEach(function (l, k) { var x = cx0 + k * cw, y = 935; ctx.fillStyle = COL[k % 6]; ctx.beginPath(); ctx.arc(x, y, cw * 0.46, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; drawArLetter(ctx, l.c, x, y + 11, l.c.length > 1 ? 24 : 34); });
    // footer
    var d = new Date(), ds = ("0" + d.getDate()).slice(-2) + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + d.getFullYear();
    ctx.textAlign = "left"; ctx.fillStyle = "#4a5a5a"; ctx.font = "600 34px " + ML; ctx.fillText("തീയതി: " + ds, 160, 1030);
    ctx.strokeStyle = "#4a5a5a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W - 560, 1020); ctx.lineTo(W - 190, 1020); ctx.stroke();
    ctx.textAlign = "center"; ctx.font = "600 28px " + ML; ctx.fillText("അധ്യാപകന്റെ ഒപ്പ്", W - 375, 1058);
    ctx.fillStyle = "#0e5a57"; ctx.font = "800 36px " + ML; ctx.fillText("CV Arabic", W / 2, 1040);
    return cv;
  }
  var certCanvas = null;
  function certScreen() {
    clearGame(); flow = null;
    root.innerHTML = '<header class="bar"><button type="button" class="icon" data-act="home">‹</button><div class="ttl"><b>സർട്ടിഫിക്കറ്റ്</b></div><span></span></header><main class="wrap certwrap"><div class="card"><label for="cname"><b>സർട്ടിഫിക്കറ്റിൽ വരേണ്ട പേര്</b></label><input id="cname" type="text" maxlength="30" placeholder="പേര് എഴുതുക" autocomplete="off" value="' + esc(S.name || "") + '"><div id="cprev"></div><div class="row2"><button type="button" class="btn gold" data-act="cert-dl">⬇ ഡൗൺലോഡ്</button><button type="button" class="btn ghost" data-act="cert-share">↗ പങ്കിടുക</button></div></div></main>';
    var inp = $("#cname"), tm = null;
    var redraw = function () {
      var load = function (f) { try { return document.fonts && document.fonts.load ? Promise.race([document.fonts.load(f), new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve(); } catch (e) { return Promise.resolve(); } };
      Promise.all([load('800 40px "Baloo Chettan 2"'), load('600 40px "Noto Sans Malayalam"'), load("40px Amiri")]).then(function () {
        certCanvas = drawCert(S.name); var p = $("#cprev"); if (p) { p.innerHTML = ""; p.appendChild(certCanvas); }
      });
    };
    inp.addEventListener("input", function () { S.name = inp.value; save(); clearTimeout(tm); tm = setTimeout(redraw, 300); });
    redraw();
  }
  function certBlob(cb) { if (!certCanvas) certCanvas = drawCert(S.name); certCanvas.toBlob(cb, "image/png"); }

  /* ---------- ഇവന്റുകൾ ---------- */
  var A = {
    home: home, settings: settings, close: closeSheet,
    open: function (el) { closeSheet(); openLetter(Number(el.dataset.i), el.dataset.t || "ar"); },
    "open-w": function () { closeSheet(); openWords(); },
    cert: function () { certScreen(); },
    "cert-dl": function () { certBlob(function (b) { if (!b) return toast("സർട്ടിഫിക്കറ്റ് ഉണ്ടാക്കാൻ പറ്റിയില്ല"); var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "CV-Arabic-Certificate.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); toast("ഡൗൺലോഡ് ചെയ്തു ✓"); }); },
    "cert-share": function () { certBlob(function (b) { try { var f = new File([b], "CV-Arabic-Certificate.png", { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: "CV Arabic സർട്ടിഫിക്കറ്റ്" }).catch(function () {}); else toast("ഡൗൺലോഡ് ബട്ടൺ ഉപയോഗിക്കൂ"); } catch (e) { toast("ഡൗൺലോഡ് ബട്ടൺ ഉപയോഗിക്കൂ"); } }); },
    reset: function () { openSheet('<h3>എല്ലാം മായ്ക്കണോ?</h3><p>ഇതുവരെയുള്ള പുരോഗതി മുഴുവൻ നഷ്ടമാകും.</p><button type="button" class="btn danger" data-act="reset-yes">അതെ, മായ്ക്കുക</button><button type="button" class="btn ghost" data-act="close">വേണ്ട</button>'); },
    "reset-yes": function () { S = { v: 1, prog: {}, progAm: {}, progW: {}, sound: S.sound, stars: 0 }; save(); closeSheet(); home(); },
    skip: skipLetter,
    "skip-yes": function () { var p = P(flow.idx); p.done = true; p.skipped = true; p.st = stg().length; save(); closeSheet(); var n = flow.idx + 1; if (n < LET.length) openLetter(n, flow.track); else home(); },
    "learn-ok": function () { var p = P(flow.idx); flow.stage = 1; if (p.st < 1) p.st = 1; save(); stage(); },
    "next-stage": stage,
    "auto-pass": function () { var p = P(flow.idx); flow.stage++; if (flow.stage > p.st) p.st = flow.stage; save(); stage(); },
    "say-name": function () { var l = LET[flow.idx]; if (l.ml) speak(l.ml, "ml"); else speak(l.ar); },
    "say-snd": function () { var l = LET[flow.idx]; if (l.ml) speak(l.name, "ml"); else speak(l.c + MK.fatha.ch); },
    "quiz-check": function () { game && game.check(); },
    "quiz-next": function () { game && game.next(); },
    key: function (el) { game && game.keyAdd(el.dataset.v, el.dataset.m); },
    "key-del": function () { game && game.keyDel(); },
    "key-check": function () { game && game.keyCheck(); },
    theme: function (el) { game && game.setTheme && game.setTheme(el.dataset.th); },
    "hk-pick": function (el) { game && game.hkPick && game.hkPick(Number(el.dataset.i)); },
    "hk-say": function () { game && game.hkSay && game.hkSay(); },
    "hk-go": function () { game && game.hkGo && game.hkGo(); },
    "tr-clear": function () { game && game.trClear(); },
    "tr-ok": function () { game && game.trOk(); }
  };
  document.addEventListener("click", function (e) {
    var o = e.target.closest(".opt");
    if (o && game && game.pickOpt) { game.pickOpt(Number(o.dataset.oi)); return; }
    var b = e.target.closest("[data-act]");
    if (!b) { if (e.target.id === "sheet") closeSheet(); return; }
    var f = A[b.dataset.act]; if (f) f(b);
  });
  function boot() {
    root = $("#app"); load();
    try {
      new MutationObserver(function (ms) {
        var need = false;
        for (var k = 0; k < ms.length && !need; k++) for (var q = 0; q < ms[k].addedNodes.length; q++) { var nd = ms[k].addedNodes[q]; var tx = nd.nodeType === 3 ? nd.nodeValue : nd.nodeType === 1 ? nd.textContent : ""; if (tx && tx.indexOf("\u065C") >= 0) { need = true; break; } }
        if (need) dotFix(document.body);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* ignore */ }
    try { if (document.fonts) { document.fonts.ready.then(placeAllDots); document.fonts.addEventListener("loadingdone", placeAllDots); } window.addEventListener("resize", placeAllDots); } catch (e) { /* ignore */ }
    home(); window.__cvaOk = true;
    if (/[?&]test\b/.test(location.search)) window.__CVA = { S: function () { return S; }, game: function () { return game; }, flow: function () { return flow; }, LET: LET, forms: formsOf };
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(function () { /* ignore */ });
  }
  boot();
})();
