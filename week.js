// EcoCare: one patient's week. Each line is a medicine, how many times a day, and from which day to which day.
// Shows the footprint per day (chart), the week total, and which medicines weigh most. Needs app.js loaded first.
const WEEK_KEY = "ecocare-week-v1", DAYS = 7;
const keyOf = d => d.name + " | " + d.form;
const choices = () => ALL.filter(d => d.g && !d.none && d.cat === "Intensive care");
const entryOf = key => ALL.find(d => keyOf(d) === key);

// Fictional patient, for the demonstration: drips and pumps the first days, then oral relays from day 4-6.
const WEEK_EXAMPLE = [
  ["Paracetamol 1 g | Solution for infusion", 4, 1, 4], ["Paracetamol 1 g | Tablet", 4, 5, 7],
  ["Propofol | Syringe pump, vial", 3, 1, 3], ["Noradrenaline | Syringe pump, ampoule", 2, 1, 4],
  ["Levetiracetam | Drip, vial to dilute", 2, 1, 3], ["Levetiracetam | Tablet", 2, 4, 7],
  ["Ciprofloxacin | Drip, ready-to-use bag", 2, 2, 5], ["Ciprofloxacin | Tablet", 2, 6, 7],
  ["Esomeprazole | Injection, vial of powder", 1, 1, 4], ["Esomeprazole | Tablet", 1, 5, 7],
  ["Enoxaparin | Prefilled syringe", 1, 1, 7],
].map(([key, perDay, from, to]) => ({ key, perDay, from, to }));

let lines;
try { lines = JSON.parse(localStorage.getItem(WEEK_KEY)); } catch {}
if (!Array.isArray(lines)) lines = WEEK_EXAMPLE.map(l => ({ ...l }));
const saveWeek = () => { try { localStorage.setItem(WEEK_KEY, JSON.stringify(lines)); } catch {} };

// totals in grams: per day [low, high], per line [low, high], and the share of giving the medicine (estimates only)
function weekTotals() {
  const days = Array.from({ length: DAYS }, () => [0, 0]), perLine = [];
  let make = 0, give = 0;
  for (const l of lines) {
    const d = entryOf(l.key), n = Math.max(0, +l.perDay || 0);
    const span = d ? Math.max(0, Math.min(DAYS, l.to) - Math.max(1, l.from) + 1) : 0;
    perLine.push(d ? [d.g[0] * n * span, d.g[1] * n * span] : [0, 0]);
    if (!d) continue;
    for (let day = Math.max(1, l.from); day <= Math.min(DAYS, l.to); day++) { days[day - 1][0] += d.g[0] * n; days[day - 1][1] += d.g[1] * n; }
    if (d.est) { make += (d.make[0] + d.make[1]) / 2 * n * span; give += (GIVE[d.give].g[0] + GIVE[d.give].g[1]) / 2 * n * span; }
  }
  const week = days.reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
  return { days, perLine, week, giveShare: make + give ? give / (make + give) : null };
}
// a clean top for the axis: 1, 2 or 5 × a power of ten
const niceMax = v => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 5, 10].map(k => k * p).find(x => x >= v); };
const dayName = i => t("Day {0}", i + 1);

