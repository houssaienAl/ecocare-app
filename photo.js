// EcoCare: find a medicine from a photo of its box. Needs app.js loaded first.
// The text is read on the device by Tesseract.js (Apache-2.0); the photo is never sent or stored.
// Check the matching against every French product name: node photo.js
// ponytail: the reader comes from the jsDelivr CDN on first use, so photos need the internet; copy its files next to the app to make this work offline.
const OCR_URL = "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js";
// zxing-wasm (MIT) reads the square DataMatrix and the bar code on the box; tried before the text, because a code names the exact box.
const BARCODE_URL = "https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/iife/reader/index.js";

// The CIP13 code in what a barcode says: GS1 DataMatrix "01" + GTIN (0 + CIP13), or a plain 13-digit bar code. null unless its check digit is right.
function cipIn(text) {
  const code = text.match(/01(03400\d{9})/)?.[1].slice(1) ?? text.match(/^\D*(3400\d{9})\D*$/)?.[1];
  if (!code) return null;
  const sum = [...code.slice(0, 12)].reduce((s, d, i) => s + d * (i % 2 ? 3 : 1), 0);
  return (10 - sum % 10) % 10 === +code[12] ? code : null;
}

const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// words of our medicine names that say nothing about which medicine it is, or that are common ingredients on any box
const GENERIC = new Set(["powder", "inhaler", "propellant", "pressurised", "metered", "acting", "agonists", "france", "filled", "sterile", "ampoule", "solution", "saline", "sodium", "potassium", "chloride", "glucose", "sulfate", "hospital",
  "inhalateur", "poudre", "brumisation", "propulseur", "aerosol", "doseur", "pressurise", "mimetiques", "courte", "action", "entiere", "flacon", "rempli", "medicament", "sterile", "chlorure", "serum", "physiologique", "hopital", "levodopa",
  // ingredients printed on many boxes that are not the medicine itself
  "lactose", "saccharose", "sorbitol", "mannitol", "maltitol", "xylitol", "fructose", "dextrose", "glycerol", "ethanol", "aspartam", "sucralose", "amidon", "gelatine", "cellulose", "povidone", "polysorbate",
  "stearate", "magnesium", "calcium", "silice", "titane", "lecithine", "citrique", "ascorbique", "benzylique", "parahydroxybenzoate", "methyle", "propyle", "vanilline", "menthol", "carbonate", "bicarbonate", "phosphate", "citrate"]);

// [{ word, label }]: every name a box can carry: our medicines in both languages, then the brands and substances sold in France (names.js)
// `ours`: our own medicines, where one misread letter is accepted. The French list is matched exactly: too many ordinary words are one letter from a brand.
function vocabulary(entries, translate, frNames) {
  const words = new Map();
  for (const name of entries.flatMap(d => [d.name, translate(d.name) || ""]))
    for (const label of name.match(/[A-Za-zÀ-ÿ]{6,}/g) || []) if (!GENERIC.has(plain(label))) words.set(plain(label), { label, ours: true });
  for (const [word, label] of frNames) if (word.length >= 6 && !words.has(word) && !GENERIC.has(word)) words.set(word, { label });
  return [...words].map(([word, v]) => ({ word, ...v }));
}
// same word, or one letter misread in a word of 9 letters or more. Two would already mix up lansoprazole and pantoprazole.
function near(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 9) return false; // 8 letters would read HEPATINE as Héparine
  let i = 0, j = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
}
// labels of the medicines named in a text, in reading order
function medicinesIn(text, vocab) {
  const tokens = (plain(text).match(/[a-z0-9]+/g) || []).flatMap(w =>
    [...(w.match(/[a-z]{6,}/g) || []), ...(/\d/.test(w) ? [w.replace(/0/g, "o").replace(/1/g, "l").replace(/5/g, "s")] : [])]);
  // an exact word, or else the only word one letter away; two candidates means we would be guessing
  const pick = w => { const exact = vocab.find(v => v.word === w); if (exact) return [exact.label]; const close = vocab.filter(v => v.ours && near(v.word, w)); return close.length === 1 ? [close[0].label] : []; };
  return [...new Set(tokens.flatMap(pick))];
}

