// GITHUGS SEARCH WORKER
// Made by githugs
//
// Serves the page and asks Brave for results.
// The key is a secret in Cloudflare called BRAVE_KEY
//
// SETTINGS
// HEADERS
// CLEANING UP
// BRAVE
// SAVING
// SEARCH
// START

// ==================== SETTINGS ====================

// Brave gives about 1000 free searches a month.
// After this many in a day the page opens Brave instead
const DAILY_LIMIT = 100;

// The same search twice in an hour only counts once
const HOUR_IN_SECONDS = 3600;

// A little over a day so the count lasts until the next one starts
const COUNT_IN_SECONDS = 90000;

const RESULTS_PER_PAGE = 15;
const LAST_PAGE = 9;
const MAX_QUERY_LENGTH = 300;
const SAFE_SEARCH = ["off", "moderate", "strict"];

const BRAVE = "https://api.search.brave.com/res/v1/web/search";
const PICTURES = "https://imgs.search.brave.com";

// Counts visits on my own site. If you made your own copy this does nothing
const COUNTS = "https://counts.githugs.workers.dev";

// The bits sites add to a link to follow you around
const TRACKERS =
  /^(utm_\w+|gclid|gbraid|wbraid|dclid|srsltid|fbclid|igshid|msclkid|yclid|twclid|ttclid|mc_cid|mc_eid|mkt_tok|_hsenc|_hsmi|ref_src)(=|$)/i;

// ==================== HEADERS ====================

// The page can only load what's on this list
const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  `connect-src 'self' ${COUNTS}`,
  "form-action 'self'",
  `img-src 'self' data: ${PICTURES}`,
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join("; ");

const HEADERS = {
  "content-security-policy": CONTENT_SECURITY_POLICY,
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex, nofollow, noarchive",
};

function addHeaders(response) {
  const newResponse = new Response(response.body, response);
  for (const [name, value] of Object.entries(HEADERS)) {
    newResponse.headers.set(name, value);
  }
  return newResponse;
}

function makeJson(body, secondsToKeep = 0) {
  const cacheControl = secondsToKeep
    ? `public, max-age=${secondsToKeep}`
    : "no-store";
  return Response.json(body, { headers: { "cache-control": cacheControl } });
}

// ==================== CLEANING UP ====================

function clamp(number, min, max) {
  return Math.min(Math.max(number, min), max);
}

// Anything can end up in the address so this only lets good values through
function readSearch(params) {
  const query = params.get("q") ?? "";
  const page = parseInt(params.get("page"), 10) || 0;
  const safe = params.get("safe");

  return {
    query: query.replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH),
    page: clamp(page, 0, LAST_PAGE),
    safe: SAFE_SEARCH.includes(safe) ? safe : "moderate",
  };
}

// Brave sends little bits of HTML in the words
function removeHtml(text) {
  return String(text || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, code) =>
      String.fromCodePoint(parseInt(code, 16)),
    )
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(code))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

// Only Brave's own copies so the site with the picture never sees who searched.
// Logos stay out
function getPicture(thumbnail) {
  const isBraveCopy = thumbnail?.src?.startsWith(`${PICTURES}/`);
  return isBraveCopy && !thumbnail.logo ? thumbnail.src : undefined;
}

// Takes the trackers off and leaves the rest of the link alone
function cleanUrl(address) {
  const url = new URL(address);
  url.search = url.search
    .slice(1)
    .split("&")
    .filter((part) => !TRACKERS.test(part))
    .join("&");
  return url.href;
}

// Keeps only what the page shows
function makeResult({ title, url, description, age, thumbnail }) {
  return {
    title: removeHtml(title),
    url: cleanUrl(url),
    about: removeHtml(description),
    age: removeHtml(age),
    picture: getPicture(thumbnail),
  };
}

function isWebPage({ url }) {
  return /^https?:/.test(url) && URL.canParse(url);
}

// ==================== BRAVE ====================

function askBrave(key, { query, page, safe }) {
  const params = new URLSearchParams({
    q: query,
    offset: page,
    safesearch: safe,
    count: RESULTS_PER_PAGE,
    result_filter: "web",
    text_decorations: "false",
  });

  return fetch(`${BRAVE}?${params}`, {
    headers: { accept: "application/json", "x-subscription-token": key },
  });
}

// 402 means the free searches ran out and 429 means too many at once
function isOutOfSearches({ status }) {
  return status === 402 || status === 429;
}

