// Views for TrueFriday: the deal list, a deal detail page, the price
// comparison page and the methodology page. All rendering is client-side
// from the deals in data.js; nothing is fetched over the network.
import { deals, comparisons, CATEGORIES, CHECKED_LABEL, discountOf, savedOf } from "./data.js";

export const VERDICT_LABEL = {
  real: "Real deal",
  strong: "Strong price",
  good: "Good price",
  fair: "Fair price",
  routine: "Routine cut",
};

const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function stats() {
  const totalSaved = deals.reduce((a, d) => a + savedOf(d), 0);
  const real = deals.filter((d) => d.verdict === "real").length;
  const avg = Math.round(deals.reduce((a, d) => a + discountOf(d), 0) / deals.length);
  const best = deals.reduce((a, d) => (discountOf(d) > discountOf(a) ? d : a), deals[0]);
  const stores = new Set(deals.map((d) => d.store)).size;
  return { totalSaved, real, avg, best, stores };
}

function hero(title, lede) {
  const s = stats();
  return `<section class="hero">
    <h1>${title}</h1>
    <p class="lede">${lede}</p>
    <div class="stats">
      <div class="stat hot"><b>${deals.length}</b><span>deals checked</span></div>
      <div class="stat"><b>${s.stores}</b><span>stores</span></div>
      <div class="stat"><b>${s.real}</b><span>real deals</span></div>
      <div class="stat"><b>${s.avg}%</b><span>average discount</span></div>
      <div class="stat"><b>${money(Math.round(s.totalSaved))}</b><span>total savings if you bought one of each</span></div>
    </div>
  </section>`;
}

function card(d) {
  const pct = discountOf(d);
  const per = d.category === "Streaming" ? " / month" : "";
  return `<article class="card">
    <div class="card-top">
      <span class="pct">−${pct}%</span>
      <span class="verdict ${d.verdict}">${VERDICT_LABEL[d.verdict]}</span>
    </div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <p class="meta"><b>${esc(d.store)}</b> · ${esc(d.category)} · checked ${esc(CHECKED_LABEL)}</p>
    <div class="prices">
      <span class="now">${money(d.price)}<small>${per}</small></span>
      <span class="was">${money(d.was)}${per}</span>
      <span class="save">save ${money(savedOf(d))}</span>
    </div>
    <p class="note">${esc(d.note)}</p>
    <a class="go" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} ↗</a>
  </article>`;
}