function renderWeek() {
  const { days, perLine, week, giveShare } = weekTotals(), list = choices();
  $("weekStats").innerHTML = [
    [range({ g: week }), t("CO₂e over 7 days")],
    [range({ g: [week[0] / DAYS, week[1] / DAYS] }), t("CO₂e per day on average")],
    [giveShare == null ? "–" : t("{0}%", Math.round(giveShare * 100)), t("comes from giving the medicines (drips, syringes, pumps), for the estimated lines")],
  ].map(([v, l]) => `<div class="stat"><b>${esc(v).replaceAll(" ", "&nbsp;").replace("&nbsp;–&nbsp;", " – ")}</b><small>${esc(l)}</small></div>`).join("");

  // column chart: one column per day, the low value solid and the range above it lighter
  const top = niceMax(Math.max(...days.map(d => d[1]), 1)), ticks = [0, top / 2, top];
  $("dayChart").innerHTML = `<div class="axis">${ticks.slice().reverse().map(v => `<span>${esc(fmtG(v))}</span>`).join("")}</div>
    <div class="plot">${ticks.map(v => `<i class="grid" style="bottom:calc(26px + (100% - 26px) * ${v / top})"></i>`).join("")}
    ${days.map((d, i) => `<button type="button" class="col" data-day="${i}" aria-label="${esc(dayName(i) + " : " + range({ g: d }) + " CO₂e")}">
      <span class="daybar" style="height:${d[1] / top * 100}%"><i class="hi" style="flex:${d[1] - d[0]}"></i><i class="lo" style="flex:${d[0] || 0.0001}"></i></span>
      <small>${esc(t("D{0}", i + 1))}</small></button>`).join("")}</div>`;
  const show = i => { $("dayRead").textContent = `${dayName(i)} : ${range({ g: days[i] })} CO₂e`; document.querySelectorAll("#dayChart .col").forEach(c => c.classList.toggle("on", +c.dataset.day === i)); };
  document.querySelectorAll("#dayChart .col").forEach(c => ["pointerenter", "focus", "click"].forEach(ev => c.addEventListener(ev, () => show(+c.dataset.day))));
  show(days.reduce((best, d, i) => d[1] > days[best][1] ? i : best, 0)); // start on the heaviest day
  $("dayTable").innerHTML = `<tr><th>${t("Day")}</th><th>${t("Low")}</th><th>${t("High")}</th></tr>` +
    days.map((d, i) => `<tr><td>${esc(dayName(i))}</td><td>${esc(fmtG(d[0]))}</td><td>${esc(fmtG(d[1]))}</td></tr>`).join("") +
    `<tr><th>${t("Week")}</th><th>${esc(fmtG(week[0]))}</th><th>${esc(fmtG(week[1]))}</th></tr>`;

  // which medicines weigh most over the week (lines of the same medicine and form added together)
  const byMed = new Map();
  lines.forEach((l, i) => { const d = entryOf(l.key); if (!d) return; const k = t(d.name) + " · " + t(d.form), v = byMed.get(k) || [0, 0]; byMed.set(k, [v[0] + perLine[i][0], v[1] + perLine[i][1]]); });
  const meds = [...byMed].filter(([, v]) => v[1] > 0).sort((a, b) => b[1][1] - a[1][1]), mmax = Math.max(...meds.map(m => m[1][1]), 1);
  $("medChart").innerHTML = meds.map(([name, v]) => `<div class="mrow"><div><b>${esc(name)}</b><small>${esc(range({ g: v }))} CO₂e</small></div>
    <span class="hbar"><i class="lo" style="width:${v[0] / mmax * 100}%"></i><i class="hi" style="width:${(v[1] - v[0]) / mmax * 100}%"></i></span></div>`).join("")
    || `<p class="note">${t("Add a medicine to see its footprint.")}</p>`;

  // the prescription, editable
  const dayOptions = sel => Array.from({ length: DAYS }, (_, i) => `<option value="${i + 1}"${i + 1 === sel ? " selected" : ""}>${esc(t("D{0}", i + 1))}</option>`).join("");
  $("weekLines").innerHTML = lines.map((l, i) => {
    const d = entryOf(l.key), oral = d?.grp && d.route !== "Oral" && list.find(o => o.grp === d.grp && o.route === "Oral");
    const save = oral && perLine[i][1] ? [perLine[i][0] - oral.g[1] * l.perDay * Math.max(0, l.to - l.from + 1), perLine[i][1] - oral.g[0] * l.perDay * Math.max(0, l.to - l.from + 1)] : null;
    return `<li class="wline" data-i="${i}">
      <label class="stack">${t("Medicine")}<select data-f="key">${list.map(o => `<option value="${esc(keyOf(o))}"${keyOf(o) === l.key ? " selected" : ""}>${esc(t(o.name) + " · " + t(o.form))}</option>`).join("")}</select></label>
      <div class="wfields"><label>${t("Times a day")}<input type="number" min="0" max="48" step="1" inputmode="numeric" data-f="perDay" value="${esc(l.perDay)}"></label>
        <label>${t("From")}<select data-f="from">${dayOptions(l.from)}</select></label><label>${t("To")}<select data-f="to">${dayOptions(l.to)}</select></label>
        <button type="button" class="small quiet danger" data-rm="${i}" aria-label="${esc(t("Remove"))}">✕</button></div>
      ${save && save[1] > 0 ? `<button type="button" class="small oral" data-oral="${i}">${esc(t("Switch to oral: saves {0} over these days", range({ g: [Math.max(0, save[0]), save[1]] })))}</button>` : ""}
    </li>`;
  }).join("");
}

$("weekLines").addEventListener("change", e => {
  const li = e.target.closest(".wline"), f = e.target.dataset.f; if (!li || !f) return;
  const l = lines[li.dataset.i];
  l[f] = f === "key" ? e.target.value : Math.max(0, Math.round(+e.target.value) || 0);
  if (l.from > l.to) [l.from, l.to] = [l.to, l.from];
  saveWeek(); renderWeek();
});
$("weekLines").addEventListener("click", e => {
  if (e.target.dataset.rm) { lines.splice(+e.target.dataset.rm, 1); saveWeek(); renderWeek(); }
  if (e.target.dataset.oral) {
    const l = lines[+e.target.dataset.oral], d = entryOf(l.key), oral = choices().find(o => o.grp === d.grp && o.route === "Oral");
    if (oral) { l.key = keyOf(oral); saveWeek(); renderWeek(); }
  }
});
$("addLine").onclick = () => { lines.push({ key: keyOf(choices()[0]), perDay: 1, from: 1, to: DAYS }); saveWeek(); renderWeek(); };
$("resetWeek").onclick = () => { lines = WEEK_EXAMPLE.map(l => ({ ...l })); saveWeek(); renderWeek(); };
$("lang").addEventListener("click", renderWeek);

// fictional example: paracetamol 1 g drip 4×/day on days 1-4 = 4 days × 4 × 310-628 g
console.assert((() => { const keep = lines; lines = [WEEK_EXAMPLE[0]]; const w = weekTotals().week; lines = keep; return Math.round(w[0]) === 4960 && Math.round(w[1]) === 10048; })(), "week total");
renderWeek();
