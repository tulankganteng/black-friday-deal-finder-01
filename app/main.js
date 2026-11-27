// TrueFriday router: hash routes for the list, a deal page, the price
// comparison page and the methodology page. Filter state lives in the
// page (and in the hash for the /real view), never in a server.
import { listView, dealView, compareView, howView } from "./views.js";
import { deals } from "./data.js";

const app = document.getElementById("app");

const state = { q: "", category: "All", store: "All", minPct: 0, sort: "pct", realOnly: false };

function render() {
  const hash = location.hash || "#/";
  const [path] = hash.slice(2).split("?");
  const parts = path.split("/").filter(Boolean);
  document.querySelectorAll(".topnav a").forEach((a) => a.classList.remove("active"));
  let html;
  if (parts[0] === "deal" && parts[1]) {
    html = dealView(parts[1]);
  } else if (parts[0] === "compare") {
    html = compareView();
    document.querySelector('.topnav a[href="#/compare"]')?.classList.add("active");
  } else if (parts[0] === "how") {
    html = howView();
    document.querySelector('.topnav a[href="#/how"]')?.classList.add("active");
  } else if (parts[0] === "real") {
    state.realOnly = true;
    html = listView(state);
    document.querySelector('.topnav a[href="#/real"]')?.classList.add("active");
  } else {
    if (parts.length === 0) state.realOnly = state.realOnly && false;
    html = listView(state);
    document.querySelector('.topnav a[href="#/"]')?.classList.add("active");
  }
  app.innerHTML = html;
  wire();
}

function wire() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => { state.q = q.value; render(); const nq = document.getElementById("q"); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); });
  }
  const store = document.getElementById("store");
  if (store) store.addEventListener("change", () => { state.store = store.value; render(); });
  const minpct = document.getElementById("minpct");
  if (minpct) minpct.addEventListener("change", () => { state.minPct = Number(minpct.value); render(); });
  const sort = document.getElementById("sort");
  if (sort) sort.addEventListener("change", () => { state.sort = sort.value; render(); });
  const realonly = document.getElementById("realonly");
  if (realonly) realonly.addEventListener("change", () => { state.realOnly = realonly.checked; render(); });
  document.querySelectorAll(".chip[data-cat]").forEach((chip) => {
    chip.addEventListener("click", () => { state.category = chip.dataset.cat; render(); });
  });
  const clear = document.getElementById("clear");
  if (clear) clear.addEventListener("click", () => {
    Object.assign(state, { q: "", category: "All", store: "All", minPct: 0, sort: "pct", realOnly: false });
    render();
  });
}

window.addEventListener("hashchange", render);
render();

// Sanity log for the local test: the board must never render empty.
if (deals.length < 30) console.error("TrueFriday: only " + deals.length + " deals loaded");
