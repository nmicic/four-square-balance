"use strict";

// A path identifies an occurrence. Equal roots in separate branches are
// separate terms and must stay separately expandable.
window.splitsView = (() => {
  const cases = [
    ["5463", "Split twice", "Split 1,412⁴ in the first equation. Four terms become seven."],
    ["31127", "Two choices", "Choose either set of four terms. Each set gives the entire sum on its own."],
    ["325193", "Repeated term", "Two branches end at 244,580⁴. Both copies count toward the sum."],
    ["124609", "Four branches", "Each of the four terms splits again. Expand all four to see 16 terms with just 10 different roots."],
    ["10496817", "Six levels", "Follow 10,308,681⁴ and then 2,664,444⁴. The longest path takes six splits."],
    ["422481", "A zero term", "One term is 0⁴. The three positive terms already give the full sum."]
  ];
  const fmt = n => BigInt(n).toLocaleString("en-US");
  const longNumber = n => fmt(n).replaceAll(",", ",<wbr>");
  const fourth = n => BigInt(n) ** 4n;
  const term = n => fmt(n) + "⁴";
  let start = cases[0][0], choice = "0";
  const expanded = new Set(["r"]);

  function children(n, path) {
    const alternatives = window.BRANCHES.rules[n];
    if (!alternatives) return null;
    const roots = alternatives[path === "r" ? choice : "0"];
    if (roots.length !== 4 || roots.some(x => BigInt(x) < 0n || BigInt(x) >= BigInt(n)) ||
        roots.reduce((s,x) => s + fourth(x), 0n) !== fourth(n)) {
      throw Error("Invalid fourth-power split for " + n);
    }
    return roots;
  }

  function expandAll(n, path) {
    const roots = children(n, path);
    if (!roots) return;
    expanded.add(path);
    roots.forEach((x,i) => expandAll(x, path + i));
  }

  function tree() {
    const leaves = new Map();
    let depth = 0, sum = 0n, count = 0, canExpand = false;
    function node(n, path) {
      const roots = children(n, path);
      const open = !!roots && expanded.has(path);
      if (!open) {
        count++;
        sum += fourth(n);
        leaves.set(n, (leaves.get(n) || 0n) + 1n);
        depth = Math.max(depth, path.length - 1);
        if (roots) canExpand = true;
      }
      const label = roots
        ? `<button data-split-path="${path}" data-split-root="${n}" aria-expanded="${open}"
            aria-label="${open ? "Collapse" : "Split"} ${fmt(n)} to the fourth power">
            <span aria-hidden="true">${open ? "−" : "+"}</span>${term(n)}</button>`
        : `<span class="splitEnd" title="No split in this snapshot">${term(n)}<span class="sr">, no split in this snapshot</span></span>`;
      return `<li>${label}${open ? `<ul aria-label="Four terms for ${term(n)}">${roots.map((x,i) => node(x, path + i)).join("")}</ul>` : ""}</li>`;
    }
    const html = node(start, "r");
    if (sum !== fourth(start)) throw Error("The fourth-power sum changed");
    return {html, leaves, count, sum, depth, canExpand};
  }

  function content() {
    const {html, leaves, count, sum, depth, canExpand} = tree();
    const repeat = (x,k) => (k === 1n ? "" : k + " × ") + term(x);
    const alternatives = window.BRANCHES.rules[start];
    const hint = count === 1 ? `Start by splitting ${term(start)} into four terms.`
      : start === "5463" && depth === 2 ? "Replacing 1,412⁴ adds three terms without changing the total."
      : cases.find(([n]) => n === start)[2];
    return `<div class="splitTools row">
      ${alternatives.length > 1 ?
        `<div role="group" aria-label="Alternative representations" class="switch splitChoices">
          ${alternatives.map((_,i) => `<button data-split-choice="${i}" aria-pressed="${choice === String(i)}">Choice ${i+1}</button>`).join("")}</div>`
          : `<p>${hint}</p>`}
      <div class="inline">
        <button id="splitReset" class="link" ${count === 1 ? "disabled" : ""}>Collapse all</button>
        <button id="splitAll" class="action" ${!canExpand ? "disabled" : ""}>Expand all</button>
      </div>
    </div>
    ${alternatives.length > 1 ? `<p class="intro">${hint}</p>` : ""}
    <div class="board splitBoard">
      <section class="plot">
        <div class="row"><h2>Branches of ${term(start)}</h2>
          <span class="splitKey">No split in this snapshot</span></div>
        <ul class="splitTree" aria-label="Fourth-power decomposition">${html}</ul>
      </section>
      <section class="calc">
        <div id="splitTotal" data-total="${sum}" data-terms="${count}" data-distinct="${leaves.size}" data-depth="${depth}">
          <div class="row"><h2>Sum of the leaves</h2><strong class="green">✓ Unchanged</strong></div>
          <div class="splitNumber">${term(start)} = <strong>${longNumber(sum)}</strong></div>
          <div class="splitFacts">
            <span><b>${count}</b> ${count === 1 ? "term" : "terms"}</span>
            <span><b>${leaves.size}</b> distinct</span>
            <span><b>${depth}</b> ${depth === 1 ? "level" : "levels"}</span>
          </div>
        </div>
        <p>Count each end of a branch once. Each split adds three terms.</p>
        <div class="splitEquation">${Array.from(leaves, ([n,k]) => `<span>${repeat(n,k)}</span>`).join(" + ")}</div>
        <details id="splitValues"><summary>Check the addition</summary>
          ${Array.from(leaves, ([n,k]) => `<div class="splitValue">${repeat(n,k)} = ${longNumber(k * fourth(n))}</div>`).join("")}
          <div class="splitValue green">Total = ${longNumber(sum)}</div>
        </details>
      </section>
    </div>`;
  }

  function update(focus) {
    const root = document.getElementById("splits");
    const valuesOpen = root.querySelector("#splitValues").open;
    root.querySelector("#splitContent").innerHTML = content();
    root.querySelector("#splitValues").open = valuesOpen;
    const total = root.querySelector("#splitTotal").dataset;
    root.querySelector("#splitStatus").textContent =
      `${total.terms} terms with ${total.distinct} distinct roots. Sum unchanged at ${fmt(total.total)}.`;
    if (focus) root.querySelector(focus)?.focus({preventScroll:true});
  }

  document.addEventListener("change", event => {
    if (!event.target.matches("#splits #splitExample")) return;
    start = event.target.value;
    choice = "0";
    expanded.clear();
    expanded.add("r");
    update();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("#splits #splitContent button");
    if (!button || button.disabled) return;
    const {splitPath:path, splitChoice:option} = button.dataset;
    if (path) {
      if (expanded.has(path)) expanded.delete(path);
      else expanded.add(path);
      update(`[data-split-path="${path}"]`);
    } else if (option !== undefined) {
      choice = option;
      expanded.clear();
      expanded.add("r");
      update(`[data-split-choice="${choice}"]`);
    } else {
      expanded.clear();
      if (button.id === "splitAll") expandAll(start, "r");
      update(button.id === "splitAll" ? "#splitReset" : "#splitAll");
    }
  });

  return function splitsView() {
    return `<section id="splits">
      <div class="title">
        <h1>Split a fourth power</h1>
        <label class="inline">Example <select id="splitExample">
          ${cases.map(([n,name]) => `<option value="${n}" ${n === start ? "selected" : ""}>${term(n)} · ${name}</option>`).join("")}
        </select></label>
      </div>
      <p class="intro">Select <b>+</b> to replace one term with four smaller fourth powers. Select <b>−</b> to put it back.</p>
      <div id="splitContent">${content()}</div>
      <div id="splitStatus" class="sr" role="status"></div>
      <p class="splitCaution">The record question uses exactly four terms. Further splits preserve the sum but cannot tell us the smallest possible maximum or whether a record was delayed or skipped.</p>
      <div class="context"><button class="link" data-view="bands">← Blocked powers</button>
        <a href="https://github.com/nmicic/quartic-414-search/tree/v1.0.0/research/catalog-nesting" target="_blank" rel="noopener">Positive fourth-power nesting study ↗</a></div>
    </section>`;
  };
})();
