// GITHUGS SEARCH SUPPORT
// Made by githugs
//
// Opens my Ko-fi in a box so no one has to leave the page.
// Nothing loads from Ko-fi until the button gets pressed

const KOFI = "https://ko-fi.com/githugs/?hidefeed=true&widget=true&embed=true";

const supportBox = document.getElementById("support");
const jar = document.getElementById("jar");

function makeKofiFrame() {
  const frame = document.createElement("iframe");
  frame.src = KOFI;
  frame.title = "Support me on Ko-fi";
  frame.allow = "payment";
  return frame;
}

document
  .querySelector(".buttons .support")
  .addEventListener("click", (event) => {
    // Let people open it in a new tab if they want to
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      return;
    }
    event.preventDefault();

    if (!jar.firstChild) {
      jar.append(makeKofiFrame());
    }
    supportBox.showModal();
  });

// A click outside closes it too
supportBox.addEventListener("click", ({ target }) => {
  if (target === supportBox) {
    supportBox.close();
  }
});
