/* Persistent AI support assistant shared across every page with sessionStorage continuity. */
(function () {
  var P = window.EGN_PROFILE;
  if (!P) return;

  var STORE_KEY = "egn_chat_history_v2";
  var KB = [
    {
      k: ["service", "offer", "do you do", "help with", "hire for", "pricing model", "consult"],
      a: "Erastus offers six core service lines (see /services/):\n1. " + P.services.join("\n2. ") +
        "\n\nEach engagement includes scoped proposal, reproducible code, validation and executive-ready reporting. Visit /contact/ to request a proposal."
    },
    {
      k: ["transcript", "course", "grade", "coursework", "subject", "module", "result", "csv"],
      a: "The complete academic record is published on /transcript/ with searchable tabs and a CSV download:\n• Kisii University BSc Actuarial Science: 42 courses (Yr 1 avg 74.14%, Yr 2 66.86% cum 70.50%, Yr 3 66.29% cum 69.10%; Yr 4 confirmed by conferred degree).\n• WorldQuant MScFE: 10 courses, 39 credits, 92% cumulative average (FFE 94%, Capstone 100%).\n• KASNEB CSIA/CIFA Part One: papers SA11–SA23, both sittings PASS, remark \"PART ONE COMPLETE: PROCEED TO PART TWO\"."
    },
    {
      k: ["capstone", "research", "thesis", "mscfe 690", "regime", "ndx", "garch", "hmm"],
      a: "See the full research monograph at /capstone/.\nMScFE 690 (Group 17850 with Given Phazamisa Mashele, Prof. Tiberiu Stoica, Nov 2026, grade 100%): Dynamic Adaptive Options Trading System for NASDAQ-100 using 3-state Gaussian HMM + MS-GARCH(1,1) with Student-t innovations and causal filtering.\nOOS Oct 2024–Sep 2026: Sharpe 13.535, Sortino 30.964 (vs static 3.27), MaxDD −2.1%, CAGR 10.9%, 18.53% regime-timing alpha (81.47% volatility harvesting), 98.2% persistence, 22-day 99% VaR −20.04%, ES −23.50%. Simulation-based research, not live alpha."
    },
    {
      k: ["qualif", "education", "degree", "certificate", "certif", "background", "study", "credly", "badge", "deac"],
      a: "Verified academic & credential summary (see /credentials/):\n• MSc Financial Engineering — WorldQuant University (Dec 2026, 92%, 39 credits, DEAC-accredited)\n• BSc Actuarial Science — Kisii University (Dec 2014, Second Class Upper)\n• Foundations of Financial Engineering — WQU (Feb 2025, 8 credits, 94%): " + P.identity.credlyFfeBadge + "\n• Applied Data Science Lab — WQU (Sep 2024, 8 ML projects ≥90%)\n• Excel for Data & Analytics — Chegg Skills for Students (Sep 2024)\n• Data Analytics & Visualization Job Simulation — Accenture / Forage (Jul 2024)\n• CSIA/CIFA Part One — KASNEB (Jun 2012)\nAll WQU badges: " + P.identity.credly
    },
    {
      k: ["referee", "reference", "recommendation", "referees", "id number", "student number", "postal", "privacy"],
      a: "For privacy, this public site does not publish postal/mailing addresses, national ID numbers, student/admission numbers, or referee contact details. Professional references and official documents are provided on request via /contact/ or email actuarynyoike@gmail.com."
    },
    {
      k: ["hire", "engage", "contact", "email", "phone", "rate", "cost", "availability", "available", "whatsapp"],
      a: "You can reach Erastus directly (see /contact/):\n• Email: actuarynyoike@gmail.com (mailto:actuarynyoike@gmail.com)\n• WhatsApp: " + P.identity.whatsapp + "\n• Alternate phone: +254 716 740 436\n• Credly: " + P.identity.credly + "\nTypical flow: scoping call → fixed-price proposal → delivery & handover training. Response time: within 24 hours (Mon–Sat)."
    },
    {
      k: ["experience", "work history", "job", "employed", "freelance", "niims", "amica", "kiiri", "cba", "treasurer"],
      a: "Experience summary (see /credentials/):\n• Data Analytics Freelancer, Essayshark.com (Mar 2017–present)\n• Huduma Number Registration Clerk, NIIMS, Govt. of Kenya (Apr–Jun 2019)\n• Contract Sales Staff, Commercial Bank of Africa (Aug 2016–Feb 2017)\n• Mathematics & Business Teacher, Kiiri Secondary School (Sep 2014–Dec 2015)\n• Actuarial Intern, Amica Sacco Ltd (May–Jul 2014)\n• Treasurer, A.I.C. Kandara Christian Education Dept (2020–2023)."
    },
    {
      k: ["tool", "software", "language", "python", "stack", "technology", "skill", "power bi", "tableau", "sql"],
      a: "Core stack (full taxonomy on /credentials/#skills):\n• Programming & DB: Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R, SQL, MongoDB, SQLite, Linux CLI, API design, ETL\n• BI & Stats: Power BI, Tableau, Excel, SPSS, SAS, Minitab\n• Quant Finance: derivative pricing, stochastic calculus, portfolio optimization, VaR/ES, Monte Carlo, algorithmic trading\n• Survey & Operations: questionnaire design, sampling, official-statistics dissemination, ledger & compliance management."
    },
    {
      k: ["project", "portfolio", "india", "nairobi", "mexico", "nepal", "poland", "buenos", "segmentation", "a/b"],
      a: "See /research/ for all 9 applied projects (filterable by domain), including the 8 WQU Applied Data Science Lab projects (Volatility Forecasting in India, Nairobi Air Quality, Buenos Aires Housing, Nepal Earthquake Damage, Poland Bankruptcy, US Customer Segmentation, WQU A/B Test, Mexico Housing) plus 50+ freelance analytics studies since 2017."
    },
    {
      k: ["risk", "var", "stress", "actuar", "insurance", "sacco"],
      a: "Risk & actuarial work covers VaR/Expected Shortfall frameworks, Monte Carlo stress tests and regime-aware scenarios grounded in BSc Actuarial Science, KASNEB CSIA/CIFA and graduate Risk Management (93%). Example: 1,000-path 22-day Monte Carlo reporting 99% VaR −20.04% and ES −23.50%."
    },
    {
      k: ["location", "where", "based", "country", "timezone", "juja", "kenya"],
      a: "Erastus is based in Juja Town, Kenya (EAT, UTC+3) and works remote-first with clients globally."
    },
    {
      k: ["hello", "hi", "hey", "jambo", "good"],
      a: "Hello! I am the assistant for Erastus Gitau Nyoike's professional site. Ask me about services, the full transcript, MScFE 690 capstone research, credentials, skills, projects, or how to start an engagement."
    },
    {
      k: ["thank", "asante", "great", "nice"],
      a: "You are welcome! If you'd like to discuss a project, visit /contact/ or email actuarynyoike@gmail.com — replies typically arrive within 24 hours."
    }
  ];

  function localAnswer(q) {
    var n = q.toLowerCase();
    var best = null, bestScore = 0;
    KB.forEach(function (item) {
      var sc = 0;
      item.k.forEach(function (kw) {
        if (n.indexOf(kw) > -1) sc += kw.length;
      });
      if (sc > bestScore) { bestScore = sc; best = item; }
    });
    if (best && bestScore > 2) return best.a;
    return "I can help with: services (/services/), full transcript & CSV export (/transcript/), MScFE 690 capstone (/capstone/), applied research (/research/), credentials & skills (/credentials/), and contact options (/contact/). Try asking about one of those topics!";
  }

  // Inject widget DOM once per page
  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "chat-fab";
  fab.id = "chatFab";
  fab.setAttribute("aria-label", "Open AI assistant");
  fab.textContent = "💬";

  var panel = document.createElement("div");
  panel.className = "chat-panel";
  panel.id = "chatPanel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Nyoike AI Assistant");
  panel.innerHTML =
    '<div class="chat-head">' +
      '<span class="dot"></span>' +
      '<div><b>Nyoike AI Assistant</b><small>Verified knowledge base · cross-page</small></div>' +
      '<div class="chat-head-actions">' +
        '<button type="button" id="chatCfgBtn" title="Assistant info">⚙</button>' +
        '<button type="button" id="chatClose" title="Close">✕</button>' +
      '</div>' +
    '</div>' +
    '<div class="chat-body" id="chatBody" aria-live="polite" aria-atomic="false"></div>' +
    '<div class="chat-chips" id="chatChips">' +
      '<button type="button">What services do you offer?</button>' +
      '<button type="button">Tell me about your capstone</button>' +
      '<button type="button">Show me your transcript</button>' +
      '<button type="button">How do I hire you?</button>' +
    '</div>' +
    '<div class="ai-cfg" id="aiCfg">' +
      '<small>Live AI connects through the same-origin Cloudflare Worker (/api/chat) when deployed with a Workers AI binding. When unavailable, this assistant automatically answers from the verified site knowledge base. Conversation history persists across pages in this browser tab.</small>' +
      '<div class="cms-row">' +
        '<button type="button" class="btn btn-ghost btn-sm" id="chatClearBtn">Clear history</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="cfgCloseBtn">Done</button>' +
      '</div>' +
    '</div>' +
    '<div class="chat-foot">' +
      '<input id="chatInput" placeholder="Ask about research, transcript, services…" aria-label="Message">' +
      '<button type="button" id="chatSend" aria-label="Send">➤</button>' +
    '</div>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  var bodyEl = panel.querySelector("#chatBody");
  var inputEl = panel.querySelector("#chatInput");
  var cfgEl = panel.querySelector("#aiCfg");

  function loadHistory() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || "[]"); } catch (e) { return []; }
  }
  function saveHistory(arr) {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(arr.slice(-30))); } catch (e) {}
  }

  function renderMsg(txt, who) {
    var d = document.createElement("div");
    d.className = "msg " + who;
    d.textContent = txt;
    bodyEl.appendChild(d);
    bodyEl.scrollTop = bodyEl.scrollHeight;
    return d;
  }

  function pushMsg(txt, who) {
    renderMsg(txt, who);
    if (who !== "sys") {
      var h = loadHistory();
      h.push({ t: txt, w: who });
      saveHistory(h);
    }
  }

  function hydrate() {
    bodyEl.innerHTML = "";
    var h = loadHistory();
    if (!h.length) {
      pushMsg("Welcome! I am the assistant for Erastus Gitau Nyoike's professional site. Ask me about his services, MScFE 690 capstone, academic transcript, credentials, or how to get in touch.", "bot");
    } else {
      h.forEach(function (m) { renderMsg(m.t, m.w); });
    }
  }

  function sendChat() {
    var q = inputEl.value.trim();
    if (!q) return;
    inputEl.value = "";
    pushMsg(q, "user");
    var pending = renderMsg("thinking…", "sys");

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: q })
    })
      .then(function (r) { if (!r.ok) throw new Error("unavailable"); return r.json(); })
      .then(function (j) {
        pending.remove();
        pushMsg(j && j.answer ? j.answer : localAnswer(q), "bot");
      })
      .catch(function () {
        pending.remove();
        pushMsg(localAnswer(q) + "\n(Answered from the verified local knowledge base.)", "bot");
      });
  }

  var isOpen = false;
  fab.addEventListener("click", function () {
    isOpen = !isOpen;
    panel.classList.toggle("open", isOpen);
    if (isOpen && !bodyEl.children.length) hydrate();
  });
  panel.querySelector("#chatClose").addEventListener("click", function () {
    isOpen = false;
    panel.classList.remove("open");
  });
  panel.querySelector("#chatSend").addEventListener("click", sendChat);
  inputEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); }
  });
  panel.querySelectorAll("#chatChips button").forEach(function (b) {
    b.addEventListener("click", function () {
      inputEl.value = b.textContent;
      sendChat();
    });
  });
  panel.querySelector("#chatCfgBtn").addEventListener("click", function () {
    cfgEl.classList.toggle("open");
  });
  panel.querySelector("#cfgCloseBtn").addEventListener("click", function () {
    cfgEl.classList.remove("open");
  });
  panel.querySelector("#chatClearBtn").addEventListener("click", function () {
    try { sessionStorage.removeItem(STORE_KEY); } catch (e) {}
    hydrate();
    cfgEl.classList.remove("open");
    if (window.EGN_TOAST) window.EGN_TOAST("Chat history cleared");
  });
})();
