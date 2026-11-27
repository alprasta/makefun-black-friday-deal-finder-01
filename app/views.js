// FridayFilter — rendering. One job: turn deals and toolbar state into
// HTML strings. All escaping happens here; filters.js decides what to show.

import { deals, VERDICTS, CATEGORIES, STORES, CHECKED_AT } from "./data.js";
import { discountOf, savedOf, money, applyFilters, countByVerdict, totalSavings } from "./filters.js";

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  );
}

function badge(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="badge ${escapeHtml(deal.verdict)}">${escapeHtml(v.label)}</span>`;
}

function card(deal) {
  const off = discountOf(deal);
  const saved = savedOf(deal);
  const linkLabel = deal.verdict === "skip" ? "See it at " + deal.store : "Get this deal at " + deal.store;
  return `<li class="card ${escapeHtml(deal.verdict)}">
  ${badge(deal)}
  <h3><a href="#/deal/${escapeHtml(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <div class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</div>
  <div class="prices">
    <span class="now">${money(deal.price)}</span>
    ${off > 0 ? `<span class="was">${money(deal.was)}</span><span class="off">${off}% off</span>` : ""}
    ${saved > 0 ? `<span class="save">Save ${money(saved)}</span>` : ""}
  </div>
  <p class="why">${escapeHtml(deal.why)}</p>
  <div class="checked">Checked ${checkedLabel(deal.checked)} · ${escapeHtml(deal.source)}</div>
  <a class="store-link${deal.verdict === "skip" ? " ghost" : ""}" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">${escapeHtml(linkLabel)} ↗</a>
</li>`;
}

function statsStrip() {
  const counts = countByVerdict(deals);
  const real = deals.filter((d) => d.verdict !== "skip" && d.verdict !== "routine");
  return `<section class="stats" aria-label="Deal summary">
  <div class="stat"><b>${deals.length}</b><span>deals checked today</span></div>
  <div class="stat"><b>${counts["new-low"]}</b><span>all-time lows</span></div>
  <div class="stat"><b>${counts.skip}</b><span>“deals” we say skip</span></div>
  <div class="stat"><b>${money(totalSavings(real))}</b><span>total savings on real deals</span></div>
</section>`;
}

function toolbar(state) {
  const categoryOptions = CATEGORIES.map(
    (c) => `<option value="${escapeHtml(c)}"${state.category === c ? " selected" : ""}>${escapeHtml(c)}</option>`,
  ).join("");
  const storeOptions = STORES.map(
    (s) => `<option value="${escapeHtml(s)}"${state.store === s ? " selected" : ""}>${escapeHtml(s)}</option>`,
  ).join("");
  const chips = CATEGORIES.map(
    (c) => `<button type="button" class="chip${state.category === c ? " on" : ""}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`,
  ).join("");
  return `<section class="toolbar" aria-label="Search and filters">
  <div class="searchrow">
    <input type="search" id="q" placeholder="Search deals — try “AirPods”, “LEGO”, “TV”…" value="${escapeHtml(state.query)}" aria-label="Search deals">
    <select id="store" aria-label="Filter by store">${storeOptions}</select>
    <select id="minoff" aria-label="Minimum discount">
      <option value="0"${state.minOff === 0 ? " selected" : ""}>Any discount</option>
      <option value="20"${state.minOff === 20 ? " selected" : ""}>20% off or more</option>
      <option value="30"${state.minOff === 30 ? " selected" : ""}>30% off or more</option>
      <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off or more</option>
      <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off or more</option>
    </select>
    <select id="sort" aria-label="Sort deals">
      <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest % off first</option>
      <option value="saved"${state.sort === "saved" ? " selected" : ""}>Biggest $ saved first</option>
      <option value="price-asc"${state.sort === "price-asc" ? " selected" : ""}>Lowest price first</option>
      <option value="price-desc"${state.sort === "price-desc" ? " selected" : ""}>Highest price first</option>
    </select>
  </div>
  <div class="chips" role="group" aria-label="Filter by category">${chips}</div>
  <div class="checkline">
    <label><input type="checkbox" id="realonly"${state.realOnly ? " checked" : ""}> Real deals only (hide skips)</label>
    <label><input type="checkbox" id="newlows"${state.verdict === "new-low" ? " checked" : ""}> All-time lows only</label>
  </div>
</section>`;
}

