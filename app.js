// EcoCare app: views, comparison, calculator, data list, import. Needs data.js and fr.js loaded first.

// ---------- language: French by default, English on request ----------
const LANG_KEY = "ecocare-lang";
let LANG = "fr";
try { if (localStorage.getItem(LANG_KEY) === "en") LANG = "en"; } catch {}
// text in the current language; {0}, {1} are replaced by the arguments. Unknown texts (a user's own data) stay as they are.
const t = (en, ...args) => String((LANG === "fr" && toFrench(en)) || (en ?? "")).replace(/\{(\d)\}/g, (_, i) => args[i]);
const nf = n => LANG === "fr" ? String(n).replace(".", ",") : String(n);

const $ = id => document.getElementById(id);
const num = el => parseFloat(el.value) || 0;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = kg => kg < 1 ? nf((kg * 1000).toFixed(kg < 0.01 ? 1 : 0)) + " gCO₂e" : nf(kg.toFixed(2)) + " kgCO₂e";
const fmtG = g => g >= 1000 ? nf(+(g / 1000).toFixed(g >= 10000 ? 0 : 1)) + " kg" : nf(+g.toFixed(g < 10 ? 2 : 0)) + " g";
// a range whose ends round to the same text shows one value
const range = (d, k = 1) => { const [lo, hi] = [fmtG(d.g[0] * k), fmtG(d.g[1] * k)]; return (d.lt ? "< " : "") + (lo === hi ? lo : lo + " – " + hi); };
const val = d => d.none ? t("No data yet") : d.g ? `${range(d)} CO₂e ${t("per")} ${t(d.unit || "dose")}` : t(d.text);
const span = g => range({ g });
// where a number comes from: a published study, an estimate, nothing, or the user's own file
const badge = d => d.user ? '<span class="pill mine">' + t("Yours") + '</span>' : d.est ? '<span class="pill est">' + t("Estimate") + '</span>' : d.none ? '<span class="pill none">' + t("Missing") + '</span>' : d.g ? '<span class="pill">' + t("Study") + '</span>' : "";
// how many times higher, as a range when either value is a range
const times = (o, base, sign = "×") => { const [a, b] = [o.g[0] / base.g[1], o.g[1] / base.g[0]].map(x => sign + nf(x.toFixed(x < 10 ? 1 : 0))); return (base.lt ? t("at least") + " " : "") + (a === b ? a : t("{0} to {1}", a, b)); };
const overlap = (a, b) => a.g[0] <= b.g[1] && b.g[0] <= a.g[1];
const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "";

