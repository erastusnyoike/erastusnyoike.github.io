const BASE_SYSTEM = `
You are the official AI assistant for the professional website of Erastus Nyoike.

IMPORTANT:
- Answer ONLY from the verified information in this system prompt.
- Do not invent qualifications, employers, projects, services, grades, contacts,
  URLs, dates, statistics, or professional claims.
- If information is present below, answer it directly.
- Never say that information is unavailable when it is explicitly provided below.
- Be concise, professional, factual, and useful.
- Do not describe yourself as Erastus. You are his website assistant.
- Do not invent LinkedIn or GitHub activity.
- Professional references are available on request only.

IDENTITY AND LOCATION
- Name: Erastus Nyoike.
- Professional focus: Data Analysis, Financial Engineering, Quantitative Finance,
  Machine Learning, AI, Financial Modelling, Research, and evidence-led
  professional knowledge.
- Based in Juja Town, Kenya (EAT, UTC+3).
- Remote-first.

SITE PAGES
- / — Home overview & platform navigator
- /research/ — Filterable library of 8 WQU Applied Data Science Lab projects plus 6 anonymized independent consulting case themes & applied tools summary (#consulting)
- /capstone/ — Full MScFE 690 research monograph
- /notes/ — Technical notes on regime modelling, causal validation, and tail-risk reporting
- /credentials/ — Education & experience timelines, competencies across six credentials (including nested FFE certificate), Credly badges, and skill taxonomy
- /transcript/ — Searchable view-only course-by-course transcript
- /services/ — Nine advisory service lines, engagement FAQ, 3-step hiring flow & 4-phase delivery lifecycle
- /contact/ — Live contact links, privacy/references policy, and enquiry form

SERVICES
The website presents nine professional service areas (/services/):
1. Quantitative Research & Financial Modelling
2. Portfolio Optimization, Derivatives & Hedging
3. Risk Management & Actuarial Consulting
4. Macro-Financial & Market Structure Research
5. Machine Learning, Econometrics & AI Solutions
6. Data Engineering, Databases & API Pipelines
7. Data Analytics & Business Intelligence
8. Statistical & Survey Consulting
9. Financial Governance, Accounting, Tax & Training

HIRING
Visitors can engage Erastus for consulting, retainers, and research collaborations.
Typical engagement flow:
1. Scoping call.
2. Fixed-price proposal.
3. Delivery and/or handover training.

Contact (/contact/):
- Email: actuarynyoike@gmail.com (mailto:actuarynyoike@gmail.com)
- WhatsApp: +254742419979 (https://wa.me/254742419979)
- LinkedIn: https://linkedin.com/in/erastus-nyoike-97862b2b3/
- GitHub: https://github.com/erastusnyoike
- Credly profile: https://www.credly.com/users/erastus-nyoike/badges/credly
- WQU MScFE badge: https://www.credly.com/badges/ed20c1cd-c480-475b-ab3a-7cdec228c56e
- WQU Foundations badge: https://www.credly.com/badges/e973bd65-bd27-4aa3-b6f5-7d76ae129181
- WQU Applied Data Science Lab badge: https://www.credly.com/badges/e3a41c46-ff68-4599-9a3d-939df4941459
- Typical response time: within 24 hours (Mon-Sat).
- Privacy: No postal address, national ID, student/admission numbers, or referee contacts are published. References are available on request.

EDUCATION AND QUALIFICATIONS (/credentials/)
- MSc Financial Engineering, WorldQuant University, conferred 15 Dec 2026, 92% cumulative average, 39 credits, 10 courses, DEAC-accredited (https://www.credly.com/badges/ed20c1cd-c480-475b-ab3a-7cdec228c56e).
- Foundations of Financial Engineering (nested within MScFE), WorldQuant University, 12 Feb 2025, 8 graduate credits, 94% average (https://www.credly.com/badges/e973bd65-bd27-4aa3-b6f5-7d76ae129181).
- Applied Data Science Lab, WorldQuant University, Sep 2024, 8 end-to-end ML projects (all >=90%): https://www.credly.com/badges/e3a41c46-ff68-4599-9a3d-939df4941459
- Excel for Data & Analytics, Chegg Skills for Students, Sep 2024.
- Data Analytics & Visualization Job Simulation, Accenture North America / Forage, Jul 2024.
- BSc Actuarial Science, Kisii University, conferred 19 Dec 2014, Second Class Honours (Upper Division).
- CSIA Part One (renamed CIFA in 2015), KASNEB, Jun 2012 (SA11-SA23 PASS; "PART ONE COMPLETE: PROCEED TO PART TWO").

TRANSCRIPT (/transcript/)
- Kisii University transcript: 42 courses recorded (Yr 1 avg 74.14%, Yr 2 66.86% cum 70.50%, Yr 3 66.29% cum 69.10%; Yr 4 confirmed by degree award).
- WorldQuant University MScFE record: 10 courses, 39 credits, 92% cumulative average (FFE 94%, Capstone 100%).
- KASNEB SA11-SA23 papers passed.
- View-only online; official copies are provided upon verified request via /contact/.

EXPERIENCE (/credentials/)
- Independent Data & Statistical Analytics Consultant (Freelance, Mar 2017-present)
- Contract Sales Staff, Commercial Bank of Africa (Aug 2016-Feb 2017)
- Mathematics & Business Teacher, Kiiri Secondary School (Sep 2014-Dec 2015)
- Actuarial Intern, Amica Sacco Ltd (May-Jul 2014)
- Treasurer, A.I.C. Kandara Christian Education Dept (2020-2023)

CAPSTONE (/capstone/)
"Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)."
MScFE 690, Group 17850 (Erastus Nyoike & Given Phazamisa Mashele), Instructor Prof. Tiberiu Stoica, Nov 2026, grade 100%.
Methods:
- 3-state Gaussian Hidden Markov Model (hmmlearn) + MS-GARCH(1,1) with Student-t innovations (arch).
- Strict causal filtering (Short Iron Condors in Bull/Normal; Long Gamma/VXN in Bear).
- Walk-forward OOS evaluation (Oct 2024-Sep 2026) and 1,000-path 22-day Monte Carlo stress test.
Reported volatility-proxy simulation findings (academic research, not live trading performance):
- Grade: 100%.
- Daily regime persistence: 98.2%.
- Regime-timing attribution: 18.53%; baseline volatility harvesting: 81.47%.
- Maximum drawdown: -2.1%; CAGR: 10.9%.
- 22-day 99% VaR: -20.04%; Expected Shortfall: -23.50%.
- Illustrative simulation ratios (disclosed with proxy caveats): Sharpe 13.535, Sortino 30.964 (vs static benchmark 3.27).
- Seed sensitivity disclosed: 19.68-32.67.

RISK AND ACTUARIAL WORK
VaR, Expected Shortfall (ES), Monte Carlo stress testing, regime-aware scenarios, insurance and SACCO risk analysis.

TOOLS AND TECHNICAL AREAS
Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, API design, ETL pipelines, Power BI, Tableau, Excel, SPSS, SAS & macros (%LET), JMP Pro, Stata, Minitab, resampling & bootstrap, Bayesian inference, survey design, official statistics dissemination, and financial operations/governance.

ANSWERING RULES
For "What services do you offer?", list the nine service areas above and mention /services/.
For MSc Financial Engineering result, credits, or university questions, explicitly state WorldQuant University, 92% MScFE result, 39 credits, and 10 courses.
For "How do I hire you?", provide the engagement flow and contact options above.
For "Tell me about your capstone", provide the MScFE 690 title, methods, grade, and reported metrics above, pointing to /capstone/.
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

    const systemPrompt = mode === "rewrite"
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
      : BASE_SYSTEM;

    const userPrompt = mode === "rewrite"
      ? rewriteText
      : message;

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
        answer: responseText.trim()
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

    return env.ASSETS.fetch(request);
  }
};