if (typeof document !== "undefined") {
  let reader = null, codeReader = null, codeList = null; // loaded once, kept for the next photo
  const status = text => { $("photoMsg").textContent = text; $("photoMsg").hidden = !text; };
  const script = url => new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = url; s.crossOrigin = "anonymous"; s.onload = ok; s.onerror = () => no(new Error(url));
    document.head.append(s);
  });
  const loadCodeReader = () => codeReader ??= script(BARCODE_URL).catch(e => { codeReader = null; throw e; });
  const loadCodes = () => codeList ??= fetch("codes.json").then(r => { if (!r.ok) throw new Error("codes"); return r.json(); }).catch(e => { codeList = null; throw e; });
  // the medicine of a box code in the photo: { product } when found, { unknown: code } when the code is not in the official list, null when no code
  async function boxCode(file) {
    let results;
    try { await loadCodeReader(); results = await ZXingWASM.readBarcodes(file, { formats: ["DataMatrix", "EAN13"], tryHarder: true }); } catch { return null; }
    const code = results.map(r => cipIn(r.text)).find(Boolean);
    if (!code) return null;
    const list = await loadCodes();
    return code in list.codes ? { product: list.products[list.codes[code]], code } : { unknown: code };
  }
  const loadReader = () => reader ??= script(OCR_URL).then(() => Tesseract.createWorker("fra"))
    .then(async w => { await w.setParameters({ tessedit_pageseg_mode: "11" }); return w; }) // 11: words scattered on a box, not a page
    .catch(e => { reader = null; throw e; });

  // Tried in this order until a name is found: [long side in pixels, degrees, dark text only].
  // Small pictures read large letters best (57 of 64 test boxes at 400 px) and are fast; 1600 px is for small print. Then sideways, tilted and upside-down boxes.
  const TRIES = [[400, 0], [1600, 0], [800, 0], [600, 0, true], [600, 90], [600, 270], [600, -20], [600, 20], [600, 180], [1600, 90], [1600, 270], [1600, -20], [1600, 20]];
  // the photo resized and turned by `deg`
  function draw(bitmap, size, deg, dark) {
    const k = size / Math.max(bitmap.width, bitmap.height), w = bitmap.width * k, h = bitmap.height * k;
    const a = deg * Math.PI / 180, cos = Math.abs(Math.cos(a)), sin = Math.abs(Math.sin(a));
    const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: !!dark });
    c.width = w * cos + h * sin; c.height = w * sin + h * cos;
    x.imageSmoothingQuality = "high"; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    x.translate(c.width / 2, c.height / 2); x.rotate(a);
    x.drawImage(bitmap, -w / 2, -h / 2, w, h);
    if (dark) {
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = Math.min(p[i], p[i + 1], p[i + 2]);
      x.putImageData(d, 0, 0);
    }
    return c;
  }
  async function readPhoto(file) {
    $("sugg").hidden = true; $("photoBtn").disabled = true;
    status(t("Reading the photo… The first time can take a little longer."));
    try {
      let bitmap;
      try { bitmap = await createImageBitmap(file); } catch { return status(t("This file can't be opened as a picture. Try a JPG or PNG photo.")); }
      const box = await boxCode(file).catch(() => null);
      if (box?.product) {
        suggest([], [box.product]);
        $("sugg").insertAdjacentHTML("afterbegin", `<li class="read"><p>${esc(t("Box code {0}: {1}. Check that the comparison matches the strength of your box, then choose.", box.code, box.product[1]))}</p></li>`);
        return status("");
      }
      if (box?.unknown) status(t("Box code {0} is not in the official French list. Reading the name instead…", box.unknown));
      let worker;
      try { worker = await loadReader(); } catch { return status(t("The photo reader couldn't be loaded. Check your internet connection, or type the name.")); }
      const vocab = vocabulary(ALL.filter(d => !TECHNICAL.includes(d.cat)), toFrench, FR_NAMES);
      let names = [];
      for (const [size, deg, dark] of TRIES) {
        names = medicinesIn((await worker.recognize(draw(bitmap, size, deg, dark))).data.text, vocab);
        if (names.length) break;
      }
      if (!names.length) return status(t("No known medicine found on this photo. Take it closer with the name flat and well lit, or type the name. It may also be a medicine we have no data for yet."));
      $("find").value = names[0];
      suggest(names);
      $("sugg").insertAdjacentHTML("afterbegin", `<li class="read"><p>${esc(t("Read on the photo: {0}. Check that the name, form and strength match your box, then choose.", names.join(", ")))}</p></li>`);
      status("");
    } catch { status(t("The photo couldn't be read. Try again, or type the name.")); }
    finally { $("photoBtn").disabled = false; }
  }
  $("photoBtn").onclick = () => $("photo").click();
  $("photo").onchange = () => { const f = $("photo").files[0]; $("photo").value = ""; if (f) readPhoto(f); };
  $("find").addEventListener("input", () => status(""));
  $("sugg").addEventListener("click", () => status(""));
  $("lang").addEventListener("click", () => status(""));
}

