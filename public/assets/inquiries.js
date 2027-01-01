/* Inquiry form submission with localized one-click Email and WhatsApp follow up (no account required). */
(function () {
  var OWNER_EMAIL = "actuarynyoike@gmail.com";
  var WHATSAPP_NUMBER = "254742419979";
  var backendEnabled = true;

  function getStrings() {
    if (typeof window.EGN_CONTACT_STRINGS === "function") {
      return window.EGN_CONTACT_STRINGS();
    }
    return {
      waBriefHeader: "Hi Erastus, I just submitted a project inquiry",
      waBriefHeaderRef: " (Ref #",
      subjectPrefix: "Project Inquiry: ",
      fromWord: " from ",
      labels: { ref: "Reference: #", name: "Name: ", email: "Email: ", engagement: "Engagement Option: ", service: "Service: " },
      generalInquiry: "General inquiry",
      modalTitleCall: "Send your call request",
      modalTitleBrief: "Send your project brief",
      modalTitleFollowUp: "Follow up via email",
      modalDescSaved: "Your inquiry is saved. Optionally send a follow up copy through your email app.",
      modalDescReady: "Your inquiry is ready. Choose your preferred email service below to send it prefilled.",
      copyCall: "Copy Call Request",
      copyBrief: "Copy Project Brief",
      copiedBrief: "Project brief copied to clipboard.",
      subjectLabel: "Subject: ",
      followUpEmail: "Follow up via Email",
      followUpWa: "Follow up on WhatsApp",
      validationErr: "Please fill in your name, email, and project brief.",
      readyMsg: "Your project brief is ready. Choose email or WhatsApp below to send it directly.",
      submitting: "Submitting…",
      sendBtn: "Send Inquiry",
      savedToast: "Inquiry submitted successfully.",
      savedWithRef: function (id) { return "Thank you; your inquiry (#" + id + ") has been received. Replies typically arrive within 24 hours (Mon to Sat). You can also follow up below via email or WhatsApp."; },
      savedNoRef: "Thank you; your inquiry has been received. Replies typically arrive within 24 hours (Mon to Sat). You can also follow up below via email or WhatsApp.",
      submitErrSuffix: " You can send your brief directly via email or WhatsApp below.",
      fallbackDesc: "Complete the form below (no account needed). Submitting prepares your brief for quick follow up via email or WhatsApp."
    };
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function locOption(kind, value) {
    if (!value) return "";
    if (typeof window.EGN_LOCALIZE_OPTION === "function") {
      return window.EGN_LOCALIZE_OPTION(kind, value);
    }
    return value;
  }

  function buildBriefText(payload, refId) {
    var s = getStrings();
    var lines = [];
    if (refId) lines.push(s.labels.ref + refId);
    lines.push(s.labels.name + payload.name);
    lines.push(s.labels.email + payload.email);
    if (payload.engagement) lines.push(s.labels.engagement + locOption("engagement", payload.engagement));
    lines.push(s.labels.service + locOption("service", payload.service));
    lines.push("");
    lines.push(payload.message);
    return lines.join("\n");
  }

  function buildSubject(payload) {
    var s = getStrings();
    var svcLabel = locOption("service", payload.service);
    var engLabel = payload.engagement ? locOption("engagement", payload.engagement) : "";
    var label = engLabel
      ? engLabel + " (" + svcLabel + ")"
      : svcLabel;
    return s.subjectPrefix + label + s.fromWord + payload.name;
  }

  function buildWhatsAppUrl(payload, refId) {
    var s = getStrings();
    var header = s.waBriefHeader;
    if (refId) header += s.waBriefHeaderRef + refId + (s.waBriefHeaderRef.indexOf("（") === 0 ? "）" : ")");
    header += ":\n\n";
    var text = header + buildBriefText(payload, null);
    if (text.length > 1800) {
      text = text.slice(0, 1790) + "…";
    }
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
  }

  function openBriefInEmailChooser(payload, refId) {
    if (typeof window.EGN_OPEN_EMAIL_CHOOSER !== "function") return;
    var s = getStrings();
    var subject = buildSubject(payload);
    var body = buildBriefText(payload, refId);
    window.EGN_OPEN_EMAIL_CHOOSER(OWNER_EMAIL, subject, body, {
      title: refId ? s.modalTitleFollowUp : (payload.engagement === "20 Min Scoping Call" ? s.modalTitleCall : s.modalTitleBrief),
      desc: refId ? s.modalDescSaved : s.modalDescReady,
      copyText: s.subjectLabel + subject + "\n\n" + body,
      copyLabel: payload.engagement === "20 Min Scoping Call" ? s.copyCall : s.copyBrief,
      toastMsg: s.copiedBrief
    });
  }

  function createFollowUpActions(payload, refId) {
    var s = getStrings();
    var actions = el("div", "form-feedback-actions");
    actions.setAttribute("translate", "no");

    var emailBtn = el("button", "btn btn-ghost btn-sm", s.followUpEmail);
    emailBtn.type = "button";
    emailBtn.addEventListener("click", function () {
      openBriefInEmailChooser(payload, refId);
    });
    actions.appendChild(emailBtn);

    var waLink = el("a", "btn btn-ghost btn-sm", s.followUpWa);
    waLink.href = buildWhatsAppUrl(payload, refId);
    waLink.target = "_blank";
    waLink.rel = "noopener";
    actions.appendChild(waLink);

    return actions;
  }

  function showFeedback(container, kind, message, actionsEl) {
    container.textContent = "";
    container.className = "form-feedback " + kind;
    container.setAttribute("translate", "no");
    container.appendChild(el("p", "", message));
    if (actionsEl) {
      container.appendChild(actionsEl);
    }
  }

  function applyStaticFallbackCopy() {
    backendEnabled = false;
    var formDesc = document.querySelector("#contactForm > p");
    if (formDesc) {
      formDesc.textContent = getStrings().fallbackDesc;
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
    var lastState = null;

    document.addEventListener("egn:langchange", function () {
      if (!lastState || feedback.classList.contains("hidden")) return;
      var s = getStrings();
      var actions = createFollowUpActions(lastState.payload, lastState.refId);
      var msg = lastState.kind === "ready"
        ? s.readyMsg
        : lastState.kind === "saved"
          ? (lastState.refId ? s.savedWithRef(lastState.refId) : s.savedNoRef)
          : (lastState.errorMsg || s.validationErr);
      showFeedback(feedback, lastState.kind === "error" ? "error" : "success", msg, lastState.payload ? actions : null);
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var s = getStrings();
      var nameInput = document.getElementById("cfName");
      var emailInput = document.getElementById("cfEmail");
      var engSelect = document.getElementById("cfEngagement");
      var svcSelect = document.getElementById("cfService");
      var msgInput = document.getElementById("cfMsg");

      var payload = {
        name: ((nameInput && nameInput.value) || "").trim(),
        email: ((emailInput && emailInput.value) || "").trim(),
        engagement: ((engSelect && engSelect.value) || "").trim(),
        service: ((svcSelect && svcSelect.value) || "").trim() || s.generalInquiry,
        message: ((msgInput && msgInput.value) || "").trim()
      };

      if (!payload.name || !payload.email || !payload.message) {
        lastState = { kind: "error", payload: null, refId: null, errorMsg: s.validationErr };
        showFeedback(feedback, "error", s.validationErr, null);
        return;
      }

      if (!backendEnabled) {
        lastState = { kind: "ready", payload: payload, refId: null };
        showFeedback(feedback, "success", s.readyMsg, createFollowUpActions(payload, null));
        openBriefInEmailChooser(payload, null);
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = s.submitting;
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
          lastState = { kind: "ready", payload: payload, refId: null };
          showFeedback(feedback, "success", s.readyMsg, createFollowUpActions(payload, null));
          openBriefInEmailChooser(payload, null);
          return;
        }
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok) {
          throw new Error(data.error || s.validationErr);
        }

        var refId = data.inquiry && data.inquiry.id ? data.inquiry.id : null;
        var savedNote = refId ? s.savedWithRef(refId) : s.savedNoRef;
        lastState = { kind: "saved", payload: payload, refId: refId };

        showFeedback(feedback, "success", savedNote, createFollowUpActions(payload, refId));
        form.reset();
        if (typeof window.EGN_TOAST === "function") {
          window.EGN_TOAST(s.savedToast);
        }
      } catch (err) {
        var msg = err instanceof Error ? err.message : s.validationErr;
        lastState = { kind: "error", payload: payload, refId: null, errorMsg: msg + s.submitErrSuffix };
        showFeedback(feedback, "error", msg + s.submitErrSuffix, createFollowUpActions(payload, null));
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = s.sendBtn;
        }
      }
    });
  }

  bindContactForm();
})();
