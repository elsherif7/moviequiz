/* Shared helpers for the quiz page and the doctor page: database calls (Supabase) with a local DEMO fallback. */
(function () {
  "use strict";
  var C = window.QUIZ_CONFIG || {};
  var LOCAL_KEY = "mmq-results";
  var live = !!(C.supabaseUrl && C.supabaseKey);

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }

  function auth() {
    var h = { "Content-Type": "application/json", apikey: C.supabaseKey };
    if (!/^sb_/.test(C.supabaseKey)) h.Authorization = "Bearer " + C.supabaseKey;   // new "publishable" keys are not JWTs
    return h;
  }
  function rpc(fn, body) {
    return fetch(C.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/rpc/" + fn, {
      method: "POST",
      headers: auth(),
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.text().then(function (t) {
        var data = null; try { data = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) { var err = new Error((data && (data.message || data.hint)) || t || ("HTTP " + r.status)); err.status = r.status; throw err; }
        return data;
      });
    });
  }

  function localAll() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]") || []; } catch (e) { return []; } }
  function localSave(list) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list)); } catch (e) {} }

  function scoreOf(answers) {
    var n = 0; (window.QUIZ_QUESTIONS || []).forEach(function (q, i) { if (answers[i] === q.answer) n++; });
    return n;
  }

  var DB = {
    live: live,
    // students may take the quiz as many times as they like, so there is nothing to check
    exists: function () { return Promise.resolve(false); },
    // save a finished quiz. answers = original option index per question. Resolves { status: "ok", score, attempt }
    submit: function (p) {
      if (live) return rpc("submit_result", { p_id: p.id, p_name: p.name, p_answers: p.answers, p_duration: p.duration });
      var all = localAll();
      var s = scoreOf(p.answers), at = all.filter(function (r) { return r.student_id === p.id; }).length + 1;
      all.push({ student_id: p.id, attempt: at, full_name: p.name, score: s, total: window.QUIZ_QUESTIONS.length, answers: p.answers, duration_sec: p.duration, submitted_at: new Date().toISOString() });
      localSave(all);
      return Promise.resolve({ status: "ok", score: s, attempt: at });
    },
    // doctor: all results (needs the admin password in live mode)
    results: function (pass) {
      if (live) return rpc("admin_results", { p_pass: pass });
      return Promise.resolve(localAll());
    },
    // doctor: delete every result (needs the admin password in live mode)
    reset: function (pass) {
      if (live) return rpc("reset_all", { p_pass: pass });
      try { localStorage.removeItem(LOCAL_KEY); } catch (e) {}
      return Promise.resolve(0);
    },
    clearLocal: function () { try { localStorage.removeItem(LOCAL_KEY); } catch (e) {} }
  };

  function madeBy() {
    var dept = (C.department || "").split(",");
    var h = '<footer class="madeby"><div class="mb-card"><img class="mb-logo" src="images/ce-logo.png" alt="Computer Engineering" width="60" height="66"><div class="mb-info">';
    if (dept[0]) h += "<h3>" + esc(dept[0].trim()) + "</h3>";
    var line = [C.course, C.term].filter(Boolean).join(", ");
    if (line) h += '<p class="mb-course">' + esc(line) + "</p>";
    if (C.team && C.team.length) h += '<p class="mb-lab">Made by</p><p class="mb-names">' + C.team.map(function (n) { return "<span>" + esc(n) + "</span>"; }).join("") + "</p>";
    if (C.supervisor) h += '<p class="mb-sup">Supervised by ' + esc(C.supervisor) + "</p>";
    return h + "</div></div></footer>";
  }

  var toastT = 0;
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 2400); }

  window.QZ = { C: C, esc: esc, $: $, DB: DB, scoreOf: scoreOf, madeBy: madeBy, toast: toast };
})();
