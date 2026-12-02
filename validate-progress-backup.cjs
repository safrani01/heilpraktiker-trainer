const fs = require("node:fs");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");
const errors = [];
const exportFn = html.match(/function expo\(\)\{([\s\S]*?)\n\}/);
const importFn = html.match(/function impo\(\)\{([\s\S]*?)\n\}/);
if (!exportFn) errors.push("Progress export function is missing.");
if (!importFn) errors.push("Progress import function is missing.");
if (exportFn) {
  for (const token of ["app:'heilpraktiker-trainer'", "formatVersion:1", "exportedAt:", "data:S", "URL.revokeObjectURL"]) {
    if (!exportFn[1].includes(token)) errors.push("Backup export is missing: " + token);
  }
}
if (importFn) {
  const body = importFn[1];
  for (const token of ["JSON.parse", "parsed.app==='heilpraktiker-trainer'", "parsed.formatVersion!==1", "known.some", "file.size>5*1024*1024", "Array.isArray(data.sims)", "Number(data.dailyGoal)>50", "Ungültiges Prüfungsdatum", "confirm(", "localStorage.setItem(KEY,JSON.stringify(data))", "Dein bisheriger Lernstand blieb unverändert"]) {
    if (!body.includes(token)) errors.push("Backup import is missing safety check: " + token);
  }
  if (body.indexOf("localStorage.setItem(KEY,JSON.stringify(data))") < body.indexOf("confirm(")) errors.push("Backup import writes data before user confirmation.");
}
if (!/const CACHE='hp-lernademie-v\d+'/.test(sw)) errors.push("Service worker cache version is missing.");
for (const asset of ["./index.html", "./manifest.webmanifest", "./academy.js", "./enhancements.js"]) {
  if (!sw.includes("'" + asset + "'")) errors.push("Service worker core cache omits " + asset + ".");
}
if (!html.includes('onclick="expo()"') || !html.includes('onclick="impo()"')) errors.push("Backup controls are not connected in the settings screen.");
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Progress backup checks passed: versioned export, legacy import, file-size limit, schema validation, explicit confirmation and PWA cache coverage.");
