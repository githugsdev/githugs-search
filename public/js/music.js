/*
  GITHUGS SEARCH MUSIC
  made by githugs

  a little radio that keeps playing while you search. the stations are in stations.js

  PAGE
  PICKER
  PLAYER
  BUTTONS
*/


/* ==================== PAGE ==================== */

const TUBE = "https://www.youtube-nocookie.com/embed/";

const player = document.getElementById("player");
const musicButton = document.getElementById("music");
const playButton = document.getElementById("play");
const offButton = document.getElementById("music-off");
const picker = document.getElementById("station");
const musicNote = document.getElementById("music-note");
const from = document.getElementById("from");
const tubeBox = document.getElementById("tube");

const audio = new Audio();
let playing = false;


/* ==================== PICKER ==================== */

const all = Object.values(STATIONS).flat();

for (const [kind, stations] of Object.entries(STATIONS)) {
  const group = document.createElement("optgroup");
  group.label = kind;
  group.append(...stations.map(({ name }) => new Option(name, name)));
  picker.append(group);
}

picker.value = (all.find(({ name }) => name === read("radio", "")) || all[0]).name;
const picked = () => all.find(({ name }) => name === picker.value);


/* ==================== PLAYER ==================== */

function drawPlayer(words) {
  musicNote.textContent = words;
  from.textContent = picked().by;
  from.href = picked().site;
  playButton.setAttribute("aria-label", playing ? "Pause" : "Play");
  playButton.querySelector("use").setAttribute("href", playing ? "#pause" : "#play-icon");
}

function play() {
  hush();
  playing = true;
  if (picked().tube) return playTube();
  audio.src = picked().stream;
  drawPlayer("Tuning in");
  audio.play().catch((problem) => {
    if (problem.name !== "AbortError") quiet("Not playing right now");
  });
}

function playTube() {
  const frame = document.createElement("iframe");
  frame.title = picked().name;
  frame.allow = "autoplay; encrypted-media";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation allow-popups");
  frame.src = `${TUBE}${picked().tube}?autoplay=1&rel=0&playsinline=1`;
  tubeBox.replaceChildren(frame);
  tubeBox.hidden = false;
  drawPlayer("On YouTube");
}

// its live radio so it lets go of the stream instead of holding its place
function hush() {
  playing = false;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  tubeBox.replaceChildren();
  tubeBox.hidden = true;
}

function quiet(words = "Paused") {
  hush();
  drawPlayer(words);
}

function showPlayer(open) {
  player.hidden = !open;
  document.body.classList.toggle("has-player", open);
  musicButton.setAttribute("aria-pressed", String(open));
}

audio.addEventListener("playing", () => drawPlayer("On air"));
audio.addEventListener("waiting", () => playing && drawPlayer("Tuning in"));


/* ==================== BUTTONS ==================== */

musicButton.addEventListener("click", () => {
  const open = player.hidden;
  showPlayer(open);
  if (open) play();
  else quiet();
});

playButton.addEventListener("click", () => (playing ? quiet() : play()));

picker.addEventListener("change", () => {
  keep("radio", picker.value);
  play();
});

offButton.addEventListener("click", () => {
  quiet();
  showPlayer(false);
  musicButton.focus();
});
