// EcoCare — published medicine carbon data.
//
// One object per entry. Fields (all optional except name, cat, src):
//   name      medicine or item
//   cat       category shown as a filter
//   form      pharmaceutical form (tablet, IV bag, ampoule…)
//   route     route of administration
//   strength  dose or strength
//   g         [low, high] in gCO2e per `unit`; use the same number twice for a single value
//   unit      what one value covers: "dose", "device", "box"… (default "dose")
//   grp       comparison group: entries with the same grp are compared side by side
//   text      value shown when it isn't a per-unit number
//   breakdown [[stage, gCO2e], …] life-cycle stages
//   note      anything a clinician should know before using the figure
//   api       kgCO2e per kg of active ingredient (fills the calculator helper)
//   pack      [Europe, outside Europe] kgCO2e per kg of packaging, or per item when each: true
//   src       key in SRC
// Estimates only (made with est() below; g is computed as make + give):
//   make      [low, high] gCO2e to make the medicine and its packaging
//   give      key in GIVE: how it is given to the patient
//   fr        [French product name, CIS code] example from the official French medicines database
//   none      true when no footprint was found: shown as missing, never as zero

// key: [short name, title, url, year, scope, country]
const SRC = {
  apf:   ["Bounoure et al. 2025", "L'éco-prescription, une nouvelle compétence majeure pour les professionnels de santé. Annales Pharmaceutiques Françaises (Ecovamed, OMEDIT Normandie)", "https://doi.org/10.1016/j.pharma.2025.10.003", 2025, "Varies with the study cited in the article", "France"],
  shift: ["Ecovamed × Shift Project 2025", "Estimation des émissions de gaz à effet de serre des principes actifs", "https://theshiftproject.org/app/uploads/2025/04/Annexe-II-Empreinte-carbone-des-principes-actifs-Ecovamed-x-The-Shift-Project-2501.pdf", 2025, "Cradle to factory gate, active ingredient only", "Consumed in France, made mostly in China and India"],
  dge:   ["DGE 2025", "Méthodologie d'évaluation de l'empreinte carbone des médicaments (Ecovamed)", "https://www.entreprises.gouv.fr/files/files/Publications/2025/Guide/15012025-methologie-carbone-medicaments.pdf", 2025, "Official default emission factor", "France"],
  morph: ["McAlister et al. 2016", "The environmental footprint of morphine: a life cycle assessment from opium poppy farming to the packaged drug. BMJ Open", "https://doi.org/10.1136/bmjopen-2016-013302", 2016, "Cradle to factory gate, excludes the infusion set", "Australia"],
  mcf:   ["Taylor & Rahman 2026 (MCF)", "Medicine Carbon Footprint (MCF) Dataset, Products v1.0. YewMaker, CC BY 4.0", "https://doi.org/10.5281/zenodo.19136243", 2026, "Model estimate to the factory gate: active ingredient, excipients and packaging", "UK products"],
  lyon:  ["Bouvet et al. 2024", "Environmental impact of intravenous versus oral administration materials for acetaminophen and ketoprofen in a French university hospital. Can J Anaesth", "https://doi.org/10.1007/s12630-024-02852-9", 2024, "Packaging and administration materials; excludes making the drug, the catheter and transport", "France (Lyon)"],
  mars:  ["de Sainte Marie et al. 2026", "Oral and injectable routes for ketoprofen in emergency departments. J Clim Change Health", "https://doi.org/10.1016/j.joclim.2026.100757", 2026, "Administration materials, cradle to grave; excludes the active ingredient", "France (Marseille)"],
  cipro: ["De Jaegher et al. 2026", "Environmental benefits of switching from intravenous to oral administration of ciprofloxacin. J Antimicrob Chemother", "https://doi.org/10.1093/jac/dkag163", 2026, "Cradle to grave, includes the materials used to give it; excludes the catheter", "Belgium"],
  cel:   ["Projet Celsius", "Score carbone médicament: summary and 2024 study figures", "https://projetcelsius.com/blog/ecovamed-facteur-emission-medicament-score-carbone/", 2025, "Summary of the DGE method", "France"],
};

