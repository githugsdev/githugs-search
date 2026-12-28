// GITHUGS SEARCH MUSIC
// Made by githugs
//
// A little radio that keeps playing while you search. The stations are in stations.js
//
// STATIONS
// PLAYER
// START

const player = document.getElementById("player");
const musicButton = document.getElementById("music");
const playButton = document.getElementById("play");
const stationPicker = document.getElementById("station");

const audio = new Audio();
let isPlaying = false;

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
  const credit = document.getElementById("from");

  credit.textContent = by;
  credit.href = site;
  document.getElementById("music-note").textContent = status;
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

function showPlayer(isOpen) {
  player.hidden = !isOpen;
  document.body.classList.toggle("has-player", isOpen);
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

fillStationPicker();
