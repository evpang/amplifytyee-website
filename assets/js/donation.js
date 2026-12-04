/* ==========================================================================
   Amplify Tyee — donation details form (DonationDetails.html)
   --------------------------------------------------------------------------
   This page takes no money. A family has already given, or is about to, by
   some route we cannot see from here (PayPal, Zelle, a cheque, Benevity, an
   employer portal, volunteer-hour matching), and this form tells the board
   about it so the gift can be credited to their student's program.

   So it is deliberately NOT order.js: no products, no totals, no PayPal SDK.
   It validates six fields and POSTs them to the DONATIONS script - a second
   Apps Script project (apps-script/CodeDonation.gs) living in its own
   spreadsheet, quite separate from the order recorder.

   Settings come from assets/js/config.js (ACCOUNT section):
   DONATIONS_SCRIPT_URL and CONTACT_EMAIL. Nothing else in this file needs
   editing to add a donation path - the <select> in the page is the single
   source of those.
   ========================================================================== */

(function () {
  "use strict";

  var CFG = window.AMPLIFY_CONFIG || {};
  var form = document.getElementById("donation-form");
  if (!form) return;

  var successEl = document.getElementById("donation-success");
  var summaryEl = document.getElementById("donation-summary");
  var submitBtn = document.getElementById("donation-submit");
  var statusEl = document.getElementById("donation-status");

  /* ----------------------------------------------------------- utilities */

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function showErr(key, msg) {
    var el = document.querySelector('[data-err-for="' + key + '"]');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    var input = document.getElementById(key);
    if (input) input.setAttribute("aria-invalid", "true");
  }

  function hideErr(key) {
    var el = document.querySelector('[data-err-for="' + key + '"]');
    if (el) { el.hidden = true; el.textContent = ""; }
    var input = document.getElementById(key);
    if (input) input.removeAttribute("aria-invalid");
  }

  function clearErrors() {
    Array.prototype.forEach.call(form.querySelectorAll(".err"), function (e) {
      e.hidden = true; e.textContent = "";
    });
    Array.prototype.forEach.call(form.querySelectorAll("[aria-invalid]"), function (e) {
      e.removeAttribute("aria-invalid");
    });
  }

  function value(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function radioValue(name) {
    var checked = form.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : "";
  }

  /* ---------------------------------------------------------- validation */

  function validate(report) {
    clearErrors();
    var ok = true;
    function fail(key, msg) { ok = false; if (report) showErr(key, msg); }

    if (!value("firstName")) fail("firstName", "Please enter the student's first name.");
    if (!value("lastName")) fail("lastName", "Please enter the student's last name.");
    if (!radioValue("elective")) fail("elective", "Please select an elective.");
    if (!radioValue("level")) fail("level", "Please select a level.");

    var email = value("parentEmail");
    if (!email) fail("parentEmail", "Please enter a parent email address.");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      fail("parentEmail", "That email address doesn't look right.");
    }

    if (!value("donationPath")) fail("donationPath", "Please choose how the donation was made.");

    if (!ok && report) {
      var firstBad = form.querySelector('.err:not([hidden])');
      if (firstBad) firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return ok;
  }

  /* ------------------------------------------------------------- payload */

  function buildSubmission() {
    return {
      kind: "donation",                 // Code.gs routes on this
      store: "Donation Details",        // carried along; the tab name lives in Code.gs
      firstName: value("firstName"),
      lastName: value("lastName"),
      elective: radioValue("elective"),
      level: radioValue("level"),
      parentEmail: value("parentEmail"),
      donationPath: value("donationPath"),
      pageUrl: location.href
    };
  }

  /* Fire-and-forget, the same shape order.js uses: text/plain keeps this a
     CORS-"simple" request so there is no preflight, with an opaque retry. */
  function record(payload) {
    // Only ever the donations script. Never fall back to APPS_SCRIPT_URL: the
    // order recorder would file this as an empty order on an orders tab.
    var url = CFG.DONATIONS_SCRIPT_URL;
    if (!url) {
      console.warn("[Amplify Tyee] DONATIONS_SCRIPT_URL is not set — the donation was NOT " +
                   "recorded. Paste the donation script's /exec URL into assets/js/config.js.");
      return Promise.resolve(false);
    }
    var body = JSON.stringify(payload);
    var opts = {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: body
    };

    /* Apps Script returns the odd 503. A bad status is not a thrown error, so
       it has to be retried explicitly or one blip tells a family we lost their
       donation. Same shape as recordOrder() in order.js. */
    function wait(ms) { return new Promise(function (go) { setTimeout(go, ms); }); }

    /* As in order.js: the script answers {"ok":false,...} with HTTP 200 when
       the write fails, so the body has to be read or a lost submission looks
       like a success. An unreadable body counts as success, as before. */
    function attempt(n) {
      return fetch(url, opts)
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text().then(function (text) {
            var data = null;
            try { data = JSON.parse(text); } catch (e) { return true; }
            if (data && data.ok === false) {
              // The script answered and said no. That is not a transport
              // glitch, so a blind no-cors repost would only invent success.
              var refused = new Error("script said: " + (data.error || "not ok"));
              refused.scriptRefused = true;
              throw refused;
            }
            return true;
          }, function () { return true; });
        })
        .catch(function (err) {
          console.warn("[Amplify Tyee] Donation post attempt " + (n + 1) + " failed:", err);
          if (n + 1 < 3) return wait([700, 2000][n] || 2000).then(function () { return attempt(n + 1); });
          // The script kept refusing, so say so: a no-cors repost cannot be
          // read and would report a success we have no evidence for.
          if (err && err.scriptRefused) {
            console.error("[Amplify Tyee] The script refused to record this donation:", err);
            return false;
          }
          // Transport trouble instead: we cannot read an opaque response, but
          // the write still lands when the request itself gets through.
          return fetch(url, { method: "POST", mode: "no-cors", body: body })
            .then(function () { return true; })
            .catch(function (e) {
              console.error("[Amplify Tyee] Could not record the donation:", e);
              return false;
            });
        });
    }

    return attempt(0);
  }

  /* ------------------------------------------------------------- receipt */

  function showThanks(sub, recorded) {
    var mail = '<a href="mailto:' + esc(CFG.CONTACT_EMAIL || "") + '">' +
               esc(CFG.CONTACT_EMAIL || "") + "</a>";

    summaryEl.innerHTML =
      '<dl class="receipt-meta">' +
        "<dt>Student</dt><dd>" + esc(sub.firstName + " " + sub.lastName) + "</dd>" +
        "<dt>Elective</dt><dd>" + esc(sub.elective) + "</dd>" +
        "<dt>Level</dt><dd>" + esc(sub.level) + "</dd>" +
        "<dt>Donation path</dt><dd>" + esc(sub.donationPath) + "</dd>" +
        "<dt>Parent email</dt><dd>" + esc(sub.parentEmail) + "</dd>" +
      "</dl>" +
      (recorded ? "" :
        '<div class="notice notice-warn">We could not record this automatically. ' +
        "Please email " + mail + " with the details above so we can credit your gift.</div>");

    form.hidden = true;
    successEl.hidden = false;
    successEl.focus();
    successEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------------------------------------------------------- init */

  // Clear a field's error as soon as it is answered.
  form.addEventListener("input", function (e) {
    if (e.target.id && e.target.value.trim()) hideErr(e.target.id);
  });
  form.addEventListener("change", function (e) {
    if (e.target.type === "radio" && e.target.name) hideErr(e.target.name);
    if (e.target.id === "donationPath" && e.target.value) hideErr("donationPath");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate(true)) return;

    var sub = buildSubmission();
    submitBtn.disabled = true;
    statusEl.textContent = "Sending…";

    record(sub).then(function (recorded) {
      statusEl.textContent = "";
      submitBtn.disabled = false;
      showThanks(sub, recorded);
    });
  });
})();
