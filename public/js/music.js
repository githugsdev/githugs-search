// GITHUGS SEARCH MUSIC
// Made by githugs
//
// A little radio that keeps playing while you search. The stations are in stations.js
//
// STATIONS
// PLAYER
// LITTLE WINDOW
// START

const player = document.getElementById("player");
const musicButton = document.getElementById("music");
const playButton = document.getElementById("play");
const stationPicker = document.getElementById("station");
const popOutButton = document.getElementById("pop-out");
const musicNote = document.getElementById("music-note");
const credit = document.getElementById("from");

// How big the little window starts out
const LITTLE_WINDOW = { width: 380, height: 84 };

const audio = new Audio();
let isPlaying = false;
let littleWindow;

// ==================== STATIONS ====================

const allStations = Object.values(STATIONS).flat();

function findStation(name) {
  return allStations.find((station) => station.name === name);
}

function getStation() {
  return findStation(stationPicker.value);
}

function fillStationPicker() {
  for (const [kind, stations] of Object.entries(STATIONS)) {
    const group = document.createElement("optgroup");
    group.label = kind;
    group.append(...stations.map(({ name }) => new Option(name, name)));
    stationPicker.append(group);
  }

  // A saved station might not be on the list anymore
  const lastStation = findStation(readSetting("radio", ""));
  stationPicker.value = (lastStation ?? allStations[0]).name;
}

// ==================== PLAYER ====================

function updatePlayer(status) {
  const { by, site } = getStation();

  credit.textContent = by;
  credit.href = site;
  musicNote.textContent = status;
  playButton.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  playButton
    .querySelector("use")
    .setAttribute("href", isPlaying ? "#pause" : "#play-icon");
}

// It's live radio so it lets go of the stream instead of holding its place
function stopAudio() {
  isPlaying = false;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
}

function stopMusic(status = "Paused") {
  stopAudio();
  updatePlayer(status);
}

async function startMusic() {
  stopAudio();
  isPlaying = true;
  audio.src = getStation().stream;
  updatePlayer("Tuning in");

  try {
    await audio.play();
  } catch (error) {
    // Pausing or changing stations while it's tuning in isn't a problem
    if (error.name !== "AbortError") {
      stopMusic("Not playing right now");
    }
  }
}

function togglePlaying() {
  if (isPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
}

// Leaves room for the player only when it's on the page
function updateRoom() {
  document.body.classList.toggle("has-player", !player.hidden && !littleWindow);
}

function showPlayer(isOpen) {
  if (!isOpen) {
    littleWindow?.close();
  }
  player.hidden = !isOpen;
  updateRoom();
  musicButton.setAttribute("aria-pressed", String(isOpen));
}

function togglePlayer() {
  const isOpen = player.hidden;
  showPlayer(isOpen);

  if (isOpen) {
    startMusic();
  } else {
    stopMusic();
  }
}

// ==================== LITTLE WINDOW ====================

// It stays on top of everything so you can go do other stuff. The music is still
// in this tab, so moving the player never stops it

function updatePopOutButton() {
  const label = littleWindow ? "Put it back" : "Pop it out";
  popOutButton.setAttribute("aria-label", label);
  popOutButton.title = label;
}

// The little window starts out empty, so it needs my styles and icons
function dressLittleWindow({ document: page }) {
  const styles = document.querySelector('link[rel="stylesheet"]').cloneNode();
  const icons = document.getElementById("play-icon").closest("svg");

  // It has no address of its own
  styles.href = new URL("/style.css", location.href);
  page.title = "githugs radio";
  page.documentElement.lang = "en";
  page.head.append(styles);
  page.body.className = "popped-out";
  page.body.append(icons.cloneNode(true));
}

// Keeps light, dark, and text size the same in both
function copyLook() {
  if (littleWindow) {
    const { mode, size } = document.documentElement.dataset;
    Object.assign(littleWindow.document.documentElement.dataset, {
      mode,
      size,
    });
  }
}

function putPlayerBack() {
  littleWindow = undefined;
  document.getElementById("settings").before(player);
  updateRoom();
  updatePopOutButton();
}

async function popOut() {
  littleWindow = await documentPictureInPicture.requestWindow(LITTLE_WINDOW);
  littleWindow.addEventListener("pagehide", putPlayerBack, { once: true });

  dressLittleWindow(littleWindow);
  copyLook();
  littleWindow.document.body.append(player);
  updateRoom();
  updatePopOutButton();
}

function togglePopOut() {
  if (littleWindow) {
    littleWindow.close();
  } else {
    popOut();
  }
}

// ==================== START ====================

audio.addEventListener("playing", () => updatePlayer("On air"));
audio.addEventListener("waiting", () => {
  if (isPlaying) {
    updatePlayer("Tuning in");
  }
});

musicButton.addEventListener("click", togglePlayer);
playButton.addEventListener("click", togglePlaying);

stationPicker.addEventListener("change", () => {
  saveSetting("radio", stationPicker.value);
  startMusic();
});

document.getElementById("music-off").addEventListener("click", () => {
  stopMusic();
  showPlayer(false);
  musicButton.focus();
});

// Not every browser can do this yet, so the button only shows up in the ones that can
if ("documentPictureInPicture" in window) {
  popOutButton.hidden = false;
  popOutButton.addEventListener("click", togglePopOut);
  new MutationObserver(copyLook).observe(document.documentElement, {
    attributeFilter: ["data-mode", "data-size"],
  });
  updatePopOutButton();
}

fillStationPicker();
