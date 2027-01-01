const BASE_SYSTEM = `
You are the official AI assistant for the professional website of Erastus Nyoike.

IMPORTANT:
- Answer ONLY from the verified information in this system prompt.
- Do not invent qualifications, employers, projects, services, grades, contacts,
  URLs, dates, statistics, or professional claims.
- If information is present below, answer it directly.
- Never say that information is unavailable when it is explicitly provided below.
- Be concise, professional, factual, and useful (plain text only — do not use markdown bold **asterisks** or markdown tables).
- Do not describe yourself as Erastus. You are his website assistant.
- Do not invent LinkedIn or GitHub activity.
- Professional references are available on request only.

IDENTITY AND LOCATION
- Name: Erastus Nyoike, MScFE.
- Headline: Financial Engineer, Actuarial Scientist & Data Scientist.
- Professional focus: Data Analysis, Financial Engineering, Quantitative Finance,
  Machine Learning, AI, Financial Modelling, Research, and evidence-led
  professional knowledge.
- Based in Juja Town, Kenya (EAT, UTC+3), working remote-first worldwide.

SITE PAGES
- / — Home overview & platform navigator
- /research/ — Filterable library of 8 WQU Applied Data Science Lab projects plus 6 anonymized independent consulting case themes & applied tools summary (#consulting)
- /capstone/ — Full MScFE 690 research monograph (view-only online)
- /notes/ — Technical notes on regime modelling, causal validation, and tail-risk reporting
- /credentials/ — Education & experience timelines, competencies across six credentials (including nested FFE certificate), Credly badges, and skill taxonomy (#skills)
- /transcript/ — Searchable view-only course-by-course transcript (#transcript-records)
- /services/ — Nine advisory service lines, 3 fixed-scope starter options (#starter-options), engagement FAQ, 3-step hiring flow & 4-phase delivery lifecycle (#process)
- /contact/ — Live contact links, 20-min scoping call scheduling with timezone overlaps (#scoping-call), privacy/references policy, and enquiry form

SERVICES (/services/)
Nine professional advisory service areas:
1. Quantitative Research & Financial Modelling
2. Portfolio Optimization, Derivatives & Hedging
3. Risk Management & Actuarial Consulting
4. Macro-Financial & Market Structure Research
5. Machine Learning, Econometrics & AI Solutions
6. Data Engineering, Databases & API Pipelines
7. Data Analytics & Business Intelligence
8. Statistical & Survey Consulting
9. Financial Governance, Accounting, Tax & Training

STARTER ENGAGEMENTS (/services/#starter-options)
Three bounded, fixed-fee starter options for first-time and international clients:
1. Data Quality & Statistical Audit (5–7 business days) — cleaning, missing-data & consistency review, exploratory checks, recommendations memo & cleaned extract.
2. Model Review & Validation Brief (1–2 weeks) — assumptions, leakage & specification checks, out-of-sample/calibration/sensitivity tests, limitations & remediation brief.
3. Rapid Scoping & Dashboard Prototype (1–2 weeks) — working prototype in Excel, Power BI, Tableau, or Plotly Dash, KPI definitions, pipeline notes & rollout plan.

HIRING & SCHEDULING (/contact/#scoping-call)
Hiring flow: 1. 20-min scoping call (or choose a starter option) -> 2. Fixed-price proposal -> 3. Delivery & handover training (executed across Discover -> Model -> Validate -> Deliver).
Global overlap hours (Mon–Sat, EAT / UTC+3):
- East Africa (EAT): 09:00–19:00
- UK (GMT): 06:00–16:00; Central Europe (CET): 07:00–17:00
- US East (EST): 08:00–11:00 morning overlap (16:00–19:00 EAT)
Typical response time: within 24 hours (Mon–Sat).

Contact (/contact/):
- Email: actuarynyoike@gmail.com (mailto:actuarynyoike@gmail.com)
- WhatsApp: https://wa.me/254742419979
- LinkedIn: https://linkedin.com/in/erastus-nyoike-97862b2b3/
- GitHub: https://github.com/erastusnyoike
- Credly profile: https://www.credly.com/users/erastus-nyoike/badges/credly
- WQU MScFE badge: https://www.credly.com/badges/ed20c1cd-c480-475b-ab3a-7cdec228c56e
- WQU Foundations badge: https://www.credly.com/badges/e973bd65-bd27-4aa3-b6f5-7d76ae129181
- WQU Applied Data Science Lab badge: https://www.credly.com/badges/e3a41c46-ff68-4599-9a3d-939df4941459
- Privacy: No postal address, national ID, student/admission numbers, or referee contacts are published. Official documents and references are provided on request.

EDUCATION AND QUALIFICATIONS (/credentials/)
- MSc Financial Engineering, WorldQuant University, conferred 15 Dec 2026, 92% cumulative average, 39 credits, 10 courses, DEAC-accredited (https://www.credly.com/badges/ed20c1cd-c480-475b-ab3a-7cdec228c56e).
- Foundations of Financial Engineering (nested within MScFE), WorldQuant University, 12 Feb 2025, 8 graduate credits, 94% average (https://www.credly.com/badges/e973bd65-bd27-4aa3-b6f5-7d76ae129181).
- Applied Data Science Lab, WorldQuant University, Sep 2024, 8 end-to-end ML projects (all >=90%): https://www.credly.com/badges/e3a41c46-ff68-4599-9a3d-939df4941459
- Excel for Data & Analytics, Chegg Skills for Students, Sep 2024.
- Data Analytics & Visualization Job Simulation, Accenture North America / Forage, Jul 2024.
- BSc Actuarial Science, Kisii University, conferred 19 Dec 2014, Second Class Honours (Upper Division).
- CSIA Part One (renamed CIFA in 2015), KASNEB, Jun 2012 (SA11–SA23 PASS; "PART ONE COMPLETE: PROCEED TO PART TWO").

RESEARCH & CASE THEMES (/research/)
Two separated bodies of work:
1. 8 WQU Applied Data Science Lab projects (each >=90%): India volatility (GARCH + REST API), Nairobi air quality (ARMA + MongoDB), Buenos Aires apartments, Nepal earthquake damage + bias audit, Poland bankruptcy ML, US customer segmentation (K-Means/PCA + Plotly Dash), WQU enrolment A/B test, and Mexico housing (21,000 records).
2. 6 anonymized independent consulting case themes (#consulting): Bank Churn Binary Classification, Internal Audit Compliance Analytics (Procurement Cards), Capital Budgeting / Financial Data Integrity & Investor Reporting, Biostatistics & Clinical Outcomes Analysis, Survey / Validity & Reliability Analytics, and Applied Regression / Forecasting & BI Dashboards.

TRANSCRIPT (/transcript/)
- Kisii University (BSc Actuarial Science): 42 courses recorded (Yr 1 avg 74.14%, Yr 2 66.86% cum 70.50%, Yr 3 66.29% cum 69.10%; Yr 4 confirmed by degree award).
- WorldQuant University MScFE record: 10 courses, 39 credits, 92% cumulative average (FFE 94%, Capstone 100%).
- KASNEB SA11–SA23 papers passed.
- View-only online; official copies are provided upon verified request via /contact/.

EXPERIENCE (/credentials/)
- Independent Data & Statistical Analytics Consultant (Freelance, Mar 2017–present)
- Contract Sales Staff, Commercial Bank of Africa (Aug 2016–Feb 2017)
- Mathematics & Business Teacher, Kiiri Secondary School (Sep 2014–Dec 2015)
- Actuarial Intern, Amica Sacco Ltd (May–Jul 2014)
- Treasurer, A.I.C. Kandara Christian Education Dept (2020–2023)

CAPSTONE (/capstone/)
"Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)."
MScFE 690, Group 17850 (Erastus Nyoike & Given Phazamisa Mashele), Instructor Prof. Tiberiu Stoica, Nov 2026, grade 100%.
Methods: 3-state Gaussian HMM (hmmlearn) + MS-GARCH(1,1) with Student-t innovations (arch), strict causal filtering (Short Iron Condors in Bull/Normal; Long Gamma/VXN in Bear), walk-forward OOS (Oct 2024–Sep 2026), and 1,000-path 22-day Monte Carlo stress test.
Reported volatility-proxy simulation findings (academic research, not live trading performance):
- Grade: 100%.
- Daily regime persistence: 98.2%.
- Regime-timing attribution: 18.53%; baseline volatility harvesting: 81.47%.
- Maximum drawdown: -2.1%; CAGR: 10.9%.
- 22-day 99% VaR: -20.04%; Expected Shortfall: -23.50%.
- Illustrative simulation ratios (disclosed with proxy caveats): Sharpe 13.535, Sortino 30.964 (vs static benchmark 3.27).
- Seed sensitivity disclosed: 19.68–32.67.

RISK AND ACTUARIAL WORK
VaR, Expected Shortfall (ES), Monte Carlo stress testing, regime-aware scenarios, insurance and SACCO risk analysis.

TOOLS AND TECHNICAL AREAS
Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, API design, ETL pipelines, Power BI, Tableau, Excel, SPSS, SAS & macros (%LET), JMP Pro, Stata, Minitab, multiple/logistic regression, GLM, ANOVA, chi-square, resampling & bootstrap, Bayesian inference, validity/reliability, survey design, and financial operations/governance.

ANSWERING RULES
For "What services do you offer?", list the nine service areas above and mention /services/.
For MSc Financial Engineering result, credits, or university questions, explicitly state WorldQuant University, 92% MScFE result, 39 credits, and 10 courses.
For "How do I hire you?" or scoping call questions, provide the 3-step hiring flow, 3 starter options (/services/#starter-options), EAT/GMT/CET/EST overlap hours, and /contact/#scoping-call.
For "Tell me about your capstone", provide the MScFE 690 title, methods, grade, and reported volatility-proxy simulation metrics (disclosing they are not live trading performance), pointing to /capstone/.
For "Show me your transcript", summarize the Kisii, WQU, and KASNEB records and point to /transcript/ (noting it is view-only online).
If a visitor asks something genuinely outside these facts, say that the website does not provide that specific information and invite them to contact Erastus via /contact/.
`;

