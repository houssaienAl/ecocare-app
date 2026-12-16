// EcoCare estimate based on the French method (DGE / Ecovamed guide, matrix version 28/05/2025).
// Not an official score: the manufacturer's factory data is missing, so `factory` is either given with a source or reported as missing.
// All results in kgCO2e per unit (bag, ampoule, tablet...). Run the check: node model.js

const GUIDE = {
  pack: { blister: [5.8, 8.9], plastic: [4.2, 4.9], vial: [7.1, 10.1], ampoule: [5.0, 6.0] }, // kg/kg, [Europe, outside Europe], Table 5
  carton: 1.16,                 // corrugated cardboard, kg/kg, Table 5
  give: { oral: 0, injection: 0.4, prefilled: 0.3, infusion: 0.9, infusionPharmacy: 2.0 }, // per administration, section 6.2
  inbound: 0.095,               // transport of packaging and excipients to the factory, kg/kg
  storagePerBox: 0.026,         // warehouse, section 5.2 (the matrix sets pharmacy storage to 0 for hospital-only medicines)
  ingredientEnd: 2.5,           // ingredients released as CO2, kg/kg (68.2 % carbon)
  end: { pvc: 1.28, plastic: 2.01, glass: 0.13, carton: 0.33 }, // end of life, kg/kg, Table 7
  loss: { api: 0.05, primary: 0.05, outer: 0.02, site: 0.05 },  // default loss rates in the matrix
};

// m = { apiKg, apiFactor, primary: [{ g, factor, end }], outer: [{ g, factor, end }], give, perBox, factory (kg or null) }
function estimate(m) {
  const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
  const kg = x => x.g / 1000;
  const api = m.apiKg * m.apiFactor / (1 - GUIDE.loss.api);
  const pack = sum(m.primary, x => kg(x) * x.factor) / (1 - GUIDE.loss.primary)
    + sum(m.outer, x => kg(x) * x.factor) / (1 - GUIDE.loss.outer)
    + sum([...m.primary, ...m.outer], kg) * GUIDE.inbound;
  const end = m.apiKg * GUIDE.ingredientEnd + sum([...m.primary, ...m.outer], x => kg(x) * GUIDE.end[x.end]);
  const stages = { api, pack, factory: m.factory ?? null, storage: GUIDE.storagePerBox / m.perBox, give: GUIDE.give[m.give], end };
  const gate = api + pack + (m.factory ?? 0);
  return { stages, gate, total: gate + stages.storage + stages.give + end, missing: m.factory == null ? ["factory"] : [] };
}
// ponytail: leaves out excipients, outbound transport and the surcharges the matrix adds for undocumented categories (up to +31 % on the active ingredient, +67 % on the product); add them when a record has the data.

if (typeof module !== "undefined") module.exports = { GUIDE, estimate };

if (typeof require !== "undefined" && require.main === module) {
  const assert = require("node:assert");
  const g = v => v == null ? "missing" : (v * 1000).toFixed(1) + " g";
  const bag = p => ({
    apiKg: 0.0001, apiFactor: 240, give: "infusion", perBox: 48, factory: 0.085, // McAlister 2016: 240 kg/kg, 85 g mixing, filling, sterilisation
    primary: [{ g: 16, factor: GUIDE.pack.plastic[p], end: "pvc" }, { g: 9, factor: GUIDE.pack.plastic[p], end: "plastic" }],
    outer: [{ g: 9, factor: GUIDE.carton, end: "carton" }],
  });
  const ampoule = p => ({
    apiKg: 0.00001, apiFactor: 240, give: "injection", perBox: 5, factory: null, // box of 5 is an assumption; it only affects storage
    primary: [{ g: 1.9, factor: GUIDE.pack.ampoule[p], end: "glass" }],
    outer: [{ g: 0.6, factor: GUIDE.pack.plastic[p], end: "plastic" }, { g: 1.8, factor: GUIDE.carton, end: "carton" }],
  });
  // Published packaging values from the same study: 95 g (95 % CI 82-155) for the bag, 6.9 g for the ampoule.
  for (const [name, make, published] of [["Morphine 100 mg bag", bag, 95], ["Morphine 10 mg ampoule", ampoule, 6.9]])
    for (const p of [0, 1]) {
      const r = estimate(make(p));
      console.log(`${name}, packaging made ${p ? "outside Europe" : "in Europe"}: packaging ${g(r.stages.pack)} (study ${published} g, x${(r.stages.pack * 1000 / published).toFixed(2)})`);
      console.log("   ", Object.entries(r.stages).map(([k, v]) => `${k} ${g(v)}`).join(" | "), "| to factory gate", g(r.gate), "| total", g(r.total), r.missing.length ? "| missing: " + r.missing : "");
    }
  const b = estimate(bag(0)).stages;
  assert(Math.abs(b.pack - (0.105 / 0.95 + 0.01044 / 0.98 + 0.00323)) < 1e-9, "packaging follows the matrix formula");
  assert(Math.abs(b.api - 0.024 / 0.95) < 1e-9, "active ingredient follows the matrix formula");
  assert.equal(estimate(ampoule(0)).stages.factory, null, "missing factory data stays missing, never zero");
  console.log("OK");
}
