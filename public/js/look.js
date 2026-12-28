// GITHUGS SEARCH LOOK
// Made by githugs
//
// Runs first so the page never flashes the wrong color
//
// SAVING
// LIGHT AND DARK
// TEXT SIZE

// ==================== SAVING ====================

// Everything stays in this browser. Some browsers block storage, so both of
// these are allowed to fail
function readSetting(name, fallback) {
  try {
    return JSON.parse(localStorage.getItem(`githugs-${name}`)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveSetting(name, value) {
  try {
    localStorage.setItem(`githugs-${name}`, JSON.stringify(value));
  } catch {
    // It still changes, it just won't be remembered
  }
}

// ==================== LIGHT AND DARK ====================

const darkPreference = matchMedia("(prefers-color-scheme: dark)");

// Goes with the device until you pick one
function showMode() {
  const deviceMode = darkPreference.matches ? "dark" : "light";
  const mode = readSetting("mode", deviceMode);

  document.documentElement.dataset.mode = mode;
  document.querySelector('meta[name="theme-color"]').content =
    mode === "dark" ? "#0a0a0a" : "#fff8fc";
}

darkPreference.addEventListener("change", showMode);
showMode();

// ==================== TEXT SIZE ====================

function showTextSize() {
  document.documentElement.dataset.size = readSetting("size", "regular");
}

showTextSize();
