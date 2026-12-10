/* Doctor page: password -> table of every student's result (search, sort, CSV, print). */
(function () {
  "use strict";
  var Z = window.QZ, C = Z.C, esc = Z.esc, $ = Z.$, DB = Z.DB, Q = window.QUIZ_QUESTIONS, N = Q.length;
  var app = $("app"), rows = [], sortKey = "submitted_at", sortDir = -1, term = "", pass = "";

  function login(msg) {
    app.className = "wrap";
    app.innerHTML = '<h1 class="hero-q" style="font-size:clamp(28px,7vw,40px)">Doctor\'s results</h1><p class="lead">Enter the password to see every student\'s result.</p>' +
      '<form class="card" id="f"><div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password"' + (DB.live ? "" : " placeholder=\"(demo mode: leave empty)\"") + "></div>" +
      '<p class="err" id="err" role="alert">' + esc(msg || "") + '</p><button class="btn btn-primary btn-block" type="submit">Show results</button></form>' +
      (DB.live ? "" : '<p class="banner">Demo mode: this page only shows results saved in this browser. Connect the database (README step 1) to see all students.</p>');
    $("f").addEventListener("submit", function (e) { e.preventDefault(); pass = $("pw").value; fetchRows(); });
    $("pw").focus();
  }

  function fetchRows() {
    DB.results(pass).then(function (r) {
      rows = (r || []).map(function (x) { x.answers = x.answers || []; return x; });
      try { sessionStorage.setItem("mmq-pass", pass); } catch (e) {}
      show();
    }).catch(function (e) {
      try { sessionStorage.removeItem("mmq-pass"); } catch (er) {}
      login(/password/i.test(e.message) ? "Wrong password." : "Could not load results: " + e.message);
    });
  }

  function fmtDate(s) { var d = new Date(s); return isNaN(d) ? "" : d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }); }
  function fmtDur(s) { return s ? Math.floor(s / 60) + "m " + (s % 60) + "s" : ""; }
  function view() {
    var t = term.trim().toLowerCase();
    var list = rows.filter(function (r) { return !t || r.full_name.toLowerCase().indexOf(t) >= 0 || String(r.student_id).indexOf(t) >= 0; });
    list.sort(function (a, b) { var x = a[sortKey], y = b[sortKey]; if (typeof x === "string") { x = x.toLowerCase(); y = String(y).toLowerCase(); } return (x > y ? 1 : x < y ? -1 : 0) * sortDir; });
    return list;
  }

  function show() {
    app.className = "wrap wide";
    var n = rows.length, avg = n ? rows.reduce(function (s, r) { return s + r.score; }, 0) / n : 0, pm = C.passMark || 5, ids = {}, ok = {};
    rows.forEach(function (r) { ids[r.student_id] = 1; if (r.score >= pm) ok[r.student_id] = 1; });
    var students = Object.keys(ids).length, passed = Object.keys(ok).length;
    app.innerHTML = '<h1 class="hero-q" style="font-size:clamp(28px,7vw,40px)">Students\' results</h1><p class="lead">' + esc(C.title || "") + (DB.live ? "" : " (demo data from this browser)") + "</p>" +
      '<div class="stats"><div class="stat"><b>' + students + "</b><span>Students (" + n + " attempts)</span></div><div class=\"stat\"><b>" + (n ? avg.toFixed(1) : "0") + "/" + N + "</b><span>Average score</span></div><div class=\"stat\"><b>" + passed + "</b><span>Students who passed (" + pm + "+ of " + N + ")</span></div></div>" +
      '<div class="tools"><input id="q" type="search" placeholder="Search by name or ID" value="' + esc(term) + '"><button class="btn btn-ghost" id="csv" type="button">Download CSV</button><button class="btn btn-ghost" id="print" type="button">Print</button><button class="btn btn-ghost" id="refresh" type="button">Refresh</button><button class="btn btn-ghost" id="exit" type="button">Log out</button><button class="btn btn-danger" id="reset" type="button">Reset everything</button></div>' +
      '<div class="tbl-wrap"><table><thead><tr><th>#</th><th data-k="full_name">Name</th><th data-k="student_id">ID number</th><th data-k="attempt">Try</th><th data-k="score">Score</th><th>Answers</th><th data-k="duration_sec">Time</th><th data-k="submitted_at">Submitted</th></tr></thead><tbody id="tb"></tbody></table></div>';
    body();
    $("q").addEventListener("input", function (e) { term = e.target.value; body(); });
    $("csv").addEventListener("click", csv);
    $("reset").addEventListener("click", askReset);
    $("print").addEventListener("click", function () { window.print(); });
    $("exit").addEventListener("click", function () { try { sessionStorage.removeItem("mmq-admin"); sessionStorage.removeItem("mmq-pass"); } catch (e) {} location.href = "index.html"; });
    $("refresh").addEventListener("click", function () { fetchRows(); Z.toast("Refreshed"); });
    app.querySelector("thead").addEventListener("click", function (e) { var th = e.target.closest("th[data-k]"); if (!th) return; var k = th.dataset.k; sortDir = sortKey === k ? -sortDir : (k === "full_name" || k === "student_id" ? 1 : -1); sortKey = k; body(); });
  }

  function body() {
    var list = view(), pm = C.passMark || 5;
    $("tb").innerHTML = list.length ? list.map(function (r, i) {
      var marks = Q.map(function (q, k) { return '<i class="' + (r.answers[k] === q.answer ? "ok" : "") + '" title="Q' + (k + 1) + '"></i>'; }).join("");
      return "<tr><td class=\"n\">" + (i + 1) + "</td><td>" + esc(r.full_name) + "</td><td>" + esc(r.student_id) + "</td><td>" + (r.attempt || 1) + '</td><td class="sc ' + (r.score >= pm ? "pass" : "fail") + '">' + r.score + "/" + r.total + '</td><td><span class="marks">' + marks + "</span></td><td>" + fmtDur(r.duration_sec) + "</td><td>" + fmtDate(r.submitted_at) + "</td></tr>";
    }).join("") : '<tr><td colspan="8" class="empty-row">' + (rows.length ? "No student matches your search." : "No results yet.") + "</td></tr>";
  }

  // "Reset everything": a warning with a typed confirmation, then the database is emptied.
  function askReset() {
    var n = rows.length, bg = document.createElement("div");
    bg.className = "modal-bg";
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">Delete all results?</h2>' +
      "<p>This permanently deletes <b>" + n + " result" + (n === 1 ? "" : "s") + "</b> from the database" + (DB.live ? "" : " (this browser)") + ". It cannot be undone. Download the CSV first if you want a copy.</p>" +
      '<label for="rc">Type <b>RESET</b> to confirm</label><input id="rc" type="text" autocomplete="off" autocapitalize="characters">' +
      '<p class="err" id="rerr" role="alert"></p>' +
      '<div class="modal-btns"><button class="btn btn-ghost" id="rno" type="button">Cancel</button><button class="btn btn-danger solid" id="ryes" type="button" disabled>Delete everything</button></div></div>';
    document.body.appendChild(bg);
    var inp = bg.querySelector("#rc"), yes = bg.querySelector("#ryes");
    function close() { bg.remove(); }
    inp.focus();
    inp.addEventListener("input", function () { yes.disabled = inp.value.trim().toUpperCase() !== "RESET"; });
    bg.querySelector("#rno").addEventListener("click", close);
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
    bg.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    yes.addEventListener("click", function () {
      yes.disabled = true; yes.textContent = "Deleting...";
      DB.reset(pass).then(function () { close(); rows = []; show(); Z.toast("All results deleted"); })
        .catch(function (e) { yes.disabled = false; yes.textContent = "Delete everything"; bg.querySelector("#rerr").textContent = "Could not delete: " + e.message; });
    });
  }

  function csv() {
    function cell(v) { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    var head = ["Name", "ID number", "Attempt", "Score", "Out of"].concat(Q.map(function (_, i) { return "Q" + (i + 1); }), ["Seconds", "Submitted"]);
    var lines = [head.map(cell).join(",")].concat(view().map(function (r) {
      return [r.full_name, r.student_id, r.attempt || 1, r.score, r.total].concat(Q.map(function (q, k) { return r.answers[k] === q.answer ? 1 : 0; }), [r.duration_sec, r.submitted_at]).map(cell).join(",");
    }));
    var blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "quiz-results.csv"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  // only reachable through the home page (name "admin", ID "admin")
  var allowed = false; try { allowed = sessionStorage.getItem("mmq-admin") === "1"; } catch (e) {}
  if (!allowed) { location.replace("index.html"); return; }

  var saved = ""; try { saved = sessionStorage.getItem("mmq-pass") || ""; } catch (e) {}
  if (!DB.live) { pass = ""; fetchRows(); }
  else if (saved) { pass = saved; fetchRows(); }
  else login();
})();
