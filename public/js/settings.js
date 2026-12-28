// GITHUGS SEARCH SETTINGS
// Made by githugs
//
// LIGHT AND DARK
// SETTINGS BOX

// ==================== LIGHT AND DARK ====================

const modeButton = document.getElementById("mode");

function isDark() {
  return document.documentElement.dataset.mode === "dark";
}

function updateModeButton() {
  modeButton.setAttribute(
    "aria-label",
    isDark() ? "Switch to light" : "Switch to dark",
  );
  modeButton
    .querySelector("use")
    .setAttribute("href", isDark() ? "#sun" : "#moon");
}

modeButton.addEventListener("click", () => {
  saveSetting("mode", isDark() ? "light" : "dark");
  showMode();
  updateModeButton();
});

darkPreference.addEventListener("change", updateModeButton);
updateModeButton();

// ==================== SETTINGS BOX ====================

const settingsBox = document.getElementById("settings");
const choices = document.getElementById("choices");

choices.size.value = readSetting("size", "regular");
choices.safe.value = readSetting("safe", "moderate");
choices.tabs.checked = readSetting("tabs", false);

choices.addEventListener("change", ({ target }) => {
  const value = target.type === "checkbox" ? target.checked : target.value;
  saveSetting(target.name, value);

  if (target.name === "size") {
    showTextSize();
  }
  if (target.name === "safe") {
    restartSearch();
  }
});

document.getElementById("cog").addEventListener("click", () => {
  settingsBox.showModal();
});

// A click outside closes it too
settingsBox.addEventListener("click", ({ target }) => {
  if (target === settingsBox) {
    settingsBox.close();
  }
});