export function listView(state) {
  const shown = applyFilters(deals, state);
  const cards = shown.length === 0
    ? `<p class="empty">No deal matches that search. Try a different word, store, or discount — or clear the filters.</p>`
    : `<ul class="deals">${shown.map(card).join("")}</ul>`;
  const total = deals.length;
  return `${statsStrip()}
<h2 style="margin:26px 0 0">All ${total} deals — checked ${checkedLabel(CHECKED_AT)}</h2>
${toolbar(state)}
<p class="resultline">Showing <b>${shown.length}</b> of ${total} deals${state.query ? ` for “${escapeHtml(state.query)}”` : ""}. Prices move fast on Black Friday — check the price at checkout.</p>
${cards}`;
}

export function dealView(deal) {
  const off = discountOf(deal);
  const saved = savedOf(deal);
  const v = VERDICTS[deal.verdict];
  return `<a class="back" href="#/">&larr; All deals</a>
<article class="detail">
  ${badge(deal)}
  <h1>${escapeHtml(deal.title)}</h1>
  <div class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</div>
  <div class="prices">
    <span class="now">${money(deal.price)}</span>
    ${off > 0 ? `<span class="was">${money(deal.was)}</span><span class="off">${off}% off</span>` : `<span class="was">No discount — list price</span>`}
    ${saved > 0 ? `<span class="save">Save ${money(saved)}</span>` : ""}
  </div>
  <dl>
    <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
    <dt>Sale price</dt><dd>${money(deal.price)}</dd>
    <dt>Usual price</dt><dd>${money(deal.was)}</dd>
    <dt>Discount</dt><dd>${off > 0 ? off + "% off — save " + money(saved) : "None"}</dd>
    <dt>Checked</dt><dd>${checkedLabel(deal.checked)}</dd>
    <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
  </dl>
  <div class="verdict-box">
    <strong>Verdict: ${escapeHtml(v.label)}</strong> — ${escapeHtml(v.note)}
    <p>${escapeHtml(deal.why)}</p>
  </div>
  <p><a class="store-link${deal.verdict === "skip" ? " ghost" : ""}" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">${deal.verdict === "skip" ? "See it at " : "Get this deal at "}${escapeHtml(deal.store)} ↗</a></p>
  <p class="checked">Prices move fast on Black Friday. This price was read at ${checkedLabel(deal.checked)} — confirm it at checkout before you buy.</p>
</article>`;
}

export function missingView() {
  return `<a class="back" href="#/">&larr; All deals</a>
<article class="detail"><h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p></article>`;
}

export function methodView() {
  const counts = countByVerdict(deals);
  return `<article class="method">
<h1>How we check a deal</h1>
<p>Most Black Friday lists copy a store's “was” price and call it a deal. FridayFilter grades each one instead. Every deal on this page was found and checked by the agent that built this site on <strong>27 November 2026</strong>, reading the price at the named store or in a deals roundup that names the store — never from a price the store merely claims.</p>
<h2>The verdict scale</h2>
<table class="scale">
  <tr><th>Verdict</th><th>Means</th><th>On this page</th></tr>
  <tr><td><strong>NEW LOW</strong></td><td>Lowest price ever tracked for this product</td><td>${counts["new-low"]} deals</td></tr>
  <tr><td><strong>STRONG DEAL</strong></td><td>A deep, real cut — about 30% or more, or hundreds of dollars off</td><td>${counts.strong} deals</td></tr>
  <tr><td><strong>GOOD DEAL</strong></td><td>A real cut, but modest</td><td>${counts.good} deals</td></tr>
  <tr><td><strong>ROUTINE SALE</strong></td><td>A sale in name only, or a price seen all year</td><td>${counts.routine} deals</td></tr>
  <tr><td><strong>SKIP — NOT A DEAL</strong></td><td>No real cut; do not buy for the deal</td><td>${counts.skip} deals</td></tr>
</table>
<h2>What counts as evidence</h2>
<ul>
  <li><strong>Price history, not the “was” price.</strong> A $399 headphone that sold for $198 all autumn is not 57% off — unless $170 really is new. The AirPods Pro 3 fell $179 → $169 → $149 across the week; that slide is why it earns NEW LOW.</li>
  <li><strong>A cut the maker actually offers.</strong> Sony and Microsoft cut no console price this Black Friday, so the PS5 at full price is listed as SKIP, not as a deal.</li>
  <li><strong>A named source on every card.</strong> Each deal shows where its price was read and when, so you can check it yourself.</li>
</ul>
<h2>What this site does not do</h2>
<ul>
  <li>No prices are fetched live — this is a static page, so every price is the one checked on 27 November 2026 at 07:20 UTC. Always confirm at checkout.</li>
  <li>No store pays for placement here, and no link is an affiliate link.</li>
  <li>No brand, text, or image is copied from a store — the design and the verdicts are FridayFilter's own.</li>
</ul>
<p><a href="#/">&larr; Back to all deals</a></p>
</article>`;
}