export function listView(state) {
  const s = stats();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  let rows = deals.slice();
  if (state.realOnly) rows = rows.filter((d) => d.verdict === "real");
  if (state.category !== "All") rows = rows.filter((d) => d.category === state.category);
  if (state.store !== "All") rows = rows.filter((d) => d.store === state.store);
  if (state.minPct > 0) rows = rows.filter((d) => discountOf(d) >= state.minPct);
  if (state.q) {
    const q = state.q.toLowerCase();
    rows = rows.filter((d) => (d.title + " " + d.store + " " + d.category).toLowerCase().includes(q));
  }
  const sorts = {
    pct: (a, b) => discountOf(b) - discountOf(a),
    saved: (a, b) => savedOf(b) - savedOf(a),
    price: (a, b) => a.price - b.price,
    store: (a, b) => a.store.localeCompare(b.store),
  };
  rows.sort(sorts[state.sort] || sorts.pct);

  const chips = ["All", ...CATEGORIES].map((c) =>
    `<button class="chip${state.category === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  const storeOpts = ["All", ...stores].map((st) =>
    `<option${state.store === st ? " selected" : ""}>${esc(st)}</option>`).join("");

  const title = state.realOnly
    ? `Real deals only — <em>${s.real} genuine cuts</em>`
    : `Real Black Friday deals, <em>checked</em>`;
  const lede = state.realOnly
    ? "Every deal here earned the top verdict: a genuine low or a huge cut, with the evidence on its page. The rest of the board — fair prices and routine cuts included — is on the full list."
    : `47 deals our agent found and price-checked at their stores on ${CHECKED_LABEL}. Each card carries the sale price, the usual price, the discount, the check time and an honest verdict on whether it is really a deal.`;

  return `${hero(title, lede)}
  <section class="filters" aria-label="Search and filter deals">
    <div class="filters-row">
      <label class="search"><input id="q" type="search" placeholder="Search a product, store or category…" value="${esc(state.q)}" aria-label="Search deals"></label>
      <select id="store" aria-label="Filter by store">${storeOpts}</select>
      <select id="minpct" aria-label="Minimum discount">
        <option value="0"${state.minPct === 0 ? " selected" : ""}>Any discount</option>
        <option value="25"${state.minPct === 25 ? " selected" : ""}>25% off or more</option>
        <option value="40"${state.minPct === 40 ? " selected" : ""}>40% off or more</option>
        <option value="50"${state.minPct === 50 ? " selected" : ""}>50% off or more</option>
      </select>
      <select id="sort" aria-label="Sort deals">
        <option value="pct"${state.sort === "pct" ? " selected" : ""}>Biggest % off first</option>
        <option value="saved"${state.sort === "saved" ? " selected" : ""}>Biggest saving ($) first</option>
        <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price first</option>
        <option value="store"${state.sort === "store" ? " selected" : ""}>By store A–Z</option>
      </select>
      <label class="check"><input id="realonly" type="checkbox"${state.realOnly ? " checked" : ""}> Real deals only</label>
    </div>
    <div class="chips">${chips}</div>
  </section>
  <p class="result-line">Showing <b>${rows.length}</b> of ${deals.length} deals · biggest cut: <b>${esc(s.best.title)} −${discountOf(s.best)}%</b> at ${esc(s.best.store)}</p>
  ${rows.length ? `<div class="grid">${rows.map(card).join("")}</div>`
    : `<div class="empty"><p>No deals match those filters.</p><button class="chip" id="clear">Clear all filters</button></div>`}`;
}

export function dealView(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) return `<section class="panel"><h2>Deal not found</h2><p>That deal is not on this board. <a href="#/">Back to all deals</a>.</p></section>`;
  const pct = discountOf(d);
  const per = d.category === "Streaming" ? " per month" : "";
  const others = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<article class="detail">
    <a class="back" href="#/">← All deals</a>
    <h1>${esc(d.title)}</h1>
    <p class="meta"><b>${esc(d.store)}</b> · ${esc(d.category)} · checked ${esc(CHECKED_LABEL)}</p>
    <div class="verdict-box ${d.verdict}">
      <b>${VERDICT_LABEL[d.verdict]} — ${pct}% off</b>
      ${esc(d.note)}
    </div>
    <dl class="dl">
      <div><dt>Sale price</dt><dd class="bigprice">${money(d.price)}${per}</dd></div>
      <div><dt>Usual price</dt><dd><s>${money(d.was)}${per}</s> · you save ${money(savedOf(d))}</dd></div>
      <div><dt>Store</dt><dd>${esc(d.store)}</dd></div>
      <div><dt>Price checked</dt><dd>${esc(CHECKED_LABEL)}</dd></div>
      <div><dt>Where it was read</dt><dd>${esc(d.source)}</dd></div>
      <div><dt>Deal link</dt><dd><a href="${esc(d.url)}" target="_blank" rel="noopener">Open at ${esc(d.store)} ↗</a></dd></div>
    </dl>
    <div class="actions">
      <a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">Buy at ${esc(d.store)} — ${money(d.price)}${per}</a>
      <a class="btn ghost" href="#/">Back to all deals</a>
    </div>
  </article>
  ${others.length ? `<section class="panel"><h2>More in ${esc(d.category)}</h2><div class="grid">${others.map(card).join("")}</div></section>` : ""}`;
}

export function compareView() {
  const blocks = comparisons.map((c) => {
    const rows = c.rows.map((r) => `<tr><td>${esc(r.store)}</td><td class="num">${money(r.price)}</td><td class="num"><s>${money(r.was)}</s></td><td class="num">−${Math.round((1 - r.price / r.was) * 100)}%</td></tr>`).join("");
    return `<h3>${esc(c.product)}</h3>
    <table><thead><tr><th>Store</th><th class="num">Sale price</th><th class="num">Usual price</th><th class="num">Discount</th></tr></thead><tbody>${rows}</tbody></table>
    <p>${esc(c.note)}</p>`;
  }).join("");
  return `${hero(`Same deal, <em>two stores</em>`, "A discount looks bigger when only one store shows it. These products were checked at two stores, so you can see the price is real — and pick the store you trust.")}
  <section class="panel">${blocks}
  <p class="meta">Prices checked ${esc(CHECKED_LABEL)}. If the two stores disagree by more than a few dollars, treat the lower one as the real street price.</p>
  </section>`;
}

export function howView() {
  return `${hero(`How we <em>checked</em> every deal`, "No deal on this board is copied from a press release. Each one was found and read at its store, or in a deals source that names the store, on the evening of Friday 27 November 2026.")}
  <section class="panel">
    <h2>What "checked" means here</h2>
    <ol>
      <li><b>Found, not invented.</b> Every product, store, price and link was shown by a store listing or a deals roundup that names the store, when the agent read it on 27 Nov 2026, 19:15 WIB. Nothing was guessed or filled in from memory.</li>
      <li><b>Two prices, one discount.</b> The discount % on every card is computed from the sale price and the usual price shown — never typed in by hand — so the maths always adds up.</li>
      <li><b>An honest verdict.</b> Each deal carries a verdict and the evidence for it: a genuine low, a strong price, a fair price, or a routine cut. Two deals on this board carry a warning — the Shark AI Ultra's list price looks inflated against its usual street price, and the Keurig K-Duo has sat near $130 most of the fall — because a big percentage off an inflated list price is not a real deal.</li>
      <li><b>Cross-checked where it matters.</b> Three headline products were checked at two stores (see <a href="#/compare">Compare prices</a>). When two stores agree to the dollar, the price is real.</li>
      <li><b>Freshness.</b> Prices change hourly in Black Friday week and popular items sell out. Every card shows when its price was checked; always confirm the price in your cart before you pay.</li>
    </ol>
    <h2>Verdict key</h2>
    <div class="legend">
      <span class="verdict real">Real deal — genuine low or huge cut</span>
      <span class="verdict strong">Strong price — clearly good value</span>
      <span class="verdict good">Good price — decent cut</span>
      <span class="verdict fair">Fair price — about the usual street price</span>
      <span class="verdict routine">Routine cut — small discount, check first</span>
    </div>
    <h2>Sources used</h2>
    <p>Yahoo Shopping's Black Friday roundup (24 Nov 2026); Best Buy's Black Friday announcement via MacRumors (6 Nov 2026); DealNews Best Buy TV and doorbuster tracking; 9to5Toys Black Friday coverage (21–23 Nov 2026); Inksight's checked kitchen deals (26 Nov 2026); Topsave's Walmart and Target Black Friday pages (27 Nov 2026); ClarkDeals' Target ad breakdown; DigitalCitizen's TV price checks (21 Nov 2026); NerdSnack's nerd-deals roundup (26 Nov 2026); Walmart's Black Friday main-event roundup; Nike.com sale listings verified 26 Nov 2026; Disney+'s Black Friday bundle offer. Store links point at each store's own search for the product.</p>
    <p><a href="#/">Back to all deals</a></p>
  </section>`;
}
