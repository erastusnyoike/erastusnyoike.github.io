/* Enquiry form submission with one-click Email and WhatsApp follow-up (no account required). */
(function () {
  var OWNER_EMAIL = "actuarynyoike@gmail.com";
  var WHATSAPP_NUMBER = "254742419979";
  var backendEnabled = true;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function buildBriefText(payload, refId) {
    var lines = [];
    if (refId) lines.push("Reference: #" + refId);
    lines.push("Name: " + payload.name);
    lines.push("Email: " + payload.email);
    if (payload.engagement) lines.push("Engagement Option: " + payload.engagement);
    lines.push("Service: " + payload.service);
    lines.push("");
    lines.push(payload.message);
    return lines.join("\n");
  }

  function buildSubject(payload) {
    var label = payload.engagement
      ? payload.engagement + " (" + payload.service + ")"
      : payload.service;
    return "Project Enquiry: " + label + " — from " + payload.name;
  }

  function buildWhatsAppUrl(payload, refId) {
    var header = "Hi Erastus, I just submitted a project enquiry";
    if (refId) header += " (Ref #" + refId + ")";
    header += ":\n\n";
    var text = header + buildBriefText(payload, null);
    if (text.length > 1800) {
      text = text.slice(0, 1790) + "…";
    }
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
  }

  function openBriefInEmailChooser(payload, refId) {
    if (typeof window.EGN_OPEN_EMAIL_CHOOSER !== "function") return;
    var subject = buildSubject(payload);
    var body = buildBriefText(payload, refId);
    window.EGN_OPEN_EMAIL_CHOOSER(OWNER_EMAIL, subject, body, {
      title: refId ? "Follow up via email" : "Send your project brief",
      desc: refId
        ? "Your enquiry is saved. Optionally send a follow-up copy through your email app."
        : "Your enquiry is ready. Choose your preferred email service below to send it pre-filled.",
      copyText: "Subject: " + subject + "\n\n" + body,
      copyLabel: payload.engagement === "20-Min Scoping Call" ? "Copy Call Request" : "Copy Project Brief",
      toastMsg: "Project brief copied to clipboard."
    });
  }

  function createFollowUpActions(payload, refId, isFallback) {
    var actions = el("div", "form-feedback-actions");

    var emailBtn = el("button", "btn btn-ghost btn-sm", isFallback ? "Follow up via Email" : "Follow up via Email");
    emailBtn.type = "button";
    emailBtn.addEventListener("click", function () {
      openBriefInEmailChooser(payload, refId);
    });
    actions.appendChild(emailBtn);

    var waLink = el("a", "btn btn-ghost btn-sm", "Follow up on WhatsApp");
    waLink.href = buildWhatsAppUrl(payload, refId);
    waLink.target = "_blank";
    waLink.rel = "noopener";
    actions.appendChild(waLink);

    return actions;
  }

  function showFeedback(container, kind, message, actionsEl) {
    container.textContent = "";
    container.className = "form-feedback " + kind;
    container.appendChild(el("p", "", message));
    if (actionsEl) {
      container.appendChild(actionsEl);
    }
  }

  function applyStaticFallbackCopy() {
    backendEnabled = false;
    var formDesc = document.querySelector("#contactForm > p");
    if (formDesc) {
      formDesc.textContent =
        "Complete the form below — no account needed. Submitting prepares your brief for quick follow-up via email or WhatsApp.";
    }
  }

  function bindContactForm() {
    var form = document.getElementById("contactForm");
    if (!form) return;
    form.dataset.apiHandled = "true";

    var feedback = el("div", "form-feedback hidden");
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    form.appendChild(feedback);

    var submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var nameInput = document.getElementById("cfName");
      var emailInput = document.getElementById("cfEmail");
      var engSelect = document.getElementById("cfEngagement");
      var svcSelect = document.getElementById("cfService");
      var msgInput = document.getElementById("cfMsg");

      var payload = {
        name: ((nameInput && nameInput.value) || "").trim(),
        email: ((emailInput && emailInput.value) || "").trim(),
        engagement: ((engSelect && engSelect.value) || "").trim(),
        service: ((svcSelect && svcSelect.value) || "").trim() || "General enquiry",
        message: ((msgInput && msgInput.value) || "").trim()
      };

      if (!payload.name || !payload.email || !payload.message) {
        showFeedback(feedback, "error", "Please fill in your name, email, and project brief.", null);
        return;
      }

      if (!backendEnabled) {
        showFeedback(
          feedback,
          "success",
          "Your project brief is ready. Choose email or WhatsApp below to send it directly.",
          createFollowUpActions(payload, null, true)
        );
        openBriefInEmailChooser(payload, null);
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting…";
      }

      try {
        var res = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        var contentType = res.headers.get("content-type") || "";
        if (res.status === 503 || res.status === 404 || !contentType.includes("application/json")) {
          applyStaticFallbackCopy();
          showFeedback(
            feedback,
            "success",
            "Your project brief is ready. Choose email or WhatsApp below to send it directly.",
            createFollowUpActions(payload, null, true)
          );
          openBriefInEmailChooser(payload, null);
          return;
        }
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok) {
          throw new Error(data.error || "Unable to submit your enquiry right now.");
        }

        var refId = data.inquiry && data.inquiry.id ? data.inquiry.id : null;
        var savedNote = refId
          ? "Thank you — your enquiry (#" + refId + ") has been received. Replies typically arrive within 24 hours (Mon–Sat). You can also follow up below via email or WhatsApp."
          : "Thank you — your enquiry has been received. Replies typically arrive within 24 hours (Mon–Sat). You can also follow up below via email or WhatsApp.";

        showFeedback(feedback, "success", savedNote, createFollowUpActions(payload, refId, false));
        form.reset();
        if (typeof window.EGN_TOAST === "function") {
          window.EGN_TOAST("Enquiry submitted successfully.");
        }
      } catch (err) {
        var msg = err instanceof Error ? err.message : "Could not submit your enquiry right now.";
        showFeedback(
          feedback,
          "error",
          msg + " You can send your brief directly via email or WhatsApp below.",
          createFollowUpActions(payload, null, true)
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Enquiry";
        }
      }
    });
  }

  bindContactForm();
})();
