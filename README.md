# EcoCare

Compare the carbon footprint of medicines in France to support eco-prescription in hospitals, starting with intensive care.
ESILV Groupe 167, with the Centre Hospitalier Delafontaine.

The app informs clinical judgement. It never replaces it, and it only compares options that are medically appropriate.

## Use it

Open the site on a phone and add it to the home screen:

- **Android (Chrome):** menu ⋮ → *Install app* or *Add to Home screen*.
- **iPhone (Safari):** Share → *Add to Home Screen*.

It then opens like an app and works offline.

## What's inside

| File | What it holds |
|---|---|
| `index.html` | The page and its four tabs: Compare, Calculator, Data, About |
| `style.css` | Design (light only) |
| `data.js` | All published data and sources. **Add a medicine here.** |
| `fr.js` | The French texts. The app opens in French, with an English button. Run `node fr.js` after adding data: it lists missing French texts |
| `app.js` | Comparison, calculator, data list and import |
| `names.js` | The 3,500 French medicines the search and photo recognise (brands and substances), from the official Base de données publique des médicaments. Built by `build-names.js`: download the two files it names into `raw/` each month, then run `node build-names.js` |
| `codes.json` | Box code (CIP13, read from the square DataMatrix or the bar code) -> medicine, about 21,000 codes. Built by `build-names.js`, fetched only when a photo shows a code |
| `week.js` | One patient's week: daily footprint chart, week total, heaviest medicines, "switch to oral". Starts with a fictional patient |
| `photo.js` | Finds a medicine from a photo of its box: first its barcode (zxing-wasm, MIT), then its name. The text is read on the device with Tesseract.js (Apache-2.0), loaded from jsDelivr on first use, so this part needs the internet. Run `node photo.js` to check the names |
| `sw.js` | Offline support. Bump `CACHE` after each change |
| `manifest.webmanifest`, `icon-*.png` | Makes it installable |

## Add data

- **For everyone:** add an object to `DATA` in `data.js` (the fields are described at the top of the file), add its French texts in `fr.js`, then bump `CACHE` in `sw.js`.
- **For yourself only:** in the app, Data → *Add your own data*, then import a CSV or JSON file. These rows stay in that browser.

## Method

The calculator follows the French *score carbone médicament* (DGE / Ecovamed, January 2025): the life-cycle stages of one box are added up, each stage gets a data-quality note from 1 to 5, and the uncertainty is combined as a quadratic sum.

## Estimates

When no study gives a value, `est()` in `data.js` adds two parts: making the medicine (MCF dataset, UK model, to the factory gate) and giving it to the patient (`GIVE`, French values). They are marked "Estimate" in the app, are not validated by the hospital pharmacy, and leave out transport and unused medicine. Medicines without any value are marked "Missing".

`model.js` is a separate check of the official French method (DGE matrix) on morphine packaging. Run it with `node model.js`.

## Sources

- Taylor & Rahman 2026, *Medicine Carbon Footprint (MCF) Dataset, Products v1.0*, CC BY 4.0. https://doi.org/10.5281/zenodo.19136243
- Bouvet et al. 2024, Can J Anaesth (Lyon, administration materials). https://doi.org/10.1007/s12630-024-02852-9
- de Sainte Marie et al. 2026, J Clim Change Health (Marseille, administration materials). https://doi.org/10.1016/j.joclim.2026.100757
- De Jaegher et al. 2026, J Antimicrob Chemother (ciprofloxacin). https://doi.org/10.1093/jac/dkag163
- Base de données publique des médicaments, update of 30 November 2026 (French product names, substances and CIS codes), Licence Ouverte. Reused without endorsement by the ANSM, the HAS or the UNCAM. https://base-donnees-publique.medicaments.gouv.fr

- Davies et al. 2024, paracetamol 1 g by route, British Journal of Anaesthesia. https://doi.org/10.1016/j.bja.2023.11.053
- Bounoure et al. 2025, *L'éco-prescription*, Annales Pharmaceutiques Françaises. https://doi.org/10.1016/j.pharma.2025.10.003
- Ecovamed × The Shift Project 2025, emissions of active ingredients.
- DGE 2025, *Méthodologie d'évaluation de l'empreinte carbone des médicaments*.
- McAlister et al. 2016, *The environmental footprint of morphine*, BMJ Open. https://doi.org/10.1136/bmjopen-2016-013302

Values come from studies with different scopes: compare within a group, not across groups.
