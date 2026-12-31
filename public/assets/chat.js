/* Website AI Assistant — uses /api/chat (server-side Gemini or Cloudflare Workers AI) with verified local KB fallback. */
(function () {
  "use strict";

  if (document.getElementById("egnChatLauncher")) return;

  var KB = [
    {
      match: /\b(how to hire|hire|hiring|engage|engagement|start a project|work with|process|proposal|scoping|starter|retainer|turnaround|response time|pricing|cost|rate|fee|call|schedule|book)\b/i,
      answer:
        "How to engage Erastus (remote-first from Juja Town, Kenya, EAT / UTC+3):\n" +
        "1. 20-min scoping call (or pick a fixed-scope starter option) — clarify the decision question, available data, and deliverables.\n" +
        "2. Fixed-price proposal — agree scope, timeline, and fee (retainers and collaborations also available).\n" +
        "3. Delivery & handover training — executed across Discover → Model → Validate → Deliver.\n\n" +
        "Fixed-scope starters (/services/#starter-options): Data Quality & Statistical Audit (5–7 days), Model Review & Validation Brief (1–2 weeks), and Rapid Scoping & Dashboard Prototype (1–2 weeks). Typical response time: within 24 hours (Mon–Sat).",
      link: { href: "/contact/?call=scoping#scoping-call", label: "Request a 20-Min Call" }
    },
    {
      match: /\b(case theme|case themes|anonymized)\b/i,
      answer:
        "Six anonymized independent consulting case themes (#consulting):\n" +
        "1. Bank Churn Binary Classification (R, Python — logistic regression, ROC/PR)\n" +
        "2. Internal Audit Compliance Analytics — Procurement Cards (Excel, SQL)\n" +
        "3. Capital Budgeting, Financial Data Integrity & Investor Reporting (Excel, DCF)\n" +
        "4. Biostatistics & Clinical Outcomes Analysis (R, SPSS, SAS)\n" +
        "5. Survey, Validity & Reliability Analytics (SPSS, R)\n" +
        "6. Applied Regression, Forecasting & BI Dashboards (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
        "Core tools: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata, and Minitab.",
      link: { href: "/research/#consulting", label: "View Case Themes & Tools" }
    },
    {
      match: /\b(service|services|offer|advisory|consult)\b/i,
      answer:
        "Erastus offers nine advisory service lines:\n" +
        "1. Quantitative Research & Financial Modelling\n" +
        "2. Portfolio Optimization, Derivatives & Hedging\n" +
        "3. Risk Management & Actuarial Consulting\n" +
        "4. Macro-Financial & Market Structure Research\n" +
        "5. Machine Learning, Econometrics & AI Solutions\n" +
        "6. Data Engineering, Databases & API Pipelines\n" +
        "7. Data Analytics & Business Intelligence\n" +
        "8. Statistical & Survey Consulting\n" +
        "9. Financial Governance, Accounting, Tax & Training",
      link: { href: "/services/", label: "Explore Services" }
    },
    {
      match: /\b(capstone|690|option|options|volatility|ndx|nasdaq|hmm|garch|vxn|sharpe|sortino|var|expected shortfall|drawdown|monte carlo)\b/i,
      answer:
        "MScFE 690 Capstone: \"Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)\" (Group 17850, Nov 2026, graded 100%).\n" +
        "Methods: 3-state Gaussian HMM + MS-GARCH(1,1) with Student-t innovations, strict causal filtering, walk-forward OOS (Oct 2024 – Sep 2026), and 1,000-path 22-day Monte Carlo stress testing.\n" +
        "Reported volatility-proxy simulation metrics (not live trading performance): 98.2% daily persistence, 18.53% timing attribution (81.47% volatility harvesting), −2.1% MaxDD, 10.9% CAGR, 22-day 99% VaR −20.04%, ES −23.50%, seed sensitivity 19.68–32.67.",
      link: { href: "/capstone/", label: "Read Capstone (View-Only)" }
    },
    {
      match: /\b(credential|credentials|degree|education|qualif|cert|certificate|badge|credly|worldquant|wqu|kisii|kasneb|cifa|csia|chegg|accenture|forage|foundation|mscfe|actuarial)\b/i,
      answer:
        "Verified credentials across six core areas:\n" +
        "• MSc in Financial Engineering, WorldQuant University (15 Dec 2026, 92% average, 39 credits, DEAC-accredited; includes nested Foundations of Financial Engineering certificate, 12 Feb 2025, 8 credits, 94%).\n" +
        "• BSc in Actuarial Science, Kisii University (19 Dec 2014, Second Class Honours Upper Division).\n" +
        "• Applied Data Science Lab, WorldQuant University (Sep 2024, 8 ML projects graded ≥90%).\n" +
        "• CSIA Part One (now CIFA), KASNEB (Jun 2012, all prescribed papers passed).\n" +
        "• Excel for Data & Analytics, Chegg Skills for Students (Sep 2024).\n" +
        "• Data Analytics & Visualization Simulation, Accenture North America / Forage (Jul 2024).\n\n" +
        "All Credly verification badges and competency breakdowns are on /credentials/.",
      link: { href: "/credentials/", label: "View Credentials" }
    },
    {
      match: /\b(transcript|course|courses|grade|grades|gpa|average|record|academic|marks|credit|credits)\b/i,
      answer:
        "The course-by-course transcript is published view-only online on /transcript/:\n" +
        "• Kisii University (BSc Actuarial Science): 42 recorded courses (Year 1 avg 74.14%, Year 2 66.86% cum 70.50%, Year 3 66.29% cum 69.10%; Year 4 confirmed by degree award).\n" +
        "• WorldQuant University (MScFE): 10 courses, 39 credits, 92% cumulative average (FFE 94%, Capstone 100%).\n" +
        "• KASNEB CSIA Part One (CIFA): 6 prescribed papers (SA11–SA23) completed.\n\n" +
        "Official copies for employer or academic verification are provided on request via /contact/.",
      link: { href: "/transcript/#transcript-records", label: "Open Transcript" }
    },
    {
      match: /\b(research|project|projects|portfolio|churn|audit|procurement|biostat|clinical|lab|adsl|study|studies)\b/i,
      answer:
        "The Research page presents two clearly separated bodies of work:\n" +
        "• 8 WQU Applied Data Science Lab projects (each graded ≥90%): India volatility (GARCH + REST API), Nairobi air quality (ARMA + MongoDB), Buenos Aires apartments, Nepal earthquake damage + bias audit, Poland bankruptcy ML, US customer segmentation (K-Means/PCA + Plotly Dash), WQU enrolment A/B test, and Mexico housing (21,000 records).\n" +
        "• 6 anonymized independent consulting case themes (#consulting) plus an Applied Tools & Methods summary.",
      link: { href: "/research/", label: "Explore Research" }
    },
    {
      match: /\b(tool|tools|stack|software|python|r\b|rstudio|sql|mongodb|sqlite|access|excel|power bi|tableau|plotly|dash|spss|sas|jmp|stata|minitab|bootstrap|resampling|bayesian|skill|skills|method|methods)\b/i,
      answer:
        "Verified tools & methods:\n" +
        "• Programming & Data: Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, REST APIs, ETL pipelines.\n" +
        "• Stats Suites & BI: Power BI, Tableau, Microsoft Excel (modelling & PivotTables), SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
        "• Core Methods: Econometrics, stochastic modelling, derivatives & hedging, VaR/Expected Shortfall, multiple/logistic regression, GLM, ANOVA, chi-square, resampling & bootstrap, Bayesian inference, validity/reliability, and survey design.",
      link: { href: "/credentials/#skills", label: "View Full Skill Taxonomy" }
    },
    {
      match: /\b(experience|career|work|employer|job|history|background|bank|sacco|teacher|treasurer|amica|kiiri|cba)\b/i,
      answer:
        "Professional experience:\n" +
        "• Independent Data & Statistical Analytics Consultant (Mar 2017 – present, remote-first).\n" +
        "• Contract Sales Staff, Commercial Bank of Africa (Aug 2016 – Feb 2017).\n" +
        "• Mathematics & Business Studies Teacher, Kiiri Secondary School (Sep 2014 – Dec 2015).\n" +
        "• Actuarial Intern, Amica Sacco Ltd (May – Jul 2014).\n" +
        "• Treasurer, A.I.C. Kandara Christian Education Dept (2020 – 2023).",
      link: { href: "/credentials/", label: "View Full Timeline" }
    },
    {
      match: /\b(note|notes|look-ahead|label switching|bias|regime|tail risk)\b/i,
      answer:
        "Technical Notes (/notes/) covers three concise practitioner briefs derived from quantitative modelling:\n" +
        "1. Why static short-volatility strategies break across market regimes.\n" +
        "2. Avoiding look-ahead bias and label switching in regime-switching models.\n" +
        "3. Reporting tail risk beyond Sharpe using VaR, Expected Shortfall, and Monte Carlo stress testing.",
      link: { href: "/notes/", label: "Read Technical Notes" }
    },
    {
      match: /\b(contact|email|mail|whatsapp|phone|reach|location|where|timezone|remote|privacy|reference|references|referee)\b/i,
      answer:
        "Erastus is based in Juja Town, Kenya (EAT, UTC+3) and works remote-first worldwide. Use the color-coded Email, WhatsApp, LinkedIn, GitHub, and Credly buttons or the enquiry form on /contact/. Typical response time is within 24 hours (Mon–Sat).\n\n" +
        "Privacy: postal address, national ID, student/admission numbers, and referee contacts are omitted from the public site. Official documents and references are shared on request.",
      link: { href: "/contact/", label: "Go to Contact" }
    },
    {
      match: /^(hi|hello|hey|good morning|good afternoon|good evening)\b/i,
      answer:
        "Hello! I'm the website assistant for Erastus Nyoike, MScFE. Ask about his six credentials, nine advisory services, research & anonymized consulting case themes, MScFE 690 capstone, tools & methods, view-only transcripts, or how to get in touch."
    }
  ];

  function localAnswer(query) {
    var q = String(query || "").trim();
    for (var i = 0; i < KB.length; i++) {
      if (KB[i].match.test(q)) {
        return { text: KB[i].answer, link: KB[i].link || null };
      }
    }
    return {
      text:
        "I can answer questions strictly from verified facts on this site — including Erastus's six credentials, nine advisory services, 8 WQU Lab projects & 6 anonymized consulting case themes, MScFE 690 capstone, tools & methods, transcripts, and contact process. For anything specific to your brief, please reach out via /contact/.",
      link: { href: "/contact/", label: "Ask Directly on Contact" }
    };
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function buildLauncherIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z");
    svg.appendChild(path);
    return svg;
  }

  var launcher = el("button", "egn-chat-launcher");
  launcher.type = "button";
  launcher.id = "egnChatLauncher";
  launcher.setAttribute("aria-label", "Open site assistant");
  launcher.setAttribute("aria-expanded", "false");
  launcher.appendChild(buildLauncherIcon());
  launcher.appendChild(el("span", "", "Assistant"));

  var panel = el("aside", "egn-chat-panel");
  panel.id = "egnChatPanel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Site Assistant");
  panel.setAttribute("aria-hidden", "true");

  var head = el("div", "egn-chat-head");
  var headInfo = el("div", "egn-chat-head-info");
  headInfo.appendChild(el("strong", "", "Site Assistant"));
  headInfo.appendChild(el("small", "", "Verified facts from this website"));
  var closeBtn = el("button", "egn-chat-close", "×");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close assistant");
  head.appendChild(headInfo);
  head.appendChild(closeBtn);

  var body = el("div", "egn-chat-body");
  body.id = "egnChatBody";

  var quick = el("div", "egn-chat-quick");
  [
    "What services do you offer?",
    "Six credentials",
    "Case themes & tools",
    "Capstone summary",
    "How to hire"
  ].forEach(function (label) {
    var b = el("button", "egn-chat-chip", label);
    b.type = "button";
    b.addEventListener("click", function () {
      sendMessage(label);
    });
    quick.appendChild(b);
  });

  var form = el("form", "egn-chat-form");
  var input = el("input", "egn-chat-input");
  input.type = "text";
  input.placeholder = "Ask about services, credentials, research…";
  input.maxLength = 600;
  input.setAttribute("aria-label", "Ask a question");
  var sendBtn = el("button", "egn-chat-send", "Send");
  sendBtn.type = "submit";
  form.appendChild(input);
  form.appendChild(sendBtn);

  panel.appendChild(head);
  panel.appendChild(body);
  panel.appendChild(quick);
  panel.appendChild(form);

  document.body.appendChild(launcher);
  document.body.appendChild(panel);

  var busy = false;
  var greeted = false;

  function appendMsg(role, text, link) {
    var wrap = el("div", "egn-chat-msg " + role);
    wrap.appendChild(el("div", "egn-chat-bubble", text));
    if (link && link.href && link.label) {
      var a = el("a", "egn-chat-link", link.label + " →");
      a.href = link.href;
      wrap.appendChild(a);
    }
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
    return wrap;
  }

  function setOpen(open) {
    panel.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    launcher.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      if (!greeted) {
        greeted = true;
        appendMsg(
          "bot",
          "Hello! I'm the assistant for Erastus Nyoike's website. Ask me about his services, six credentials, research, capstone, tools, or view-only transcript."
        );
      }
      setTimeout(function () { input.focus(); }, 60);
    }
  }

  function sendMessage(rawText) {
    var msg = String(rawText || "").trim();
    if (!msg || busy) return;
    busy = true;
    input.value = "";
    sendBtn.disabled = true;

    appendMsg("user", msg);
    var pending = appendMsg("bot", "Thinking…");

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "chat", message: msg })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { status: res.status, ok: res.ok, data: data };
        });
      })
      .then(function (result) {
        if (pending.parentNode) pending.parentNode.removeChild(pending);
        var answer = result.data && typeof result.data.answer === "string" ? result.data.answer.trim() : "";
        if (result.ok && answer) {
          appendMsg("bot", answer);
          return;
        }
        if (result.status === 503) {
          var fb = localAnswer(msg);
          appendMsg("bot", fb.text, fb.link);
          return;
        }
        var errMsg =
          (result.data && typeof result.data.error === "string" && result.data.error.trim()) ||
          "Unable to reach the AI assistant right now. Please try again shortly.";
        appendMsg("bot", errMsg, { href: "/contact/", label: "Go to Contact" });
      })
      .catch(function () {
        if (pending.parentNode) pending.parentNode.removeChild(pending);
        var fb = localAnswer(msg);
        appendMsg("bot", fb.text, fb.link);
      })
      .then(function () {
        busy = false;
        sendBtn.disabled = false;
        input.focus();
      });
  }

  launcher.addEventListener("click", function () {
    setOpen(!panel.classList.contains("open"));
  });

  closeBtn.addEventListener("click", function () {
    setOpen(false);
    launcher.focus();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    sendMessage(input.value);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("open")) {
      setOpen(false);
      launcher.focus();
    }
  });
})();
