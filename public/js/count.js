// GITHUGS COUNTS
// Made by githugs
//
// Counts visits and taps and never who made them. ?me=1 at the end of any page leaves you out and ?me=0 puts you back
//
// DECLARATIONS
// LEAVING YOURSELF OUT
// NAMES
// COUNTING
// START

// The braces keep these names out of my other files
{
  // ==================== DECLARATIONS ====================

  const COUNTS = "https://counts.githugs.workers.dev/";
  const NOT_COUNTED = "not-counted";
  const MY_SITES = /^(www\.)?(githugs\.(dev|xyz)|(blog|webring)\.githugs\.dev|webring\.githugs\.online|kirethe\.dev|aslightlybetterpod\.com|isitcyberpunk\.com)$/;

  const options = new URLSearchParams(location.search);

  // ==================== LEAVING YOURSELF OUT ====================

  const isLeftOut = () => {
    try {
      if (options.get("me") === "1") localStorage.setItem(NOT_COUNTED, "1");
      if (options.get("me") === "0") localStorage.removeItem(NOT_COUNTED);
      return Boolean(localStorage.getItem(NOT_COUNTED));
    } catch {
      return false;
    }
  };

  // ==================== NAMES ====================

  // Just the site they came from and never the full address
  const getSource = () => {
    try {
      return new URL(document.referrer).hostname;
    } catch {
      return options.get("utm_source") || "";
    }
  };

  const getLinkName = ({ protocol, host, pathname }) => {
    if (protocol === "mailto:") return "email";

    const isMine = host === location.host;
    const isWebsite = protocol === "https:" || protocol === "http:";
    if (isMine || !isWebsite) return "";
    return host.replace(/^www\./, "") + pathname.replace(/\/$/, "");
  };

  // The name I picked in data-hit wins
  const getName = (element) => {
    if (element.dataset.hit) return element.dataset.hit;
    if (element.tagName === "BUTTON") return element.getAttribute("aria-label") || element.textContent;
    return getLinkName(element);
  };

  // ==================== COUNTING ====================

  // The page works without this so it's fine if it fails
  const send = (name = "") => {
    fetch(COUNTS, {
      method: "POST",
      keepalive: true,
      referrerPolicy: "no-referrer",
      body: JSON.stringify({ page: location.pathname, name, from: getSource() }),
    }).catch(() => {});
  };

  const countTap = ({ target }) => {
    const element = target.closest?.("a[href], button");
    if (!element || element.closest("[data-private]")) return;

    const name = getName(element).replace(/\s+/g, " ").trim();
    if (name) send(name);
  };

  // ==================== START ====================

  if (MY_SITES.test(location.hostname) && !isLeftOut()) {
    document.addEventListener("click", countTap, true);
    document.addEventListener("count", ({ detail }) => send(detail)); // For things that aren't a tap
    send();
  }
}
