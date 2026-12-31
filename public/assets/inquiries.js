/* Client portal & enquiry submission powered by /api/inquiries and Firebase Auth (Email/Password + Google). */
const FIREBASE_CDN_VERSION = "11.1.0";

const STATUS_LABELS = {
  new: "New",
  reviewing: "Reviewing",
  scheduled: "Scheduled",
  closed: "Closed"
};

let firebaseMod = null;
let auth = null;
let googleProvider = null;
let currentUser = null;
let backendEnabled = true;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (typeof text === "string") node.textContent = text;
  return node;
}

function formatDate(raw) {
  try {
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch {
    return "";
  }
}

function applyStaticFallbackMode() {
  backendEnabled = false;
  const portal = document.getElementById("client-portal");
  if (portal) portal.classList.add("hidden");
  const formDesc = document.querySelector("#contactForm > p");
  if (formDesc) {
    formDesc.textContent =
      "Completing this form opens your email client with your project brief pre-filled, or you can message directly on WhatsApp.";
  }
}

function revealPortalSection() {
  const portal = document.getElementById("client-portal");
  if (portal) portal.classList.remove("hidden");
}

function openBriefInEmailChooser(payload, refId) {
  if (typeof window.EGN_OPEN_EMAIL_CHOOSER !== "function") return;
  const subjectLabel = payload.engagement
    ? `${payload.engagement} (${payload.service})`
    : payload.service;
  const subject = `Project Enquiry: ${subjectLabel} — from ${payload.name}`;
  const body =
    (refId ? `Reference: #${refId}\n` : "") +
    `Name: ${payload.name}\nEmail: ${payload.email}\n` +
    (payload.engagement ? `Engagement Option: ${payload.engagement}\n` : "") +
    `Service: ${payload.service}\n\n${payload.message}`;
  window.EGN_OPEN_EMAIL_CHOOSER("actuarynyoike@gmail.com", subject, body, {
    title: refId ? "Send a copy via email" : "Send your project brief",
    desc: refId
      ? "Your enquiry is saved. Optionally send a copy through your email app as well."
      : "Your enquiry is ready. Choose your preferred email service below to open it pre-filled.",
    copyText: `Subject: ${subject}\n\n${body}`,
    copyLabel: payload.engagement === "20-Min Scoping Call" ? "Copy Call Request" : "Copy Project Brief",
    toastMsg: "Project brief copied to clipboard."
  });
}

async function loadFirebaseModules() {
  if (firebaseMod) return firebaseMod;
  const [appSdk, authSdk] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-auth.js`)
  ]);
  firebaseMod = { appSdk, authSdk };
  return firebaseMod;
}

async function ensureAuth() {
  if (auth) return auth;
  const res = await fetch("/api/auth-config", { cache: "no-store" });
  if (res.status === 503 || res.status === 404) {
    applyStaticFallbackMode();
    return null;
  }
  if (!res.ok) throw new Error("Sign-in is currently unavailable.");
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    applyStaticFallbackMode();
    return null;
  }
  const config = await res.json();
  revealPortalSection();
  const { appSdk, authSdk } = await loadFirebaseModules();
  const app = appSdk.getApps().length ? appSdk.getApp() : appSdk.initializeApp(config);
  auth = authSdk.getAuth(app);
  googleProvider = new authSdk.GoogleAuthProvider();
  authSdk.onAuthStateChanged(auth, (user) => {
    currentUser = user;
    renderAuthState();
  });
  return auth;
}

async function authHeaders(extra = {}) {
  if (!currentUser) return { ...extra };
  const token = await currentUser.getIdToken();
  return {
    ...extra,
    Authorization: `Bearer ${token}`
  };
}

function showFeedback(container, kind, message, extraAction) {
  container.textContent = "";
  container.className = `form-feedback ${kind}`;
  container.appendChild(el("p", "", message));
  if (extraAction) {
    container.appendChild(extraAction);
  }
}

function bindContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  form.dataset.apiHandled = "true";

  const feedback = el("div", "form-feedback hidden");
  feedback.setAttribute("role", "status");
  feedback.setAttribute("aria-live", "polite");
  form.appendChild(feedback);

  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const nameInput = document.getElementById("cfName");
    const emailInput = document.getElementById("cfEmail");
    const engSelect = document.getElementById("cfEngagement");
    const svcSelect = document.getElementById("cfService");
    const msgInput = document.getElementById("cfMsg");

    const payload = {
      name: (nameInput?.value || "").trim(),
      email: (emailInput?.value || "").trim(),
      engagement: (engSelect?.value || "").trim(),
      service: (svcSelect?.value || "").trim() || "General enquiry",
      message: (msgInput?.value || "").trim()
    };

    if (!payload.name || !payload.email || !payload.message) {
      showFeedback(feedback, "error", "Please fill in your name, email, and project brief.");
      return;
    }

    if (!backendEnabled) {
      openBriefInEmailChooser(payload, null);
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting…";
    }

    try {
      const headers = await authHeaders({ "Content-Type": "application/json" });
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });
      if (res.status === 503) {
        applyStaticFallbackMode();
        openBriefInEmailChooser(payload, null);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit your enquiry right now.");
      }

      const refId = data.inquiry?.id;
      const emailLink = el("button", "btn btn-ghost btn-sm", "Also open in email app");
      emailLink.type = "button";
      emailLink.addEventListener("click", () => {
        openBriefInEmailChooser(payload, refId);
      });

      const savedNote = refId
        ? `Thank you — your enquiry (#${refId}) has been received. Replies typically arrive within 24 hours (Mon–Sat).`
        : "Thank you — your enquiry has been received. Replies typically arrive within 24 hours (Mon–Sat).";

      showFeedback(feedback, "success", savedNote, emailLink);
      form.reset();
      if (typeof window.EGN_TOAST === "function") {
        window.EGN_TOAST("Enquiry submitted successfully.");
      }
      if (currentUser) {
        loadPortalInquiries();
      }
    } catch (err) {
      const emailBtn = el("button", "btn btn-ghost btn-sm", "Send via email instead");
      emailBtn.type = "button";
      emailBtn.addEventListener("click", () => {
        if (typeof window.EGN_OPEN_EMAIL_CHOOSER === "function") {
          const subjectLabel = payload.engagement
            ? `${payload.engagement} (${payload.service})`
            : payload.service;
          const subject = `Project Enquiry: ${subjectLabel} — from ${payload.name}`;
          const body =
            `Name: ${payload.name}\nEmail: ${payload.email}\n` +
            (payload.engagement ? `Engagement Option: ${payload.engagement}\n` : "") +
            `Service: ${payload.service}\n\n${payload.message}`;
          window.EGN_OPEN_EMAIL_CHOOSER("actuarynyoike@gmail.com", subject, body, {
            title: "Send your project brief",
            desc: "Choose your preferred email service below to open your brief pre-filled.",
            copyText: `Subject: ${subject}\n\n${body}`,
            copyLabel: "Copy Project Brief",
            toastMsg: "Project brief copied to clipboard."
          });
        }
      });
      showFeedback(
        feedback,
        "error",
        err instanceof Error ? err.message : "Could not submit your enquiry right now.",
        emailBtn
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Enquiry";
      }
    }
  });
}