// ==================== SAVING ====================

// The cache only takes web addresses so these are made up ones
function getSearchKey(origin, { query, page, safe }) {
  const params = new URLSearchParams({ q: query.toLowerCase(), page, safe });
  return new Request(`${origin}/kept?${params}`);
}

function getCountKey(origin) {
  const today = new Date().toISOString().slice(0, 10);
  return new Request(`${origin}/count/${today}`);
}

// Without a database every city Cloudflare is in keeps its own count so people far away
// from each other don't share the limit. With one there's a single count for everyone
async function readCount(key, env) {
  if (env.SEARCHES) {
    const { asked } = await env.SEARCHES.prepare(
      "select count(*) as asked from searches where what = 'new' and at >= ?",
    )
      .bind(new Date().setUTCHours(0, 0, 0, 0))
      .first();
    return asked;
  }

  const saved = await caches.default.match(key);
  return saved ? Number(await saved.text()) : 0;
}

function saveCount(key, count) {
  const response = new Response(String(count), {
    headers: { "cache-control": `public, max-age=${COUNT_IN_SECONDS}` },
  });
  return caches.default.put(key, response);
}

// What time it happened and if Brave charged me for it. Never the words.
// new asked Brave, saved was a repeat, full hit the limit, and broken didn't work
async function keepTime(env, what) {
  await env.SEARCHES?.prepare("insert into searches (at, what) values (?, ?)")
    .bind(Date.now(), what)
    .run();
}

// ==================== SEARCH ====================

// Searches I already have don't count
async function isTooFast(request, env) {
  if (!env.TRIES) return false;
  const key = request.headers.get("cf-connecting-ip") ?? "unknown";
  const { success } = await env.TRIES.limit({ key });
  return !success;
}

// Answers with results, or says why there aren't any.
// off means there's no key, full means it's out of searches, and broken is anything else
async function search(request, url, env, ctx) {
  const asked = readSearch(url.searchParams);
  if (!asked.query) {
    return makeJson({ results: [] });
  }
  if (!env.BRAVE_KEY) {
    return makeJson({ off: true });
  }

  const searchKey = getSearchKey(url.origin, asked);
  const saved = await caches.default.match(searchKey);
  if (saved) {
    ctx.waitUntil(keepTime(env, "saved"));
    return saved;
  }

  if (await isTooFast(request, env)) {
    return makeJson({ full: true });
  }

  const countKey = getCountKey(url.origin);
  // If it can't tell how many there were then it acts full so I never get a surprise bill
  const count = await readCount(countKey, env).catch(() => DAILY_LIMIT);
  if (count >= DAILY_LIMIT) {
    ctx.waitUntil(keepTime(env, "full"));
    return makeJson({ full: true });
  }

  try {
    const response = await askBrave(env.BRAVE_KEY, asked);
    if (isOutOfSearches(response)) {
      ctx.waitUntil(keepTime(env, "full"));
      return makeJson({ full: true });
    }
    if (!response.ok) {
      ctx.waitUntil(keepTime(env, "broken"));
      return makeJson({ broken: true });
    }

    ctx.waitUntil(keepTime(env, "new"));

    const { web, query } = await response.json();
    const results = (web?.results ?? []).filter(isWebPage).map(makeResult);
    const more =
      Boolean(query?.more_results_available) && asked.page < LAST_PAGE;
    const answer = makeJson({ results, more }, HOUR_IN_SECONDS);

    ctx.waitUntil(caches.default.put(searchKey, answer.clone()));
    ctx.waitUntil(saveCount(countKey, count + 1));
    return answer;
  } catch {
    return makeJson({ broken: true });
  }
}

// Tells browsers how to add this as a search engine. It fills in whatever address it's on
async function makeOpenSearch(request, url, env) {
  const file = await env.ASSETS.fetch(request);
  const text = await file.text();

  return new Response(text.replace("SITE", url.origin), {
    headers: { "content-type": "application/opensearchdescription+xml" },
  });
}

// ==================== START ====================

function getResponse(request, env, ctx) {
  const url = new URL(request.url);

  switch (url.pathname) {
    case "/web":
      return search(request, url, env, ctx);
    case "/opensearch.xml":
      return makeOpenSearch(request, url, env);
    default:
      return env.ASSETS.fetch(request);
  }
}

export default {
  async fetch(request, env, ctx) {
    return addHeaders(await getResponse(request, env, ctx));
  },
};
