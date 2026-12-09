/* Student quiz: details -> 10 questions (one at a time, options shuffled) -> saved result + answer review. */
(function () {
  "use strict";
  var Z = window.QZ, C = Z.C, esc = Z.esc, $ = Z.$, DB = Z.DB, Q = window.QUIZ_QUESTIONS, N = Q.length;
  var SKEY = "mmq-state";
  var L = ["A", "B", "C", "D", "E"];
  var S = null;       // { name, id, order:[[opt indexes shuffled]], answers:[-1..], i, t0 }
  var app = $("app");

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

  /* ---------- start ---------- */
  function startScreen(msg, pre) {
    pre = pre || {};
    app.className = "wrap";
    app.innerHTML =
      '<p class="lead" style="font-weight:700;color:var(--gold)">' + esc(C.course || "") + (C.term ? " · " + esc(C.term) : "") + "</p>" +
      '<h1 class="hero-q">' + esc(C.title || "Quiz") + "</h1>" +
      '<p class="lead">Let\'s see how much you took in from our recommender systems project: the data, the models, how we tested them and what we found.</p>' +
      '<div class="facts"><span class="fact">' + N + ' questions</span><span class="fact">One answer each</span><span class="fact">One attempt per student</span></div>' +
      '<form class="card" id="f" novalidate>' +
      '<div class="field"><label for="nm">Full name</label><input id="nm" name="name" type="text" autocomplete="name" maxlength="80" placeholder="e.g. Ahmed Ali Salem" value="' + esc(pre.name || "") + '"></div>' +
      '<div class="field"><label for="sid">ID number</label><input id="sid" name="sid" type="text" inputmode="numeric" autocomplete="off" maxlength="15" placeholder="e.g. 2210245306" value="' + esc(pre.id || "") + '"></div>' +
      '<p class="err" id="err" role="alert">' + esc(msg || "") + "</p>" +
      '<button class="btn btn-primary btn-block" id="go" type="submit">Start the quiz <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
      "</form>" +
      (DB.live ? "" : '<p class="banner">Demo mode: the database is not connected yet, so results are only kept in this browser. See README step 1.</p>') +
      Z.madeBy();
    $("f").addEventListener("submit", onStart);
  }

  function onStart(e) {
    e.preventDefault();
    var name = $("nm").value.replace(/\s+/g, " ").trim(), id = $("sid").value.replace(/\s+/g, "");
    var err = $("err");
    if (name.split(" ").length < 2 || name.length < 5) { err.textContent = "Please enter your full name (at least two names)."; $("nm").focus(); return; }
    if (!/^\d{5,15}$/.test(id)) { err.textContent = "The ID number must be digits only (5 to 15 digits)."; $("sid").focus(); return; }
    var btn = $("go"); btn.disabled = true; err.textContent = "";
    DB.exists(id).then(function (yes) {
      if (yes) { btn.disabled = false; err.textContent = "This ID number has already submitted the quiz. Each student can answer once."; return; }
      if (S && S.order) { S.name = name; S.id = id; S.i = 0; save(); question(); return; }
      S = { name: name, id: id, order: Q.map(function (q) { return shuffle(q.options.map(function (_, i) { return i; })); }), answers: Q.map(function () { return -1; }), i: 0, t0: Date.now() };
      save(); question();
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
    app.className = "wrap";
    app.innerHTML =
      '<p class="hello">' + hello(i) + "</p>" +
      '<div class="q-top"><span>Question <b>' + (i + 1) + "</b> of " + N + "</span></div>" +
      '<div class="dots" aria-hidden="true">' + dots + "</div>" +
      '<h2 class="q-text">' + esc(q.q) + "</h2>" +
      '<div class="opts" role="radiogroup" aria-label="Answers">' +
      S.order[i].map(function (oi, pos) {
        return '<button class="opt' + (picked === oi ? " on" : "") + '" type="button" role="radio" aria-checked="' + (picked === oi) + '" data-o="' + oi + '"><span class="l">' + L[pos] + "</span><span>" + esc(q.options[oi]) + "</span></button>";
      }).join("") + "</div>" +
      '<button class="hint-btn" type="button" id="hbtn" aria-expanded="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></svg> Need a hint?</button><p class="hint" id="hint" hidden>' + esc(q.hint || "") + "</p>" +
      '<div class="q-nav"><button class="btn btn-ghost" type="button" id="prev" aria-label="' + (i > 0 ? "Previous question" : "Edit my name and ID") + '"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + (i === 0 ? " Edit details" : "") + '</button>' +
      '<button class="btn btn-primary" type="button" id="next"' + (picked < 0 ? " disabled" : "") + ">" + (i === N - 1 ? "Finish and send" : "Next") + ' <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>';
    app.querySelector(".opts").addEventListener("click", function (e) {
      var b = e.target.closest(".opt"); if (!b) return;
      S.answers[i] = +b.dataset.o; save();
      Array.prototype.forEach.call(app.querySelectorAll(".opt"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-checked", String(on)); });
      $("next").disabled = false;
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (er) {}
    });
    $("next").addEventListener("click", function () { if (S.answers[i] < 0) return; if (i === N - 1) send(); else { S.i++; save(); question(); window.scrollTo(0, 0); } });
    $("hbtn").addEventListener("click", function () { var h = $("hint"), open = h.hidden; h.hidden = !open; this.setAttribute("aria-expanded", String(open)); });
    $("prev").addEventListener("click", function () {
      if (S.i === 0) { startScreen("", { name: S.name, id: S.id }); window.scrollTo(0, 0); return; }
      S.i--; save(); question(); window.scrollTo(0, 0);
    });
  }

  /* ---------- send + result ---------- */
  function send() {
    app.innerHTML = '<div class="center"><div class="spin"></div><h2>Sending your answers</h2><p class="lead" style="margin:6px auto 0">Please keep this page open.</p></div>';
    var dur = Math.max(1, Math.round((Date.now() - S.t0) / 1000));
    DB.submit({ name: S.name, id: S.id, answers: S.answers, duration: dur }).then(function (r) {
      if (r && r.status === "duplicate") { try { sessionStorage.removeItem(SKEY); } catch (e) {} S = null; startScreen("This ID number has already submitted the quiz."); return; }
      var score = r && typeof r.score === "number" ? r.score : Z.scoreOf(S.answers);
      var rec = { name: S.name, id: S.id, answers: S.answers, score: score, order: S.order, at: Date.now() };
      try { localStorage.setItem("mmq-done", JSON.stringify(rec)); sessionStorage.removeItem(SKEY); } catch (e) {}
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
      '<div class="who">' + esc(rec.name) + " · ID " + esc(rec.id) + "</div>" +
      '<div class="sent' + (DB.live ? "" : " warn") + '">' + (DB.live ? (fresh ? "Your result was sent to the doctor." : "Your result was already sent to the doctor.") : "Demo mode: saved on this device only.") + "</div></div>" +
      '<section class="review"><h2>Review your answers</h2>' + rv + "</section>" + Z.madeBy();
  }

  /* ---------- boot ---------- */
  var d = done();
  S = load();
  if (S) question();
  else if (d && d.answers && d.answers.length === N) result(d, false);
  else startScreen();
})();
