// Austin Sound Rules page: the quoted rules and a lookup form. Works without the assistant.
import { loadRules, answer } from "./rules.js";
import { clock } from "./sound-rules.js";

const $ = (s) => document.querySelector(s);
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === "text" ? (el.textContent = v) : k === "class" ? (el.className = v) : el.setAttribute(k, v);
  el.append(...kids.flat().filter((k) => k !== null && k !== undefined));
  return el;
}
const link = (src, table) => h("a", { href: table.sources[src].url, target: "_blank", rel: "noopener", text: table.sources[src].label });

async function lookup(e) {
  e?.preventDefault();
  const f = new FormData($("#lookup"));
  const q = Object.fromEntries([...f.entries()].filter(([, v]) => v !== ""));
  const r = await answer(q);
  const out = $("#result");
  if (!r.ok) { out.replaceChildren(h("p", { class: "status bad", text: r.reason })); return; }
  out.replaceChildren(
    h("div", { class: "big" }, h("span", { text: `${r.limitDbA} dBA` }), h("span", { class: "muted", text: " until " }), h("span", { text: r.endsAtText || "—" })),
    r.prohibited ? h("p", { class: "status bad", text: "No sound permit within 100 ft of residential property." }) : null,
    ...r.problems.map((p) => h("p", { class: "status bad", text: p })),
    h("p", { class: "small", text: `Measured: ${r.measuredAt}, ${r.weighting}. ${r.permitCanBeStricter}` }),
    h("ul", { class: "applied" }, r.applied.map((a) => h("li", {}, h("strong", { text: a.section + " " }), h("q", { text: a.quote }), a.note ? h("div", { class: "small muted", text: a.note }) : null, " ", h("a", { href: a.url, target: "_blank", rel: "noopener", text: "source" })))),
  );
}

async function init() {
  const t = await loadRules();
  $("#unofficial").textContent = t.unofficial;
  $("#measure").replaceChildren(h("blockquote", { text: t.measurement.quote }), h("p", { class: "small" }, `${t.measurement.section} — `, link(t.measurement.source, t), `. ${t.measurement.note}`));
  $("#rules").replaceChildren(...[...t.rules, ...t.related].map((r) => h("li", {},
    h("h3", { text: r.section + (r.limit_dba ? ` · ${r.limit_dba} dBA` : "") + (r.prohibited ? " · no permit" : "") }),
    h("blockquote", { text: r.quote }),
    r.ends ? h("p", { class: "small", text: "Ends: " + ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].map((d) => `${d} ${clock(r.ends[d])}`).join(" · ") }) : null,
    r.note ? h("p", { class: "small muted", text: r.note }) : null,
    h("p", { class: "small" }, "Source: ", link(r.source, t)))));
  $("#sources").replaceChildren(...Object.values(t.sources).map((s) => h("li", {}, h("a", { href: s.url, target: "_blank", rel: "noopener", text: s.label }))));
  $("#notmodelled").textContent = "Not covered: " + t.not_modelled.join("; ") + ".";
  $("#checked").textContent = t.checked;
  $("#lookup").addEventListener("submit", lookup);
  lookup();
}
init().catch((e) => { $("#result").textContent = "Could not load the rules table: " + e.message; });
