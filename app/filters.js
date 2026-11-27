// FridayFilter — filtering and sorting. One job: given the deal list and
// the user's toolbar state, return the deals to show, in order.
// Nothing here touches the DOM; views.js does the rendering.

export function discountOf(deal) {
  if (deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function money(n) {
  // Round to whole cents first: (99.99 - 39.99) is 59.999... in binary,
  // and splitting dollars from cents after the fact prints "$59.100".
  const totalCents = Math.round(n * 100);
  const whole = Math.floor(totalCents / 100);
  const cents = totalCents % 100;
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return cents === 0 ? "$" + grouped : "$" + grouped + "." + String(cents).padStart(2, "0");
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  const minOff = state.minOff;
  let shown = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (minOff > 0 && discountOf(d) < minOff) return false;
    if (state.realOnly && (d.verdict === "skip" || d.verdict === "routine")) return false;
    if (q !== "") {
      const hay = (d.title + " " + d.store + " " + d.category + " " + d.why).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (state.sort === "discount") {
    shown = shown.slice().sort((a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a));
  } else if (state.sort === "saved") {
    shown = shown.slice().sort((a, b) => savedOf(b) - savedOf(a) || discountOf(b) - discountOf(a));
  } else if (state.sort === "price-asc") {
    shown = shown.slice().sort((a, b) => a.price - b.price);
  } else if (state.sort === "price-desc") {
    shown = shown.slice().sort((a, b) => b.price - a.price);
  }
  return shown;
}

export function countByVerdict(deals) {
  const counts = { "new-low": 0, strong: 0, good: 0, routine: 0, skip: 0 };
  for (const d of deals) counts[d.verdict] = (counts[d.verdict] || 0) + 1;
  return counts;
}

export function totalSavings(deals) {
  return deals.reduce((sum, d) => sum + savedOf(d), 0);
}
