/*
  GITHUGS SEARCH SUPPORT
  made by githugs

  opens my ko-fi in a box so nobody has to leave the page.
  nothing loads from ko-fi until the button gets pressed
*/


const KOFI = "https://ko-fi.com/githugs/?hidefeed=true&widget=true&embed=true";

const support = document.getElementById("support");
const jar = document.getElementById("jar");

document.querySelector(".buttons .support").addEventListener("click", (event) => {
  // let people open it in a new tab if they want to
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();

  if (!jar.firstChild) {
    const frame = document.createElement("iframe");
    frame.src = KOFI;
    frame.title = "Support this project on Ko-fi";
    frame.allow = "payment";
    jar.append(frame);
  }
  support.showModal();
});

// a click outside closes it too
support.addEventListener("click", ({ target }) => {
  if (target === support) support.close();
});
