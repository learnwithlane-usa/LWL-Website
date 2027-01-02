/* =========================================================
   Learn with Lane — Site scripts
   Vanilla JS, no dependencies
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */
  var toggle = document.querySelector(".nav__toggle");
  var links = document.querySelector(".nav__links");

  /* ---------- Mark the current page in the shared header ---------- */
  if (links) {
    var here = window.location.pathname.replace(/index\.html$/i, "");
    links.querySelectorAll("a").forEach(function (a) {
      var target = a.getAttribute("href").split("#")[0];
      if (target && target === here && !a.parentNode.classList.contains("nav__cta")) {
        a.setAttribute("aria-current", "page");
      }
    });
  }

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Close menu when a link is tapped (mobile)
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- FAQ collapsible text ---------- */
  document.querySelectorAll(".faq__q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq__item");
      var answer = item.querySelector(".faq__a");
      var isOpen = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      answer.style.maxHeight = isOpen ? answer.scrollHeight + "px" : null;
    });
  });

  /* ---------- New Student Introduction form ---------- */
  var introForm = document.getElementById("introForm");

  if (introForm) {
    introForm.addEventListener("submit", function (e) {
      var action = introForm.getAttribute("action") || "";

      if (action.indexOf("REPLACE_WITH_") !== -1) {
        e.preventDefault();
        var warning = document.createElement("p");
        warning.className = "form-help";
        warning.style.color = "#d93025";
        warning.textContent =
          "This form isn't connected yet. Please email david@learnwithlane.com directly with your student's details for now.";
        introForm.parentNode.insertBefore(warning, introForm);
        return;
      }

      // Submit as a background beacon (not a hidden iframe — many browsers
      // and ad/tracking blockers silently swallow hidden cross-site iframe
      // posts). sendBeacon is the standard, purpose-built API for "fire a
      // POST, then leave the page" and survives the navigation below.
      e.preventDefault();

      var params = new URLSearchParams(new FormData(introForm));
      var body = params.toString();

      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          action,
          new Blob([body], { type: "application/x-www-form-urlencoded" })
        );
      } else if (window.fetch) {
        fetch(action, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body,
          keepalive: true,
        }).catch(function () {
          /* Response is opaque in no-cors mode; nothing to read either way. */
        });
      }

      window.location.href = "https://learnwithlane.com/classroom";
    });
  }

  /* ---------- Brevo sign-up forms (form[data-brevo]) ---------- */
  // Without JS the form posts straight to Brevo and shows Brevo's page.
  // With JS it posts in the background (?isAjax=1 returns JSON) and the
  // form's data-ok text is shown in place (or Brevo's own message without one).
  document.querySelectorAll("form[data-brevo]").forEach(function (form) {
    var status = form.querySelector(".signup__status");
    var button = form.querySelector("button[type=submit]");

    function say(text, ok) {
      status.textContent = text;
      status.className = "signup__status " + (ok ? "is-ok" : "is-error");
    }

    form.addEventListener("submit", function (e) {
      if (!window.fetch) return;
      e.preventDefault();
      button.disabled = true;
      var fields = new FormData(form);
      // Brevo's form will not take an empty first name, so the emails greet "Hi there," instead.
      if (form.dataset.blankName && !String(fields.get("FIRSTNAME") || "").trim()) fields.set("FIRSTNAME", form.dataset.blankName);
      fetch(form.action + "?isAjax=1", { method: "POST", body: fields })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data.success) {
            form.querySelectorAll(".form-group, button").forEach(function (el) { el.hidden = true; });
            say(form.dataset.ok || data.message, true);
            if (window.gtag) gtag("event", "generate_lead", { form: form.id });
          } else {
            say(data.message || "That didn't go through. Check the fields and try again.", false);
            button.disabled = false;
          }
        })
        .catch(function () {
          say("That didn't go through. Please try again, or call or text 405-459-7176.", false);
          button.disabled = false;
        });
    });
  });

  /* ---------- Count worksheet downloads and clicks out to the stores ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !window.gtag) return;
    if (/\/downloads\/worksheets\//.test(a.pathname)) {
      gtag("event", "worksheet_download", { file: a.pathname.split("/").pop() });
    } else if (/(^|\.)teacherspayteachers\.com$/.test(a.hostname)) {
      gtag("event", "store_click", { store: "tpt", page: location.pathname });
    } else if (/(^|\.)amazon\.com$/.test(a.hostname)) {
      gtag("event", "store_click", { store: "amazon", page: location.pathname });
    }
  });
})();
