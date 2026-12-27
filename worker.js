/*
  GITHUGS SEARCH
  made by githugs

  hands over the page and asks brave for results.
  the key is a secret in cloudflare called BRAVE_KEY

  SETTINGS
  START
  SEARCH
  HELPERS
*/


/* ==================== SETTINGS ==================== */

const BRAVE = "https://api.search.brave.com/res/v1/web/search";

/* dig and nest share the same free credit. after this many the page opens brave instead */
const A_DAY = 20;

/* the same search twice in an hour only counts once */
const KEEP_FOR = 3600;

const PER_PAGE = 15;
const LAST_PAGE = 9;
const SAFE = ["off", "moderate", "strict"];

const HEADERS = {
  "x-robots-tag": "noindex, nofollow, noarchive",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; media-src https://stream.nightride.fm https://coderadio-admin-v2.freecodecamp.org; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};


/* ==================== START ==================== */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    return dress(url.pathname === "/web" ? await web(url, env, ctx) : await env.ASSETS.fetch(request));
  },
};


/* ==================== SEARCH ==================== */

async function web(url, env, ctx) {
  const q = (url.searchParams.get("q") || "").replace(/\s+/g, " ").trim().slice(0, 300);
  const page = Math.min(Math.max(parseInt(url.searchParams.get("page"), 10) || 0, 0), LAST_PAGE);
  const safe = SAFE.includes(url.searchParams.get("safe")) ? url.searchParams.get("safe") : "moderate";
  if (!q) return json({ results: [] });
  if (!env.BRAVE_KEY) return json({ off: true });

  const key = new Request(`${url.origin}/web?q=${encodeURIComponent(q.toLowerCase())}&page=${page}&safe=${safe}`);
  const kept = await caches.default.match(key);
  if (kept) return kept;

  /* only counts how many. never what */
  const today = new Request(`${url.origin}/count/${new Date().toISOString().slice(0, 10)}`);
  const used = Number(await caches.default.match(today).then((old) => old?.text()) || 0);
  if (used >= A_DAY) return json({ full: true });

  try {
    const options = new URLSearchParams({ q, count: PER_PAGE, offset: page, safesearch: safe, result_filter: "web", text_decorations: "false" });
    const answer = await fetch(`${BRAVE}?${options}`, { headers: { accept: "application/json", "x-subscription-token": env.BRAVE_KEY } });
    if (answer.status === 402 || answer.status === 429) return json({ full: true });
    if (!answer.ok) return json({ broken: true });

    const found = await answer.json();
    const results = (found.web?.results || []).filter((one) => /^https?:/.test(one.url)).map(tidy);
    const more = Boolean(found.query?.more_results_available) && page < LAST_PAGE;

    const done = json({ results, more }, KEEP_FOR);
    ctx.waitUntil(caches.default.put(key, done.clone()));
    ctx.waitUntil(caches.default.put(today, new Response(String(used + 1), { headers: { "cache-control": "public, max-age=90000" } })));
    return done;
  } catch {
    return json({ broken: true });
  }
}

const tidy = ({ title, url, description, age }) => ({ title: plain(title), url, about: plain(description), age: plain(age) });


/* ==================== HELPERS ==================== */

/* brave sends little bits of html in the words */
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

function dress(response) {
  const dressed = new Response(response.body, response);
  for (const [name, value] of Object.entries(HEADERS)) dressed.headers.set(name, value);
  return dressed;
}
