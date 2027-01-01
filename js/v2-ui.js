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

    // 4. Prepare website form entries as emails in the visitor's email app
    var emailForms = {
      "contact-form": "Guardians of Purity – Contact",
      "prayer-request-form": "Guardians of Purity – Prayer Request",
      "subscribe-form": "Guardians of Purity – Updates Signup",
      "home-subscribe-form": "Guardians of Purity – Updates Signup"
    };
    var supportEmail = "support@guardiansofpurity.com";
    var labels = { name: "Name", email: "Email", topic: "Topic", message: "Message" };

    function cleanText(value) {
      var text = String(value || "").replace(/\r\n|\r|\n/g, "\n").trim();
      var result = "";
      Array.from(text).forEach(function (ch) {
        var code = ch.charCodeAt(0);
        if (ch.length === 1 && code >= 0xD800 && code <= 0xDFFF) return;
        result += ch;
      });
      return result;
    }
    function encodeMail(value) {
      return encodeURIComponent(value.replace(/\r\n|\r|\n/g, "\r\n"));
    }

    document.querySelectorAll("form[data-email-form]").forEach(function (form) {
      var subject = emailForms[form.id];
      if (!subject) return;
      var status = document.getElementById(form.id + "-status");
      var base = "mailto:" + supportEmail + "?subject=" + encodeURIComponent(subject);
      var initialStatus = status ? status.innerHTML : "";
      form.noValidate = true;

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var existingErr = document.getElementById(form.id + "-error");
        if (existingErr) existingErr.remove();
        var invalid = null;
        var entries = [];
        form.querySelectorAll("input, textarea, select").forEach(function (field) {
          field.removeAttribute("aria-invalid");
          if (field.disabled || !field.name || field.name.charAt(0) === "_" ||
              ["hidden", "submit", "button", "reset"].indexOf(field.type) !== -1) return;
          var val = cleanText(field.value);
          var msg = "";
          if (field.required && !val) {
            msg = "Please fill out all required fields.";
          } else if (field.type === "email" && val &&
                     (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || field.validity.typeMismatch)) {
            msg = "Please enter a valid email address.";
          } else if (field.validity.tooLong || field.validity.patternMismatch ||
                     field.validity.badInput || field.validity.customError) {
            msg = field.validationMessage || "Please check this field.";
          }
          if (msg) {
            field.setAttribute("aria-invalid", "true");
            if (!invalid) invalid = { field: field, msg: msg };
          }
          if (!val) return;
          if (field.tagName === "SELECT" && field.selectedIndex >= 0) {
            val = cleanText(field.options[field.selectedIndex].text);
          }
          if (form.id === "prayer-request-form" && field.name === "message") {
            entries.push("Prayer request or praise report: " + val);
          } else if (form.id !== "contact-form" && form.id !== "prayer-request-form" && field.name === "email") {
            entries.push("Please add me to the Guardians of Purity updates list.\n\nEmail: " + val);
          } else {
            entries.push((labels[field.name] || field.name) + ": " + val);
          }
        });

        if (invalid) {
          if (status) {
            status.innerHTML = initialStatus;
            status.classList.remove("is-ready");
          }
          var err = document.createElement("p");
          err.className = "form-error-msg";
          err.id = form.id + "-error";
          err.setAttribute("role", "alert");
          err.textContent = invalid.msg;
          if (status) status.parentNode.insertBefore(err, status);
          else form.parentNode.insertBefore(err, form.nextSibling);
          invalid.field.focus();
          return;
        }
        var body = entries.join("\n\n");
        var url = base + "&body=" + encodeMail(body);
        var truncated = false;
        var limit = 1800;
        if (url.length > limit) {
          truncated = true;
          var chars = Array.from(body);
          var notice = "\n\n[Message shortened for email]";
          var low = 0, high = chars.length;
          while (low < high) {
            var mid = Math.ceil((low + high) / 2);
            var candidate = base + "&body=" + encodeMail(chars.slice(0, mid).join("") + notice);
            if (candidate.length <= limit) low = mid;
            else high = mid - 1;
          }
          url = base + "&body=" + encodeMail(chars.slice(0, low).join("") + notice);
        }

        if (status) {
          status.textContent = "";
          status.classList.add("is-ready");
          var p = document.createElement("p");
          p.appendChild(document.createTextNode("Your email app will open with your message ready — just press Send. You can also email us directly at "));
          var link = document.createElement("a");
          link.href = url;
          link.textContent = supportEmail;
          p.appendChild(link);
          p.appendChild(document.createTextNode("."));
          status.appendChild(p);
          if (truncated) {
            var note = document.createElement("p");
            note.textContent = "Your message was shortened to fit in the email link. Your full message is still in the form above; please copy and paste it into your email before sending.";
            status.appendChild(note);
            if (navigator.clipboard && window.isSecureContext) {
              var copy = document.createElement("button");
              copy.type = "button";
              copy.className = "form-email-copy";
              copy.textContent = "Copy full message";
              copy.addEventListener("click", function () {
                navigator.clipboard.writeText(body).then(function () {
                  copy.textContent = "Copied";
                }, function () {
                  copy.textContent = "Please copy the message from the form";
                });
              });
              status.appendChild(copy);
            }
          }
        }
        window.location.href = url;
      });
    });
  });
})();
