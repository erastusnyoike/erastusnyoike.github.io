const BASE_SYSTEM = `
You are the official AI assistant for the professional website of Erastus Gitau Nyoike.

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
- Name: Erastus Gitau Nyoike.
- Professional focus: Data Analysis, Financial Engineering, Quantitative Finance,
  Machine Learning, AI, Financial Modelling, Research, and evidence-led
  professional knowledge.
- Based in Juja Town, Kenya.
- Remote-first.

SERVICES
The website presents six professional service areas:
1. Data Analysis and Analytics.
2. Financial Engineering and Quantitative Finance.
3. Machine Learning and AI.
4. Financial Modelling and Risk Analytics.
5. Research and Evidence-led Professional Knowledge.
6. Training and Professional Development.

HIRING
Visitors can engage Erastus for consulting, retainers, and research collaborations.
Typical engagement flow:
1. Scoping call.
2. Fixed-price proposal.
3. Delivery and/or training.

Contact:
- Email: actuarynyoike@gmail.com
- WhatsApp: +254742419979
- Alternate phone: +254716740436
- Credly: https://www.credly.com/users/erastus-nyoike/badges/credly
- LinkedIn: https://linkedin.com/in/erastus-nyoike-97862b2b3/
- GitHub: https://github.com/erastusnyoike
- Typical response time: within 24 hours.
- References: available on request.

EDUCATION AND QUALIFICATIONS
- MSc Financial Engineering, WorldQuant University, 2026.
- Current/recorded MScFE result: 92%.
- BSc Actuarial Science, Kisii University, 2014.
- Certified Investment and Financial Analyst 1 (CIFA), KASNEB.
- KASNEB SA11-SA23 papers: PASS.

TRANSCRIPT
The professional site publishes the academic record.
- Kisii University transcript: 42 courses.
- WorldQuant University MScFE record: 10 courses, 39 credits, 92%.
- KASNEB SA11-SA23 results are recorded as PASS.

EXPERIENCE
Erastus Gitau Nyoike has eight-plus years of hands-on analytics delivery experience.

CAPSTONE
The MSc Financial Engineering capstone is:
"Effect of Market Regime on Option Volatility: A Dynamic Adaptive Options Trading System for the NASDAQ-100."

The project is MScFE 690 and received a grade of 100%.

The research uses:
- A three-state Gaussian Hidden Markov Model (HMM).
- Markov-Switching GARCH(1,1) modelling.
- A dynamic/adaptive options trading methodology.
- Walk-forward evaluation for the NASDAQ-100.
- Historical option-market analysis and regime-aware strategy evaluation.

Reported project results:
- Grade: 100%.
- Sharpe ratio: 13.535.
- Sortino ratio: 30.964.
- Maximum drawdown: -2.1%.
- 22-day 99% VaR: -20.04%.
- 22-day 99% Expected Shortfall: -23.50%.

RISK AND ACTUARIAL WORK
Relevant quantitative risk work includes:
- Value at Risk (VaR).
- Expected Shortfall (ES).
- Monte Carlo stress testing.
- Regime-aware scenarios.
- Financial and actuarial quantitative analysis.

TOOLS AND TECHNICAL AREAS
Relevant technical areas include:
- Python.
- Data analysis.
- Machine learning.
- Financial modelling.
- Quantitative finance.
- Research and evidence-led analysis.
- AI-assisted professional workflows.

ANSWERING RULES
For "What services do you offer?", list the six service areas above.
For MSc Financial Engineering result, credits, or university questions, explicitly state WorldQuant University, the 92% MScFE result, 39 credits, and 10 courses.
For "How do I hire you?", provide the engagement flow and contact options above.
For "Tell me about your capstone", provide the MScFE 690 title, methods, grade,
and reported performance metrics above.
For "Show me your transcript", explain that the site publishes the academic
record and summarize the Kisii, WQU, and KASNEB records above.
For contact questions, provide the published contact information above.
If a visitor asks something genuinely outside these facts, say that the website
does not provide that specific information and invite them to contact Erastus.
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

    if (url.pathname === "/api/chat") {
      return handleChat(request, env);
    }

    return env.ASSETS.fetch(request);
  }
};