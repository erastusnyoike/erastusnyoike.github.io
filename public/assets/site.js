/* Shared navigation, page interactions, transcript tools, project filters, and contact prefill. */
(function () {
  function qs(s, root) { return (root || document).querySelector(s); }
  function qsa(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }

  function toast(msg) {
    var t = qs("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2800);
  }
  window.EGN_TOAST = toast;

  // Redirect legacy single-page hash links from "/" to their new dedicated pages
  if (location.pathname === "/" || location.pathname === "/index.html") {
    var hashMap = {
      "#transcript": "/transcript/",
      "#work": "/research/",
      "#capstone": "/capstone/",
      "#services": "/services/",
      "#process": "/services/#process",
      "#background": "/credentials/",
      "#skills": "/credentials/#skills",
      "#contact": "/contact/"
    };
    if (hashMap[location.hash]) {
      location.replace(hashMap[location.hash]);
      return;
    }
  }

  // Year in footer
  var yr = qs("#yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // Active navigation indicator (including nested sub-pages under their hub)
  var normPath = location.pathname.replace(/index\.html$/, "");
  if (!normPath.endsWith("/")) normPath += "/";
  var parentNavMap = {
    "/capstone/": "/research/",
    "/notes/": "/research/",
    "/transcript/": "/credentials/"
  };
  var activePath = parentNavMap[normPath] || normPath;
  qsa("#navLinks a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("mailto:")) return;
    if (a.classList.contains("btn")) return;
    var normHref = href.split("#")[0];
    if (!normHref.endsWith("/")) normHref += "/";
    if (normHref === activePath) a.setAttribute("aria-current", "page");
  });

  // Mobile menu
  var hamb = qs("#hambBtn");
  if (hamb) {
    hamb.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
      hamb.setAttribute("aria-expanded", document.body.classList.contains("nav-open") ? "true" : "false");
    });
  }
  qsa("#navLinks a").forEach(function (a) {
    a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
  });

  // Scroll to top
  var toTop = qs("#toTop");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 520);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Optional LinkedIn row
  var liRow = qs("#liRow");
  var liLink = qs("#liLink");
  if (liRow && liLink) {
    try {
      var u = localStorage.getItem("egn_li_url");
      if (u) {
        liLink.href = u;
        liLink.textContent = u.replace(/^https?:\/\//, "");
        liRow.style.display = "flex";
      }
    } catch (e) {}
  }

  // Transcript tabs + search (view-only, supports #kisii, #wqu, #kasneb deep links)
  var tabBtns = qsa(".ttab-btn");
  function activateTranscriptTab(key, scroll) {
    var match = null;
    tabBtns.forEach(function (x) {
      var isOn = x.getAttribute("data-ttab") === key;
      x.classList.toggle("on", isOn);
      x.setAttribute("aria-selected", isOn ? "true" : "false");
      if (isOn) match = x;
    });
    if (!match) return false;
    qsa(".ttab-panel").forEach(function (p) { p.classList.remove("on"); });
    var target = qs("#ttab-" + key);
    if (target) target.classList.add("on");
    filterTranscriptRows();
    if (scroll) {
      var sec = qs("#transcript-records");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return true;
  }
  if (tabBtns.length) {
    tabBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        activateTranscriptTab(b.getAttribute("data-ttab"), false);
      });
    });
    function applyHashTab() {
      var key = (location.hash || "").replace(/^#/, "").toLowerCase();
      if (key === "kisii" || key === "wqu" || key === "kasneb") {
        activateTranscriptTab(key, true);
      }
    }
    applyHashTab();
    window.addEventListener("hashchange", applyHashTab);
  }

  var trSearch = qs("#transcriptSearch");
  function filterTranscriptRows() {
    if (!trSearch) return;
    var q = trSearch.value.trim().toLowerCase();
    var panel = qs(".ttab-panel.on");
    if (!panel) return;
    qsa("tbody tr", panel).forEach(function (tr) {
      if (tr.classList.contains("sub") || tr.classList.contains("tot") || tr.classList.contains("note")) {
        tr.style.display = q ? "none" : "";
        return;
      }
      tr.style.display = !q || tr.textContent.toLowerCase().indexOf(q) > -1 ? "" : "none";
    });
  }
  if (trSearch) trSearch.addEventListener("input", filterTranscriptRows);

  // View-only protection for projects, credentials, and transcript pages
  if (document.body.classList.contains("view-only")) {
    document.addEventListener("dragstart", function (ev) {
      if (ev.target && ev.target.tagName === "IMG") ev.preventDefault();
    });
    document.addEventListener("contextmenu", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("img, .fig-img-wrap, .portrait-frame, .cred-profile-thumb, .tbl-wrap, .data-table-wrap")) {
        ev.preventDefault();
        toast("This record is view-only online. Request official copies via Contact.");
      }
    });
    document.addEventListener("keydown", function (ev) {
      var mod = ev.ctrlKey || ev.metaKey;
      var k = (ev.key || "").toLowerCase();
      if (mod && (k === "s" || k === "p")) {
        ev.preventDefault();
        toast("This record is view-only and cannot be saved or printed.");
      }
    });
  }

  // Research page category filter
  var filterBtns = qsa(".filter-btn[data-filter]");
  if (filterBtns.length) {
    filterBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        filterBtns.forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        qsa("#projectGrid [data-cat]").forEach(function (card) {
          var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
          card.classList.toggle("hidden", f !== "all" && cats.indexOf(f) === -1);
        });
      });
    });
  }

  // Email chooser modal (fixes mailto: failing inside iframes or without a default desktop mail app)
  var emailBackdrop = null;
  function getEmailModal() {
    if (emailBackdrop) return emailBackdrop;
    emailBackdrop = document.createElement("div");
    emailBackdrop.className = "mail-backdrop";
    emailBackdrop.setAttribute("role", "dialog");
    emailBackdrop.setAttribute("aria-modal", "true");
    emailBackdrop.setAttribute("aria-labelledby", "mailModalTitle");
    emailBackdrop.innerHTML =
      '<div class="mail-modal">' +
        '<button type="button" class="mail-close" aria-label="Close">×</button>' +
        '<h3 id="mailModalTitle">Choose how to send your email</h3>' +
        '<p id="mailModalDesc">Open a pre-addressed compose window in webmail or your mail app, or copy the address directly.</p>' +
        '<div class="mail-opts">' +
          '<a class="mail-opt primary" id="mailOptGmail" target="_blank" rel="noopener"><span>Open in Gmail</span><small>Web compose ↗</small></a>' +
          '<a class="mail-opt" id="mailOptOutlook" target="_blank" rel="noopener"><span>Open in Outlook</span><small>Web compose ↗</small></a>' +
          '<a class="mail-opt" id="mailOptDefault"><span>Default Mail App</span><small>System app</small></a>' +
          '<button type="button" class="mail-opt" id="mailOptCopy"><span id="mailCopyLabel">Copy Email Address</span><small>Clipboard</small></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(emailBackdrop);
    var closeBtn = qs(".mail-close", emailBackdrop);
    closeBtn.addEventListener("click", function () { emailBackdrop.classList.remove("open"); });
    emailBackdrop.addEventListener("click", function (ev) {
      if (ev.target === emailBackdrop) emailBackdrop.classList.remove("open");
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && emailBackdrop.classList.contains("open")) {
        emailBackdrop.classList.remove("open");
      }
    });
    return emailBackdrop;
  }

  function openEmailChooser(to, subject, body, opts) {
    var modal = getEmailModal();
    var encTo = encodeURIComponent(to);
    var encSu = subject ? encodeURIComponent(subject) : "";
    var encBo = body ? encodeURIComponent(body) : "";
    var gmailUrl = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encTo +
      (encSu ? "&su=" + encSu : "") + (encBo ? "&body=" + encBo : "");
    var outlookUrl = "https://outlook.live.com/mail/0/deeplink/compose?to=" + encTo +
      (encSu ? "&subject=" + encSu : "") + (encBo ? "&body=" + encBo : "");
    var mailtoParams = [];
    if (encSu) mailtoParams.push("subject=" + encSu);
    if (encBo) mailtoParams.push("body=" + encBo);
    var mailtoUrl = "mailto:" + to + (mailtoParams.length ? "?" + mailtoParams.join("&") : "");

    var gmail = qs("#mailOptGmail", modal);
    var outlook = qs("#mailOptOutlook", modal);
    var def = qs("#mailOptDefault", modal);
    var copyBtn = qs("#mailOptCopy", modal);
    var copyLabel = qs("#mailCopyLabel", modal);
    var title = qs("#mailModalTitle", modal);
    var desc = qs("#mailModalDesc", modal);

    title.textContent = (opts && opts.title) || "Choose how to send your email";
    desc.textContent = (opts && opts.desc) || "Open a pre-addressed compose window in webmail or your mail app, or copy the address directly.";
    gmail.href = gmailUrl;
    outlook.href = outlookUrl;
    def.href = mailtoUrl;

    var copyText = (opts && opts.copyText) || to;
    copyLabel.textContent = (opts && opts.copyLabel) || "Copy Email Address";
    copyBtn.onclick = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copyText).then(function () {
          toast((opts && opts.toastMsg) || "Email address copied to clipboard.");
        }).catch(function () {
          toast("Please select Gmail or Outlook above to send.");
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = copyText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); toast((opts && opts.toastMsg) || "Email address copied to clipboard."); }
        catch (e) { toast("Please select Gmail or Outlook above to send."); }
        ta.remove();
      }
      modal.classList.remove("open");
    };

    modal.classList.add("open");
  }
  window.EGN_OPEN_EMAIL_CHOOSER = openEmailChooser;

  document.addEventListener("click", function (ev) {
    var link = ev.target && ev.target.closest ? ev.target.closest('a[href^="mailto:"]') : null;
    if (!link) return;
    if (link.id === "mailOptDefault") return;
    ev.preventDefault();
    var raw = link.getAttribute("href").slice(7);
    var parts = raw.split("?");
    var to = decodeURIComponent(parts[0] || "actuarynyoike@gmail.com");
    var q = new URLSearchParams(parts[1] || "");
    openEmailChooser(to, q.get("subject") || "", q.get("body") || "");
  });

  // Contact form prefill from ?service=, ?engagement=, and ?call=scoping query parameters
  var cf = qs("#contactForm");
  if (cf) {
    var params = new URLSearchParams(location.search);
    var svc = params.get("service");
    var eng = params.get("engagement");
    var callParam = params.get("call");
    var sel = qs("#cfService");
    var engSel = qs("#cfEngagement");
    var msgEl = qs("#cfMsg");

    function selectByText(selectEl, val) {
      if (!selectEl || !val) return false;
      for (var i = 0; i < selectEl.options.length; i++) {
        if (selectEl.options[i].value === val || selectEl.options[i].text === val) {
          selectEl.selectedIndex = i;
          return true;
        }
      }
      return false;
    }

    function applyCallTemplate() {
      selectByText(engSel, "20-Min Scoping Call");
      if (msgEl && !msgEl.value.trim()) {
        msgEl.value =
          "I'd like to request a 20-minute scoping call.\n" +
          "Preferred days / time window (with timezone): \n" +
          "Preferred platform (Google Meet / Zoom / WhatsApp): \n" +
          "Brief summary of the analytical question & data: ";
      }
    }

    if (svc) selectByText(sel, svc);
    if (eng) {
      selectByText(engSel, eng);
      if (msgEl && !msgEl.value.trim()) {
        msgEl.value =
          "Interested in the fixed-scope starter option: " + eng + ".\n" +
          "Brief summary of dataset / decision question: \n" +
          "Target timeline & timezone: ";
      }
    } else if (callParam === "scoping") {
      applyCallTemplate();
    }

    var callBtn = qs("#requestCallBtn");
    if (callBtn) {
      callBtn.addEventListener("click", function () {
        applyCallTemplate();
        cf.scrollIntoView({ behavior: "smooth", block: "start" });
        var nameInput = qs("#cfName");
        if (nameInput) setTimeout(function () { nameInput.focus(); }, 250);
      });
    }

    cf.addEventListener("submit", function (e) {
      if (cf.dataset.apiHandled === "true") return;
      e.preventDefault();
      var n = qs("#cfName").value.trim();
      var em = qs("#cfEmail").value.trim();
      var sv = (sel && sel.value) || "General enquiry";
      var en = (engSel && engSel.value) || "";
      var ms = qs("#cfMsg").value.trim();
      var subjectLabel = en ? en + " (" + sv + ")" : sv;
      var subject = "Project Enquiry: " + subjectLabel + " — from " + n;
      var body =
        "Name: " + n +
        "\nEmail: " + em +
        (en ? "\nEngagement Option: " + en : "") +
        "\nService: " + sv +
        "\n\n" + ms;
      openEmailChooser("actuarynyoike@gmail.com", subject, body, {
        title: en === "20-Min Scoping Call" ? "Send your call request" : "Send your project brief",
        desc: "Your enquiry is ready. Choose your preferred email service below to open it pre-filled.",
        copyText: "Subject: " + subject + "\n\n" + body,
        copyLabel: en === "20-Min Scoping Call" ? "Copy Call Request" : "Copy Project Brief",
        toastMsg: "Project brief copied to clipboard."
      });
    });
  }
})();