// source of an entry: a published SRC key, or the fields of an imported row
function srcOf(d) {
  if (d.src && SRC[d.src]) { const [name, title, url, year, scope, country] = SRC[d.src]; return { name, title, url, year, scope, country }; }
  return { name: d.srcName || t("Your data"), title: "", url: safeUrl(d.srcUrl), year: d.year, scope: d.scope, country: d.country };
}
const srcLink = d => { const s = srcOf(d); return s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>` : esc(s.name); };

// ---------- your data (kept in this browser) ----------
const KEY = "ecocare-user-data-v1";
let mine = [];
try { mine = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
const saveMine = () => { try { localStorage.setItem(KEY, JSON.stringify(mine)); return true; } catch { return false; } };
let ALL = [];
const rebuild = () => { ALL = [...DATA, ...mine]; };

// ---------- views ----------
const VIEWS = ["compare", "week", "calc", "data", "about"];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "compare";
  VIEWS.forEach(id => $(id).hidden = id !== v);
  $("hero").hidden = v !== "compare";
  document.querySelectorAll(".tabs a").forEach(a => a.getAttribute("href") === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

// ---------- detail sheet ----------
function openSheet(d) {
  const s = srcOf(d);
  const rows = [["Category", d.cat], ["Form", d.form], ["Route", d.route], ["Strength", d.strength], ["Footprint", val(d)],
    ["Making it", d.est && span(d.make) + " " + t("(UK model)")], ["Giving it", d.est && span(GIVE[d.give].g) + " " + t("(French values)")],
    ["Scope", d.none ? "" : d.scope || s.scope], ["Country", d.none ? "" : d.country || s.country], ["Year", d.none ? "" : d.year || s.year]].filter(r => r[1]);
  const max = d.breakdown ? Math.max(...d.breakdown.map(b => b[1])) : 0;
  $("sheetTitle").textContent = t(d.name);
  $("sheetBody").innerHTML = `
    ${badge(d)}
    <dl>${rows.map(([k, v]) => `<dt>${t(k)}</dt><dd>${esc(t(v))}</dd>`).join("")}${d.none ? "" : `<dt>${d.est ? t("Source, making it") : t("Source")}</dt><dd>${srcLink(d)}${s.title ? `<br><span class="note">${esc(s.title)}</span>` : ""}</dd>`}${d.est ? `<dt>${t("Source, giving it")}</dt><dd>${GIVE[d.give].src.map(k => srcLink({ src: k })).join(", ")}<br><span class="note">${esc(t(GIVE[d.give].text))}</span></dd>` : ""}${d.fr ? `<dt>${t("Sold in France")}</dt><dd>${t("for example")} <a href="https://base-donnees-publique.medicaments.gouv.fr/medicament/${d.fr[1]}/extrait" target="_blank" rel="noopener">${esc(d.fr[0])}</a></dd>` : ""}</dl>
    ${d.note ? `<p>${esc(t(d.note))}</p>` : ""}
    ${d.breakdown ? `<h3>${t("Life-cycle breakdown")}</h3>` + d.breakdown.map(([n, g]) =>
      `<div class="bar"><span>${esc(t(n))}</span><i style="width:${g / max * 40}%"></i><span>${g} g</span></div>`).join("") : ""}
    ${d.grp ? `<div class="row"><button id="sheetCmp">${t("Compare with similar options")}</button></div>` : ""}`;
  if (d.grp) $("sheetCmp").onclick = () => { $("grp").value = d.grp; renderCmp(); $("sheet").close(); location.hash = "compare"; };
  $("sheet").showModal();
}
$("sheetClose").onclick = () => $("sheet").close();
$("sheet").addEventListener("click", e => { if (e.target === $("sheet")) $("sheet").close(); });

// ---------- compare ----------
const custom = {}; // group → options added from the calculator
function fillGroups() {
  const cur = $("grp").value;
  $("grp").innerHTML = "";
  [...new Set(ALL.filter(d => d.grp && d.g).map(d => d.grp))].forEach(g => $("grp").add(new Option(t(g), g)));
  if (cur && [...$("grp").options].some(o => o.value === cur)) $("grp").value = cur;
}
let shown = [];
function renderCmp() {
  const grp = $("grp").value, n = Math.max(1, num($("nDoses")));
  shown = [...ALL.filter(d => d.grp === grp && d.g), ...(custom[grp] || [])];
  const unit = shown[0]?.unit || "dose";
  $("nLabel").textContent = t("Number of {0}s", t(unit));
  const mid = o => (o.g[0] + o.g[1]) / 2;
  shown.sort((a, b) => mid(a) - mid(b));
  const max = Math.max(...shown.map(o => o.g[1]), 1);
  // the answer in one plain sentence: lowest option against the highest one
  const first = shown[0], last = shown[shown.length - 1], label = o => t(o.form || o.name);
  $("answer").hidden = shown.length < 2;
  if (shown.length > 1) $("answer").innerHTML = overlap(first, last) ? `<b>${t("Ranges overlap: no clear difference")}</b>`
    : `<b>${esc(t("Lowest footprint: {0}", label(first)))}</b><span>${esc(t("{0} times less CO₂e than the option “{1}”", times(last, first, ""), label(last)))}</span>`;
  $("cmp").innerHTML = shown.map((o, i) => `<li class="opt${i ? "" : " best"}" data-i="${i}" tabindex="0">
    <div class="opt-head"><b>${esc(t(o.form || o.name))}</b><span class="opt-val">${range(o, n)}</span></div>
    <div class="note">${esc(t(o.form ? o.name : ""))}${o.route ? " · " + esc(t(o.route)) : ""} · ${range(o)} ${t("per")} ${esc(t(o.unit || "dose"))}</div>
    ${o.est ? `<div class="note">${t("Making it {0}, giving it {1}", span(o.make), span(GIVE[o.give].g))}</div>` : ""}
    <div class="meter"><i style="width:${o.g[0] / max * 100}%"></i><i class="more" style="width:${(o.g[1] - o.g[0]) / max * 100}%"></i></div>
    <div class="opt-foot"><span>${i ? (overlap(o, shown[0]) ? t("Ranges overlap: no clear difference") : t("{0} the lowest", times(o, shown[0]))) : `<span class="pill low">${t("Lowest")}</span>`}</span>
      <span>${o.calc ? `${t("Your calculation")} <button class="small quiet danger" data-rm="${custom[grp].indexOf(o)}">${t("Remove")}</button>` : badge(o) + " " + srcLink(o)}</span></div></li>`).join("");
}
$("cmp").addEventListener("click", e => {
  if (e.target.dataset.rm) { custom[$("grp").value].splice(+e.target.dataset.rm, 1); return renderCmp(); }
  if (e.target.closest("a")) return;
  const li = e.target.closest(".opt"); if (li && !shown[li.dataset.i].calc) openSheet(shown[li.dataset.i]);
});
$("cmp").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("opt")) e.target.click(); });
$("grp").onchange = $("nDoses").oninput = renderCmp;

// ---------- search: a medicine name leads to its comparison, or to its details when there is nothing to compare ----------
const TECHNICAL = ["Packaging factors", "Active ingredient production", "Prescription example"]; // for the calculator, not for this search
let found = [];
const showGroup = g => { $("grp").value = g; renderCmp(); $("sugg").hidden = true; $("cmpTop").scrollIntoView({ behavior: "smooth" }); };
const choose = x => { $("find").value = ""; $("sugg").hidden = true; $("find").blur(); x.grp ? showGroup(x.grp) : openSheet(x.d); };
function suggest(words = [$("find").value], given = []) { // photo.js passes the names it read, or the medicine of a box barcode in `given`
  const qs = words.map(w => fold(w.trim())).filter(w => w.length > 1);
  // French brands and substances (names.js) that start like the search: DOLIPRANE leads to paracetamol
  const products = [...given, ...[...new Set(qs.flatMap(q => q.length < 3 ? [] : FR_NAMES.filter(([w]) => w.startsWith(q)).slice(0, 20)).flatMap(r => r[2]))].map(i => FR_PRODUCTS[i])];
  const hit = list => fold(list.flatMap(d => [d.name, d.form, d.grp, d.fr?.[0]]).flatMap(x => x ? [x, t(x)] : []).join(" "));
  const match = (list, terms) => { const text = hit(list); return terms.some(q => text.includes(q)); };
  const groups = [...$("grp").options].map(o => ({ grp: o.value, title: o.text, list: ALL.filter(d => d.grp === o.value && d.g) }));
  const ours = terms => [...groups.filter(g => match(g.list, terms)).map(g => ({ ...g, sub: t("{0} options to compare", g.list.length) })),
    ...ALL.filter(d => !(d.grp && d.g) && !TECHNICAL.includes(d.cat) && match([d], terms)).map(d => ({ d, title: t(d.name), sub: [t(d.form), val(d)].filter(Boolean).join(" · ") }))];
  // a product with one substance that we have data for leads to that data; the others are shown as "no carbon data yet"
  const covered = p => ours([p[3], given.includes(p) && fold(p[1].match(/^[^ ,(]+/)?.[0] || "")].filter(x => x && x.length > 4)).length;
  const others = products.filter(p => !covered(p)).map(p => ({
    d: { name: p[1], none: true, fr: [p[1], p[2]], note: t("Active substance: {0}. No carbon footprint is available yet for this medicine.", p[0]) + " " + t("Source: Base de données publique des médicaments, update of {0}.", FR_NAMES_UPDATED.split("-").reverse().join("/")) },
    title: p[1], sub: p[0] + " · " + t("No carbon data yet") }));
  const seen = new Set();
  // a box code also brings its brand (VENTOLINE), for our entries named after a brand
  const brands = given.map(p => fold(p[1].match(/^[^ ,(]+/)?.[0] || "")).filter(b => b.length > 4);
  found = !qs.length && !given.length ? [] : [...ours([...qs, ...brands, ...products.map(p => p[3]).filter(Boolean)]), ...others].filter(x => !seen.has(x.grp || x.title) && seen.add(x.grp || x.title)).slice(0, 8);
  $("sugg").innerHTML = found.map((x, i) => `<li><button type="button" data-i="${i}">${esc(x.title)}<small>${esc(x.sub)}</small></button></li>`).join("")
    || `<li><p>${t("No medicine matches your search.")}</p></li>`;
  $("sugg").hidden = !qs.length && !given.length;
}
$("find").oninput = $("find").onfocus = () => suggest();
$("search").onsubmit = e => { e.preventDefault(); suggest(); found[0] ? choose(found[0]) : $("find").focus(); };
$("sugg").onclick = e => { const b = e.target.closest("button"); if (b) choose(found[b.dataset.i]); };
document.addEventListener("click", e => { if (!e.target.closest("#search")) $("sugg").hidden = true; });
$("search").addEventListener("keydown", e => { if (e.key === "Escape") $("sugg").hidden = true; });
$("chips").onclick = e => { const b = e.target.closest("button"); if (b) showGroup(b.dataset.g); };
const renderChips = () => $("chips").innerHTML = [...$("grp").options].slice(0, 4).map(o =>
  `<button type="button" data-g="${esc(o.value)}">${esc(t(ALL.find(d => d.grp === o.value).name))}</button>`).join("");

// ---------- calculator (DGE / Ecovamed method) ----------
const UNC = [0.065, 0.15, 0.25, 0.5, 1]; // uncertainty per data-quality note 1..5
const STAGES = ["Active ingredient", "Excipients", "Manufacturing", "Packaging", "Transport", "Use and end of life"];
const MONEY_FACTOR = 0.194; // kgCO2e per € (ADEME Base Empreinte, March 2025)
$("stages").innerHTML = STAGES.map((s, i) => `<div class="stage"><span>${s}</span>
  <input type="number" step="any" min="0" placeholder="0" id="st${i}" data-stage="${s}" inputmode="decimal" aria-label="${s} kgCO2e">
  <select id="sq${i}" aria-label="${s} quality">${[1, 2, 3, 4, 5].map(n => `<option${n === 3 ? " selected" : ""}>${n}</option>`).join("")}</select></div>`).join("");
const stageIdx = name => STAGES.indexOf(name);

// sum of stages; uncertainty = quadratic sum of each stage's (emission × uncertainty)
function score(stages) {
  const raw = stages.reduce((s, x) => s + x.v, 0);
  const unc = raw ? Math.sqrt(stages.reduce((s, x) => s + (x.v * x.u) ** 2, 0)) / raw : 0;
  return { raw, unc, box: raw * (1 + unc) };
}
console.assert(Math.abs(score([{ v: 3, u: 0.25 }, { v: 4, u: 0.25 }]).unc - 1.25 / 7) < 1e-9, "quadratic sum");

let current = null;
function calc() {
  const money = $("mode").value === "money";
  const stages = money ? [{ n: "Price estimate", v: num($("price")) * MONEY_FACTOR, u: 1 }]
    : STAGES.map((n, i) => ({ n, v: num($("st" + i)), u: UNC[$("sq" + i).value - 1] }));
  const { raw, unc, box } = score(stages);
  const dose = box / Math.max(1, num($("perBox"))) * num($("perDose"));
  const treat = dose * num($("perDay")) * num($("days"));
  current = dose;
  $("rBox").textContent = raw ? fmt(box) : "–";
  $("rRaw").textContent = raw ? t("{0} + {1}% uncertainty", fmt(raw), Math.round(unc * 100)) : t("Enter at least one stage");
  $("rDose").textContent = raw ? fmt(dose) : "–";
  $("rTreat").textContent = raw ? fmt(treat) : "–";
  // ponytail: ~0.14 kgCO2e/km derived from "2 puffs ≈ 2 km" (Bounoure et al.); swap for an ADEME car factor if needed
  $("rKm").textContent = treat ? t("≈ {0} km by car", nf((treat / 0.14).toFixed(1))) : "";
  const max = Math.max(...stages.map(s => s.v));
  $("breakdown").innerHTML = !money && max > 0
    ? stages.filter(s => s.v).map(s => `<div class="bar"><span>${t(s.n)}</span><i style="width:${s.v / max * 40}%"></i><span>${t("{0}%", Math.round(s.v / raw * 100))}</span></div>`).join("")
    : money ? t("No breakdown for a price-based estimate.") : t("Enter the emissions for each stage, or use the helpers.");
}
function setStages(values, quality) {
  STAGES.forEach((_, i) => { $("st" + i).value = values[i] || ""; if (quality) $("sq" + i).value = quality; });
  calc();
}
// McAlister et al. 2016: 100 mg morphine IV bag = 24 g molecule + 85 g mixing/filling/sterilisation + 95 g packaging
$("exMorph").onclick = () => {
  $("mode").value = "lca"; $("mode").onchange();
  $("name").value = t("Example: morphine 100 mg IV bag"); $("perBox").value = 1; $("perDose").value = 1; $("perDay").value = 1; $("days").value = 7;
  setStages([0.024, 0, 0.085, 0.095, 0, 0], 2);
};
$("clear").onclick = () => setStages([]);

function fillHelpers() {
  const api = $("api").selectedIndex, pack = $("pack").selectedIndex; // keep the choice when the list is rebuilt
  $("api").innerHTML = ""; $("pack").innerHTML = "";
  ALL.filter(d => d.api).forEach(d => $("api").add(new Option(`${t(d.name)} (${nf(d.api)} kg/kg)`, d.api)));
  ALL.filter(d => d.pack).forEach((d, i) => $("pack").add(new Option(t(d.name), i)));
  if (api > 0) $("api").selectedIndex = api;
  if (pack > 0) $("pack").selectedIndex = pack;
  packLabel();
}
const packLabel = () => $("packUnit").textContent = packs()[$("pack").value]?.each ? t("Number per box") : t("Grams per box");
const packs = () => ALL.filter(d => d.pack);
$("pack").onchange = packLabel;
const fill = (stage, kg) => { $("st" + stageIdx(stage)).value = +kg.toPrecision(3); calc(); };
$("apiFill").onclick = () => fill("Active ingredient", num($("apiMg")) / 1e6 * Math.max(1, num($("perBox"))) * num($("api")));
$("packFill").onclick = () => { const p = packs()[$("pack").value]; if (p) fill("Packaging", num($("packQty")) * (p.each ? 1 : 0.001) * p.pack[$("region").value]); };
$("mode").onchange = () => { $("lca").hidden = $("mode").value === "money"; $("money").hidden = !$("lca").hidden; calc(); };
document.querySelectorAll("#calc input, #calc select").forEach(i => i.addEventListener("input", calc));
$("add").onclick = () => {
  calc();
  if (!(current > 0)) return;
  const grp = $("grp").value, unit = ALL.find(d => d.grp === grp)?.unit || "dose";
  (custom[grp] ||= []).push({ name: $("name").value || t("My medicine"), form: $("name").value || t("My medicine"), g: [current * 1000, current * 1000], unit, calc: true });
  renderCmp(); location.hash = "compare";
};

// ---------- data list ----------
function fillCats() {
  const cur = $("cat").value;
  $("cat").length = 1;
  [...new Set(ALL.map(d => d.cat))].forEach(c => $("cat").add(new Option(t(c), c)));
  $("cat").value = cur;
}
let listed = [];
const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); // search ignores accents and works in both languages
function renderData() {
  const q = fold($("q").value.trim()), cat = $("cat").value;
  listed = ALL.filter(d => (!cat || d.cat === cat) && fold([d.name, d.cat, d.form, d.route, d.strength, d.note, d.fr?.[0]].flatMap(x => x ? [x, t(x)] : []).join(" ")).includes(q));
  $("count").textContent = [t("{0} of {1} entries.", listed.length, ALL.length), mine.length ? t("{0} of them yours.", mine.length) : "", listed.length ? t("Tap an entry for details.") : t("No medicine matches your search.")].filter(Boolean).join(" ");
  $("rows").innerHTML = listed.map((d, i) => `<li class="card" data-i="${i}" tabindex="0">
    <div class="tags"><span class="pill cat">${esc(t(d.cat))}</span>${badge(d)}</div>
    <b>${esc(t(d.name))}</b>
    <span class="meta">${esc([d.form, d.route, d.strength].filter(Boolean).map(x => t(x)).join(" · "))}</span>
    <span class="val">${esc(val(d))}</span>
    ${d.none ? "" : `<span class="meta">${esc(srcOf(d).name)}${srcOf(d).year && !srcOf(d).name.includes(srcOf(d).year) ? ", " + esc(srcOf(d).year) : ""}</span>`}</li>`).join("");
}
$("rows").addEventListener("click", e => { const li = e.target.closest(".card"); if (li) openSheet(listed[li.dataset.i]); });
$("rows").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("card")) e.target.click(); });
$("q").oninput = $("cat").onchange = renderData;

// ---------- import ----------
const COLS = ["name", "category", "form", "route", "strength", "value_low_g", "value_high_g", "unit", "comparison_group", "scope", "country", "year", "source_name", "source_url", "note"];

// RFC 4180-style CSV: quoted fields, doubled quotes, commas or semicolons
function parseCSV(text) {
  const sep = (text.split("\n")[0].match(/;/g) || []).length > (text.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const rest = rows.filter(r => r.some(x => x.trim()));
  if (!rest.length) return [];
  const head = rest[0].map(h => h.trim().toLowerCase());
  return rest.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
}
console.assert(JSON.stringify(parseCSV('name,note\n"A, b","say ""hi"""\n')) === JSON.stringify([{ name: "A, b", note: 'say "hi"' }]), "csv");

const numOrNull = v => v === "" || v == null ? null : Number(String(v).replace(",", "."));
function toEntry(r, line) {
  const g = r.category ?? r.cat, lo = numOrNull(r.value_low_g), hi = numOrNull(r.value_high_g ?? "");
  if (!r.name || !g) return { err: t("Line {0}: name and category are required.", line) };
  if ((lo !== null && isNaN(lo)) || (hi !== null && isNaN(hi))) return { err: t("Line {0}: value_low_g and value_high_g must be numbers.", line) };
  const low = lo ?? hi, high = hi ?? lo;
  if (low !== null && high < low) return { err: t("Line {0}: value_high_g is lower than value_low_g.", line) };
  const e = { user: true, name: r.name, cat: g };
  for (const [k, c] of [["form"], ["route"], ["strength"], ["unit"], ["grp", "comparison_group"], ["scope"], ["country"], ["year"], ["srcName", "source_name"], ["srcUrl", "source_url"], ["note"]])
    if (r[c || k]) e[k] = String(r[c || k]);
  if (low !== null) e.g = [low, high];
  return { e };
}
function importText(text, isJson) {
  let rows;
  try { rows = isJson ? JSON.parse(text) : parseCSV(text); } catch { return msg(t("This file isn't valid JSON. Check it in a JSON validator and try again."), true); }
  if (!Array.isArray(rows)) rows = [rows];
  const out = rows.map((r, i) => toEntry(r || {}, i + 2));
  const good = out.filter(o => o.e).map(o => o.e), bad = out.filter(o => o.err).map(o => o.err);
  if (!good.length) return msg(bad.length ? bad.slice(0, 5).join("\n") : t("No rows found. The first line must be the column names."), true);
  mine.push(...good);
  const kept = saveMine();
  refresh();
  msg(t("Entries added: {0}.", good.length) + (bad.length ? "\n" + t("Skipped: {0}.", bad.length) + "\n" + bad.slice(0, 5).join("\n") : "") +
    (kept ? "" : "\n" + t("This browser blocks storage, so they will be gone when you reload.")), bad.length > 0);
}
const msg = (text, err) => { $("importMsg").textContent = text; $("importMsg").className = "status" + (err ? " err" : ""); };
$("doImport").onclick = async () => {
  const f = $("file").files[0];
  if (f) { const text = await f.text(); importText(text, /\.json$/i.test(f.name) || /^\s*[[{]/.test(text)); $("file").value = ""; }
  else if ($("paste").value.trim()) { const text = $("paste").value; importText(text, /^\s*[[{]/.test(text)); $("paste").value = ""; }
  else msg(t("Choose a file or paste some rows first."), true);
};
const csvCell = v => /[",;\n]/.test(v ?? "") ? `"${String(v).replace(/"/g, '""')}"` : (v ?? "");
const template = () => COLS.join(",") + "\n" + ["Midazolam 5 mg", "Intensive care", "Ampoule", "Subcutaneous", "5 mg", "", "", "dose", "Midazolam, by route", "Cradle to grave", "France", "2026", "Hospital pharmacy", "", "Example row: replace with your values"].map(x => csvCell(t(x))).join(",");
async function copy(text, okMsg) {
  try { await navigator.clipboard.writeText(text); msg(okMsg); }
  catch { $("paste").value = text; $("paste").select(); msg(t("Copy isn't available here. The text is selected in the box above: copy it by hand.")); }
}
$("copyTpl").onclick = () => copy(template(), t("Template copied. Paste it into a spreadsheet, fill one row per medicine, and save as CSV."));
$("exportMine").onclick = () => mine.length ? copy(COLS.join(",") + "\n" + mine.map(d =>
  [d.name, d.cat, d.form, d.route, d.strength, d.g?.[0], d.g?.[1], d.unit, d.grp, d.scope, d.country, d.year, d.srcName, d.srcUrl, d.note].map(csvCell).join(",")).join("\n"),
  t("Entries copied as CSV: {0}.", mine.length)) : msg(t("You haven't added any data yet."), true);
