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
        toast("This record is view only online. Request official copies via Contact.");
      }
    });
    document.addEventListener("keydown", function (ev) {
      var mod = ev.ctrlKey || ev.metaKey;
      var k = (ev.key || "").toLowerCase();
      if (mod && (k === "s" || k === "p")) {
        ev.preventDefault();
        toast("This record is view only and cannot be saved or printed.");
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
      selectByText(engSel, "20 Min Scoping Call");
      if (msgEl && !msgEl.value.trim()) {
        msgEl.value =
          "I'd like to request a 20 minute scoping call.\n" +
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
          "Interested in the fixed scope starter option: " + eng + ".\n" +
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
      var sv = (sel && sel.value) || "General inquiry";
      var en = (engSel && engSel.value) || "";
      var ms = qs("#cfMsg").value.trim();
      var subjectLabel = en ? en + " (" + sv + ")" : sv;
      var subject = "Project Inquiry: " + subjectLabel + ", from " + n;
      var body =
        "Name: " + n +
        "\nEmail: " + em +
        (en ? "\nEngagement Option: " + en : "") +
        "\nService: " + sv +
        "\n\n" + ms;
      openEmailChooser("actuarynyoike@gmail.com", subject, body, {
        title: en === "20 Min Scoping Call" ? "Send your call request" : "Send your project brief",
        desc: "Your inquiry is ready. Choose your preferred email service below to open it prefilled.",
        copyText: "Subject: " + subject + "\n\n" + body,
        copyLabel: en === "20 Min Scoping Call" ? "Copy Call Request" : "Copy Project Brief",
        toastMsg: "Project brief copied to clipboard."
      });
    });
  }

  // Top-right multi-language dropdown (English US is default)
  var LANG_KEY = "egn-lang";
  var LANG_OPTIONS = [
    { code: "us", short: "US", label: "English (US)", htmlLang: "en-US", mode: "native" },
    { code: "uk", short: "UK", label: "English (UK)", htmlLang: "en-GB", mode: "native" },
    { code: "fr", short: "FR", label: "Français", htmlLang: "fr", mode: "gt" },
    { code: "es", short: "ES", label: "Español", htmlLang: "es", mode: "gt" },
    { code: "de", short: "DE", label: "Deutsch", htmlLang: "de", mode: "gt" },
    { code: "pt", short: "PT", label: "Português", htmlLang: "pt", mode: "gt" },
    { code: "sw", short: "SW", label: "Kiswahili", htmlLang: "sw", mode: "gt" },
    { code: "ar", short: "AR", label: "العربية", htmlLang: "ar", mode: "gt" },
    { code: "ru", short: "RU", label: "Русский", htmlLang: "ru", mode: "gt" },
    { code: "zh-CN", short: "ZH", label: "中文 (Chinese)", htmlLang: "zh-CN", mode: "gt" }
  ];

  var LANG_PAIRS = [
    ["modeling", "modelling"],
    ["modeled", "modelled"],
    ["visualization", "visualisation"],
    ["visualizations", "visualisations"],
    ["organization", "organisation"],
    ["organizations", "organisations"],
    ["analyze", "analyse"],
    ["analyzed", "analysed"],
    ["analyzing", "analysing"],
    ["optimization", "optimisation"],
    ["optimized", "optimised"],
    ["optimizing", "optimising"],
    ["summarize", "summarise"],
    ["summarized", "summarised"],
    ["anonymized", "anonymised"],
    ["anonymization", "anonymisation"],
    ["realized", "realised"],
    ["parameterized", "parameterised"],
    ["inquiry", "enquiry"],
    ["inquiries", "enquiries"],
    ["program", "programme"],
    ["programs", "programmes"],
    ["gray", "grey"],
    ["center", "centre"],
    ["color", "colour"],
    ["behavior", "behaviour"]
  ];

  var gtLoaded = false;
  var gtLoading = false;
  var gtActive = false;

  function findLangOption(code) {
    for (var i = 0; i < LANG_OPTIONS.length; i++) {
      if (LANG_OPTIONS[i].code === code) return LANG_OPTIONS[i];
    }
    return LANG_OPTIONS[0];
  }

  function matchCase(source, target) {
    if (source === source.toUpperCase()) return target.toUpperCase();
    if (source.charAt(0) === source.charAt(0).toUpperCase()) {
      return target.charAt(0).toUpperCase() + target.slice(1);
    }
    return target;
  }

  function convertLanguageText(text, targetLang) {
    var out = text;
    var toUk = targetLang === "uk";
    for (var i = 0; i < LANG_PAIRS.length; i++) {
      var fromWord = toUk ? LANG_PAIRS[i][0] : LANG_PAIRS[i][1];
      var toWord = toUk ? LANG_PAIRS[i][1] : LANG_PAIRS[i][0];
      var re = new RegExp("\\b" + fromWord + "\\b", "gi");
      out = out.replace(re, function (matched) {
        return matchCase(matched, toWord);
      });
    }
    return out;
  }

  function cookieSuffix() {
    return location.protocol === "https:" ? "; path=/; SameSite=None; Secure" : "; path=/; SameSite=Lax";
  }

  function clearGoogTransCookie() {
    var exp = "Thu, 01 Jan 1970 00:00:00 GMT";
    var attrs = cookieSuffix();
    document.cookie = "googtrans=; expires=" + exp + attrs;
    document.cookie = "googtrans=; expires=" + exp + "; path=/";
    var host = location.hostname;
    if (host && host.indexOf(".") !== -1) {
      document.cookie = "googtrans=; expires=" + exp + attrs + "; domain=" + host;
      document.cookie = "googtrans=; expires=" + exp + attrs + "; domain=." + host;
    }
  }

  function setGoogTransCookie(langCode) {
    var attrs = cookieSuffix();
    document.cookie = "googtrans=/en/" + langCode + attrs;
    var host = location.hostname;
    if (host && host.indexOf(".") !== -1) {
      document.cookie = "googtrans=/en/" + langCode + attrs + "; domain=." + host;
    }
  }

  function applyNativeEnglish(langCode) {
    var normalized = langCode === "uk" ? "uk" : "us";
    document.documentElement.lang = normalized === "uk" ? "en-GB" : "en-US";
    document.documentElement.dir = "ltr";

    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        var tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "PRE" || tag === "NOSCRIPT") {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest && parent.closest(".lang-dd")) {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var node;
    while ((node = walker.nextNode())) {
      var nextVal = convertLanguageText(node.nodeValue, normalized);
      if (nextVal !== node.nodeValue) node.nodeValue = nextVal;
    }

    document.title = convertLanguageText(document.title, normalized);
    qsa("input[placeholder], textarea[placeholder]").forEach(function (el) {
      var ph = el.getAttribute("placeholder");
      if (ph) el.setAttribute("placeholder", convertLanguageText(ph, normalized));
    });
  }

  function triggerGoogleTranslate(langCode, attempt) {
    var combo = document.querySelector(".goog-te-combo");
    var hasOption = false;
    if (combo && combo.options && combo.options.length > 1) {
      for (var i = 0; i < combo.options.length; i++) {
        if (combo.options[i].value === langCode) {
          hasOption = true;
          combo.selectedIndex = i;
          break;
        }
      }
    }
    if (combo && hasOption) {
      combo.value = langCode;
      combo.dispatchEvent(new Event("change", { bubbles: true, cancelable: true }));
      gtActive = true;
      document.documentElement.lang = langCode;
      document.documentElement.dir = langCode === "ar" ? "rtl" : "ltr";
      return;
    }
    if ((attempt || 0) < 40) {
      setTimeout(function () {
        triggerGoogleTranslate(langCode, (attempt || 0) + 1);
      }, 200);
    } else {
      toast("Automatic translation was blocked by browser extensions or network. Try your browser's built-in Translate menu.");
    }
  }

  function ensureGoogleTranslate(langCode) {
    setGoogTransCookie(langCode);
    if (!qs("#google_translate_element")) {
      var holder = document.createElement("div");
      holder.id = "google_translate_element";
      holder.setAttribute("aria-hidden", "true");
      document.body.appendChild(holder);
    }
    if (gtLoaded) {
      triggerGoogleTranslate(langCode, 0);
      return;
    }
    if (gtLoading) return;
    gtLoading = true;

    window.egnGoogleTranslateInit = function () {
      gtLoaded = true;
      gtLoading = false;
      if (window.google && window.google.translate && window.google.translate.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "fr,es,de,pt,sw,ar,ru,zh-CN",
            autoDisplay: false,
            multilanguagePage: true
          },
          "google_translate_element"
        );
      }
      var target = window.EGN_PENDING_GT || langCode;
      setTimeout(function () {
        triggerGoogleTranslate(target, 0);
      }, 150);
    };

    var sc = document.createElement("script");
    sc.src = "https://translate.google.com/translate_a/element.js?cb=egnGoogleTranslateInit";
    sc.async = true;
    sc.onerror = function () {
      gtLoading = false;
      toast("Automatic translation could not load (check ad blockers or use your browser's Translate menu).");
    };
    document.head.appendChild(sc);
  }

  function updateDropdownUI(code) {
    var opt = findLangOption(code);
    var labelEl = qs("#langCurrentLabel");
    if (labelEl) labelEl.textContent = opt.short;
    qsa(".lang-option").forEach(function (btn) {
      var isActive = btn.getAttribute("data-lang") === opt.code;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", isActive ? "true" : "false");
    });
    window.EGN_LANG = opt.code;
  }

  function selectLanguage(code, isInitial) {
    var opt = findLangOption(code);
    try { localStorage.setItem(LANG_KEY, opt.code); } catch (e) {}
    updateDropdownUI(opt.code);

    if (opt.mode === "native") {
      clearGoogTransCookie();
      if (gtActive && !isInitial) {
        location.reload();
        return;
      }
      applyNativeEnglish(opt.code);
      if (!isInitial) {
        toast("Language set to " + opt.label + ".");
      }
      return;
    }

    // Ensure source English is US before external translation runs
    if (!gtActive) applyNativeEnglish("us");
    window.EGN_PENDING_GT = opt.code;
    ensureGoogleTranslate(opt.code);
    if (!isInitial) {
      toast("Translating page to " + opt.label + "…");
    }
  }

  function createGlobeIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    var circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "9");
    svg.appendChild(circle);

    var p1 = document.createElementNS(ns, "path");
    p1.setAttribute("d", "M3 12h18");
    svg.appendChild(p1);

    var p2 = document.createElementNS(ns, "path");
    p2.setAttribute("d", "M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18");
    svg.appendChild(p2);

    return svg;
  }

  function initLanguageSwitcher() {
    var navInner = qs(".nav-inner");
    if (!navInner || qs(".lang-dd")) return;

    // Prevent machine translation from mangling the EN brand monogram
    var brandMark = qs(".brand-mark");
    if (brandMark) brandMark.setAttribute("translate", "no");

    var endWrap = document.createElement("div");
    endWrap.className = "nav-end";

    var dd = document.createElement("div");
    dd.className = "lang-dd";
    dd.setAttribute("translate", "no");

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "lang-trigger";
    trigger.id = "langTrigger";
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", "langMenu");
    trigger.setAttribute("aria-label", "Choose language");
    trigger.appendChild(createGlobeIcon());

    var labelSpan = document.createElement("span");
    labelSpan.id = "langCurrentLabel";
    labelSpan.textContent = "US";
    trigger.appendChild(labelSpan);

    var caret = document.createElement("span");
    caret.className = "lang-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.textContent = "▾";
    trigger.appendChild(caret);

    var menu = document.createElement("div");
    menu.className = "lang-menu hidden";
    menu.id = "langMenu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Select language");

    function closeMenu() {
      menu.classList.add("hidden");
      trigger.setAttribute("aria-expanded", "false");
    }

    LANG_OPTIONS.forEach(function (opt) {
      var item = document.createElement("button");
      item.type = "button";
      item.className = "lang-option";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("data-lang", opt.code);
      item.setAttribute("aria-checked", opt.code === "us" ? "true" : "false");

      var nameSpan = document.createElement("span");
      nameSpan.textContent = opt.label;
      var codeSpan = document.createElement("small");
      codeSpan.textContent = opt.short;
      item.appendChild(nameSpan);
      item.appendChild(codeSpan);

      item.addEventListener("click", function () {
        closeMenu();
        selectLanguage(opt.code, false);
      });
      menu.appendChild(item);
    });

    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      var open = menu.classList.contains("hidden");
      menu.classList.toggle("hidden", !open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("click", function (event) {
      if (!dd.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    dd.appendChild(trigger);
    dd.appendChild(menu);
    endWrap.appendChild(dd);

    var hamb = qs("#hambBtn");
    if (hamb && hamb.parentElement === navInner) {
      navInner.appendChild(endWrap);
      endWrap.appendChild(hamb);
    } else {
      navInner.appendChild(endWrap);
    }

    var saved = "us";
    try {
      var stored = localStorage.getItem(LANG_KEY);
      if (stored && findLangOption(stored).code === stored) saved = stored;
    } catch (e) {}

    updateDropdownUI(saved);
    if (saved !== "us") {
      selectLanguage(saved, true);
    } else {
      clearGoogTransCookie();
      document.documentElement.lang = "en-US";
    }
  }

  initLanguageSwitcher();
})();
