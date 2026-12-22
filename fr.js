// EcoCare in French. Keys are the English texts used in index.html, app.js and data.js; a missing key shows the English text.
// {0}, {1} are filled in by the app. Check that nothing is missing: node fr.js
const FR = {
  // ---- tabs and page titles
  "Compare": "Comparer", "Calculator": "Calculateur", "Data": "Données", "About": "À propos", "Sections": "Rubriques", "Close": "Fermer",
  "EcoCare Prescription Carbon": "EcoCare : empreinte carbone des prescriptions",

  // ---- compare
  "Compare the carbon footprint": "Comparez l'empreinte carbone", "of medicines": "des médicaments", "Name of a medicine": "Nom d'un médicament",
  "Find a medicine from a photo": "Trouver un médicament à partir d'une photo",
  "Reading the photo… The first time can take a little longer.": "Lecture de la photo… La première fois peut prendre un peu plus de temps.",
  "This file can't be opened as a picture. Try a JPG or PNG photo.": "Ce fichier ne s'ouvre pas comme une image. Essayez une photo JPG ou PNG.",
  "The photo reader couldn't be loaded. Check your internet connection, or type the name.": "Le lecteur de photos n'a pas pu se charger. Vérifiez votre connexion internet, ou tapez le nom.",
  "No known medicine found on this photo. Take it closer with the name flat and well lit, or type the name. It may also be a medicine we have no data for yet.": "Aucun médicament connu trouvé sur cette photo. Rapprochez-vous, avec le nom bien à plat et bien éclairé, ou tapez le nom. Il se peut aussi que nous n'ayons pas encore de données pour ce médicament.",
  "Read on the photo: {0}. Check that the name, form and strength match your box, then choose.": "Lu sur la photo : {0}. Vérifiez que le nom, la forme et le dosage correspondent à votre boîte, puis choisissez.",
  "The photo couldn't be read. Try again, or type the name.": "La photo n'a pas pu être lue. Réessayez, ou tapez le nom.",
  "Photos": "Photos", "When you take a photo of a box, the text is read on your device. The photo is never sent or stored.": "Quand vous photographiez une boîte, le texte est lu sur votre appareil. La photo n'est jamais envoyée ni enregistrée.",
  "Box code {0}: {1}. Check that the comparison matches the strength of your box, then choose.": "Code de la boîte {0} : {1}. Vérifiez que la comparaison correspond au dosage de votre boîte, puis choisissez.",
  "Box code {0} is not in the official French list. Reading the name instead…": "Le code {0} n'est pas dans la liste officielle française. Lecture du nom à la place…",
  "No carbon data yet": "Pas encore de donnée carbone",
  "Active substance: {0}. No carbon footprint is available yet for this medicine.": "Substance active : {0}. Aucune empreinte carbone n'est encore disponible pour ce médicament.",
  "Source: Base de données publique des médicaments, update of {0}.": "Source : Base de données publique des médicaments, mise à jour du {0}.",
  "Week": "Semaine", "One patient's week": "La semaine d'un patient", "Fictional example": "Exemple fictif",
  "to show how it works: change the medicines, the times per day and the days to match a real prescription. Values are per dose from the app's data, so the same limits apply.": "pour montrer le fonctionnement : changez les médicaments, le nombre de prises par jour et les jours pour suivre une vraie prescription. Les valeurs sont celles des données de l'application, avec les mêmes limites.",
  "Footprint per day": "Empreinte par jour", "Solid part: low estimate. Lighter part: up to the high estimate. Tap a day.": "Partie pleine : estimation basse. Partie claire : jusqu'à l'estimation haute. Touchez un jour.",
  "See the figures": "Voir les chiffres", "What weighs most over the week": "Ce qui pèse le plus sur la semaine", "The week's prescription": "La prescription de la semaine",
  "Add a medicine": "Ajouter un médicament", "Back to the example": "Revenir à l'exemple", "Day {0}": "Jour {0}", "D{0}": "J{0}", "Day": "Jour", "Low": "Bas", "High": "Haut",
  "CO₂e over 7 days": "de CO₂e sur 7 jours", "CO₂e per day on average": "de CO₂e par jour en moyenne",
  "comes from giving the medicines (drips, syringes, pumps), for the estimated lines": "vient de l'administration (perfusions, seringues, pousse-seringues), pour les lignes estimées",
  "Add a medicine to see its footprint.": "Ajoutez un médicament pour voir son empreinte.", "Times a day": "Fois par jour", "From": "Du", "To": "Au",
  "Switch to oral: saves {0} over these days": "Passer en oral : {0} de moins sur ces jours",
  "{0} options to compare": "{0} options à comparer", "Medicine compared": "Médicament comparé",
  "Lowest footprint: {0}": "Plus faible empreinte : {0}", "{0} times less CO₂e than the option “{1}”": "{0} fois moins de CO₂e que l'option « {1} »", "at least": "au moins",
  "A lower footprint does not mean a better treatment. Only a health professional can choose or change a medicine.": "Une empreinte plus faible ne veut pas dire un meilleur traitement. Seul un professionnel de santé peut choisir ou modifier un médicament.",
  "Study": "Étude", "Estimate": "Estimation", "Missing": "Manquant", "Yours": "Vos données",
  "means a published value,": "désigne une valeur publiée,",
  "means calculated by us.": "un calcul de notre équipe.",
  "Number of doses": "Nombre de doses", "Number of {0}s": "Nombre de {0}s",
  "Tap an option to see its details and source.": "Touchez une option pour voir ses détails et sa source.",
  "Lowest": "La plus faible", "{0} the lowest": "{0} par rapport à la plus faible", "{0} to {1}": "{0} à {1}",
  "Ranges overlap: no clear difference": "Les fourchettes se recoupent : pas de différence nette",
  "Making it {0}, giving it {1}": "Fabrication {0}, administration {1}",
  "Your calculation": "Votre calcul", "Remove": "Retirer", "per": "par",
  "dose": "dose", "device": "dispositif", "bag": "poche", "vial": "flacon", "ampoule": "ampoule",

  // ---- detail sheet
  "Category": "Catégorie", "Form": "Forme", "Route": "Voie", "Strength": "Dosage", "Footprint": "Empreinte", "Making it": "Fabrication", "Giving it": "Administration",
  "Scope": "Périmètre", "Country": "Pays", "Year": "Année", "Source": "Source", "Source, making it": "Source, fabrication", "Source, giving it": "Source, administration",
  "(UK model)": "(modèle britannique)", "(French values)": "(valeurs françaises)", "Sold in France": "Vendu en France", "for example": "par exemple",
  "Life-cycle breakdown": "Répartition par étape", "Compare with similar options": "Comparer avec des options proches", "No data yet": "Pas encore de donnée", "Your data": "Vos données",

  // ---- calculator
  "Carbon score calculator": "Calculateur de score carbone",
  "Follows the French \"score carbone médicament\" (DGE / Ecovamed, January 2025). Add each life-cycle stage of one box, give each a data-quality note, and the uncertainty is added as a quadratic sum.": "Suit la méthode française du « score carbone médicament » (DGE / Ecovamed, janvier 2025). Saisissez chaque étape du cycle de vie d'une boîte et notez la qualité de la donnée : l'incertitude est ajoutée par somme quadratique.",
  "Score per box": "Score par boîte", "Per dose": "Par dose", "Full treatment": "Traitement complet", "Add to comparison": "Ajouter à la comparaison",
  "Medicine": "Médicament", "Name": "Nom", "Method": "Méthode", "Life cycle (DGE / Ecovamed)": "Cycle de vie (DGE / Ecovamed)", "Price-based estimate": "Estimation par le prix",
  "Units per box": "Unités par boîte", "Load morphine example": "Charger l'exemple morphine", "Clear stages": "Vider les étapes",
  "Emissions per box": "Émissions par boîte", "Stage": "Étape", "Quality": "Qualité",
  "Quality: 1 measured (6.5%), 2 reliable (15%), 3 extrapolated (25%), 4 approximate (50%), 5 order of magnitude (100%).": "Qualité : 1 mesurée (6,5 %), 2 fiable (15 %), 3 extrapolée (25 %), 4 approximative (50 %), 5 ordre de grandeur (100 %).",
  "Price per box (€)": "Prix par boîte (€)",
  "194 kgCO₂e per €1,000 (ADEME Base Empreinte, March 2025). An economic factor has quality note 5, so 100% uncertainty.": "194 kgCO₂e pour 1 000 € (ADEME Base Empreinte, mars 2025). Un facteur économique a la note 5, donc 100 % d'incertitude.",
  "Fill a stage from default factors": "Remplir une étape avec les facteurs par défaut", "Active ingredient": "Principe actif", "mg per unit": "mg par unité",
  "Fill \"Active ingredient\"": "Remplir « Principe actif »", "Packaging": "Conditionnement", "Made in": "Fabriqué en", "Europe": "Europe", "Outside Europe": "Hors Europe",
  "Grams per box": "Grammes par boîte", "Number per box": "Nombre par boîte", "Fill \"Packaging\"": "Remplir « Conditionnement »",
  "Prescription": "Prescription", "Units per dose": "Unités par dose", "Doses per day": "Doses par jour", "Treatment days": "Jours de traitement", "Breakdown by stage": "Répartition par étape",
  "Excipients": "Excipients", "Manufacturing": "Fabrication", "Transport": "Transport", "Use and end of life": "Utilisation et fin de vie", "Price estimate": "Estimation par le prix",
  "{0}%": "{0} %", "{0} + {1}% uncertainty": "{0} + {1} % d'incertitude", "Enter at least one stage": "Saisissez au moins une étape", "≈ {0} km by car": "≈ {0} km en voiture",
  "No breakdown for a price-based estimate.": "Pas de répartition pour une estimation par le prix.",
  "Enter the emissions for each stage, or use the helpers.": "Saisissez les émissions de chaque étape, ou utilisez les aides.",
  "Example: morphine 100 mg IV bag": "Exemple : morphine 100 mg, poche IV", "My medicine": "Mon médicament",

  // ---- data list and import
  "Medicine carbon data": "Données carbone des médicaments", "Search a medicine, form or route": "Chercher un médicament, une forme ou une voie", "Search": "Rechercher", "All categories": "Toutes les catégories",
  "{0} of {1} entries.": "{0} entrées sur {1}.", "{0} of them yours.": "Dont {0} à vous.", "Tap an entry for details.": "Touchez une entrée pour voir ses détails.",
  "No medicine matches your search.": "Aucun médicament ne correspond à votre recherche.",
  "Add your own data": "Ajouter vos données",
  "Import a CSV or JSON file, or paste the rows below. Your entries appear in the list, the comparisons and the calculator helpers, marked \"Yours\". They are kept in this browser only, so send the file to the team to add it for everyone.": "Importez un fichier CSV ou JSON, ou collez les lignes ci-dessous. Vos entrées apparaissent dans la liste et les comparaisons avec la mention « Vos données ». Elles restent dans ce navigateur : envoyez le fichier à l'équipe pour les ajouter pour tout le monde.",
  "File": "Fichier", "Or paste CSV": "Ou collez du CSV", "Import": "Importer", "Copy CSV template": "Copier le modèle CSV", "Copy my data as CSV": "Copier mes données en CSV", "Remove my data": "Supprimer mes données",
  "Columns:": "Colonnes :", "and": "et", "are required.": "sont obligatoires.", "are gCO₂e per": "sont en gCO₂e par",
  "(dose, device, box…). Rows with the same": "(dose, dispositif, boîte…). Les lignes ayant le même",
  "are compared together, also with published groups of the same name.": "sont comparées entre elles, y compris avec les groupes publiés du même nom.",
  "Line {0}: name and category are required.": "Ligne {0} : les colonnes name et category sont obligatoires.",
  "Line {0}: value_low_g and value_high_g must be numbers.": "Ligne {0} : value_low_g et value_high_g doivent être des nombres.",
  "Line {0}: value_high_g is lower than value_low_g.": "Ligne {0} : value_high_g est inférieur à value_low_g.",
  "This file isn't valid JSON. Check it in a JSON validator and try again.": "Ce fichier n'est pas un JSON valide. Vérifiez-le dans un validateur JSON, puis réessayez.",
  "No rows found. The first line must be the column names.": "Aucune ligne trouvée. La première ligne doit contenir les noms des colonnes.",
  "Entries added: {0}.": "Entrées ajoutées : {0}.", "Skipped: {0}.": "Ignorées : {0}.",
  "This browser blocks storage, so they will be gone when you reload.": "Ce navigateur bloque l'enregistrement : elles disparaîtront au rechargement de la page.",
  "Choose a file or paste some rows first.": "Choisissez d'abord un fichier ou collez des lignes.",
  "Copy isn't available here. The text is selected in the box above: copy it by hand.": "La copie n'est pas disponible ici. Le texte est sélectionné dans la zone ci-dessus : copiez-le à la main.",
  "Template copied. Paste it into a spreadsheet, fill one row per medicine, and save as CSV.": "Modèle copié. Collez-le dans un tableur, remplissez une ligne par médicament, puis enregistrez en CSV.",
  "Entries copied as CSV: {0}.": "Entrées copiées en CSV : {0}.", "You haven't added any data yet.": "Vous n'avez pas encore ajouté de données.",
  "Tap again to remove {0} entries": "Touchez encore pour supprimer {0} entrée(s)", "Your data was removed.": "Vos données ont été supprimées.",
  "Example row: replace with your values": "Ligne d'exemple : remplacez par vos valeurs", "Hospital pharmacy": "Pharmacie hospitalière", "Subcutaneous": "Sous-cutanée", "Cradle to grave": "Du berceau à la tombe", "Midazolam 5 mg": "Midazolam 5 mg", "Ampoule": "Ampoule",

  // ---- about
  "Reducing the carbon footprint of prescriptions": "Réduire l'empreinte carbone des prescriptions",
  "EcoCare helps clinicians compare medically appropriate treatments by their CO₂e impact, starting with intensive care. It informs clinical judgement and never replaces it.": "EcoCare aide les soignants à comparer l'impact en CO₂e de traitements médicalement adaptés, en commençant par la réanimation. L'outil éclaire la décision clinique et ne la remplace jamais.",
  "Five principles of eco-prescription": "Cinq principes d'éco-prescription",
  "(2025), built on the Ecovamed database with OMEDIT Normandie. They apply at equal quality of care.": "(2025), à partir de la base Ecovamed et avec l'OMEDIT Normandie. Ils s'appliquent à qualité de soin égale.",
  "Sources": "Sources",
  "Prototype. Values come from studies with different scopes, so compare within a group, not across groups. Estimates add a UK model for making the medicine to French values for giving it, and have not been checked by the hospital pharmacy. French product names:": "Prototype. Les valeurs viennent d'études aux périmètres différents : comparez au sein d'un groupe, pas entre groupes. Les estimations additionnent un modèle britannique pour la fabrication et des valeurs françaises pour l'administration. Elles n'ont pas été vérifiées par la pharmacie hospitalière. Noms des produits français :",
  ", update of 30 November 2026. Reused under the Licence Ouverte, without endorsement by the ANSM, the HAS or the UNCAM.": ", mise à jour du 30 novembre 2026. Réutilisée sous Licence Ouverte, sans caution de l'ANSM, de la HAS ni de l'UNCAM.",
  "88%": "88 %", "1.46 kg": "1,46 kg", "9.1 Mt": "9,1 Mt",
  "CO₂e per year from medicines in France, the largest source in a sector that emits 8% of national emissions": "de CO₂e par an pour les médicaments en France, premier poste d'un secteur qui émet 8 % des émissions nationales",
  "CO₂e for the median box of oral medicine in France (12,316 medicines, 2024 study)": "de CO₂e pour la boîte médiane de médicament oral en France (12 316 médicaments, étude de 2024)",
  "Share of an IV morphine bag's footprint from sterilisation and packaging, not the molecule": "de l'empreinte d'une poche de morphine IV vient de la stérilisation et du conditionnement, pas de la molécule",
  "Principle {0}": "Principe {0}",
  "Prefer dry oral forms": "Préférer les formes orales sèches", "Tablets and capsules emit 2 to 130 times less than oral solutions or injections.": "Comprimés et gélules émettent 2 à 130 fois moins que les solutions buvables ou injectables.",
  "Avoid pressurised inhalers": "Éviter les aérosols-doseurs pressurisés", "11–28 kgCO₂e per device, against less than 1 kg for dry-powder or soft-mist inhalers.": "11 à 28 kgCO₂e par dispositif, contre moins de 1 kg pour les inhalateurs à poudre sèche ou à brumisation.",
  "Pick the lowest daily dose in the class": "Choisir la plus faible dose journalière de la classe", "The molecule with the lowest defined daily dose emits about 29% less than its class average.": "La molécule à la plus faible dose définie journalière émet environ 29 % de moins que la moyenne de sa classe.",
  "Prefer fixed combinations": "Préférer les associations fixes", "One combined tablet emits about 27% less than the two separate ones.": "Un comprimé combiné émet environ 27 % de moins que les deux comprimés séparés.",
  "Use the fewest units per dose": "Utiliser le moins d'unités par prise", "Doubling the units doubles the footprint; doubling the strength raises it by only 29%.": "Doubler les unités double l'empreinte ; doubler le dosage ne l'augmente que de 29 %.",

  // ---- data: categories
  "Intensive care": "Réanimation", "Route & form": "Voie et forme", "Inhalers": "Inhalateurs", "Fixed combinations": "Associations fixes", "Best in class": "Meilleur de sa classe",
  "Prescription example": "Exemple de prescription", "Active ingredient production": "Production du principe actif", "Packaging factors": "Facteurs de conditionnement",

  // ---- data: forms, routes, strengths
  "Tablet": "Comprimé", "Tablets": "Comprimés", "Capsule": "Gélule", "Oral liquid": "Solution buvable", "Oral solution": "Solution buvable", "Suppository": "Suppositoire",
  "Solution for infusion": "Solution pour perfusion", "Parenteral solution": "Solution injectable", "Infusion": "Perfusion", "IV bag": "Poche IV", "Glass ampoule": "Ampoule en verre", "Glass vial": "Flacon en verre",
  "Capsules (2 × 300 mg)": "Gélules (2 × 300 mg)", "Drip, ampoule to dilute": "Perfusion, ampoule à diluer", "Drip, vial of powder": "Perfusion, flacon de poudre", "Intravenous or intramuscular": "Intraveineuse ou intramusculaire", "syringe": "seringue",
  "The UK value is for esomeprazole. The French tablet is esomeprazole magnesium.": "La valeur britannique concerne l'ésoméprazole. Le comprimé français contient de l'ésoméprazole magnésique.",
  "The UK value is for adrenaline tartrate. The French ampoule contains adrenaline.": "La valeur britannique concerne le tartrate d'adrénaline. L'ampoule française contient de l'adrénaline.",
  "4,000 IU. The UK value includes the syringe.": "4 000 UI. La valeur britannique inclut la seringue.",
  "Official French value for a prefilled syringe or pen: compress, disinfectant, sharps bin and waste. The syringe itself is counted in making the medicine.": "Valeur française officielle pour une seringue préremplie ou un stylo : compresse, désinfectant, collecteur et déchets. La seringue elle-même est comptée dans la fabrication.",
  "Drip, ready-to-use bag": "Perfusion, poche prête à l'emploi", "Drip, vial to dilute": "Perfusion, flacon à diluer", "Drip, bag or bottle": "Perfusion, poche ou flacon",
  "Injection, vial of powder": "Injection, flacon de poudre", "Injection, ampoule": "Injection, ampoule", "Syringe pump, ampoule": "Pousse-seringue, ampoule", "Syringe pump, vial": "Pousse-seringue, flacon",
  "Injectable vs tablet": "Injectable ou comprimé", "Inhaler without propellant": "Inhalateur sans gaz propulseur", "Pressurised inhaler": "Aérosol-doseur pressurisé", "Pressurised inhaler (HFA-134a)": "Aérosol-doseur pressurisé (HFA-134a)",
  "Combined tablet vs 2 tablets": "Comprimé combiné ou 2 comprimés",
  "Oral": "Orale", "Intravenous": "Intraveineuse", "Rectal": "Rectale", "Injectable": "Injectable", "Inhaled": "Inhalée", "Intravenous or subcutaneous": "Intraveineuse ou sous-cutanée", "Intravenous vs oral": "Intraveineuse ou orale",
  "10 mg in 1 mL": "10 mg dans 1 mL", "50 mg in 10 mL": "50 mg dans 10 mL", "4 mg of base in 4 mL": "4 mg de base dans 4 mL", "500 mg in 50 mL": "500 mg dans 50 mL",
  "Beta-blockers": "Bêta-bloquants", "Calcium channel blockers": "Inhibiteurs calciques", "SSRI / SNRI antidepressants": "Antidépresseurs ISRS / IRSNa", "Sartans": "Sartans", "Benzodiazepines": "Benzodiazépines",
  "Antihistamines": "Antihistaminiques", "ACE inhibitors": "IEC", "Proton pump inhibitors": "Inhibiteurs de la pompe à protons",

  // ---- data: names
  "Paracetamol": "Paracétamol", "Paracetamol 1 g": "Paracétamol 1 g", "Ciprofloxacin": "Ciprofloxacine", "Levetiracetam": "Lévétiracétam", "Linezolid": "Linézolide", "Metronidazole": "Métronidazole", "Levofloxacin": "Lévofloxacine",
  "Fluconazole": "Fluconazole", "Pantoprazole": "Pantoprazole", "Morphine": "Morphine", "Midazolam": "Midazolam", "Noradrenaline": "Noradrénaline", "Propofol": "Propofol",
  "Clindamycin": "Clindamycine", "Esomeprazole": "Ésoméprazole", "Ondansetron": "Ondansétron", "Amoxicillin + clavulanic acid": "Amoxicilline + acide clavulanique", "Vancomycin": "Vancomycine",
  "Gentamicin": "Gentamicine", "Furosemide": "Furosémide", "Hydrocortisone": "Hydrocortisone", "Enoxaparin": "Énoxaparine", "Ketamine": "Kétamine", "Fentanyl": "Fentanyl",
  "Dexmedetomidine": "Dexmédétomidine", "Rocuronium": "Rocuronium", "Atracurium": "Atracurium", "Suxamethonium": "Suxaméthonium", "Adrenaline": "Adrénaline", "Dobutamine": "Dobutamine",
  "Amiodarone": "Amiodarone", "Haloperidol": "Halopéridol",
  "Insulin": "Insuline", "Heparin": "Héparine", "Remifentanil": "Rémifentanil", "Vasopressin": "Vasopressine", "Piperacillin + tazobactam": "Pipéracilline + tazobactam", "Potassium chloride": "Chlorure de potassium",
  "Sodium chloride (saline)": "Chlorure de sodium (sérum physiologique)", "Glucose solution": "Solution de glucose",
  "Morphine sulfate 100 mg in 100 mL": "Sulfate de morphine 100 mg dans 100 mL", "Morphine 10 mg glass ampoule": "Morphine 10 mg, ampoule en verre", "Glass vial, 1 mL, filled with a sterile drug": "Flacon en verre de 1 mL, rempli d'un médicament stérile",
  "Paracetamol 750 mg (hospital)": "Paracétamol 750 mg (hôpital)", "Paracetamol 1 g + ketoprofen 50 mg": "Paracétamol 1 g + kétoprofène 50 mg",
  "Dry-powder or soft-mist inhaler": "Inhalateur à poudre sèche ou à brumisation", "Ventoline, HFA-152a propellant": "Ventoline, gaz propulseur HFA-152a", "Ventoline, HFA-134a propellant": "Ventoline, gaz propulseur HFA-134a",
  "Pressurised metered-dose inhaler": "Aérosol-doseur pressurisé", "Short-acting β2 agonists, all of France": "β2-mimétiques de courte durée d'action, France entière",
  "Perindopril 4 mg + amlodipine 5 mg": "Périndopril 4 mg + amlodipine 5 mg", "Ezetimibe 10 mg + simvastatin 20 mg": "Ézétimibe 10 mg + simvastatine 20 mg",
  "Irbesartan 150 mg + hydrochlorothiazide 12.5 mg": "Irbésartan 150 mg + hydrochlorothiazide 12,5 mg", "Levodopa/carbidopa 100/25 mg + entacapone 200 mg": "Lévodopa/carbidopa 100/25 mg + entacapone 200 mg",
  "Bisoprolol": "Bisoprolol", "Amlodipine": "Amlodipine", "Escitalopram": "Escitalopram", "Candesartan": "Candésartan", "Alprazolam": "Alprazolam", "Desloratadine": "Desloratadine", "Ramipril": "Ramipril", "Omeprazole": "Oméprazole",
  "5-medicine prescription, as written": "Prescription de 5 médicaments, telle quelle", "Same prescription, eco-prescribed": "Même prescription, éco-prescrite",
  "Macrogol": "Macrogol", "Metformin": "Metformine", "L-alanine": "L-alanine", "Enoxaparin sodium": "Énoxaparine sodique", "Morphine (bulk)": "Morphine (en vrac)", "Average active ingredient": "Principe actif moyen",
  "Blister, PVC and PVDC": "Blister, PVC et PVDC", "Plastic bottle": "Flacon plastique", "Glass vial with stopper (injectables)": "Flacon en verre avec bouchon (injectables)", "Sachet": "Sachet", "Prefilled syringe": "Seringue préremplie", "Injector pen": "Stylo injecteur",

  // ---- data: comparison groups (", by route" is handled by a rule below)
  "Ciprofloxacin, 500 mg oral or 400 mg drip": "Ciprofloxacine, 500 mg oral ou 400 mg en perfusion", "Paracetamol 750 mg in hospital, by form": "Paracétamol 750 mg à l'hôpital, selon la forme", "Inhalers (per device)": "Inhalateurs (par dispositif)",

  // ---- data: values shown as text
  "6.9 g packaging + 2.4 g active ingredient": "6,9 g de conditionnement + 2,4 g de principe actif", "9,286 vs 4,123 kgCO₂e per year": "9 286 contre 4 123 kgCO₂e par an", "310,000 tCO₂e per year": "310 000 tCO₂e par an",
  "25 vs 40.5 gCO₂e (−38.2%)": "25 contre 40,5 gCO₂e (−38,2 %)", "52.4 vs 70.2 gCO₂e (−25.4%)": "52,4 contre 70,2 gCO₂e (−25,4 %)", "52 vs 73.5 gCO₂e (−29.2%)": "52 contre 73,5 gCO₂e (−29,2 %)", "95.1 vs 111.4 gCO₂e (−14.6%)": "95,1 contre 111,4 gCO₂e (−14,6 %)",
  "15,745 gCO₂e (€65.06)": "15 745 gCO₂e (65,06 €)", "10,770 gCO₂e (€46.21), −32%": "10 770 gCO₂e (46,21 €), −32 %",

  // ---- data: life-cycle stages
  "Poppy farming": "Culture du pavot", "Bulk morphine manufacture": "Production de la morphine", "Mixing, filling, sterilisation": "Mélange, remplissage, stérilisation",

  // ---- data: notes
  "Giving it to the patient is not included. 95% confidence interval 189–280 g. About 1 km by car. 88% of the footprint comes from the final steps (sterilisation and packaging), not from the molecule. Made in Australia: a French figure may differ with the electricity mix.": "L'administration au patient n'est pas comptée. Intervalle de confiance à 95 % : 189 à 280 g. Environ 1 km en voiture. 88 % de l'empreinte vient des dernières étapes (stérilisation et conditionnement), pas de la molécule. Fabriquée en Australie : une valeur française peut différer selon l'électricité utilisée.",
  "Partial estimate: packaging and molecule only, without filling and sterilisation. The packaging emits about three times more than the morphine itself.": "Estimation partielle : conditionnement et molécule seulement, sans le remplissage ni la stérilisation. Le conditionnement émet environ trois fois plus que la morphine elle-même.",
  "Packaging and filling only (Belboom et al., cited by McAlister). Most of the energy goes to cleaning the glass.": "Conditionnement et remplissage seulement (Belboom et al., cité par McAlister). L'essentiel de l'énergie sert à nettoyer le verre.",
  "Low: plastic vial. High: glass vial. A drip line used only for this medicine would add 342 g.": "Bas : flacon en plastique. Haut : flacon en verre. Une tubulure utilisée seulement pour ce médicament ajouterait 342 g.",
  "Studies disagree on the active ingredient: the UK model gives about 229 g for the same tablet. Only compare values from the same study.": "Les études ne s'accordent pas sur le principe actif : le modèle britannique donne environ 229 g pour le même comprimé. Ne comparez que des valeurs d'une même étude.",
  "The study says almost 900 g, when the line is kept open with 500 mL of saline a day only for this antibiotic. A line shared with other medicines would lower it.": "L'étude indique près de 900 g, lorsque la voie est maintenue avec 500 mL de sérum physiologique par jour uniquement pour cet antibiotique. Une voie partagée avec d'autres médicaments réduirait cette valeur.",
  "Counted as one injection with a syringe. Given as a drip it would be higher.": "Compté comme une injection à la seringue. En perfusion, la valeur serait plus élevée.",
  "The UK value is for morphine sulfate. The French product is morphine hydrochloride.": "La valeur britannique concerne le sulfate de morphine. Le produit français est du chlorhydrate de morphine.",
  "2 mg/mL of tartrate, as sold in France, equals 1 mg/mL of base.": "2 mg/mL de tartrate, comme vendu en France, correspondent à 1 mg/mL de base.",
  "Not in the UK dataset used for the estimates. Published studies still have to be searched for this medicine.": "Absent de la base britannique utilisée pour les estimations. Il reste à chercher des études publiées pour ce médicament.",
  "Money-based estimate that includes the administration equipment.": "Estimation à partir des coûts, matériel d'administration compris.",
  "Packaging and materials only: making the drugs is not counted.": "Conditionnement et matériel seulement : la fabrication des médicaments n'est pas comptée.",
  "Packaging and materials only: making the drugs is not counted. 444 g when both drugs share one infusion set, 556 g with separate sets.": "Conditionnement et matériel seulement : la fabrication des médicaments n'est pas comptée. 444 g si les deux médicaments partagent un perfuseur, 556 g avec deux perfuseurs.",
  "One hospital using only the injectable form, against only the oral form.": "Un hôpital qui n'utiliserait que la forme injectable, comparé à la forme orale seule.",
  "Less than 1 kg per device: 10 to 20 times less than a pressurised inhaler.": "Moins de 1 kg par dispositif : 10 à 20 fois moins qu'un aérosol-doseur pressurisé.",
  "New propellant with a warming potential 1,500 times lower than HFA-134a.": "Nouveau gaz propulseur au pouvoir réchauffant 1 500 fois plus faible que le HFA-134a.",
  "Two puffs are about 2 km by car. Most of the footprint is the gas released during use.": "Deux bouffées équivalent à environ 2 km en voiture. L'essentiel de l'empreinte vient du gaz libéré à l'utilisation.",
  "National total.": "Total national.",
  "Nicardipine SR 50 mg, amoxicillin 500 mg, paracetamol 500 mg, tramadol 50 mg, pantoprazole 40 mg.": "Nicardipine LP 50 mg, amoxicilline 500 mg, paracétamol 500 mg, tramadol 50 mg, pantoprazole 40 mg.",
  "Amlodipine 5 mg, amoxicillin 1 g, paracetamol 1 g, tramadol SR 100 mg, omeprazole 20 mg. Same quality of care.": "Amlodipine 5 mg, amoxicilline 1 g, paracétamol 1 g, tramadol LP 100 mg, oméprazole 20 mg. Même qualité de soin.",
  "5,400 t/year consumed in France. Process: chlorobenzene → aminophenol → paracetamol.": "5 400 t/an consommées en France. Procédé : chlorobenzène → aminophénol → paracétamol.",
  "7,300 t/year consumed in France.": "7 300 t/an consommées en France.", "1,400 t/year consumed in France.": "1 400 t/an consommées en France.", "44 t/year. Made by fermentation.": "44 t/an. Produite par fermentation.",
  "3 t/year. Extracted from pig intestinal mucosa: energy for extraction and purification dominates.": "3 t/an. Extraite de muqueuse intestinale de porc : l'énergie d'extraction et de purification domine.",
  "From poppy farming to bulk morphine sulfate, Australia.": "De la culture du pavot au sulfate de morphine en vrac, Australie.", "Extrapolated to the 30,000 t consumed in France each year.": "Extrapolé aux 30 000 t consommées en France chaque année.",

  // ---- data: scopes and countries
  "Making the medicine, to the factory gate, plus giving it to the patient. Transport and unused medicine are not included.": "Fabrication du médicament jusqu'à la sortie d'usine, plus administration au patient. Le transport et les médicaments non utilisés ne sont pas comptés.",
  "UK model for making it, French values for giving it": "Modèle britannique pour la fabrication, valeurs françaises pour l'administration",
  "Varies with the study cited in the article": "Variable selon l'étude citée dans l'article", "Cradle to factory gate, active ingredient only": "Du berceau à la sortie d'usine, principe actif seulement", "Official default emission factor": "Facteur d'émission officiel par défaut",
  "Cradle to factory gate, excludes the infusion set": "Du berceau à la sortie d'usine, hors perfuseur", "Summary of the DGE method": "Résumé de la méthode DGE",
  "Model estimate to the factory gate: active ingredient, excipients and packaging": "Estimation par modèle jusqu'à la sortie d'usine : principe actif, excipients et conditionnement",
  "Packaging and administration materials; excludes making the drug, the catheter and transport": "Conditionnement et matériel d'administration, hors fabrication du médicament, cathéter et transport",
  "Administration materials, cradle to grave; excludes the active ingredient": "Matériel d'administration, du berceau à la tombe, hors principe actif",
  "Cradle to grave, includes the materials used to give it; excludes the catheter": "Du berceau à la tombe, matériel d'administration compris, hors cathéter",
  "France": "France", "Consumed in France, made mostly in China and India": "Consommé en France, fabriqué surtout en Chine et en Inde", "Australia": "Australie", "UK products": "Produits britanniques", "France (Lyon)": "France (Lyon)", "France (Marseille)": "France (Marseille)", "Belgium": "Belgique", "UK, USA and Australia": "Royaume-Uni, États-Unis et Australie", "Cradle to grave, includes the materials used to give it; excludes unused medicine": "Du berceau à la tombe, matériel d'administration compris, hors médicament non utilisé",

  // ---- data: how it is given
  "0 g in the official French method, 19 g in the Marseille study.": "0 g dans la méthode française officielle, 19 g dans l'étude de Marseille.",
  "Low: tubing, compresses and antiseptic weighed in Lyon, catheter and transport not counted. High: official French value for any drip. The bag itself is counted in making the medicine.": "Bas : tubulure, compresses et antiseptique pesés à Lyon, hors cathéter et transport. Haut : valeur française officielle pour toute perfusion. La poche elle-même est comptée dans la fabrication.",
  "Low: tubing, saline bag, syringe, needle, compresses and antiseptic weighed in Lyon, catheter and transport not counted. High: official French value for any drip.": "Bas : tubulure, poche de sérum physiologique, seringue, aiguille, compresses et antiseptique pesés à Lyon, hors cathéter et transport. Haut : valeur française officielle pour toute perfusion.",
  "Low: syringe pump with a catheter already in place, Marseille. High: official French value for any drip. Counted once per ampoule or vial.": "Bas : pousse-seringue avec un cathéter déjà en place, Marseille. Haut : valeur française officielle pour toute perfusion. Compté une fois par ampoule ou flacon.",
  "Official French value for one injection with a syringe: syringe, needle, compress, disinfectant and waste.": "Valeur française officielle pour une injection à la seringue : seringue, aiguille, compresse, désinfectant et déchets.",
};