// Giving the medicine to the patient, gCO2e per administration. Low end: French hospital study. High end: official French default (DGE guide, section 6.2).
// Lyon study, Table 1: infusion set 112 + two compresses 25.8 + antiseptic 2.6 = 140.4; diluting a vial adds syringe 30.1 + needle 1.8 + 50 mL saline bag 82.6 = 254.9.
const GIVE = {
  oral:   { g: [0, 19],        src: ["dge", "mars"],  text: "0 g in the official French method, 19 g in the Marseille study." },
  bag:    { g: [140.4, 900],   src: ["lyon", "dge"],  text: "Low: tubing, compresses and antiseptic weighed in Lyon, catheter and transport not counted. High: official French value for any drip. The bag itself is counted in making the medicine." },
  vial:   { g: [254.9, 900],   src: ["lyon", "dge"],  text: "Low: tubing, saline bag, syringe, needle, compresses and antiseptic weighed in Lyon, catheter and transport not counted. High: official French value for any drip." },
  pump:   { g: [521, 900],     src: ["mars", "dge"],  text: "Low: syringe pump with a catheter already in place, Marseille. High: official French value for any drip. Counted once per ampoule or vial." },
  inject: { g: [400, 400],     src: ["dge"],          text: "Official French value for one injection with a syringe: syringe, needle, compress, disinfectant and waste." },
};
// One estimated entry: UK model for making it, French values for giving it.
const est = (name, form, route, strength, make, give, fr, more = {}) => ({
  cat: "Intensive care", name, form, route, strength, make, give, fr, est: true, src: "mcf",
  g: [make[0] + GIVE[give].g[0], make[1] + GIVE[give].g[1]],
  scope: "Making the medicine, to the factory gate, plus giving it to the patient. Transport and unused medicine are not included.",
  country: "UK model for making it, French values for giving it", ...more,
});

// French brand names that also find the medicine in the search (checked in the official French medicines database)
const BRANDS = {
  "Paracetamol": "Doliprane Dafalgan Efferalgan", "Levetiracetam": "Keppra", "Linezolid": "Zyvoxid", "Metronidazole": "Flagyl", "Levofloxacin": "Tavanic",
  "Fluconazole": "Triflucan", "Ciprofloxacin": "Ciflox", "Pantoprazole": "Inipomp Eupantol", "Propofol": "Diprivan",
};

