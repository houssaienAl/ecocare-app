// Builds names.js (medicines sold in France, for the search and the photo reader) and codes.json (box barcode -> medicine)
// from the official files of the Base de données publique des médicaments.
// Monthly update: download CIS_bdpm.txt, CIS_COMPO_bdpm.txt and CIS_CIP_bdpm.txt from https://base-donnees-publique.medicaments.gouv.fr/telechargement
// into raw/ (not published), set UPDATED below to the date shown on that page, then run: node build-names.js
// Licence Ouverte: names are copied as written; the app cites the source and this date.
const fs = require("node:fs");
const UPDATED = "2026-11-30";

// the files are UTF-8 or Windows-1252 depending on the file
const decode = b => { try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1252").decode(b); } };
const read = f => decode(fs.readFileSync(__dirname + "/raw/" + f)).split(/\r?\n/).filter(Boolean).map(l => l.split("\t"));
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// salt and hydrate words, so that "CHLORHYDRATE DE MORPHINE" and "MORPHINE (SULFATE DE)" are both "morphine"
const SALT = /\b(chlorhydrate|dichlorhydrate|bromhydrate|chlorure|bromure|iodure|hemisuccinate|sulfate|phosphate|acetate|tartrate|bitartrate|maleate|mesilate|fumarate|citrate|succinate|lactate|nitrate|besilate|tosilate|sodique|disodique|potassique|calcique|magnesique|de|d|du|base|anhydre|\w*hydrate)\b/g;
const substance = s => plain(s).replace(/[()',]/g, " ").replace(SALT, " ").replace(/\s+/g, " ").trim();

const all = read("CIS_bdpm.txt");
const marketed = all.filter(r => r[6] === "Commercialisée" && !/homéo/i.test(r[5]));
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

// Box codes. A French box carries its CIP13 code, in the square DataMatrix (as GTIN 0 + CIP13) and on older boxes as a bar code.
// Product rows have the shape of FR_PRODUCTS in names.js. Every presentation is kept (except homeopathy), also those no longer sold: such boxes can still be in a cupboard. Loaded by the app on the first photo only.
const byCis = new Map(all.filter(r => !/homéo/i.test(r[5])).map(r => [r[0], r[1]])); // homeopathic products: no carbon data, very long ingredient lists
const coded = [], codeIndex = new Map(), codes = {};
for (const [cis, , , , , , cip13] of read("CIS_CIP_bdpm.txt")) {
  if (!/^\d{13}$/.test(cip13) || !byCis.has(cis)) continue;
  const subs = subsOf(cis), text = subs.join(" + ");
  if (!codeIndex.has(cis)) codeIndex.set(cis, coded.push([text, byCis.get(cis), cis, subs.length === 1 ? substance(text) : ""]) - 1);
  codes[cip13] = codeIndex.get(cis);
}
fs.writeFileSync(__dirname + "/codes.json", JSON.stringify({ updated: UPDATED, products: coded, codes }));
console.log(`${Object.keys(codes).length} box codes for ${coded.length} medicines`);
