(function () {
  var EMAIL = ["info", "udaan.org.np"].join("@");
  var PLACEHOLDER = "YOUR_FORM_ID";
  var SUCCESS_MESSAGE = "Thank you! Your inquiry has been sent. We will respond within 2–3 business days.";
  var FAILED_MESSAGE = "Sorry, your message could not be sent. Please email " + EMAIL + " or call 01-4536-9808.";
  var BOX = "mb-6 rounded-xl px-5 py-4 text-sm font-medium ";
  var STYLES = {
    success: BOX + "bg-green-50 text-green-800 border border-green-200",
    error: BOX + "bg-red-50 text-red-800 border border-red-200",
    info: BOX + "bg-surface-container text-on-surface-variant border border-outline-variant",
    sending: "sr-only",
  };
  // Checks and messages for each field, matching api/contact.php, which trims
  // spaces from the ends of every value before checking it
  var CHECKS = {
    name: { missing: "Enter your full name." },
    phone: {
      pattern: /^[0-9+()\- \t]{6,40}$/,
      wrong: "Enter a phone number of 6 to 40 characters, using only digits, spaces, +, - or brackets.",
    },
    email: { missing: "Enter your email address.", wrong: "Enter an email address like name@example.com." },
    subject: { missing: "Enter a subject." },
    message: { missing: "Enter your message.", minLength: 5, short: "Enter a message of at least 5 characters." },
  };

  function getEndpoint(form) {
    var config = window.UDAAN_SITE_CONFIG || {};
    if (config.formEndpoint && config.formEndpoint.indexOf(PLACEHOLDER) === -1) {
      return config.formEndpoint;
    }
    var action = form.getAttribute("action") || "";
    if (action && action.indexOf(PLACEHOLDER) === -1) {
      return action;
    }
    return "";
  }

  // The message for a field that needs fixing, or "" when it is fine
  function fieldMessage(field) {
    var check = CHECKS[field.name] || {};
    var value = field.value.trim();
    if (!value) return field.required ? check.missing || field.validationMessage : "";
    if (check.pattern && !check.pattern.test(value)) return check.wrong;
    if (check.minLength && value.length < check.minLength) return check.short;
    if (!field.checkValidity()) return check.wrong || field.validationMessage;
    return "";
  }

  // Show (or remove) the message under a field and link it with aria-describedby
  function setFieldError(field, message) {
    var id = field.id + "-error";
    var errorEl = document.getElementById(id);
    var describedBy = (field.getAttribute("aria-describedby") || "").split(" ").filter(function (ref) {
      return ref && ref !== id;
    });
    if (message) {
      if (!errorEl) {
        errorEl = document.createElement("p");
        errorEl.id = id;
        errorEl.className = "contact-field-error";
        field.insertAdjacentElement("afterend", errorEl);
      }
      errorEl.textContent = message;
      field.setAttribute("aria-invalid", "true");
      describedBy.unshift(id);
    } else {
      if (errorEl) errorEl.remove();
      field.removeAttribute("aria-invalid");
    }
    if (describedBy.length) {
      field.setAttribute("aria-describedby", describedBy.join(" "));
    } else {
      field.removeAttribute("aria-describedby");
    }
  }

  function initContactForm() {
    var form = document.getElementById("udaan-contact-form");
    if (!form) return;

    // Both message boxes are always in the page (role=status for success and
    // progress, role=alert for errors), so screen readers announce new text
    var statusEl = document.getElementById("contact-form-status");
    var errorEl = document.getElementById("contact-form-error");
    var submitBtn = form.querySelector('[type="submit"]');
    var fields = form.querySelectorAll(".contact-field");
    var endpoint = getEndpoint(form);
    var sending = false;
    var justSent = false;
    var timer;

    function clearBox(el) {
      if (!el) return;
      el.textContent = "";
      el.className = "";
    }

    // Empty both boxes, then fill one a moment later, so that even a repeated
    // message counts as new text and is announced again
    function showMessage(type, message, scroll) {
      clearTimeout(timer);
      clearBox(statusEl);
      clearBox(errorEl);
      var target = type === "error" ? errorEl : statusEl;
      if (!type || !target) return;
      timer = setTimeout(function () {
        target.className = STYLES[type];
        target.textContent = message;
        if (scroll) {
          var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
        }
      }, 100);
    }

    // Returns the first field that needs fixing; marks fields only if asked to
    function validate(mark) {
      var firstInvalid = null;
      Array.prototype.forEach.call(fields, function (field) {
        var message = fieldMessage(field);
        if (mark) setFieldError(field, message);
        if (message && !firstInvalid) firstInvalid = field;
      });
      return firstInvalid;
    }

    var params = new URLSearchParams(window.location.search);
    if (params.get("sent") === "1") {
      showMessage("success", SUCCESS_MESSAGE);
    } else if (params.get("error") === "1") {
      showMessage("error", FAILED_MESSAGE);
    }

    if (!endpoint) {
      showMessage(
        "info",
        "Online form delivery is not configured yet. Email us directly at " + EMAIL + " or call 01-4536-9808."
      );
    }

    // With JavaScript on, the form shows its own messages beside each field
    // instead of the browser's pop-up bubbles (without it, the browser checks)
    form.noValidate = true;

    form.addEventListener("input", function (event) {
      var field = event.target;
      justSent = false;
      if (field.getAttribute("aria-invalid") === "true" && !fieldMessage(field)) {
        setFieldError(field, "");
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!endpoint) {
        showMessage("error", "Form not configured. Please email " + EMAIL + " with your inquiry.");
        return;
      }

      if (sending) return;

      // Right after a successful send, an extra click on the emptied form keeps
      // the "Thank you" message instead of flagging every field as missing
      var firstInvalid = validate(!justSent);
      if (firstInvalid) {
        if (justSent) {
          clearBox(errorEl);
          return;
        }
        showMessage("");
        firstInvalid.focus();
        return;
      }

      // aria-disabled instead of disabled keeps keyboard focus on the button
      sending = true;
      justSent = false;
      var originalLabel = submitBtn.innerHTML;
      submitBtn.setAttribute("aria-disabled", "true");
      submitBtn.innerHTML =
        '<span class="material-symbols-outlined text-xl animate-spin" aria-hidden="true">progress_activity</span> Sending…';
      showMessage("sending", "Sending your message…");

      fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      })
        .then(function (response) {
          if (response.ok) return;
          // Show the server's own explanation when it sends one
          return response.json().then(
            function (data) {
              var error = new Error("rejected");
              error.userMessage = data && data.error;
              throw error;
            },
            function () {
              throw new Error("no JSON");
            }
          );
        })
        .then(function () {
          form.reset();
          justSent = true;
          showMessage("success", SUCCESS_MESSAGE, true);
        })
        .catch(function (error) {
          showMessage("error", (error && error.userMessage) || FAILED_MESSAGE, true);
        })
        .finally(function () {
          sending = false;
          submitBtn.removeAttribute("aria-disabled");
          submitBtn.innerHTML = originalLabel;
        });
    });
  }

  document.addEventListener("DOMContentLoaded", initContactForm);
})();
