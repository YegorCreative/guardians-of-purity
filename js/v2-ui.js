/* Guardians of Purity v2 UI Helpers */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    // 1. Mobile/Tablet Hamburger Navigation
    var navbar = document.getElementById("main-nav");
    var toggle = document.getElementById("nav-toggle");
    var menu = document.getElementById("primary-nav-menu");
    if (navbar && toggle && menu) {
      toggle.addEventListener("click", function () {
        var open = navbar.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && navbar.classList.contains("is-open")) {
          navbar.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.focus();
        }
      });
      document.addEventListener("click", function (e) {
        if (navbar.classList.contains("is-open") && !navbar.contains(e.target)) {
          navbar.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    // 2. Track last visited chapter & power "Continue" button on Journey
    var path = window.location.pathname || "";
    var chMatch = path.match(/chapter(\d+)\.html$/i);
    if (chMatch) {
      try {
        localStorage.setItem("gopLastChapter", chMatch[1]);
      } catch (e) {}
    }

    var continueBtn = document.getElementById("journey-continue-btn");
    if (continueBtn) {
      try {
        var last = parseInt(localStorage.getItem("gopLastChapter") || "", 10);
        if (last >= 1 && last <= 42) {
          continueBtn.setAttribute("href", "chapter" + last + ".html");
          continueBtn.textContent = "Continue (Chapter " + last + ")";
        } else {
          continueBtn.setAttribute("href", "chapter1.html");
          continueBtn.textContent = "Continue";
        }
      } catch (e) {}
    }

    // 3. Make Resources Scripture Flashcards keyboard accessible
    function enhanceFlashcards() {
      document.querySelectorAll(".scripture-card").forEach(function (card) {
        if (!card.hasAttribute("tabindex")) {
          card.setAttribute("tabindex", "0");
          card.setAttribute("role", "button");
          card.setAttribute("aria-pressed", "false");
          card.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              card.classList.toggle("flipped");
              card.setAttribute("aria-pressed", card.classList.contains("flipped") ? "true" : "false");
            }
          });
        }
      });
    }
    enhanceFlashcards();
    setTimeout(enhanceFlashcards, 600);

    // 4. Prayer request success state on prayer.html?sent=1
    var params = new URLSearchParams(window.location.search);
    var prayerSuccess = document.getElementById("prayer-form-success");
    var prayerForm = document.getElementById("prayer-request-form");
    if (params.get("sent") === "1" && prayerSuccess) {
      prayerSuccess.hidden = false;
      if (prayerForm) prayerForm.hidden = true;
      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      prayerSuccess.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    // 5. Home updates signup success state on index.html?subscribed=1
    var homeSubSuccess = document.getElementById("home-subscribe-success");
    var homeSubForm = document.getElementById("home-subscribe-form");
    if (params.get("subscribed") === "1" && homeSubSuccess) {
      homeSubSuccess.hidden = false;
      if (homeSubForm) homeSubForm.hidden = true;
      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

    // 6. Client-side validation for FormSubmit forms
    document.querySelectorAll('form[action*="formsubmit.co"]').forEach(function (form) {
      form.addEventListener("submit", function (e) {
        var existingErr = form.querySelector(".form-error-msg");
        if (existingErr) existingErr.remove();

        var invalid = null;
        form.querySelectorAll("[required]").forEach(function (field) {
          if (invalid) return;
          var val = (field.value || "").trim();
          if (!val) {
            invalid = { field: field, msg: "Please fill out all required fields." };
          } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            invalid = { field: field, msg: "Please enter a valid email address." };
          }
        });

        if (invalid) {
          e.preventDefault();
          var err = document.createElement("p");
          err.className = "form-error-msg";
          err.setAttribute("role", "alert");
          err.textContent = invalid.msg;
          form.appendChild(err);
          invalid.field.focus();
        }
      });
    });
  });
})();
