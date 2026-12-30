import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

app.use(express.json({ limit: "64kb" }));

// Mirror /api/chat route contract from worker.js.
// Cloudflare Workers AI binding (env.AI) is unavailable in Node.js;
// returning 503 triggers the frontend's built-in verified local KB fallback.
app.all("/api/chat", (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const mode =
    typeof body.mode === "string" ? body.mode.trim().toLowerCase() : "chat";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const rewriteText = typeof body.text === "string" ? body.text.trim() : "";

  if (mode === "rewrite") {
    if (!rewriteText) {
      return res
        .status(400)
        .json({ error: "Text is required for rewrite mode." });
    }
    if (rewriteText.length > 4000) {
      return res.status(413).json({ error: "Text is too long." });
    }
  } else {
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }
    if (message.length > 4000) {
      return res.status(413).json({ error: "Message is too long." });
    }
  }

  return res.status(503).json({
    error:
      "Cloudflare Workers AI binding is not available in this environment.",
  });
});

// Block access to private raw attachment folder
app.use("/assets/aistudio", (_req, res) => {
  res.status(403).send("Forbidden");
});

// Serve static assets from ./public (index.html, robots.txt, sitemap.xml, llms.txt, images)
app.use(
  express.static(publicDir, {
    extensions: ["html"],
    index: "index.html",
  })
);

// Serve 404 for missing static assets instead of HTML fallback
app.get("*", (req, res) => {
  if (path.extname(req.path)) {
    return res.status(404).send("Not Found");
  }
  return res.status(404).sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
