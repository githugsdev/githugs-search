/*
  GITHUGS SEARCH LOOK
  Made by githugs

  Runs first so the page never flashes the wrong color

  SAVING
  LIGHT AND DARK
  TEXT SIZE
*/


/* ==================== SAVING ==================== */

// Everything stays in this browser
function read(name, empty) {
  try {
    return JSON.parse(localStorage.getItem(`githugs-${name}`)) ?? empty;
  } catch {
    return empty;
  }
}

function keep(name, what) {
  try {
    localStorage.setItem(`githugs-${name}`, JSON.stringify(what));
  } catch {}
}


/* ==================== LIGHT AND DARK ==================== */

const root = document.documentElement;
const deviceDark = matchMedia("(prefers-color-scheme: dark)");

// Goes with the device until you pick one
function drawMode() {
  const mode = read("mode", deviceDark.matches ? "dark" : "light");
  root.dataset.mode = mode;
  document.querySelector('meta[name="theme-color"]').content = mode === "dark" ? "#0a0a0a" : "#fff8fc";
}

deviceDark.addEventListener("change", drawMode);
drawMode();


/* ==================== TEXT SIZE ==================== */

const drawSize = () => { root.dataset.size = read("size", "regular"); };
drawSize();
