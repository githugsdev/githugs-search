// GITHUGS SEARCH HIDDEN SITES
// Made by githugs
//
// Hides a site from your results. The list stays in your browser and never goes to my server
//
// DECLARATIONS
// HIDING
// UNDO
// SETTINGS
// START

// ==================== DECLARATIONS ====================

const results = document.getElementById("list");
const allHiddenNote = document.getElementById("all-hidden");
const undoBar = document.getElementById("undo");
const undoWords = document.getElementById("undo-words");
const undoButton = document.getElementById("undo-button");
const hiddenList = document.getElementById("hidden-list");
const noneHiddenNote = document.getElementById("none-hidden");

let hiddenSites = readHiddenSites();
let lastHidden;

// ==================== HIDING ====================

function readHiddenSites() {
  const saved = readSetting("hidden", []);
  return new Set(Array.isArray(saved) ? saved : []);
}

function getSite(url) {
  return new URL(url).hostname.replace(/^www\./, "");
}

// Hiding pinterest.com hides uk.pinterest.com too
function isHidden(site) {
  return [...hiddenSites].some(
    (hidden) => site === hidden || site.endsWith(`.${hidden}`),
  );
}

function updateResults() {
  const items = [...results.children];
  for (const item of items) {
    item.hidden = isHidden(item.dataset.site);
  }
  allHiddenNote.hidden = !items.length || items.some(({ hidden }) => !hidden);
}

function saveHiddenSites() {
  saveSetting("hidden", [...hiddenSites]);
  updateResults();
  showHiddenSites();
}

function hideSite(site) {
  hiddenSites.add(site);
  saveHiddenSites();
}

function bringBack(site) {
  hiddenSites.delete(site);
  saveHiddenSites();
}

function makeHideButton(site) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon hide-site";
  button.title = `Hide ${site}`;
  button.setAttribute("aria-label", `Hide ${site} from now on`);
  button.innerHTML = '<svg aria-hidden="true"><use href="#eye-slash"/></svg>';
  button.addEventListener("click", () => {
    hideSite(site);
    showUndo(site, button);
  });
  return button;
}

// ==================== UNDO ====================

function showUndo(site, button) {
  lastHidden = { site, button };
  undoBar.hidden = false;
  undoWords.textContent = `${site} is hidden`;
  undoButton.focus({ preventScroll: true });
}

function closeUndo() {
  undoBar.hidden = true;
  undoWords.textContent = "";
}

function undo() {
  const { site, button } = lastHidden;
  bringBack(site);
  closeUndo();
  button.focus();
}

// ==================== SETTINGS ====================

function makeHiddenSite(site) {
  const name = document.createElement("span");
  name.textContent = site;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Bring back";
  button.setAttribute("aria-label", `Bring back ${site}`);
  button.addEventListener("click", () => {
    bringBack(site);
    closeUndo();
    // The button is gone now so the keyboard goes to the next one
    (hiddenList.querySelector("button") ?? noneHiddenNote).focus();
  });

  const item = document.createElement("li");
  item.append(name, button);
  return item;
}

function showHiddenSites() {
  hiddenList.replaceChildren(...[...hiddenSites].sort().map(makeHiddenSite));
  noneHiddenNote.hidden = hiddenSites.size > 0;
}

// ==================== START ====================

undoButton.addEventListener("click", undo);
undoBar.addEventListener("focusout", closeUndo);

// A tap closes it but scrolling doesn't
document.addEventListener("pointerup", ({ target }) => {
  if (!undoBar.contains(target)) {
    closeUndo();
  }
});

// Keeps up when you hide something in another tab
addEventListener("storage", () => {
  hiddenSites = readHiddenSites();
  updateResults();
  showHiddenSites();
});

showHiddenSites();
