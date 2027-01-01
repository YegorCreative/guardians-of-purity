/* Guardians of Purity — Liquid Glass Sidebar, Drawer & UI Helpers */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    // 1. Apple-style Liquid Glass Sidebar Drawer (<1024px) with focus trap, Esc & scroll lock
    var sidebar = document.getElementById("gop-sidebar");
    var toggle = document.getElementById("nav-toggle");
    var closeBtn = document.getElementById("gop-drawer-close");
    var backdrop = document.getElementById("gop-drawer-backdrop");
    var mqDesktop = window.matchMedia("(min-width: 1024px)");

    function getFocusable(container) {
      if (!container) return [];
      return Array.prototype.slice.call(
        container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter(function (el) {
        return el.offsetParent !== null;
      });
    }

    function syncAria() {
      if (!sidebar) return;
      var isDesktop = mqDesktop.matches;
      var isOpen = sidebar.classList.contains("is-open");
      if (isDesktop) {
        sidebar.removeAttribute("aria-hidden");
        sidebar.removeAttribute("aria-modal");
        sidebar.removeAttribute("role");
        document.body.classList.remove("drawer-open");
        if (backdrop) backdrop.classList.remove("is-open");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      } else {
        sidebar.setAttribute("aria-hidden", isOpen ? "false" : "true");
        if (isOpen) {
          sidebar.setAttribute("role", "dialog");
          sidebar.setAttribute("aria-modal", "true");
        } else {
          sidebar.removeAttribute("role");
          sidebar.removeAttribute("aria-modal");
        }
      }
    }

    function openDrawer() {
      if (!sidebar || mqDesktop.matches) return;
      sidebar.classList.add("is-open");
      if (backdrop) backdrop.classList.add("is-open");
      document.body.classList.add("drawer-open");
      if (toggle) toggle.setAttribute("aria-expanded", "true");
      syncAria();
      var focusables = getFocusable(sidebar);
      if (focusables.length) focusables[0].focus();
    }

    function closeDrawer(returnFocus) {
      if (!sidebar) return;
      var wasOpen = sidebar.classList.contains("is-open");
      sidebar.classList.remove("is-open");
      if (backdrop) backdrop.classList.remove("is-open");
      document.body.classList.remove("drawer-open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
      syncAria();
      if (returnFocus && wasOpen && toggle) toggle.focus();
    }

    if (sidebar && toggle) {
      toggle.addEventListener("click", function () {
        if (sidebar.classList.contains("is-open")) closeDrawer(true);
        else openDrawer();
      });
      if (closeBtn) {
        closeBtn.addEventListener("click", function () {
          closeDrawer(true);
        });
      }
      if (backdrop) {
        backdrop.addEventListener("click", function () {
          closeDrawer(true);
        });
      }
      sidebar.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          if (!mqDesktop.matches) closeDrawer(false);
        });
      });
      document.addEventListener("keydown", function (e) {
        if (!sidebar.classList.contains("is-open") || mqDesktop.matches) return;
        if (e.key === "Escape") {
          e.preventDefault();
          closeDrawer(true);
          return;
        }
        if (e.key === "Tab") {
          var focusables = getFocusable(sidebar);
          if (!focusables.length) return;
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });
      if (mqDesktop.addEventListener) {
        mqDesktop.addEventListener("change", syncAria);
      }
      syncAria();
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
