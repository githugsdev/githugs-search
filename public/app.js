/*
  GITHUGS SEARCH
  made by githugs

  SETTINGS
  PAGE
  SEARCH
  RESULTS
*/


/* ==================== SETTINGS ==================== */

// where it goes when mine cant answer
const BACKUP = "https://search.brave.com/search?q=";


/* ==================== PAGE ==================== */

const box = document.getElementById("q");
const results = document.getElementById("results");
const note = document.getElementById("note");
const list = document.getElementById("list");
const more = document.getElementById("more");

const words = (new URLSearchParams(location.search).get("q") || "").trim();
let page = 0;


/* ==================== SEARCH ==================== */

async function search() {
  more.disabled = true;
  note.textContent = page ? "" : "Looking...";

  let found;
  try {
    found = await (await fetch(`/web?${new URLSearchParams({ q: words, page })}`)).json();
  } catch {
    found = { broken: true };
  }
  more.disabled = false;

  // out of searches for today so brave takes this one
  if (found.full) return location.replace(BACKUP + encodeURIComponent(words));
  if (found.off) return stop("The Brave key isn't in yet.");
  if (found.broken) return stop("That didn't work.");
  if (!found.results.length && !page) return stop("Nothing came up.");

  note.textContent = "";
  const rows = found.results.map(row);
  list.append(...rows);
  more.hidden = !found.more;
  if (page) rows[0]?.querySelector("a").focus();
}

function stop(why) {
  const link = document.createElement("a");
  link.href = BACKUP + encodeURIComponent(words);
  link.textContent = "Try it on Brave";
  note.replaceChildren(`${why} `, link);
  more.hidden = true;
}


/* ==================== RESULTS ==================== */

function row({ title, url, about, age }) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noreferrer";
  link.append(part("span", where(url)), part("b", title));
  item.append(link, part("p", [age, about].filter(Boolean).join(" · ")));
  return item;
}

function part(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

// just the site and the first bit after it
function where(url) {
  const { hostname, pathname } = new URL(url);
  const first = pathname.split("/")[1];
  return hostname.replace(/^www\./, "") + (first ? ` / ${first}` : "");
}

more.addEventListener("click", () => {
  page += 1;
  search();
});

if (words) {
  document.body.classList.add("searched");
  document.title = `${words} | githugs`;
  box.value = words;
  results.hidden = false;
  search();
} else {
  box.focus();
}
