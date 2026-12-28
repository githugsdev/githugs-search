/*
  GITHUGS SEARCH SETTINGS
  Made by githugs

  LIGHT AND DARK
  THE BOX
*/


/* ==================== LIGHT AND DARK ==================== */

const modeButton = document.getElementById("mode");

function drawModeButton() {
  const dark = root.dataset.mode === "dark";
  modeButton.setAttribute("aria-label", dark ? "Switch to light" : "Switch to dark");
  modeButton.querySelector("use").setAttribute("href", dark ? "#sun" : "#moon");
}

modeButton.addEventListener("click", () => {
  keep("mode", root.dataset.mode === "dark" ? "light" : "dark");
  drawMode();
  drawModeButton();
});

deviceDark.addEventListener("change", drawModeButton);
drawModeButton();


/* ==================== THE BOX ==================== */

const settings = document.getElementById("settings");
const choices = document.getElementById("choices");

choices.size.value = read("size", "regular");
choices.safe.value = read("safe", "moderate");
choices.tabs.checked = read("tabs", false);

choices.addEventListener("change", ({ target }) => {
  keep(target.name, target.type === "checkbox" ? target.checked : target.value);
  if (target.name === "size") drawSize();
  if (target.name === "safe") again();
});

document.getElementById("cog").addEventListener("click", () => settings.showModal());

// A click outside closes it too
settings.addEventListener("click", ({ target }) => {
  if (target === settings) settings.close();
});
