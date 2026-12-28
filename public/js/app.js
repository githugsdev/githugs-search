/*
  GITHUGS SEARCH
  Made by githugs

  SETTINGS
  PAGE
  SEARCH
  RESULTS
  START
*/


/* ==================== SETTINGS ==================== */

// Where it goes when mine can't answer
const BACKUP = "https://search.brave.com/search?q=";


/* ==================== PAGE ==================== */

const box = document.getElementById("q");
const results = document.getElementById("results");
const note = document.getElementById("note");
const list = document.getElementById("list");
const more = document.getElementById("more");

let words = "";
let page = 0;
let turn = 0;

// Reads the address and shows the right thing
function open() {
  words = (new URLSearchParams(location.search).get("q") || "").trim();
  document.body.classList.toggle("searched", Boolean(words));
  document.title = words ? `${words} | githugs` : "githugs search";
  results.hidden = !words;
  box.value = words;
  if (words) again();
  else box.focus();
}

// Changes the address without a reload so the music keeps going
function goTo(address) {
  history.pushState(null, "", address);
  open();
  scrollTo(0, 0);
}


/* ==================== SEARCH ==================== */

function again() {
  if (!words) return;
  page = 0;
  list.replaceChildren();
  more.hidden = true;
  search();
}

async function search() {
  const mine = ++turn;
  more.disabled = true;
  note.textContent = page ? "" : "Looking...";

  let found;
  try {
    found = await (await fetch(`/web?${new URLSearchParams({ q: words, page, safe: read("safe", "moderate") })}`)).json();
  } catch {
    found = { broken: true };
  }

  // A newer search started so this one doesn't matter
  if (mine !== turn) return;
  more.disabled = false;

  // Out of searches for today so Brave takes this one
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

function row({ title, url, about, age, picture }) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener noreferrer";
  link.append(part("span", where(url)), part("b", title));
  item.append(link, part("p", [age, about].filter(Boolean).join(" · ")));
  if (picture) item.append(photo(picture, url));
  return item;
}

// The title is already a link so this one stays out of the way of the keyboard
function photo(picture, url) {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener noreferrer";
  link.className = "picture";
  link.tabIndex = -1;
  link.setAttribute("aria-hidden", "true");
  const image = document.createElement("img");
  image.alt = "";
  image.loading = "lazy";
  image.addEventListener("error", () => link.remove());
  image.src = picture;
  link.append(image);
  return link;
}

function part(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

// Just the site and the first bit after it
function where(url) {
  const { hostname, pathname } = new URL(url);
  const first = pathname.split("/")[1];
  return hostname.replace(/^www\./, "") + (first ? ` / ${first}` : "");
}

// A new tab if you picked that or if there's music on
list.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link) link.target = read("tabs", false) || playing ? "_blank" : "";
});


/* ==================== START ==================== */

document.getElementById("search").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!box.value.trim()) return;
  box.blur();
  goTo(`/?${new URLSearchParams({ q: box.value.trim() })}`);
});

document.getElementById("home").addEventListener("click", (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  goTo("/");
});

more.addEventListener("click", () => {
  page += 1;
  search();
});

addEventListener("popstate", open);
open();
