/* Student quiz: details -> 10 questions (one at a time, options shuffled) -> saved result + answer review. */
(function () {
  "use strict";
  var Z = window.QZ, C = Z.C, esc = Z.esc, $ = Z.$, DB = Z.DB, Q = window.QUIZ_QUESTIONS, N = Q.length;
  var SKEY = "mmq-state";
  var L = ["A", "B", "C", "D", "E"];
  var S = null;       // { name, id, order:[[opt indexes shuffled]], answers:[-1..], i, t0 }
  var app = $("app");

  /* ---------- motion helpers ---------- */
  var DIR = "fwd", KEYS = null;
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function enter() {   // slide the new screen in from the right (forward) or left (back); children rise one after another
    app.classList.remove("go-fwd", "go-back"); void app.offsetWidth;
    app.classList.add(DIR === "back" ? "go-back" : "go-fwd"); DIR = "fwd";
  }
  function countUp(el, to, ms, step) {
    if (REDUCED) { step(to); return; }
    var t0 = null;
    function f(t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); step(to * e); if (p < 1) requestAnimationFrame(f); else step(to); }
    requestAnimationFrame(f);
  }
  function confetti(n) {
    if (REDUCED) return;
    var c = document.createElement("canvas"); c.className = "confetti"; document.body.appendChild(c);
    var x = c.getContext("2d"), W = c.width = innerWidth, H = c.height = innerHeight, cols = ["#ffc53d", "#ff6f7d", "#4cd3a0", "#ffffff", "#7aa2ff"], P = [];
    for (var i = 0; i < n; i++) P.push({ x: W / 2 + (Math.random() - .5) * 80, y: H * .32, vx: (Math.random() - .5) * 15, vy: -Math.random() * 15 - 4, s: 5 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length] });
    var t0 = performance.now();
    (function tick(t) {
      var age = t - t0; x.clearRect(0, 0, W, H);
      P.forEach(function (p) { p.vy += .32; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.globalAlpha = Math.max(0, 1 - age / 3600); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .6); x.restore(); });
      if (age < 3600) requestAnimationFrame(tick); else c.remove();
    })(t0);
  }
  document.addEventListener("keydown", function (e) {
    if (!KEYS || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || ""; if (tag === "INPUT" || tag === "TEXTAREA") return;
    KEYS(e);
  });

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function save() { try { sessionStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} }
  function load() {
    try {
      var s = JSON.parse(sessionStorage.getItem(SKEY) || "null");
      if (s && s.name && s.id && s.order && s.order.length === N && s.answers && s.answers.length === N) return s;
    } catch (e) {}
    return null;
  }
  function done() { try { return JSON.parse(localStorage.getItem("mmq-done") || "null"); } catch (e) { return null; } }

  /* ---------- start: home -> name -> ID -> quiz ---------- */
  var ARROW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var BACK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var D = { name: "", id: "" };   // details typed so far

  function homeScreen() {
    app.className = "wrap wide home";
    app.innerHTML =
      '<div class="home-grid' + (C.showPosters ? "" : " noart") + '"><div class="home-copy">' +
      '<span class="eyebrow">' + esc(C.course || "") + (C.term ? " \u00b7 " + esc(C.term) : "") + "</span>" +
      '<h1 class="hero-q">Recommender Systems <span class="grad">Quiz</span></h1>' +
      '<p class="lead">Let\'s see how much you took in from our project: the data, the models, how we tested them and what we found.</p>' +
      '<div class="stats3"><div><b>' + N + '</b><span>questions</span></div><div><b>~3</b><span>minutes</span></div><div><b>' + (C.passMark || 5) + '/' + N + '</b><span>to pass</span></div></div>' +
      '<button class="btn btn-primary btn-block big" id="go" type="button">Start the quiz ' + ARROW + "</button>" +
      "</div>" +
      (C.showPosters ? '<div class="home-art fanart" aria-hidden="true"><div class="fan"><div class="fan-p fan-0"><div class="fp f1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16v10a1 1 0 01-1 1H5a1 1 0 01-1-1V9zM4 9l2-5 4 1-2 5M10 5l4 1-2 5M14 6l4 1-2 4"/></svg><img src="images/ml-64.jpg" alt="" decoding="async"></div></div><div class="fan-p fan-1"><div class="fp f2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16v10a1 1 0 01-1 1H5a1 1 0 01-1-1V9zM4 9l2-5 4 1-2 5M10 5l4 1-2 5M14 6l4 1-2 4"/></svg><img src="images/ml-127.jpg" alt="" decoding="async"></div></div><div class="fan-p fan-2"><div class="fp f3"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 14.5c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9 9.5h.01M15 9.5h.01"/></svg><img src="images/ml-1.jpg" alt="" decoding="async"></div></div></div></div></div>' : "") +
      Z.madeBy();
    KEYS = function (e) { if (e.key === "Enter") { e.preventDefault(); $("go").click(); } };
    Array.prototype.forEach.call(app.querySelectorAll(".fp img"), function (im) {   // real posters if the files are there, illustrated tile if not
      im.addEventListener("error", function () { im.remove(); });
    });
    enter();
    $("go").addEventListener("click", function () { nameScreen(); window.scrollTo(0, 0); });
  }

  // Same look and behaviour as MovieMatch onboarding: back circle + progress bars, big question,
  // one tall field, and a Continue button that stays dim until the field is valid.
  function stepShell(n, title, sub, field, msg, last) {
    app.className = "wrap onbpage";
    app.innerHTML =
      '<div class="onb-top"><button class="onb-back" type="button" id="back" aria-label="Back">' + BACK + '</button>' +
      '<div class="onb-dots" aria-label="Step ' + n + ' of 2"><i class="' + (n === 2 ? "done" : "on") + '"></i><i class="' + (n === 2 ? "on" : "") + '"></i></div></div>' +
      '<h1 class="onb-q">' + title + "</h1>" +
      '<p class="onb-s">' + sub + "</p>" +
      '<form id="f" novalidate>' + field + '<p class="err" id="err" role="alert">' + esc(msg || "") + "</p></form>" +
      '<button class="btn btn-primary onb-next" id="go" type="submit" form="f" disabled>' + (last ? "Start the quiz" : "Continue") + " " + ARROW + "</button>";
    KEYS = null; enter();
  }

  // Keyboard handling, same as MovieMatch onboarding: Continue sits in the page under the field and the page scrolls it above the keyboard.
  // Android Chrome shrinks the page for us (viewport meta: interactive-widget=resizes-content); iOS does not, so we measure
  // the keyboard with visualViewport and push the bar up by that amount (--kb).
  (function () {
    var vv = window.visualViewport; if (!vv) return;
    function sync() { var kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)); document.documentElement.style.setProperty("--kb", kb + "px"); keepAbove(); }
    vv.addEventListener("resize", sync); vv.addEventListener("scroll", sync); sync();
  })();
  function keepAbove() {   // same as MovieMatch: field + Continue button sit clear above the keyboard
    var ae = document.activeElement, nb = app.querySelector(".onb-next");
    if (!nb || !ae || !ae.matches || !ae.matches("input")) return;
    var vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight, over = nb.getBoundingClientRect().bottom - (vh - 36);   // keep 36px clear under the button
    if (Math.abs(over) > 2) window.scrollBy({ top: over, behavior: "smooth" });
  }
  app.addEventListener("focusin", function (e) {
    if (e.target.matches("input")) { setTimeout(keepAbove, 300); setTimeout(keepAbove, 700); }
  });
  function wireField(el, hint, valid) {
    function check() { $("go").disabled = !valid(el.value); }
    el.setAttribute("enterkeyhint", hint);
    el.addEventListener("input", function () { $("err").textContent = ""; check(); });
    check();
    if (window.innerWidth >= 700) el.focus();   // phones: the keyboard opens when the student taps the field
  }
  function clean(v) { return v.replace(/\s+/g, " ").trim(); }
  function nameOk(v) { var n = clean(v); return (n.match(/\p{L}/gu) || []).length >= 3; }   // one name is enough: at least 3 letters
  function isAdmin() { return D.name.toLowerCase() === "admin"; }
  function idOk(v) { v = v.replace(/\s+/g, ""); return /^\d{6,15}$/.test(v) || (isAdmin() && v.toLowerCase() === "admin"); }   // digits only; letters only for the admin

  function nameScreen(msg) {
    stepShell(1, "What's your name?", "One name is enough, at least 3 letters.",
      '<input class="onb-in" aria-label="Full name" id="nm" name="name" type="text" autocomplete="name" maxlength="80" placeholder="e.g. Ahmed" value="' + esc(D.name) + '">', msg, false);
    wireField($("nm"), "next", nameOk);
    $("back").addEventListener("click", function () { DIR = "back"; if (S && S.order) { question(); } else homeScreen(); window.scrollTo(0, 0); });
    $("f").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = clean($("nm").value);
      if (!nameOk(name)) { $("err").textContent = "Please enter a name with at least 3 letters."; $("nm").focus(); return; }
      D.name = name; idScreen(); window.scrollTo(0, 0);
    });
  }

  function idScreen(msg) {
    stepShell(2, "And your ID number?", "Hello <b>" + esc(D.name.split(" ")[0]) + "</b>! At least 6 digits. Check it carefully: this is how the doctor finds your result.",
      '<input class="onb-in" aria-label="ID number" id="sid" name="sid" type="text" inputmode="' + (isAdmin() ? "text" : "numeric") + '" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="15" placeholder="e.g. 2210245306" value="' + esc(D.id) + '">', msg, true);
    if (!isAdmin()) $("sid").addEventListener("input", function () { var v = this.value.replace(/\D/g, ""); if (v !== this.value) this.value = v; });
    wireField($("sid"), "go", idOk);
    $("back").addEventListener("click", function () { DIR = "back"; D.id = $("sid").value.replace(/\s+/g, ""); nameScreen(); window.scrollTo(0, 0); });
    $("f").addEventListener("submit", onStart);
  }

  function startScreen(msg, pre) {   // kept for callers: jump to the name step with details prefilled
    if (pre) { D.name = pre.name || ""; D.id = pre.id || ""; }
    nameScreen(msg);
  }

  function onStart(e) {
    e.preventDefault();
    var name = D.name, id = $("sid").value.replace(/\s+/g, "");
    D.id = id;
    var err = $("err");
    // secret doctor entrance: name "admin" + ID "admin" opens the results page
    if (name.toLowerCase() === "admin" && id.toLowerCase() === "admin") {
      try { sessionStorage.setItem("mmq-admin", "1"); } catch (er) {}
      location.href = "admin.html"; return;
    }
    if (!idOk(id)) { err.textContent = "The ID number must be digits only, at least 6."; $("sid").focus(); return; }
    var btn = $("go"); btn.disabled = true; err.textContent = "";
    DB.exists(id).then(function (yes) {
      if (yes) { btn.disabled = false; err.textContent = "This ID number has already submitted the quiz. Each student can answer once."; return; }
      if (S && S.order) { S.name = name; S.id = id; S.i = 0; save(); question(); window.scrollTo(0, 0); return; }
      S = { name: name, id: id, order: Q.map(function (q) { return shuffle(q.options.map(function (_, i) { return i; })); }), answers: Q.map(function () { return -1; }), i: 0, t0: Date.now() };
      save(); question(); window.scrollTo(0, 0);
    }).catch(function () { btn.disabled = false; err.textContent = "Could not reach the server. Check your internet connection and try again."; });
  }

  /* ---------- questions ---------- */
  function hello(i) {
    var n = esc(S.name.split(" ")[0]);
    if (i === 0) return "Hello <b>" + n + "</b>! Good luck. We hope you get 10/10.";
    if (i === N - 1) return "Last question, <b>" + n + "</b>. You've got this!";
    if (i === Math.floor(N / 2)) return "Halfway there, <b>" + n + "</b>. Keep going!";
    return "You're doing great, <b>" + n + "</b>.";
  }
  function question() {
    var i = S.i, q = Q[i], picked = S.answers[i], dots = "";
    for (var k = 0; k < N; k++) dots += "<i" + (k < i || S.answers[k] >= 0 && k !== i ? ' class="done"' : k === i ? ' class="on"' : "") + "></i>";
    app.className = "wrap qpage";
    app.innerHTML =
      '<p class="hello">' + hello(i) + "</p>" +
      '<div class="q-top"><span>Question <b>' + (i + 1) + "</b> of " + N + '</span><button class="hint-btn" type="button" id="hbtn" aria-expanded="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></svg> Hint</button></div>' +
      '<div class="dots" aria-hidden="true">' + dots + "</div>" +
      '<h2 class="q-text">' + esc(q.q) + "</h2>" +
      '<p class="hint" id="hint" hidden>' + esc(q.hint || "") + "</p>" +
      '<div class="opts" role="radiogroup" aria-label="Answers">' +
      S.order[i].map(function (oi, pos) {
        return '<button class="opt' + (picked === oi ? " on" : "") + '" type="button" role="radio" aria-checked="' + (picked === oi) + '" data-o="' + oi + '"><span class="l">' + L[pos] + "</span><span>" + esc(q.options[oi]) + "</span></button>";
      }).join("") + "</div>" +
      '<div class="q-nav fixed"><button class="btn btn-ghost" type="button" id="prev" aria-label="' + (i > 0 ? "Previous question" : "Edit my name and ID") + '"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + (i === 0 ? " Edit details" : "") + '</button>' +
      '<button class="btn btn-primary" type="button" id="next"' + (picked < 0 ? " disabled" : "") + ">" + (i === N - 1 ? "Finish and send" : "Next") + ' <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>';
    app.querySelector(".opts").addEventListener("click", function (e) {
      var b = e.target.closest(".opt"); if (!b) return;
      S.answers[i] = +b.dataset.o; save(); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); 
      Array.prototype.forEach.call(app.querySelectorAll(".opt"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-checked", String(on)); });
      $("next").disabled = false;
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (er) {}
    });
    var dd = app.querySelectorAll(".dots i"); if (i > 0 && DIR === "fwd" && dd[i - 1]) dd[i - 1].classList.add("fresh");
    enter();
    KEYS = function (e) {
      var k = e.key.toLowerCase(), pos = "abcd".indexOf(k); if (pos < 0 && /^[1-4]$/.test(k)) pos = +k - 1;
      var opts = app.querySelectorAll(".opt");
      if (pos >= 0 && opts[pos]) { opts[pos].click(); }
      else if ((k === "enter" || k === "arrowright") && S.answers[i] >= 0) { e.preventDefault(); $("next").click(); }
      else if (k === "arrowleft") { $("prev").click(); }
      else if (k === "h") { $("hbtn").click(); }
    };
    $("next").addEventListener("click", function () { if (S.answers[i] < 0) return; if (i === N - 1) send(); else { S.i++; save(); question(); window.scrollTo(0, 0); } });
    $("hbtn").addEventListener("click", function () { var h = $("hint"), open = h.hidden; h.hidden = !open; this.setAttribute("aria-expanded", String(open)); });
    $("prev").addEventListener("click", function () {
      DIR = "back";
      if (S.i === 0) { startScreen("", { name: S.name, id: S.id }); window.scrollTo(0, 0); return; }
      S.i--; save(); question(); window.scrollTo(0, 0);
    });
  }

  /* ---------- send + result ---------- */
  function send() {
    KEYS = null;
    app.innerHTML = '<div class="center"><div class="spin"></div><h2>Sending your answers</h2><p class="lead" style="margin:6px auto 0">Please keep this page open.</p></div>';
    var dur = Math.max(1, Math.round((Date.now() - S.t0) / 1000));
    DB.submit({ name: S.name, id: S.id, answers: S.answers, duration: dur }).then(function (r) {
      var score = r && typeof r.score === "number" ? r.score : Z.scoreOf(S.answers);
      var rec = { name: S.name, id: S.id, answers: S.answers, score: score, order: S.order, attempt: r && r.attempt, at: Date.now() };
      try { sessionStorage.removeItem(SKEY); } catch (e) {}
      S = null; result(rec, true);
    }).catch(function (e) {
      app.innerHTML = '<div class="center"><h2>We could not send your answers</h2><p class="lead" style="margin:8px auto 18px">Your answers are still here. Check your connection and try again.</p><button class="btn btn-primary" id="retry" type="button">Try again</button><p class="err" style="margin-top:14px">' + esc(e && e.message || "") + "</p></div>";
      $("retry").addEventListener("click", send);
    });
  }

  function result(rec, fresh) {
    var score = rec.score, pct = Math.round(score / N * 100), pass = score >= (C.passMark || 5), rv = "";
    Q.forEach(function (q, i) {
      var a = rec.answers[i], ok = a === q.answer;
      rv += '<div class="rv' + (ok ? " ok" : "") + '"><h3>' + (i + 1) + ". " + esc(q.q) + "</h3>" +
        '<p>Your answer: <b class="' + (ok ? "good" : "bad") + '">' + (a >= 0 ? esc(q.options[a]) : "No answer") + "</b></p>" +
        (ok ? "" : '<p>Correct answer: <b class="good">' + esc(q.options[q.answer]) + "</b></p>") +
        "<p>" + esc(q.why) + "</p></div>";
    });
    app.className = "wrap";
    app.innerHTML =
      '<div class="score"><div class="ring" style="--p:' + pct + '"><div>' + score + '<small>/' + N + "</small></div></div>" +
      '<div class="verdict">' + (score === N ? "Perfect score, " : pass ? "Well done, " : "Keep learning, ") + esc(rec.name.split(" ")[0]) + "</div>" +
      '<div class="who">' + esc(rec.name) + " · ID " + esc(rec.id) + (rec.attempt > 1 ? " · Attempt " + rec.attempt : "") + "</div>" +
      '</div>' +
      '<section class="review"><h2>Review your answers</h2>' + rv + "</section>" +
      '<button class="btn btn-primary btn-block" id="again" type="button" style="margin-top:18px">Take the quiz again</button>';
    if ($("again")) $("again").addEventListener("click", function () {   // start a new attempt straight away with the same name and ID (new answer order)
      S = { name: rec.name, id: rec.id, order: Q.map(function (qq) { return shuffle(qq.options.map(function (_, i) { return i; })); }), answers: Q.map(function () { return -1; }), i: 0, t0: Date.now() };
      save(); question(); window.scrollTo(0, 0);
    });
    KEYS = null; enter();
    var ring = app.querySelector(".ring"), num = ring.firstElementChild, tail = "<small>/" + N + "</small>";
    countUp(ring, pct, 1300, function (v) { ring.style.setProperty("--p", v); });
    countUp(num, score, 1300, function (v) { num.innerHTML = "<span>" + Math.round(v) + tail + "</span>"; });
    if (fresh && pass) setTimeout(function () { confetti(score === N ? 220 : 110); if (score === N) setTimeout(function () { confetti(120); }, 600); }, 500);
  }

  /* ---------- boot: always start fresh (nothing is remembered in the browser) ---------- */
  try { sessionStorage.removeItem(SKEY); localStorage.removeItem("mmq-done"); } catch (e) {}
  homeScreen();
})();