function renderAuthState() {
  const signedOut = document.getElementById("portalSignedOut");
  const signedIn = document.getElementById("portalSignedIn");
  const userLabel = document.getElementById("portalUserLabel");
  if (!signedOut || !signedIn) return;

  if (!currentUser) {
    signedOut.classList.remove("hidden");
    signedIn.classList.add("hidden");
    const list = document.getElementById("portalList");
    if (list) list.textContent = "";
    return;
  }

  signedOut.classList.add("hidden");
  signedIn.classList.remove("hidden");
  if (userLabel) {
    userLabel.textContent = currentUser.displayName
      ? `${currentUser.displayName} (${currentUser.email || ""})`
      : currentUser.email || "Signed in";
  }

  // Prefill contact form name/email when empty
  const nameInput = document.getElementById("cfName");
  const emailInput = document.getElementById("cfEmail");
  if (nameInput && !nameInput.value && currentUser.displayName) {
    nameInput.value = currentUser.displayName;
  }
  if (emailInput && !emailInput.value && currentUser.email) {
    emailInput.value = currentUser.email;
  }

  loadPortalInquiries();
}

function renderInquiryCard(item, isAdmin, onChanged) {
  const card = el("article", "inquiry-item");

  const top = el("div", "inquiry-top");
  const titleWrap = el("div", "inquiry-title");
  titleWrap.appendChild(
    el("strong", "", `#${item.id} · ${item.engagement || item.service}`)
  );
  const subParts = [];
  if (isAdmin) subParts.push(`${item.name} (${item.email})`);
  subParts.push(item.service);
  if (item.createdAt) subParts.push(formatDate(item.createdAt));
  titleWrap.appendChild(el("small", "", subParts.join(" · ")));

  const statusWrap = el("div", "inquiry-status-wrap");
  if (isAdmin) {
    const sel = el("select", "inquiry-status-select");
    sel.setAttribute("aria-label", `Status for enquiry ${item.id}`);
    Object.entries(STATUS_LABELS).forEach(([value, label]) => {
      const opt = el("option", "", label);
      opt.value = value;
      if (item.status === value) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", async () => {
      sel.disabled = true;
      try {
        const headers = await authHeaders({ "Content-Type": "application/json" });
        const res = await fetch(`/api/inquiries/${item.id}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify({ status: sel.value })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Unable to update status.");
        }
        if (typeof window.EGN_TOAST === "function") {
          window.EGN_TOAST(`Status updated to ${STATUS_LABELS[sel.value] || sel.value}.`);
        }
        onChanged();
      } catch (err) {
        if (typeof window.EGN_TOAST === "function") {
          window.EGN_TOAST(err instanceof Error ? err.message : "Could not update status.");
        }
        sel.value = item.status;
      } finally {
        sel.disabled = false;
      }
    });
    statusWrap.appendChild(sel);
  } else {
    const statusText = STATUS_LABELS[item.status] || item.status;
    statusWrap.appendChild(el("span", `status-badge status-${item.status}`, statusText));
  }

  top.appendChild(titleWrap);
  top.appendChild(statusWrap);
  card.appendChild(top);

  card.appendChild(el("p", "inquiry-body", item.message));

  // Notes section
  const notesWrap = el("div", "inquiry-notes");
  if (Array.isArray(item.notes) && item.notes.length > 0) {
    const list = el("div", "note-list");
    item.notes.forEach((n) => {
      const row = el("div", "note-row");
      row.appendChild(el("p", "", n.body));
      row.appendChild(
        el("small", "", `${n.author || "Note"} · ${formatDate(n.createdAt)}`)
      );
      list.appendChild(row);
    });
    notesWrap.appendChild(list);
  }

  const noteForm = el("form", "note-form");
  const noteInput = el("input", "note-input");
  noteInput.type = "text";
  noteInput.maxLength = 2000;
  noteInput.placeholder = isAdmin
    ? "Add a review or scheduling note…"
    : "Add a follow-up note or updated timing…";
  noteInput.setAttribute("aria-label", `Add note to enquiry ${item.id}`);
  const addBtn = el("button", "btn btn-ghost btn-sm", "Add Note");
  addBtn.type = "submit";
  noteForm.appendChild(noteInput);
  noteForm.appendChild(addBtn);

  noteForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = noteInput.value.trim();
    if (!text) return;
    addBtn.disabled = true;
    try {
      const headers = await authHeaders({ "Content-Type": "application/json" });
      const res = await fetch(`/api/inquiries/${item.id}/notes`, {
        method: "POST",
        headers,
        body: JSON.stringify({ body: text })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Unable to save note.");
      }
      noteInput.value = "";
      onChanged();
    } catch (err) {
      if (typeof window.EGN_TOAST === "function") {
        window.EGN_TOAST(err instanceof Error ? err.message : "Could not save note.");
      }
    } finally {
      addBtn.disabled = false;
    }
  });

  notesWrap.appendChild(noteForm);
  card.appendChild(notesWrap);

  const actions = el("div", "inquiry-actions");
  const delBtn = el("button", "inquiry-del", isAdmin ? "Delete enquiry" : "Withdraw enquiry");
  delBtn.type = "button";
  delBtn.addEventListener("click", async () => {
    if (!confirm(`Remove enquiry #${item.id}?`)) return;
    delBtn.disabled = true;
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/inquiries/${item.id}`, {
        method: "DELETE",
        headers
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Unable to remove enquiry.");
      }
      if (typeof window.EGN_TOAST === "function") {
        window.EGN_TOAST(`Enquiry #${item.id} removed.`);
      }
      onChanged();
    } catch (err) {
      if (typeof window.EGN_TOAST === "function") {
        window.EGN_TOAST(err instanceof Error ? err.message : "Could not remove enquiry.");
      }
      delBtn.disabled = false;
    }
  });
  actions.appendChild(delBtn);
  card.appendChild(actions);

  return card;
}

async function loadPortalInquiries() {
  const list = document.getElementById("portalList");
  const roleTag = document.getElementById("portalRoleTag");
  const msg = document.getElementById("portalMsg");
  if (!list || !currentUser) return;

  if (msg) {
    msg.textContent = "Loading enquiries…";
    msg.className = "portal-msg";
  }

  try {
    const headers = await authHeaders();
    const res = await fetch("/api/inquiries", { headers, cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Unable to load enquiries right now.");
    }

    const isAdmin = data.user?.role === "admin";
    if (roleTag) {
      roleTag.textContent = isAdmin ? "Owner view · All enquiries" : "Your enquiries";
    }

    list.textContent = "";
    const rows = Array.isArray(data.inquiries) ? data.inquiries : [];
    if (rows.length === 0) {
      if (msg) {
        msg.textContent = isAdmin
          ? "No client enquiries have been submitted yet."
          : "You haven't submitted any enquiries while signed in yet.";
        msg.className = "portal-msg";
      }
      return;
    }

    if (msg) {
      msg.textContent = "";
      msg.className = "portal-msg hidden";
    }

    rows.forEach((item) => {
      list.appendChild(renderInquiryCard(item, isAdmin, loadPortalInquiries));
    });
  } catch (err) {
    if (msg) {
      msg.textContent = err instanceof Error ? err.message : "Unable to load enquiries.";
      msg.className = "portal-msg error";
    }
  }
}

function formatAuthError(err, method) {
  const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
  if (code === "auth/popup-closed-by-user") {
    return "Sign-in window closed before finishing.";
  }
  if (code === "auth/popup-blocked") {
    return "Your browser blocked the sign-in pop-up. Please allow pop-ups for this site and try again.";
  }
  if (code === "auth/unauthorized-domain") {
    return `This domain (${location.hostname}) is not authorized for sign-in in Firebase Console yet.`;
  }
  if (code === "auth/operation-not-allowed") {
    return method === "email"
      ? "Email & password sign-in is not enabled in Firebase Console yet. Enable it under Authentication → Sign-in method, or use Google / the enquiry form above."
      : "Google Sign-In is not enabled for this Firebase project yet.";
  }
  if (code === "auth/invalid-email") {
    return "Please enter a valid email address.";
  }
  if (code === "auth/missing-password") {
    return "Please enter your password.";
  }
  if (code === "auth/weak-password") {
    return "Please choose a stronger password (at least 6 characters).";
  }
  if (code === "auth/email-already-in-use") {
    return "An account already exists for that email. Switch to Sign in, or use Forgot password?";
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Email or password did not match. Please check and try again, or create an account.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (code === "auth/network-request-failed") {
    return "Network error while contacting the sign-in service. Check your connection or extensions and retry.";
  }
  if (code) {
    return method === "email"
      ? `Could not complete email sign-in (${code}).`
      : `Could not complete Google Sign-In (${code}).`;
  }
  if (err instanceof Error && /Failed to fetch|dynamically imported module|load/i.test(err.message)) {
    return "Could not load sign-in script (check ad blockers or network access to gstatic.com).";
  }
  return method === "email"
    ? "Could not complete email sign-in. Please check your details and try again."
    : "Could not open Google Sign-In. Please allow pop-ups and try again.";
}

function setPortalNotice(kind, text) {
  const errEl = document.getElementById("portalAuthError");
  const msgEl = document.getElementById("portalAuthMsg");
  if (errEl) {
    errEl.textContent = kind === "error" ? text : "";
    errEl.classList.toggle("hidden", kind !== "error" || !text);
  }
  if (msgEl) {
    msgEl.textContent = kind === "success" || kind === "info" ? text : "";
    msgEl.className = kind === "success" ? "portal-msg success" : "portal-msg";
    msgEl.classList.toggle("hidden", (kind !== "success" && kind !== "info") || !text);
  }
}

function bindPortalButtons() {
  const signInBtn = document.getElementById("portalSignInBtn");
  const signOutBtn = document.getElementById("portalSignOutBtn");
  const refreshBtn = document.getElementById("portalRefreshBtn");
  const tabSignIn = document.getElementById("portalTabSignIn");
  const tabSignUp = document.getElementById("portalTabSignUp");
  const nameWrap = document.getElementById("portalNameWrap");
  const nameInput = document.getElementById("portalName");
  const emailInput = document.getElementById("portalEmail");
  const passwordInput = document.getElementById("portalPassword");
  const emailForm = document.getElementById("portalEmailForm");
  const emailSubmitBtn = document.getElementById("portalEmailSubmitBtn");
  const resetBtn = document.getElementById("portalResetBtn");

  let mode = "signin";

  function applyAuthMode(nextMode) {
    mode = nextMode;
    const isSignUp = mode === "signup";
    if (tabSignIn) {
      tabSignIn.classList.toggle("active", !isSignUp);
      tabSignIn.setAttribute("aria-selected", String(!isSignUp));
    }
    if (tabSignUp) {
      tabSignUp.classList.toggle("active", isSignUp);
      tabSignUp.setAttribute("aria-selected", String(isSignUp));
    }
    if (nameWrap) nameWrap.classList.toggle("hidden", !isSignUp);
    if (passwordInput) {
      passwordInput.autocomplete = isSignUp ? "new-password" : "current-password";
    }
    if (emailSubmitBtn) {
      emailSubmitBtn.textContent = isSignUp ? "Create Account" : "Sign in with Email";
    }
    if (resetBtn) resetBtn.classList.toggle("hidden", isSignUp);
    setPortalNotice("", "");
  }

  if (tabSignIn) tabSignIn.addEventListener("click", () => applyAuthMode("signin"));
  if (tabSignUp) tabSignUp.addEventListener("click", () => applyAuthMode("signup"));

  if (emailForm) {
    emailForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = (emailInput?.value || "").trim();
      const password = passwordInput?.value || "";
      const displayName = (nameInput?.value || "").trim();

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setPortalNotice("error", "Please enter a valid email address.");
        return;
      }
      if (!password || password.length < 6) {
        setPortalNotice("error", "Password must be at least 6 characters.");
        return;
      }

      const defaultLabel = mode === "signup" ? "Create Account" : "Sign in with Email";
      if (emailSubmitBtn) {
        emailSubmitBtn.disabled = true;
        emailSubmitBtn.textContent = mode === "signup" ? "Creating account…" : "Signing in…";
      }
      setPortalNotice("", "");

      try {
        const instance = await ensureAuth();
        if (!instance || !firebaseMod) return;
        const { authSdk } = firebaseMod;

        if (mode === "signup") {
          const cred = await authSdk.createUserWithEmailAndPassword(instance, email, password);
          if (displayName && cred.user && typeof authSdk.updateProfile === "function") {
            await authSdk.updateProfile(cred.user, { displayName: displayName.slice(0, 120) }).catch(() => {});
          }
          if (cred.user && typeof authSdk.sendEmailVerification === "function") {
            await authSdk.sendEmailVerification(cred.user).catch(() => {});
          }
          if (typeof window.EGN_TOAST === "function") {
            window.EGN_TOAST("Account created. Check your inbox to verify your email.");
          }
        } else {
          await authSdk.signInWithEmailAndPassword(instance, email, password);
        }
        if (passwordInput) passwordInput.value = "";
      } catch (err) {
        setPortalNotice("error", formatAuthError(err, "email"));
      } finally {
        if (emailSubmitBtn) {
          emailSubmitBtn.disabled = false;
          emailSubmitBtn.textContent = defaultLabel;
        }
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      const email = (emailInput?.value || "").trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setPortalNotice("error", "Enter your email address above first, then click Forgot password?");
        return;
      }
      resetBtn.disabled = true;
      setPortalNotice("", "");
      try {
        const instance = await ensureAuth();
        if (!instance || !firebaseMod) return;
        await firebaseMod.authSdk.sendPasswordResetEmail(instance, email);
        setPortalNotice("success", `If an account exists for ${email}, a password reset link has been sent.`);
      } catch (err) {
        setPortalNotice("error", formatAuthError(err, "email"));
      } finally {
        resetBtn.disabled = false;
      }
    });
  }

  if (signInBtn) {
    const defaultLabel = signInBtn.textContent || "Continue with Google";
    signInBtn.addEventListener("click", async () => {
      signInBtn.disabled = true;
      signInBtn.textContent = "Opening Google Sign-In…";
      setPortalNotice("", "");
      try {
        const instance = await ensureAuth();
        if (!instance || !firebaseMod) return;
        await firebaseMod.authSdk.signInWithPopup(instance, googleProvider);
      } catch (err) {
        setPortalNotice("error", formatAuthError(err, "google"));
      } finally {
        signInBtn.disabled = false;
        signInBtn.textContent = defaultLabel;
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      try {
        const instance = await ensureAuth();
        if (!instance || !firebaseMod) return;
        await firebaseMod.authSdk.signOut(instance);
      } catch {}
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadPortalInquiries();
    });
  }
}

bindContactForm();
bindPortalButtons();
ensureAuth().catch((err) => {
  if (backendEnabled) {
    setPortalNotice(
      "error",
      err instanceof Error
        ? `Sign-in failed to initialize: ${err.message}`
        : "Sign-in is temporarily unavailable."
    );
  }
});
