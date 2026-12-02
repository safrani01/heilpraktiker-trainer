const fs = require("node:fs");
const html = fs.readFileSync("index.html", "utf8");
const checks = [
  ["pass threshold", "Math.ceil(z.list.length*.75)"],
  ["unanswered counter", "const unanswered=z.list.filter(x=>x.sel.length!==x.q.c.length).length"],
  ["topic accuracy", "pct(byT[k].ok,byT[k].n)"],
  ["selected answers", "Deine Auswahl:"],
  ["correct answers", "Richtige Antwort:"],
  ["review wrong answers", "HPApp.quiz(window.__lastSimReview,'Fehlerwiederholung')"],
  ["partial-answer label", "Unvollständig beantwortet"],
  ["persisted exam history", "S.sims.push({date:iso(today()),title:z.title,ok,n:z.list.length,unanswered})"]
];
const start = html.indexOf("function finishSim()");
const end = html.indexOf("// ---- Archiv ----", start);
if (start < 0 || end < 0) throw new Error("Mock exam result function not found.");
const result = html.slice(start, end);
const missing = checks.filter(([,token]) => !result.includes(token));
if (missing.length) throw new Error("Missing exam result feature(s): " + missing.map(([name])=>name).join(", "));
console.log("Mock exam result checks passed: scoring, unanswered/partial answers, topic analysis, selected/correct answers, retry and saved history.");