if (typeof require !== "undefined" && require.main === module) {
  const fs = require("node:fs"), assert = require("node:assert");
  const load = (...files) => new Function(files.map(f => fs.readFileSync(__dirname + "/" + f, "utf8").replace(/\nif \(typeof require[\s\S]*$/, "")).join("\n") + ";return { DATA, toFrench, FR_NAMES, FR_PRODUCTS }")();
  const { DATA, toFrench, FR_NAMES, FR_PRODUCTS } = load("data.js", "fr.js", "names.js");
  const vocab = vocabulary(DATA.filter(d => !["Packaging factors", "Active ingredient production", "Prescription example"].includes(d.cat)), toFrench, FR_NAMES);
  const read = text => medicinesIn(text, vocab);
  assert.deepEqual(read("D0LIPRANE® 1000 mg\nParacétamol"), ["DOLIPRANE", "Paracétamol"]);
  assert.deepEqual(read("Levetiracetan ARROW 500mg"), ["Lévétiracétam", "ARROW"].filter(l => vocab.some(v => v.label === l)));
  assert.deepEqual(read("Boîte de 8 comprimés, glucose, sodium"), []);
  // box codes: GS1 DataMatrix with expiry, lot and serial; plain bar code; wrong check digit
  assert.equal(cipIn("]d2010340093595583817281231" + "10AB12\u001d21XYZ"), "3400935955838");
  assert.equal(cipIn("\u001d01034009359558381728123110AB12"), "3400935955838");
  assert.equal(cipIn("3400935955838"), "3400935955838");
  assert.equal(cipIn("3400935955839"), null);
  assert.equal(cipIn("4006381333931"), null);
  // Every French product name, read as if it were a photo: each word recognised must belong to that product, never to another medicine.
  const raw = f => new TextDecoder("windows-1252").decode(fs.readFileSync(__dirname + "/raw/" + f)).split(/\r?\n/).filter(Boolean).map(l => l.split("\t"));
  if (fs.existsSync(__dirname + "/raw/CIS_bdpm.txt")) {
    const subs = new Map();
    for (const [cis, , , name] of raw("CIS_COMPO_bdpm.txt")) subs.set(cis, (subs.get(cis) || "") + " " + plain(name));
    const versions = new Map(FR_NAMES.map(([w, , ids]) => [w, ids.map(i => plain(FR_PRODUCTS[i][0]))]));
    const words = s => new Set(s.match(/[a-z]{6,}/g) || []);
    let n = 0, hits = 0; const wrong = [];
    for (const [cis, name, , , , , state] of raw("CIS_bdpm.txt")) {
      if (state !== "Commercialisée") continue;
      n++;
      const own = (subs.get(cis) || "") + " " + plain(name), ownWords = words(own);
      for (const label of read(name)) {
        hits++;
        const w = plain(label), same = own.includes(w.slice(0, 7)) || (versions.get(w) || []).some(v => [...words(v)].some(x => ownWords.has(x)));
        if (!same) wrong.push(`${name} -> ${label}`);
      }
    }
    console.log(`${n} French products: ${hits} names recognised, ${wrong.length} wrong`);
    if (process.env.SHOW) console.log([...new Set(wrong.map(x => x.replace(/^\S+ (\S+ )?/, "").replace(/[^>]*-> /, (m) => m)))].join("\n"));
    assert.deepEqual(wrong.slice(0, 20), []);
  }
  console.log("OK");
}
