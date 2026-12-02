const fs = require("node:fs");
const html = fs.readFileSync("index.html", "utf8");
const required = [
  "MenB (Säuglinge ab 2 Monaten",
  "MenACWY (12–14 J.",
  "Hypoglykämie: Warnschwelle <70 mg/dl",
  "<54 mg/dl (<3,0 mmol/l)",
  "5 Rückenschläge und 5 Thoraxstöße",
  "Beine nicht routinemäßig hochlagern",
  "trockene Haut ist keine Voraussetzung",
  "akute Organschädigung",
  "Keine Rückatmung in Tüten oder Beutel"
];
const forbidden = [
  "Meningokokken C/B",
  "Hypoglykämie (< 50–60 mg/dl)",
  "Rückatmung nur bei sicherem Ausschluss anderer Ursachen",
  "Schocklage (Beine hoch",
  "Hitzschlag: > 40 °C, Bewusstseinsstörung, trockene heiße Haut",
  "Hypertensive Krise (> 180/120 mmHg mit Symptomen"
];
const missing = required.filter(s => !html.includes(s));
const stale = forbidden.filter(s => html.includes(s));
if (missing.length || stale.length) {
  if (missing.length) console.error("Missing current safety content: " + missing.join("; "));
  if (stale.length) console.error("Outdated or unsafe content remains: " + stale.join("; "));
  process.exit(1);
}
console.log("Medical content checks passed: STIKO 2026, hypoglycemia thresholds, ERC 2025 first aid and emergency-positioning corrections.");
