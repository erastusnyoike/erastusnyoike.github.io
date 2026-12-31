/* Client portal & enquiry submission powered by /api/inquiries and Firebase Google Sign-In. */
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";

const STATUS_LABELS = {
  new: "New",
  reviewing: "Reviewing",
  scheduled: "Scheduled",
  closed: "Closed"
};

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
  const app = getApps().length ? getApp() : initializeApp(config);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  onAuthStateChanged(auth, (user) => {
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

function bindPortalButtons() {
  const signInBtn = document.getElementById("portalSignInBtn");
  const signOutBtn = document.getElementById("portalSignOutBtn");
  const refreshBtn = document.getElementById("portalRefreshBtn");
  const authMsg = document.getElementById("portalAuthError");

  if (signInBtn) {
    signInBtn.addEventListener("click", async () => {
      signInBtn.disabled = true;
      if (authMsg) {
        authMsg.textContent = "";
        authMsg.classList.add("hidden");
      }
      try {
        const instance = await ensureAuth();
        if (!instance) return;
        await signInWithPopup(instance, googleProvider);
      } catch (err) {
        if (authMsg) {
          const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
          authMsg.textContent =
            code === "auth/popup-closed-by-user"
              ? "Sign-in window closed before finishing."
              : "Could not complete Google sign-in. Please allow pop-ups and try again.";
          authMsg.classList.remove("hidden");
        }
      } finally {
        signInBtn.disabled = false;
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      try {
        const instance = await ensureAuth();
        if (!instance) return;
        await signOut(instance);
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
ensureAuth().catch(() => {});