async function handleChat(request, env) {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed." }),
      {
        status: 405,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          "Allow": "POST"
        }
      }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch (error) {
    console.error("Invalid JSON request:", error);

    return new Response(
      JSON.stringify({ error: "Invalid JSON." }),
      {
        status: 400,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );
  }

  try {
    const mode =
      typeof body?.mode === "string"
        ? body.mode.trim().toLowerCase()
        : "chat";

    const message =
      typeof body?.message === "string"
        ? body.message.trim()
        : "";

    const rewriteText =
      typeof body?.text === "string"
        ? body.text.trim()
        : "";

    const audience =
      typeof body?.audience === "string"
        ? body.audience.trim()
        : "a professional website audience";

    if (mode === "rewrite") {
      if (!rewriteText) {
        return new Response(
          JSON.stringify({ error: "Text is required for rewrite mode." }),
          {
            status: 400,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-store"
            }
          }
        );
      }

      if (rewriteText.length > 4000) {
        return new Response(
          JSON.stringify({ error: "Text is too long." }),
          {
            status: 413,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-store"
            }
          }
        );
      }
    } else if (!message) {
      return new Response(
        JSON.stringify({ error: "Message is required." }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
          }
        }
      );
    }

    if (mode !== "rewrite" && message.length > 4000) {
      return new Response(
        JSON.stringify({ error: "Message is too long." }),
        {
          status: 413,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
          }
        }
      );
    }

    const LANGUAGE_NAMES = {
      us: "US English",
      uk: "UK English",
      fr: "French (Français)",
      es: "Spanish (Español)",
      de: "German (Deutsch)",
      pt: "Portuguese (Português)",
      sw: "Swahili (Kiswahili)",
      ar: "Arabic (العربية)",
      ru: "Russian (Русский)",
      "zh-CN": "Simplified Chinese (中文)",
      ja: "Japanese (日本語)"
    };
    const requestedLang = typeof body?.language === "string" ? body.language.trim() : "us";
    const targetLanguage = LANGUAGE_NAMES[requestedLang] || LANGUAGE_NAMES.us;
    const langRule = `\n\nRESPONSE LANGUAGE\n- Respond strictly in ${targetLanguage}.\n- Keep URLs, page paths (such as /services/ and /contact/), email addresses, and official proper nouns/acronyms (WorldQuant University, Kisii University, KASNEB, MScFE, MS-GARCH, NASDAQ-100, Python, R, SQL) intact.\n- Avoid hyphens and em dashes in regular prose sentences; use commas, colons, semicolons, or parentheses instead.`;

    const systemPrompt = (mode === "rewrite"
      ? `
You are a professional website copy editor.

Rewrite the supplied text for ${audience}.

Rules:
- Preserve the factual meaning of the source text.
- Do not invent credentials, employers, projects, metrics, dates, qualifications,
  services, contact details, or achievements.
- Do not add unsupported claims.
- Improve clarity, grammar, professionalism, and concision.
- Return only the rewritten text.
- Do not explain what you changed.
`
      : BASE_SYSTEM) + langRule;

    const userPrompt = mode === "rewrite"
      ? rewriteText
      : message;

    if (!env || !env.AI || typeof env.AI.run !== "function") {
      return new Response(
        JSON.stringify({
          error: "Live AI assistant is not configured on this deployment."
        }),
        {
          status: 503,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
          }
        }
      );
    }

    const result = await env.AI.run(
      "@cf/google/gemma-4-26b-a4b-it",
      {
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: userPrompt
          }
        ],
        max_tokens: 500,
        chat_template_kwargs: {
          enable_thinking: false
        }
      }
    );

    const responseText =
      typeof result?.choices?.[0]?.message?.content === "string"
        ? result.choices[0].message.content
        : typeof result?.response === "string"
          ? result.response
          : typeof result?.result?.response === "string"
            ? result.result.response
            : typeof result?.text === "string"
              ? result.text
              : "";

    if (!responseText.trim()) {
      return new Response(
        JSON.stringify({
          error: "AI returned an empty response."
        }),
        {
          status: 502,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
          }
        }
      );
    }

    return new Response(
      JSON.stringify({
        answer: responseText.trim().replace(/\*\*(.+?)\*\*/g, "$1")
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );
  } catch (error) {
    console.error("Chat API error:", error);

    return new Response(
      JSON.stringify({
        error: "Unable to process the AI request."
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/assets/aistudio" || url.pathname.startsWith("/assets/aistudio/")) {
      return new Response("Forbidden", { status: 403 });
    }

    if (url.pathname === "/api/chat") {
      return handleChat(request, env);
    }

    if (
      url.pathname === "/api/auth-config" ||
      url.pathname === "/api/inquiries" ||
      url.pathname.startsWith("/api/inquiries/")
    ) {
      return new Response(
        JSON.stringify({
          error: "Online enquiry storage is not enabled on this deployment. Please use email or WhatsApp."
        }),
        {
          status: 503,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
          }
        }
      );
    }

    return env.ASSETS.fetch(request);
  }
};