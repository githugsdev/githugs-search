/*
  GITHUGS SEARCH WORKER
  Made by githugs

  Serves the page and asks Brave for results.
  The key is a secret in Cloudflare called BRAVE_KEY

  SETTINGS
  HEADERS
  START
  SEARCH
  HELPERS
*/


/* ==================== SETTINGS ==================== */

/* Brave gives about 1000 free searches a month. After this many in a day the page opens Brave instead */
const A_DAY = 20;

/* The same search twice in an hour only counts once */
const KEEP_FOR = 3600;

const PER_PAGE = 15;
const LAST_PAGE = 9;
const LONGEST = 300;
const SAFE = ["off", "moderate", "strict"];

const BRAVE = "https://api.search.brave.com/res/v1/web/search";
const PICTURES = "https://imgs.search.brave.com";
const KOFI = "https://ko-fi.com";

/* Counts visits on my own site. If you made your own copy this does nothing */
const COUNTS = "https://counts.githugs.workers.dev";

/* Every site a station plays from */
const MUSIC = [
  "https://*.laut.fm",
  "https://*.rainwave.cc",
  "https://coderadio-admin-v2.freecodecamp.org",
  "https://stream.nightride.fm",
];


/* ==================== HEADERS ==================== */

/* The page can only load what's on this list */
const ALLOWED = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  `connect-src 'self' ${COUNTS}`,
  "form-action 'self'",
  `img-src 'self' data: ${PICTURES}`,
  `media-src ${MUSIC.join(" ")}`,
  `frame-src ${KOFI}`,
  "base-uri 'none'",
  "frame-ancestors 'none'",
];

const HEADERS = {
  "content-security-policy": ALLOWED.join("; "),
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex, nofollow, noarchive",
};


/* ==================== START ==================== */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/web") return dress(await web(url, env, ctx));
    if (url.pathname === "/opensearch.xml") return dress(await browserCard(request, url, env));
    return dress(await env.ASSETS.fetch(request));
  },
};

/* Tells browsers how to add this as a search engine. It fills in whatever address it's on */
async function browserCard(request, url, env) {
  const card = await (await env.ASSETS.fetch(request)).text();
  return new Response(card.replace("SITE", url.origin), { headers: { "content-type": "application/opensearchdescription+xml" } });
}


/* ==================== SEARCH ==================== */

async function web(url, env, ctx) {
  const { q, page, safe } = asked(url.searchParams);
  if (!q) return json({ results: [] });
  if (!env.BRAVE_KEY) return json({ off: true });

  const key = new Request(`${url.origin}/kept?${new URLSearchParams({ q: q.toLowerCase(), page, safe })}`);
  const kept = await caches.default.match(key);
  if (kept) return kept;

  /* Only counts how many. Never what */
  const today = new Request(`${url.origin}/count/${new Date().toISOString().slice(0, 10)}`);
  const used = Number(await caches.default.match(today).then((count) => count?.text()) || 0);
  if (used >= A_DAY) return json({ full: true });

  try {
    const answer = await askBrave(env.BRAVE_KEY, { q, offset: page, safesearch: safe });
    if (answer.status === 402 || answer.status === 429) return json({ full: true });
    if (!answer.ok) return json({ broken: true });

    const found = await answer.json();
    const results = (found.web?.results || []).filter(({ url }) => /^https?:/.test(url)).map(tidy);
    const more = Boolean(found.query?.more_results_available) && page < LAST_PAGE;

    const done = json({ results, more }, KEEP_FOR);
    ctx.waitUntil(caches.default.put(key, done.clone()));
    ctx.waitUntil(caches.default.put(today, new Response(String(used + 1), { headers: { "cache-control": "public, max-age=90000" } })));
    return done;
  } catch {
    return json({ broken: true });
  }
}

/* Cleans up what the page sent */
function asked(sent) {
  return {
    q: (sent.get("q") || "").replace(/\s+/g, " ").trim().slice(0, LONGEST),
    page: Math.min(Math.max(parseInt(sent.get("page"), 10) || 0, 0), LAST_PAGE),
    safe: SAFE.includes(sent.get("safe")) ? sent.get("safe") : "moderate",
  };
}

function askBrave(key, options) {
  const search = new URLSearchParams({ ...options, count: PER_PAGE, result_filter: "web", text_decorations: "false" });
  return fetch(`${BRAVE}?${search}`, { headers: { accept: "application/json", "x-subscription-token": key } });
}

/* Keeps only what the page shows */
function tidy({ title, url, description, age, thumbnail }) {
  return { title: plain(title), url, about: plain(description), age: plain(age), picture: photo(thumbnail) };
}

/* Only Brave's own copies so the site with the picture never sees who searched. Logos stay out */
function photo(thumbnail) {
  if (thumbnail?.src?.startsWith(`${PICTURES}/`) && !thumbnail.logo) return thumbnail.src;
}


/* ==================== HELPERS ==================== */

/* Brave sends little bits of HTML in the words */
function plain(text) {
  return String(text || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(code))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function json(body, keepFor = 0) {
  return Response.json(body, { headers: { "cache-control": keepFor ? `public, max-age=${keepFor}` : "no-store" } });
}

/* Puts the headers on every answer */
function dress(response) {
  const dressed = new Response(response.body, response);
  for (const [name, value] of Object.entries(HEADERS)) dressed.headers.set(name, value);
  return dressed;
}
