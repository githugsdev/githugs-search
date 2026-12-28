/*
  GITHUGS COUNTS
  Made by githugs

  Counts visits and taps on my sites. It never saves who you are.
  To leave yourself out, open any page with ?me=1 at the end. ?me=0 turns it back on
*/

(() => {
  const COUNTS = "https://counts.githugs.workers.dev/";
  const MINE = /^(www\.)?(githugs\.(dev|xyz|online)|(blog\.githugs\.dev)|webring\.githugs\.online|kirethe\.dev|aslightlybetterpod\.com|isitcyberpunk\.com)$/;
  if (!MINE.test(location.hostname)) return;

  const asked = new URLSearchParams(location.search);

  try {
    if (asked.get("me") === "1") localStorage.setItem("not-counted", "1");
    if (asked.get("me") === "0") localStorage.removeItem("not-counted");
    if (localStorage.getItem("not-counted")) return;
  } catch {}

  // Just the site they came from and never the full address
  function from() {
    try { return new URL(document.referrer).hostname; } catch { return asked.get("utm_source") || ""; }
  }

  function send(name = "") {
    fetch(COUNTS, {
      method: "POST",
      keepalive: true,
      referrerPolicy: "no-referrer",
      body: JSON.stringify({ page: location.pathname, name, from: from() }),
    }).catch(() => {});
  }

  // data-hit is a name I picked. Links to other sites use their address and buttons use their words
  function nameOf(el) {
    if (el.dataset.hit) return el.dataset.hit;
    if (el.tagName === "BUTTON") return el.getAttribute("aria-label") || el.textContent;
    if (el.protocol === "mailto:") return "email";
    if (!/^https?:$/.test(el.protocol) || el.host === location.host) return "";
    return el.host.replace(/^www\./, "") + el.pathname.replace(/\/$/, "");
  }

  document.addEventListener("click", (event) => {
    const el = event.target.closest?.("a[href], button");
    if (!el || el.closest("[data-private]")) return;
    const name = nameOf(el).replace(/\s+/g, " ").trim();
    if (name) send(name);
  }, true);

  send();
})();