const DATA = [
  // ---- intensive care: published studies
  { cat: "Intensive care", name: "Paracetamol 1 g", form: "Tablet", route: "Oral", strength: "1 g", g: [38, 38], grp: "Paracetamol 1 g, by route", src: "apf" },
  { cat: "Intensive care", name: "Paracetamol 1 g", form: "Oral liquid", route: "Oral", strength: "1 g", g: [151, 151], grp: "Paracetamol 1 g, by route", src: "apf" },
  { cat: "Intensive care", name: "Paracetamol 1 g", form: "Solution for infusion", route: "Intravenous", strength: "1 g", g: [310, 628], grp: "Paracetamol 1 g, by route", note: "The range depends on the packaging and the administration devices.", src: "apf" },
  { cat: "Intensive care", name: "Ciprofloxacin", form: "Tablet", route: "Oral", strength: "500 mg", g: [12.6, 12.6], grp: "Ciprofloxacin, 500 mg oral or 400 mg drip", fr: ["CIPROFLOXACINE ACCORD 500 mg, comprimé pelliculé", "63431715"],
    note: "Studies disagree on the active ingredient: the UK model gives about 229 g for the same tablet. Only compare values from the same study.", src: "cipro" },
  { cat: "Intensive care", name: "Ciprofloxacin", form: "Drip, ready-to-use bag", route: "Intravenous", strength: "400 mg", g: [900, 900], grp: "Ciprofloxacin, 500 mg oral or 400 mg drip", fr: ["CIPROFLOXACINE KABI 400 mg/200 ml, solution pour perfusion en poche", "61904596"],
    note: "The study says almost 900 g, when the line is kept open with 500 mL of saline a day only for this antibiotic. A line shared with other medicines would lower it.", src: "cipro" },

  // ---- intensive care: estimates, injection and oral form of the same dose
  est("Levetiracetam", "Tablet", "Oral", "500 mg", [247.46, 247.46], "oral", ["LEVETIRACETAM ACCORD 500 mg, comprimé pelliculé", "61196357"], { grp: "Levetiracetam 500 mg, by route" }),
  est("Levetiracetam", "Drip, vial to dilute", "Intravenous", "500 mg", [279.3, 279.3], "vial", ["LEVETIRACETAM HIKMA 100 mg/mL, solution à diluer pour perfusion", "61369617"], { grp: "Levetiracetam 500 mg, by route" }),
  est("Linezolid", "Tablet", "Oral", "600 mg", [334.81, 334.81], "oral", ["LINEZOLIDE ACCORD 600 mg, comprimé pelliculé", "62621124"], { grp: "Linezolid 600 mg, by route" }),
  est("Linezolid", "Drip, bag or bottle", "Intravenous", "600 mg", [558.86, 648.27], "bag", ["LINEZOLIDE KABI 2 mg/ml, solution pour perfusion", "69498279"], { grp: "Linezolid 600 mg, by route" }),
  est("Metronidazole", "Tablet", "Oral", "500 mg", [186.85, 186.85], "oral", ["METRONIDAZOLE BIOGARAN 500 mg, comprimé pelliculé", "68602579"], { grp: "Metronidazole 500 mg, by route" }),
  est("Metronidazole", "Drip, bag or bottle", "Intravenous", "500 mg", [290.31, 328.9], "bag", ["METRONIDAZOLE BAXTER 0,5 POUR CENT, solution injectable en poche", "65687841"], { grp: "Metronidazole 500 mg, by route" }),
  est("Levofloxacin", "Tablet", "Oral", "500 mg", [874.39, 874.39], "oral", ["LEVOFLOXACINE BIOGARAN 500 mg, comprimé pelliculé sécable", "61684812"], { grp: "Levofloxacin 500 mg, by route" }),
  est("Levofloxacin", "Drip, bag or bottle", "Intravenous", "500 mg", [977.85, 1016.44], "bag", ["LEVOFLOXACINE KABI 5 mg/ml, solution pour perfusion", "62546668"], { grp: "Levofloxacin 500 mg, by route" }),
  est("Fluconazole", "Capsule", "Oral", "200 mg", [109.4, 109.4], "oral", ["FLUCONAZOLE ARROW LAB 200 mg, gélule", "61527330"], { grp: "Fluconazole 200 mg, by route" }),
  est("Fluconazole", "Drip, bag or bottle", "Intravenous", "200 mg", [212.96, 251.55], "bag", ["FLUCONAZOLE KABI 2 mg/ml, solution pour perfusion", "62994632"], { grp: "Fluconazole 200 mg, by route" }),
  est("Pantoprazole", "Tablet", "Oral", "40 mg", [102.58, 102.58], "oral", ["PANTOPRAZOLE BIOGARAN 40 mg, comprimé gastro-résistant", "67626221"], { grp: "Pantoprazole 40 mg, by route" }),
  est("Pantoprazole", "Injection, vial of powder", "Intravenous", "40 mg", [148.02, 148.02], "inject", ["PANTOPRAZOLE HIKMA 40 mg, poudre pour solution injectable", "62618313"], { grp: "Pantoprazole 40 mg, by route", note: "Counted as one injection with a syringe. Given as a drip it would be higher." }),

  // ---- intensive care: estimates, injection only
  est("Morphine", "Injection, ampoule", "Intravenous or subcutaneous", "10 mg in 1 mL", [55.89, 55.89], "inject", ["MORPHINE (CHLORHYDRATE) LAVOISIER 10 mg/ml, solution injectable", "67553944"], { unit: "ampoule", note: "The UK value is for morphine sulfate. The French product is morphine hydrochloride." }),
  est("Midazolam", "Syringe pump, ampoule", "Intravenous", "50 mg in 10 mL", [72.63, 72.63], "pump", ["MIDAZOLAM ACCORD 5 mg/ml, solution injectable", "68529120"], { unit: "ampoule" }),
  est("Noradrenaline", "Syringe pump, ampoule", "Intravenous", "4 mg of base in 4 mL", [37.14, 37.14], "pump", ["NORADRENALINE TARTRATE KALCEKS 2 mg/mL, solution à diluer pour perfusion", "69948865"], { unit: "ampoule", note: "2 mg/mL of tartrate, as sold in France, equals 1 mg/mL of base." }),
  est("Propofol", "Syringe pump, vial", "Intravenous", "500 mg in 50 mL", [156.28, 156.28], "pump", ["PROPOFOL KABI 10 mg/mL, émulsion injectable/pour perfusion", "66110981"], { unit: "vial" }),

  // ---- intensive care: nothing found yet
  ...["Insulin", "Heparin", "Remifentanil", "Vasopressin", "Piperacillin + tazobactam", "Potassium chloride", "Sodium chloride (saline)", "Glucose solution"]
    .map(name => ({ cat: "Intensive care", name, none: true, note: "Not in the UK dataset used for the estimates. Published studies still have to be searched for this medicine." })),

  // ---- intensive care: packaging studies
  { cat: "Intensive care", name: "Morphine sulfate 100 mg in 100 mL", form: "IV bag", route: "Intravenous", strength: "100 mg", g: [204, 204], unit: "bag",
    breakdown: [["Poppy farming", 6], ["Bulk morphine manufacture", 18], ["Mixing, filling, sterilisation", 85], ["Packaging", 95]],
    note: "Giving it to the patient is not included. 95% confidence interval 189–280 g. About 1 km by car. 88% of the footprint comes from the final steps (sterilisation and packaging), not from the molecule. Made in Australia: a French figure may differ with the electricity mix.", src: "morph" },
  { cat: "Intensive care", name: "Morphine 10 mg glass ampoule", form: "Glass ampoule", route: "Injectable", strength: "10 mg", text: "6.9 g packaging + 2.4 g active ingredient",
    note: "Partial estimate: packaging and molecule only, without filling and sterilisation. The packaging emits about three times more than the morphine itself.", src: "morph" },
  { cat: "Intensive care", name: "Glass vial, 1 mL, filled with a sterile drug", form: "Glass vial", route: "Injectable", g: [65, 65], unit: "vial",
    note: "Packaging and filling only (Belboom et al., cited by McAlister). Most of the energy goes to cleaning the glass.", src: "morph" },

  // ---- route & form
  { cat: "Route & form", name: "Paracetamol 750 mg (hospital)", form: "Tablet", route: "Oral", strength: "750 mg", g: [6, 6], grp: "Paracetamol 750 mg in hospital, by form", note: "Money-based estimate that includes the administration equipment.", src: "apf" },
  { cat: "Route & form", name: "Paracetamol 750 mg (hospital)", form: "Oral solution", route: "Oral", strength: "750 mg", g: [242, 242], grp: "Paracetamol 750 mg in hospital, by form", src: "apf" },
  { cat: "Route & form", name: "Paracetamol 750 mg (hospital)", form: "Suppository", route: "Rectal", strength: "750 mg", g: [579, 579], grp: "Paracetamol 750 mg in hospital, by form", src: "apf" },
  { cat: "Route & form", name: "Paracetamol 750 mg (hospital)", form: "Parenteral solution", route: "Intravenous", strength: "750 mg", g: [779, 779], grp: "Paracetamol 750 mg in hospital, by form", src: "apf" },
  { cat: "Route & form", name: "Paracetamol 1 g + ketoprofen 50 mg", form: "Tablets", route: "Oral", g: [8.36, 8.36], grp: "Paracetamol 1 g + ketoprofen 50 mg", note: "Packaging and materials only: making the drugs is not counted.", src: "lyon" },
  { cat: "Route & form", name: "Paracetamol 1 g + ketoprofen 50 mg", form: "Infusion", route: "Intravenous", g: [444, 556], grp: "Paracetamol 1 g + ketoprofen 50 mg", note: "Packaging and materials only: making the drugs is not counted. 444 g when both drugs share one infusion set, 556 g with separate sets.", src: "lyon" },
  { cat: "Route & form", name: "Levetiracetam", form: "Injectable vs tablet", route: "Intravenous vs oral", text: "9,286 vs 4,123 kgCO₂e per year", note: "One hospital using only the injectable form, against only the oral form.", src: "apf" },

  // ---- inhalers (per device)
  { cat: "Inhalers", name: "Dry-powder or soft-mist inhaler", form: "Inhaler without propellant", route: "Inhaled", g: [1000, 1000], lt: true, unit: "device", grp: "Inhalers (per device)", note: "Less than 1 kg per device: 10 to 20 times less than a pressurised inhaler.", src: "apf" },
  { cat: "Inhalers", name: "Ventoline, HFA-152a propellant", form: "Pressurised inhaler", route: "Inhaled", g: [2800, 2800], unit: "device", grp: "Inhalers (per device)", note: "New propellant with a warming potential 1,500 times lower than HFA-134a.", src: "apf" },
  { cat: "Inhalers", name: "Pressurised metered-dose inhaler", form: "Pressurised inhaler (HFA-134a)", route: "Inhaled", g: [11000, 28000], unit: "device", grp: "Inhalers (per device)", note: "Two puffs are about 2 km by car. Most of the footprint is the gas released during use.", src: "apf" },
  { cat: "Inhalers", name: "Ventoline, HFA-134a propellant", form: "Pressurised inhaler", route: "Inhaled", g: [28000, 28000], unit: "device", grp: "Inhalers (per device)", src: "apf" },
  { cat: "Inhalers", name: "Short-acting β2 agonists, all of France", text: "310,000 tCO₂e per year", note: "National total.", src: "apf" },

  // ---- fixed combinations
  { cat: "Fixed combinations", name: "Perindopril 4 mg + amlodipine 5 mg", form: "Combined tablet vs 2 tablets", route: "Oral", text: "25 vs 40.5 gCO₂e (−38.2%)", src: "apf" },
  { cat: "Fixed combinations", name: "Ezetimibe 10 mg + simvastatin 20 mg", form: "Combined tablet vs 2 tablets", route: "Oral", text: "52.4 vs 70.2 gCO₂e (−25.4%)", src: "apf" },
  { cat: "Fixed combinations", name: "Irbesartan 150 mg + hydrochlorothiazide 12.5 mg", form: "Combined tablet vs 2 tablets", route: "Oral", text: "52 vs 73.5 gCO₂e (−29.2%)", src: "apf" },
  { cat: "Fixed combinations", name: "Levodopa/carbidopa 100/25 mg + entacapone 200 mg", form: "Combined tablet vs 2 tablets", route: "Oral", text: "95.1 vs 111.4 gCO₂e (−14.6%)", src: "apf" },

  // ---- best in class (lowest defined daily dose)
  ...[["Beta-blockers", "Bisoprolol", 48, 9.3], ["Calcium channel blockers", "Amlodipine", 48, 3.9], ["SSRI / SNRI antidepressants", "Escitalopram", 37, 3.4],
      ["Sartans", "Candesartan", 33, 1.9], ["Benzodiazepines", "Alprazolam", 30, 1.5], ["Antihistamines", "Desloratadine", 29, 2.6],
      ["ACE inhibitors", "Ramipril", 27, 2.6], ["Proton pump inhibitors", "Omeprazole", 17, 1.5]]
    .map(([c, m, r, x]) => ({ cat: "Best in class", name: m, form: c, route: "Oral", text: `−${r}% vs class average`,
      note: `Molecule with the lowest defined daily dose in its class. The highest-dose molecule of the class emits ×${x}.`, src: "apf" })),

  // ---- example prescription
  { cat: "Prescription example", name: "5-medicine prescription, as written", text: "15,745 gCO₂e (€65.06)", note: "Nicardipine SR 50 mg, amoxicillin 500 mg, paracetamol 500 mg, tramadol 50 mg, pantoprazole 40 mg.", src: "apf" },
  { cat: "Prescription example", name: "Same prescription, eco-prescribed", text: "10,770 gCO₂e (€46.21), −32%", note: "Amlodipine 5 mg, amoxicillin 1 g, paracetamol 1 g, tramadol SR 100 mg, omeprazole 20 mg. Same quality of care.", src: "apf" },

  // ---- active ingredient production (per kg)
  { cat: "Active ingredient production", name: "Paracetamol", text: "18–20 kgCO₂e per kg", api: 19, note: "5,400 t/year consumed in France. Process: chlorobenzene → aminophenol → paracetamol.", src: "shift" },
  { cat: "Active ingredient production", name: "Macrogol", text: "3–4 kgCO₂e per kg", api: 3.5, note: "7,300 t/year consumed in France.", src: "shift" },
  { cat: "Active ingredient production", name: "Metformin", text: "20–26 kgCO₂e per kg", api: 23, note: "1,400 t/year consumed in France.", src: "shift" },
  { cat: "Active ingredient production", name: "L-alanine", text: "22–27 kgCO₂e per kg", api: 24.5, note: "44 t/year. Made by fermentation.", src: "shift" },
  { cat: "Active ingredient production", name: "Enoxaparin sodium", text: "70,000–85,000 kgCO₂e per kg", api: 77500, note: "3 t/year. Extracted from pig intestinal mucosa: energy for extraction and purification dominates.", src: "shift" },
  { cat: "Active ingredient production", name: "Morphine (bulk)", text: "240 kgCO₂e per kg", api: 240, note: "From poppy farming to bulk morphine sulfate, Australia.", src: "morph" },
  { cat: "Active ingredient production", name: "Average active ingredient", text: "65–75 kgCO₂e per kg", api: 70, note: "Extrapolated to the 30,000 t consumed in France each year.", src: "shift" },

  // ---- packaging default factors [Europe, outside Europe]
  ...[["Blister, PVC and PVDC", 5.8, 8.9], ["Plastic bottle", 4.2, 4.9], ["Glass vial with stopper (injectables)", 7.1, 10.1], ["Sachet", 5.0, 7.8], ["Glass ampoule", 5.0, 6.0]]
    .map(([n, e, o]) => ({ cat: "Packaging factors", name: n, text: `${e} kgCO₂e per kg`, pack: [e, o], note: `Made in Europe: ${e} kgCO₂e per kg. Made outside Europe: ${o}.`, src: "dge" })),
  { cat: "Packaging factors", name: "Prefilled syringe", text: "0.10 kgCO₂e per syringe", pack: [0.1, 0.12], each: true, note: "Made outside Europe: 0.12.", src: "dge" },
  { cat: "Packaging factors", name: "Injector pen", text: "0.70 kgCO₂e per pen", pack: [0.7, 0.85], each: true, note: "Made outside Europe: 0.85.", src: "dge" },
];
