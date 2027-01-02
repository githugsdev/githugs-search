// GITHUGS SEARCH
// Made by githugs
//
// RESULTS
// SEARCH
// PAGE
// START

// Where it goes when mine can't answer
const BACKUP = "https://search.brave.com/search?q=";

const searchBox = document.getElementById("q");
const note = document.getElementById("note");
const resultList = document.getElementById("list");
const moreButton = document.getElementById("more");

let query = "";
let page = 0;
let latestSearch = 0;

// ==================== RESULTS ====================

function makeElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function makeResultLink(url) {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener noreferrer";
  return link;
}

// Just the site and the first bit after it
function shortenUrl(url) {
  const site = getSite(url);
  const folder = new URL(url).pathname.split("/")[1];
  return folder ? `${site} / ${folder}` : site;
}

// The title is already a link so this one stays out of the way of the keyboard
function makePicture(picture, url) {
  const link = makeResultLink(url);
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

function makeResult({ title, url, about, age, picture }) {
  const link = makeResultLink(url);
  link.append(makeElement("span", shortenUrl(url)), makeElement("b", title));

  const description = [age, about].filter(Boolean).join(" · ");
  const site = getSite(url);
  const item = document.createElement("li");
  item.dataset.site = site;
  item.append(link, makeElement("p", description), makeHideButton(site));

  if (picture) {
    item.append(makePicture(picture, url));
  }
  return item;
}

function showProblem(problem) {
  const link = makeElement("a", "Try it on Brave");
  link.href = BACKUP + encodeURIComponent(query);

  note.replaceChildren(`${problem} `, link);
  moreButton.hidden = true;
}

function showResults({ results, more }) {
  const items = results.map(makeResult);

  note.textContent = "";
  resultList.append(...items);
  updateResults();
  moreButton.hidden = !more;

  // More was pressed so the keyboard picks up at the first new one
  if (page > 0) {
    items.find(({ hidden }) => !hidden)?.querySelector("a").focus();
  }
}

// ==================== SEARCH ====================

async function fetchResults() {
  const search = new URLSearchParams({
    q: query,
    page,
    safe: readSetting("safe", "moderate"),
  });

  try {
    const response = await fetch(`/web?${search}`);
    return await response.json();
  } catch {
    return { broken: true };
  }
}

async function search() {
  latestSearch += 1;
  const thisSearch = latestSearch;

  moreButton.disabled = true;
  note.textContent = page > 0 ? "" : "Looking...";

  const answer = await fetchResults();

  // A newer search started so this one doesn't matter
  if (thisSearch !== latestSearch) {
    return;
  }
  moreButton.disabled = false;

  if (answer.full) {
    // Out of searches for today so Brave takes this one
    location.replace(BACKUP + encodeURIComponent(query));
  } else if (answer.off) {
    showProblem("The Brave key isn't in yet.");
  } else if (answer.broken) {
    showProblem("That didn't work.");
  } else if (answer.results.length === 0 && page === 0) {
    showProblem("Nothing came up.");
  } else {
    showResults(answer);
  }
}

function restartSearch() {
  if (!query) {
    return;
  }

  page = 0;
  resultList.replaceChildren();
  updateResults();
  closeUndo();
  moreButton.hidden = true;
  search();
}

// ==================== PAGE ====================

// Reads the address and shows the right thing
function showPage() {
  query = (new URLSearchParams(location.search).get("q") ?? "").trim();

  document.title = query ? `${query} | githugs` : "githugs search";
  document.body.classList.toggle("searched", Boolean(query));
  document.getElementById("results").hidden = !query;
  searchBox.value = query;

  if (query) {
    restartSearch();
  } else {
    searchBox.focus();
  }
}

// Tells count.js that someone searched and never what for
function openPage() {
  showPage();
  if (query) {
    document.dispatchEvent(new CustomEvent("count", { detail: "web search" }));
  }
}

// Changes the address without a reload
function goTo(address) {
  history.pushState(null, "", address);
  openPage();
  scrollTo(0, 0);
}

// ==================== START ====================

document.getElementById("search").addEventListener("submit", (event) => {
  event.preventDefault();

  const q = searchBox.value.trim();
  if (q) {
    searchBox.blur();
    goTo(`/?${new URLSearchParams({ q })}`);
  }
});

document.getElementById("home").addEventListener("click", (event) => {
  // Let people open it in a new tab if they want to
  if (event.metaKey || event.ctrlKey || event.shiftKey) {
    return;
  }
  event.preventDefault();
  goTo("/");
});

moreButton.addEventListener("click", () => {
  page += 1;
  search();
});

// A new tab if you picked that
resultList.addEventListener("click", ({ target }) => {
  const link = target.closest("a");
  if (link) {
    link.target = readSetting("tabs", false) ? "_blank" : "";
  }
});

window.addEventListener("popstate", showPage);
openPage();
