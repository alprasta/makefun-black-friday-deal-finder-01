// FridayFilter — boot and routing. One job: read the hash route, render
// the matching view, and wire the toolbar so search and filters work
// without a page reload. Hash routes: #/ (all deals), #/deal/<id>,
// #/new-lows, #/method.

import { deals } from "./data.js";
import { listView, dealView, missingView, methodView } from "./views.js";

const app = document.getElementById("app");

const state = {
  query: "",
  category: "All",
  store: "All",
  minOff: 0,
  sort: "discount",
  realOnly: false,
  verdict: "All",
};

function currentRoute() {
  const hash = window.location.hash || "#/";
  const parts = hash.slice(2).split("/");
  if (parts[0] === "deal" && parts[1]) return { name: "deal", id: decodeURIComponent(parts[1]) };
  if (parts[0] === "new-lows") return { name: "new-lows" };
  if (parts[0] === "method") return { name: "method" };
  return { name: "list" };
}

function wireToolbar() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => {
      state.query = q.value;
      render(false);
    });
  }
  const store = document.getElementById("store");
  if (store) {
    store.addEventListener("change", () => {
      state.store = store.value;
      render(false);
    });
  }
  const minoff = document.getElementById("minoff");
  if (minoff) {
    minoff.addEventListener("change", () => {
      state.minOff = Number(minoff.value);
      render(false);
    });
  }
  const sort = document.getElementById("sort");
  if (sort) {
    sort.addEventListener("change", () => {
      state.sort = sort.value;
      render(false);
    });
  }
  const realOnly = document.getElementById("realonly");
  if (realOnly) {
    realOnly.addEventListener("change", () => {
      state.realOnly = realOnly.checked;
      render(false);
    });
  }
  const newLows = document.getElementById("newlows");
  if (newLows) {
    newLows.addEventListener("change", () => {
      state.verdict = newLows.checked ? "new-low" : "All";
      render(false);
    });
  }
  for (const chip of document.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      render(false);
    });
  }
}

function render(refocusSearch) {
  const route = currentRoute();
  if (route.name === "deal") {
    const deal = deals.find((d) => d.id === route.id);
    app.innerHTML = deal ? dealView(deal) : missingView();
  } else if (route.name === "method") {
    app.innerHTML = methodView();
  } else {
    if (route.name === "new-lows") state.verdict = "new-low";
    else if (state.verdict === "new-low" && route.name === "list") state.verdict = "All";
    app.innerHTML = listView(state);
    wireToolbar();
    if (refocusSearch && state.query !== "") {
      const q = document.getElementById("q");
      if (q) {
        q.focus();
        q.setSelectionRange(q.value.length, q.value.length);
      }
    }
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", () => render(false));
render(false);
