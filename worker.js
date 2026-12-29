export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      return handleChat(request, env);
    }

    return env.ASSETS.fetch(request);
  }
};

const BASE_SYSTEM = `
You are the professional website assistant for Erastus Gitau Nyoike.

Answer using only the verified professional information supplied below.
Do not invent qualifications, employers, projects, addresses, IDs, phone numbers,
email addresses, certifications, dates, or achievements.

Verified information:
- Name: Erastus Gitau Nyoike
- Public professional name: Erastus Nyoike
- Location: Juja Town, Kenya
- Work mode: remote-first
- Professional positioning: Data Analyst | Financial Engineering | Quantitative Finance | Machine Learning | AI
- Education: BSc Actuarial Science, Kisii University
- Current study: MSc Financial Engineering
- Professional interests: data analytics, financial engineering, quantitative finance,
  machine learning, AI, financial modelling, research and evidence-led professional knowledge.
- GitHub: github.com/erastusnyoike
- LinkedIn: linkedin.com/in/erastus-nyoike-97862b2b3/
- The website does not publish a postal/mailing address, national ID,
  WQU student number, or referee contact details.

If information is not available, say that it is not publicly listed on the website.
Keep answers concise, professional and factual.
`;

async function handleChat(request, env) {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  try {
    const body = await request.json();

    const message =
      typeof body?.message === "string"
        ? body.message.trim()
        : "";

    if (!message) {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    if (message.length > 4000) {
      return new Response(
        JSON.stringify({ error: "Message is too long" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const prompt = `${BASE_SYSTEM}

Visitor question:
${message}`;

    const result = await env.AI.run(
      "@cf/meta/llama-3.1-8b-instruct",
      {
        messages: [
          {
            role: "system",
            content: BASE_SYSTEM
          },
          {
            role: "user",
            content: message
          }
        ],
        max_tokens: 500
      }
    );

    const responseText =
      result?.response ||
      result?.result?.response ||
      "I’m unable to answer that right now.";

    return new Response(
      JSON.stringify({
        answer: responseText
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
    return new Response(
      JSON.stringify({
        error: "Unable to process the request."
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
