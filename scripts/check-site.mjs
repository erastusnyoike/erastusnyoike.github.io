import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");

const pages = [
  "index.html",
  "research/index.html",
  "capstone/index.html",
  "notes/index.html",
  "credentials/index.html",
  "transcript/index.html",
  "services/index.html",
  "contact/index.html",
];

const privatePatterns = [
  /27287928/,
  /ISP\/2288/,
  /CB16\/10023\/10/,
  /\b616532\b/,
  /P\.O\.\s*Box\s*13/i,
  /0725\s*675\s*422/,
  /0721\s*280\s*131/,
  /0722\s*811\s*548/,
  /Magret\s+Komu/i,
  /A11212012\/2/,
  /Centre\s*410/i,
  /mashelegp@gmail\.com/i,
  /Presentation_for_MScFE_690/i,
  /essayshark/i,
  /716.?740.?436/,
];

const forbiddenPublishedPatterns = [/\/assets\/aistudio\//i];

let errors = 0;
function fail(msg) {
  console.error("FAIL:", msg);
  errors++;
}

for (const rel of pages) {
  const full = path.join(publicDir, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing page: public/${rel}`);
    continue;
  }
  const html = fs.readFileSync(full, "utf8");

  if (!/<title>[^<]+<\/title>/i.test(html)) fail(`${rel}: missing <title>`);
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html))
    fail(`${rel}: missing meta description`);
  if (!/<link\s+rel="canonical"\s+href="https:\/\/[^"]+"/i.test(html))
    fail(`${rel}: missing canonical URL`);

  // Validate JSON-LD blocks
  const jsonLdMatches = [
    ...html.matchAll(
      /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi
    ),
  ];
  if (!jsonLdMatches.length) {
    fail(`${rel}: missing JSON-LD structured data`);
  } else {
    for (const m of jsonLdMatches) {
      try {
        JSON.parse(m[1].trim());
      } catch (e) {
        fail(`${rel}: invalid JSON-LD (${e.message})`);
      }
    }
  }

  // Check internal absolute href/src paths exist inside public/
  const links = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)/gi)];
  for (const m of links) {
    const p = m[1];
    if (p.startsWith("//")) continue;
    const candidate = p.endsWith("/")
      ? path.join(publicDir, p, "index.html")
      : path.join(publicDir, p);
    if (!fs.existsSync(candidate)) {
      fail(`${rel}: broken internal link "${p}"`);
    }
  }

  // Check private identifier leak & forbidden asset paths
  for (const re of [...privatePatterns, ...forbiddenPublishedPatterns]) {
    if (re.test(html)) fail(`${rel}: matched private identifier ${re}`);
  }
}

// Check sitemap covers all 8 pages
const sitemap = fs.readFileSync(path.join(publicDir, "sitemap.xml"), "utf8");
for (const route of [
  "/",
  "/research/",
  "/capstone/",
  "/notes/",
  "/credentials/",
  "/transcript/",
  "/services/",
  "/contact/",
]) {
  const expected = `https://erastusnyoike-github-io.actuarynyoike.workers.dev${route}`;
  if (!sitemap.includes(`<loc>${expected}</loc>`)) {
    fail(`sitemap.xml missing ${expected}`);
  }
}

// Check worker.js and public/assets/*.js for private identifiers
for (const rel of [
  "worker.js",
  "public/llms.txt",
  "public/assets/profile-data.js",
  "public/assets/site.js",
]) {
  const content = fs.readFileSync(path.join(rootDir, rel), "utf8");
  const checks =
    rel === "worker.js"
      ? privatePatterns
      : [...privatePatterns, ...forbiddenPublishedPatterns];
  for (const re of checks) {
    if (re.test(content)) fail(`${rel}: matched private identifier ${re}`);
  }
}

if (errors > 0) {
  console.error(`\nSite check failed with ${errors} issue(s).`);
  process.exit(1);
}
console.log(
  `OK: ${pages.length} pages validated (titles, meta descriptions, canonicals, JSON-LD, internal links, sitemap, privacy scan).`
);