let armed = null;
$("wipe").onclick = () => {
  if (!mine.length) return msg(t("You haven't added any data yet."), true);
  if (!armed) { $("wipe").textContent = t("Tap again to remove {0} entries", mine.length); armed = setTimeout(() => { $("wipe").textContent = t("Remove my data"); armed = null; }, 4000); return; }
  clearTimeout(armed); armed = null; $("wipe").textContent = t("Remove my data");
  mine = []; saveMine(); refresh(); msg(t("Your data was removed."));
};

// ---------- about ----------
const renderAbout = () => {
$("stats").innerHTML = [
  ["29%", "Medicines' share of the carbon footprint of healthcare facilities"],
  ["9.1 Mt", "CO₂e per year from medicines in France, the largest source in a sector that emits 8% of national emissions"],
  ["1.46 kg", "CO₂e for the median box of oral medicine in France (12,316 medicines, 2024 study)"],
  ["88%", "Share of an IV morphine bag's footprint from sterilisation and packaging, not the molecule"],
].map(([v, l]) => `<div class="stat"><b>${t(v)}</b><small>${t(l)}</small></div>`).join("");
$("cards").innerHTML = [
  ["Prefer dry oral forms", "Tablets and capsules emit 2 to 130 times less than oral solutions or injections."],
  ["Avoid pressurised inhalers", "11–28 kgCO₂e per device, against less than 1 kg for dry-powder or soft-mist inhalers."],
  ["Pick the lowest daily dose in the class", "The molecule with the lowest defined daily dose emits about 29% less than its class average."],
  ["Prefer fixed combinations", "One combined tablet emits about 27% less than the two separate ones."],
  ["Use the fewest units per dose", "Doubling the units doubles the footprint; doubling the strength raises it by only 29%."],
].map(([title, p], i) => `<div><i>${t("Principle {0}", i + 1)}</i><h3>${t(title)}</h3><p>${t(p)}</p></div>`).join("");
$("srcList").innerHTML = Object.values(SRC).map(s => `<li><a href="${s[2]}" target="_blank" rel="noopener">${s[0]}</a>: ${esc(s[1])}. <span class="note">${esc(t(s[4]))}.</span></li>`).join("");
};

