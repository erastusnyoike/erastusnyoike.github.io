# Erastus Gitau Nyoike — Professional Website

Cloudflare Pages + GitHub deployment for the professional (not portfolio) website.

## Structure
- `index.html` — static site
- `functions/api/chat.js` — secure same-origin customer-support/content-rewrite AI endpoint
- `robots.txt`, `sitemap.xml`, `llms.txt` — search/AI discovery
- `_headers` — security headers

## Cloudflare AI binding
After creating the Pages project, add a Workers AI binding named `AI` under:
Workers & Pages → project → Settings → Bindings → Add → Workers AI.
Redeploy after adding the binding.

The browser never receives a Cloudflare API token.

## Local verification
Open `index.html` directly for the static/local knowledge-base experience.
For the AI endpoint, deploy to Cloudflare Pages and configure the `AI` binding.