// 70,000 → 70 000 and 5.8 → 5,8
const frNum = s => String(s).replace(/(\d),(?=\d{3}\b)/g, "$1 ").replace(/(\d)\.(?=\d)/g, "$1,");
// Texts that data.js builds from numbers
const FR_RULES = [
  [/^([\d.,]+ (?:mg|µg|g)) in ([\d.,]+ mL)$/, (_, a, b) => `${frNum(a)} dans ${frNum(b)}`],
  [/^(.+) (kgCO2e|quality)$/, (_, stage, what) => `${FR[stage] || stage}, ${what === "quality" ? "qualité" : "kgCO2e"}`],
  [/^(\D+?) (\d.*), by route$/, (_, name, dose) => `${FR[name] || name} ${dose}, selon la voie`],
  [/^([\d.,–]+) kgCO₂e per (kg|syringe|pen)$/, (_, n, u) => `${frNum(n)} kgCO₂e par ${{ kg: "kg", syringe: "seringue", pen: "stylo" }[u]}`],
  [/^−(\d+)% vs class average$/, (_, n) => `−${n} % par rapport à la moyenne de la classe`],
  [/^Molecule with the lowest defined daily dose in its class\. The highest-dose molecule of the class emits ×([\d.]+)\.$/, (_, n) => `Molécule à la plus faible dose définie journalière de sa classe. La molécule à la plus forte dose de la classe émet ×${frNum(n)}.`],
  [/^Made in Europe: ([\d.]+) kgCO₂e per kg\. Made outside Europe: ([\d.]+)\.$/, (_, a, b) => `Fabriqué en Europe : ${frNum(a)} kgCO₂e par kg. Fabriqué hors Europe : ${frNum(b)}.`],
  [/^Made outside Europe: ([\d.]+)\.$/, (_, n) => `Fabriqué hors Europe : ${frNum(n)}.`],
];
// undefined when there is no French text
function toFrench(en) {
  let fr = FR[en];
  if (fr === undefined) { const rule = FR_RULES.find(([re]) => re.test(en)); if (rule) fr = en.replace(...rule); }
  return fr?.replace(/ (?=[:;!?%€»])/g, " ").replace(/« /g, "« ");
}