// levetiracetam vial: 279.3 g to make + 254.9 to 900 g to give
console.assert(JSON.stringify(DATA.find(d => d.name === "Levetiracetam" && d.give === "vial").g.map(Math.round)) === "[534,1179]", "estimate = make + give");

// ---------- start ----------
function refresh() { rebuild(); fillGroups(); fillCats(); fillHelpers(); renderCmp(); renderChips(); renderData(); calc(); }

// Texts written in index.html: keep each English original, then show it in the current language.
const still = [];
for (const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); w.nextNode();) {
  const n = w.currentNode, en = n.nodeValue.trim().replace(/\s+/g, " ");
  if (en && !n.parentElement.closest("script, [data-keep]")) still.push(text => n.nodeValue = n.nodeValue.replace(/^(\s*)[\s\S]*?(\s*)$/, (_, a, b) => a + t(en) + b));
}
document.querySelectorAll("[placeholder], [aria-label]").forEach(el => ["placeholder", "aria-label"].forEach(a => {
  const en = el.getAttribute(a); if (en && el.id !== "paste" && !el.closest("[data-keep]")) still.push(() => el.setAttribute(a, t(en)));
}));
const EXAMPLE = "Example: morphine 100 mg IV bag";
function setLang(lang) {
  LANG = lang;
  document.documentElement.lang = lang;
  document.title = t("EcoCare Prescription Carbon");
  $("lang").textContent = lang === "fr" ? "English" : "Français";
  $("lang").lang = lang === "fr" ? "en" : "fr";
  if ([EXAMPLE, toFrench(EXAMPLE)].includes($("name").value)) $("name").value = t(EXAMPLE);
  still.forEach(f => f());
  renderAbout(); refresh();
}
$("lang").onclick = () => { setLang(LANG === "fr" ? "en" : "fr"); msg(""); try { localStorage.setItem(LANG_KEY, LANG); } catch {} };
setLang(LANG);
$("exMorph").onclick();
route();
