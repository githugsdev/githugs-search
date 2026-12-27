/*
  GITHUGS SEARCH MUSIC
  made by githugs

  a little radio that keeps playing while you search

  STATIONS
  PLAYER
*/


/* ==================== STATIONS ==================== */

// a new one also has to go in the media-src line in worker.js
const STATIONS = [
  { name: "Chillsynth", site: "https://nightride.fm", stream: "https://stream.nightride.fm/chillsynth.mp3" },
  { name: "Nightride", site: "https://nightride.fm", stream: "https://stream.nightride.fm/nightride.mp3" },
  { name: "Datawave", site: "https://nightride.fm", stream: "https://stream.nightride.fm/datawave.mp3" },
  { name: "Code Radio", site: "https://coderadio.freecodecamp.org", stream: "https://coderadio-admin-v2.freecodecamp.org/listen/coderadio/radio.mp3" },
];


/* ==================== PLAYER ==================== */

const audio = new Audio();
const player = document.getElementById("player");
const musicButton = document.getElementById("music");
const playButton = document.getElementById("play");
const station = document.getElementById("station");
const musicNote = document.getElementById("music-note");

let at = read("station", 0) % STATIONS.length || 0;
let playing = false;

function drawPlayer(words = "") {
  station.textContent = STATIONS[at].name;
  station.href = STATIONS[at].site;
  musicNote.textContent = words;
  playButton.setAttribute("aria-label", playing ? "Pause" : "Play");
  playButton.querySelector("use").setAttribute("href", playing ? "#pause" : "#play-icon");
}

function play() {
  playing = true;
  audio.src = STATIONS[at].stream;
  drawPlayer("Tuning in...");
  audio.play().catch((problem) => {
    if (problem.name !== "AbortError") quiet("Can't play this one");
  });
}

// its live radio so it lets go of the stream instead of holding its place
function quiet(words = "Paused") {
  playing = false;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  drawPlayer(words);
}

function showPlayer(open) {
  player.hidden = !open;
  document.body.classList.toggle("has-player", open);
  musicButton.setAttribute("aria-pressed", String(open));
}

audio.addEventListener("playing", () => drawPlayer("On air"));
audio.addEventListener("waiting", () => playing && drawPlayer("Tuning in..."));

musicButton.addEventListener("click", () => {
  const open = player.hidden;
  showPlayer(open);
  if (open) play();
  else quiet();
});

playButton.addEventListener("click", () => (playing ? quiet() : play()));

document.getElementById("next").addEventListener("click", () => {
  at = (at + 1) % STATIONS.length;
  keep("station", at);
  play();
});

document.getElementById("music-off").addEventListener("click", () => {
  quiet();
  showPlayer(false);
  musicButton.focus();
});
