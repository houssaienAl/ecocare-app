// EcoCare: find a medicine from a photo of its box. Needs app.js loaded first.
// The text is read on the device by Tesseract.js (Apache-2.0); the photo is never sent or stored.
// Check the matching against every French product name: node photo.js
// ponytail: the reader comes from the jsDelivr CDN on first use, so photos need the internet; copy its files next to the app to make this work offline.
const OCR_URL = "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js";

const plain = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
// words of our medicine names that say nothing about which medicine it is, or that are common ingredients on any box
const GENERIC = new Set(["powder", "inhaler", "propellant", "pressurised", "metered", "acting", "agonists", "france", "filled", "sterile", "ampoule", "solution", "saline", "sodium", "potassium", "chloride", "glucose", "sulfate", "hospital",
  "inhalateur", "poudre", "brumisation", "propulseur", "aerosol", "doseur", "pressurise", "mimetiques", "courte", "action", "entiere", "flacon", "rempli", "medicament", "sterile", "chlorure", "serum", "physiologique", "hopital", "levodopa"]);

// [{ word, label }]: every name a box can carry, in both languages, with the brands
function vocabulary(entries, brands, translate) {
  const words = new Map();
  for (const name of entries.flatMap(d => [d.name, translate(d.name) || ""]).concat(Object.values(brands).flatMap(b => b.split(" "))))
    for (const label of name.match(/[A-Za-zÀ-ÿ]{6,}/g) || []) if (!GENERIC.has(plain(label))) words.set(plain(label), label);
  return [...words].map(([word, label]) => ({ word, label }));
}
// same word, or one letter misread in a long word. Two would already mix up lansoprazole and pantoprazole.
function near(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 8) return false;
  let i = 0, j = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
}
// labels of the medicines named in a text, in reading order
function medicinesIn(text, vocab) {
  const tokens = (plain(text).match(/[a-z0-9]+/g) || []).flatMap(w =>
    [...(w.match(/[a-z]{6,}/g) || []), ...(/\d/.test(w) ? [w.replace(/0/g, "o").replace(/1/g, "l").replace(/5/g, "s")] : [])]);
  return [...new Set(tokens.flatMap(w => (vocab.filter(v => v.word === w).concat(vocab.filter(v => near(v.word, w))))[0]?.label || []))];
}

if (typeof document !== "undefined") {
  let reader = null; // one worker, kept for the next photo
  const status = text => { $("photoMsg").textContent = text; $("photoMsg").hidden = !text; };
  const loadReader = () => reader ??= new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = OCR_URL; s.crossOrigin = "anonymous"; s.onload = ok; s.onerror = () => no(new Error("reader"));
    document.head.append(s);
  }).then(() => Tesseract.createWorker("fra"))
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
      let worker;
      try { worker = await loadReader(); } catch { return status(t("The photo reader couldn't be loaded. Check your internet connection, or type the name.")); }
      const vocab = vocabulary(ALL.filter(d => !TECHNICAL.includes(d.cat)), BRANDS, toFrench);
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
  const { DATA, BRANDS, toFrench } = new Function(fs.readFileSync(__dirname + "/data.js", "utf8") + fs.readFileSync(__dirname + "/fr.js", "utf8").replace(/\nif \(typeof require[\s\S]*$/, "") + ";return { DATA, BRANDS, toFrench }")();
  const vocab = vocabulary(DATA.filter(d => !["Packaging factors", "Active ingredient production", "Prescription example"].includes(d.cat)), BRANDS, toFrench);
  console.log(vocab.map(v => v.label).join(" "));
  const read = text => medicinesIn(text, vocab);
  assert.deepEqual(read("D0LIPRANE® 1000 mg\nParacétamol"), ["Doliprane", "Paracétamol"]);
  assert.deepEqual(read("Levetiracetan ARROW 500mg"), ["Lévétiracétam"]);
  assert.deepEqual(read("LANSOPRAZOLE 15 mg gélule gastro-résistante"), []);
  assert.deepEqual(read("Boîte de 8 comprimés, glucose, sodium"), []);
  const list = __dirname + "/../data/external/bdpm/products.csv"; // official French list, when it is there
  if (fs.existsSync(list)) {
    const rows = fs.readFileSync(list, "utf8").split(/\r?\n/).slice(1).filter(Boolean).map(l => l.match(/^(\d+),("(?:[^"]|"")*"|[^,]*),(.*)$/));
    const brandOf = Object.fromEntries(Object.entries(BRANDS).flatMap(([m, b]) => b.split(" ").map(x => [x, m])).concat([["Ventoline", "Salbutamol"]]));
    let hits = 0; const wrong = [];
    for (const [, , name, rest] of rows) for (const label of read(name)) {
      hits++;
      const active = plain(toFrench(brandOf[label] || label) || brandOf[label] || label).slice(0, 8);
      if (!plain(rest).includes(active)) wrong.push(`${name} -> ${label}`);
    }
    console.log(`${rows.length} French products: ${hits} names recognised, ${wrong.length} wrong`);
    assert.deepEqual(wrong, []);
  }
  console.log("OK");
}
