// Builds names.js, the list of medicines sold in France, from the official files of the Base de données publique des médicaments.
// Monthly update: download CIS_bdpm.txt and CIS_COMPO_bdpm.txt from https://base-donnees-publique.medicaments.gouv.fr/telechargement
// into raw/ (not published), set UPDATED below to the date shown on that page, then run: node build-names.js
// Licence Ouverte: names are copied as written; the app cites the source and this date.
const fs = require("node:fs");
const UPDATED = "2026-11-30";

const read = f => new TextDecoder("windows-1252").decode(fs.readFileSync(__dirname + "/raw/" + f)).split(/\r?\n/).filter(Boolean).map(l => l.split("\t"));
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// salt and hydrate words, so that "CHLORHYDRATE DE MORPHINE" and "MORPHINE (SULFATE DE)" are both "morphine"
const SALT = /\b(chlorhydrate|dichlorhydrate|bromhydrate|sulfate|phosphate|acetate|tartrate|bitartrate|maleate|mesilate|fumarate|citrate|succinate|lactate|nitrate|besilate|tosilate|sodique|disodique|potassique|calcique|magnesique|de|d|du|base|anhydre|\w*hydrate)\b/g;
const substance = s => plain(s).replace(/[()',]/g, " ").replace(SALT, " ").replace(/\s+/g, " ").trim();

const marketed = read("CIS_bdpm.txt").filter(r => r[6] === "Commercialisée" && !/homéo/i.test(r[5]));
const parts = new Map(); // CIS -> substances; the therapeutic fraction (FT) replaces its salt (SA) when given
for (const [cis, , , name, , , nature, link] of read("CIS_COMPO_bdpm.txt")) {
  const p = parts.get(cis) || new Map(); parts.set(cis, p);
  if (nature === "FT" || !p.has(link)) p.set(link, name.trim());
}

// search word -> { label as written, versions: substances as written -> one product }
// A brand sold with different substances (EFFERALGAN, EFFERALGAN CODEINE) keeps each version: the user picks, the app never guesses.
const keys = new Map();
const add = (word, label, subs, product) => {
  if (word.length < 5) return;
  const k = keys.get(word) || { label, versions: new Map(), alone: new Set() }; keys.set(word, k);
  if (!subs.includes(" + ")) k.alone.add(substance(subs));
  if (!k.versions.has(subs) && k.versions.size < 3) k.versions.set(subs, product);
};
const subsOf = cis => [...new Set(parts.get(cis)?.values() || [])].sort();
// Words found in the names of many different medicines ("modifiée", "hépatite", "injectable") are descriptions, not names.
const inNames = new Map(), bases = new Set();
for (const [cis, name] of marketed) {
  const text = subsOf(cis).join(" + ");
  if (subsOf(cis).length === 1) bases.add(substance(text));
  for (const w of plain(name).match(/[a-z]{5,}/g)?.slice(1) || []) (inNames.get(w) || inNames.set(w, new Set()).get(w)).add(text);
}
const descriptive = w => (inNames.get(w)?.size || 0) > 3 && !bases.has(w);
for (const [cis, name] of marketed) {
  const subs = subsOf(cis);
  if (!subs.length) continue;
  const text = subs.join(" + "), brand = name.match(/^[A-ZÀ-Ÿ][A-ZÀ-Ÿ'-]*/)?.[0];
  if (brand && !descriptive(plain(brand))) add(plain(brand), brand, text, [name, cis]);
  for (const s of subs) for (const w of substance(s).split(" ")) if (!descriptive(w)) add(w, w, text, [name, cis]);
}
// A word used alone for different substances ("acide", "sodium", "insuline") says nothing about which medicine it is.
for (const [w, k] of keys) if (k.alone.size > 1) keys.delete(w);
const products = [], index = new Map(); // each product once; words point to it
const at = (subs, [name, cis]) => index.get(cis) ?? (index.set(cis, products.length), products.push([subs, name, cis, subs.includes(" + ") ? "" : substance(subs)]), products.length - 1);
const rows = [...keys].sort().map(([w, k]) => [w, k.label, [...k.versions].map(([subs, product]) => at(subs, product))]);
fs.writeFileSync(__dirname + "/names.js", `// Medicines sold in France, from the Base de données publique des médicaments (ANSM, HAS, UNCAM), update of ${UPDATED}.
// Built by build-names.js. FR_PRODUCTS row: [active substances, product name, CIS code, base substance when there is only one]. FR_NAMES row: [search word, word as written, [product rows, one per version]].
const FR_NAMES_UPDATED = "${UPDATED}";
const FR_PRODUCTS = ${JSON.stringify(products).replace(/\],\[/g, "],\n[")};
const FR_NAMES = ${JSON.stringify(rows).replace(/\],\[/g, "],\n[")};
`);
console.log(`${marketed.length} marketed products, ${rows.length} search words, ${products.length} products kept`);
