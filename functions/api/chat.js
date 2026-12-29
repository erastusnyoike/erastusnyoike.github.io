const MODEL = "@cf/meta/llama-3.1-8b-instruct";

const BASE_SYSTEM = `You are the customer-support assistant for Erastus Gitau Nyoike's professional website.
Use only facts supplied by the website and the user request. Do not invent credentials, employers,
referees, prices, client names, or contact details. Keep answers concise and professional.
Erastus is a Kenya-based financial engineer, data scientist and quantitative analyst.
MScFE, WorldQuant University (2026, 92%, 39 credits); BSc Actuarial Science, Kisii University
(2014, Second Class Honours Upper Division); KASNEB CSIA/CIFA Part One.
Services include quantitative research and financial modelling, data analytics and BI, machine learning
and AI solutions, risk/actuarial consulting, statistical and survey consulting, and training.
Contact: actuarynyoike@gmail.com; WhatsApp +254 742 419 979; Credly
https://www.credly.com/users/erastus-nyoike/badges/credly.
References are available on request. No postal/mailing address is published.`;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const mode = body?.mode;
    if (!context.env?.AI) return json({ error: "Workers AI binding is not configured." }, 503);

    if (mode === "rewrite") {
      const text = String(body.text || "").trim().slice(0, 4000);
      const audience = String(body.audience || "professional clients").trim().slice(0, 200);
      if (!text) return json({ error: "Text is required." }, 400);
      const result = await context.env.AI.run(MODEL, {
        messages: [
          { role: "system", content: BASE_SYSTEM + "\nRewrite website copy for the requested audience. Preserve every factual claim. Maximum 80 words. No markdown." },
          { role: "user", content: `Audience: ${audience}\nCopy:\n${text}` }
        ],
        max_tokens: 220
      });
      return json({ response: result?.response || "" });
    }

    if (mode === "support") {
      const question = String(body.question || "").trim().slice(0, 2000);
      if (!question) return json({ error: "Question is required." }, 400);
      const result = await context.env.AI.run(MODEL, {
        messages: [
          { role: "system", content: BASE_SYSTEM },
          { role: "user", content: question }
        ],
        max_tokens: 350
      });
      return json({ response: result?.response || "" });
    }

    return json({ error: "Unsupported mode." }, 400);
  } catch (err) {
    return json({ error: "AI request failed." }, 500);
  }
}
