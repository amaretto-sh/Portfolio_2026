/* Three jobs: the CTF lock, the black fade between pages, and the CTF check.
   You should not need to edit this file to customize the site. */

const CTF_KEY = "ctf-solved";
const memory = {
  // If the browser blocks storage, pages simply stay unlocked.
  solved() { try { return localStorage.getItem(CTF_KEY) === "yes"; } catch { return true; } },
  save()   { try { localStorage.setItem(CTF_KEY, "yes"); } catch {} },
  clear()  { try { localStorage.removeItem(CTF_KEY); } catch {} },
};

/* ---------- 1. CTF lock (runs before the page is drawn) ---------- */
const root = document.documentElement;
if (new URLSearchParams(location.search).has("reset")) memory.clear();
if (root.hasAttribute("data-requires-ctf") && !memory.solved()) location.replace("ctf.html");

document.addEventListener("DOMContentLoaded", () => {
  // Visitors who have not solved the CTF (HR) get their own version of some links.
  if (!memory.solved()) {
    document.querySelectorAll("a[data-locked-href]").forEach((a) => { a.href = a.dataset.lockedHref; });
  }

  /* ---------- 2. Fade to black, then change page ---------- */
  function fadeTime() {
    const value = getComputedStyle(root).getPropertyValue("--fade-time").trim();
    const number = parseFloat(value) || 0;
    return value.endsWith("ms") ? number : number * 1000;
  }
  function goTo(url) {
    document.body.classList.add("is-leaving");
    setTimeout(() => { location.href = url; }, fadeTime());
  }
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    if (!["http:", "https:", "file:"].includes(link.protocol)) return;
    if (link.hash && link.href.split("#")[0] === location.href.split("#")[0]) return;
    event.preventDefault();
    goTo(link.href);
  });
  // Coming back with the browser's Back button: remove the black screen.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) document.body.classList.remove("is-leaving");
  });

  /* ---------- 3. CTF check ---------- */
  const form = document.querySelector("[data-flag]");
  if (!form) return;
  if (memory.solved() && localStorageWorks()) { location.replace("menu.html"); return; }
  const message = document.querySelector(".ctf-message");
  document.querySelectorAll("[data-show-flag]").forEach((el) => { el.textContent = form.dataset.flag; });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = form.querySelector("input");
    let guess = "";
    try { guess = btoa(input.value.trim().toLowerCase()); } catch {}
    if (guess === form.dataset.flag) {
      memory.save();
      message.textContent = message.dataset.success;
      setTimeout(() => goTo("menu.html"), 700);
    } else {
      message.textContent = message.dataset.error;
      input.select();
    }
  });
  function localStorageWorks() { try { localStorage.getItem(CTF_KEY); return true; } catch { return false; } }
});