if (typeof require !== "undefined" && require.main === module) {
  const fs = require("node:fs"), assert = require("node:assert");
  const { DATA, SRC, GIVE } = new Function(fs.readFileSync(__dirname + "/data.js", "utf8") + ";return { DATA, SRC, GIVE }")();
  const same = /^[\d\s.,–+]*(mg|µg|g|mL)?( \+ [\d.,]+ (mg|g))?$/; // plain amounts such as "500 mg" read the same in both languages
  const texts = new Set([
    ...DATA.flatMap(d => [d.cat, d.name, d.form, d.route, d.strength, d.unit, d.grp, d.text, d.note, d.scope, d.country, ...(d.breakdown || []).map(b => b[0])]),
    ...Object.values(SRC).flatMap(s => [s[4], s[5]]), ...Object.values(GIVE).map(g => g.text),
    ...[...["app.js", "photo.js", "week.js"].map(f => fs.readFileSync(__dirname + "/" + f, "utf8")).join("\n").matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)].map(m => JSON.parse(`"${m[1]}"`)),
  ].filter(x => x && !same.test(x)));
  const missing = [...texts].filter(x => toFrench(x) === undefined);
  assert.equal(toFrench("Levetiracetam 500 mg, by route"), "Lévétiracétam 500 mg, selon la voie");
  assert.equal(toFrench("70,000–85,000 kgCO₂e per kg"), "70 000–85 000 kgCO₂e par kg");
  assert.deepEqual(missing, [], "missing French texts");
  console.log(`OK, ${texts.size} texts have a French version`);
}
