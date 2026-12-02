const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const academy = fs.readFileSync("academy.js", "utf8");
const topics = [...html.matchAll(/addTopic\(\{id:'([^']+)',name:'[^']+',icon:'[^']+',prio:'[^']+',w:(\d+)/g)]
  .map(m => ({ id: m[1], w: Number(m[2]), name: m[1], icon: "•", prio: "A", lessons: [] }));
const questionMatches = [...html.matchAll(/\nQ\('([^']+)','([^']+)'/g)];
const questions = questionMatches.map((m, i) => ({
  id: m[2] + "_" + i, t: m[1], q: "Question " + i, o: ["A", "B", "C", "D"], c: [0], e: "Explanation"
}));
const app = {
  TOPICS: topics,
  QS: questions,
  LES: {},
  TM: Object.fromEntries(topics.map(t => [t.id, t])),
  V: { lesson: function() {} },
  CASE_BANK: Array.from({ length: 12 }, (_, i) => ({ id: "base" + i, title: "Base case " + i, scenario: "Test scenario " + i, steps: [["Question 1", "Answer 1"], ["Question 2", "Answer 2"], ["Question 3", "Answer 3"]] })),
  state: { st: {}, sims: [] },
  save: function() {},
  quiz: function(list, title, opts) {
    this.QZ = { list: list.map(q => ({ q: q })), title: title, sim: !!(opts && opts.sim) };
  },
  dueQs: function() { return []; },
  wrongQs: function() { return []; },
  shuffle: function(a) { return a.slice(); },
  pct: function(a, b) { return b ? Math.round(100 * a / b) : 0; },
  esc: function(s) { return String(s); },
  go: function() {},
  startCase: function() {},
  finishSim: function() {},
  startSim: function() {}
};
Object.defineProperty(app, "QZ", {
  get: function() { return this._qz; },
  set: function(v) { this._qz = v; }
});
const view = { innerHTML: "" };
const context = {
  window: { HPApp: app },
  document: { querySelector: function() { return view; } },
  setInterval: function() { return 1; },
  clearInterval: function() {},
  alert: function() {},
  Date: Date,
  Math: Math,
  Set: Set,
  String: String,
  Number: Number,
  Object: Object,
  Array: Array
};
vm.runInNewContext(academy, context, { timeout: 2000 });
if (app.CASE_BANK.length !== 50) throw new Error("Expected 50 clinical cases, got " + app.CASE_BANK.length);
const caseIds = app.CASE_BANK.map(c => c.id);
if (new Set(caseIds).size !== caseIds.length) throw new Error("Duplicate clinical case IDs found.");
if (app.CASE_BANK.some(c => !c.title || !c.scenario || !Array.isArray(c.steps) || c.steps.length !== 3 || c.steps.some(s => !s[0] || !s[1]))) throw new Error("A clinical case is incomplete.");
if (app.CASE_BANK.some(c => typeof c.source !== "string" || !/^https:\/\//.test(c.source))) throw new Error("A clinical case is missing its HTTPS source reference.");
const lessonBlock = academy.match(/const LESSON_DEEP=\{([\s\S]*?)\n\};/);
if (!lessonBlock) throw new Error("Lesson-specific deepening library is missing.");
const lessonDeepCount = [...lessonBlock[1].matchAll(/^([a-z][a-z0-9]*):\[/gm)].length;
if (lessonDeepCount < 25) throw new Error("Expected at least 25 lesson-specific deep dives, got " + lessonDeepCount);

const glossary = academy.split("const GLOSSARY=[")[1].split("];")[0];
const glossaryCount = [...glossary.matchAll(/\["[^"]+","[^"]+"\]/g)].length;
if (glossaryCount < 80) throw new Error("Expected at least 80 German glossary entries, got " + glossaryCount);
const comparisonCount = [...academy.matchAll(/^\["[^"]+ und [^"]+",\[\[/gm)].length;
if (comparisonCount < 20) throw new Error("Expected at least 20 comparison tables, got " + comparisonCount);
const allIds = new Set();
for (let i = 0; i < 6; i++) {
  app.startExam(i);
  if (!app.QZ || app.QZ.list.length !== 60) throw new Error("Musterprüfung " + (i + 1) + " does not contain 60 questions.");
  if (app.QZ.examSet !== i || app.QZ.title !== "Musterprüfung " + (i + 1)) throw new Error("Musterprüfung " + (i + 1) + " did not start correctly.");
  const actualByTopic = Object.fromEntries(topics.map(t => [t.id, 0]));
  app.QZ.list.forEach(item => { actualByTopic[item.q.t] = (actualByTopic[item.q.t] || 0) + 1; });
  const totalWeight = topics.reduce((sum, t) => sum + t.w, 0);
  const expected = topics.map(t => {
    const exact = 60 * t.w / totalWeight;
    return { id: t.id, count: Math.floor(exact), remainder: exact % 1 };
  });
  let remainder = 60 - expected.reduce((sum, t) => sum + t.count, 0);
  expected.slice().sort((a, b) => b.remainder - a.remainder).slice(0, remainder).forEach(t => t.count++);
  for (const t of expected) {
    if (actualByTopic[t.id] !== t.count) throw new Error("Musterprüfung " + (i + 1) + " has an unbalanced quota for " + t.id + ": " + actualByTopic[t.id] + " instead of " + t.count);
  }
  for (const item of app.QZ.list) {
    if (allIds.has(item.q.id)) throw new Error("Question reused across sample exams: " + item.q.id);
    allIds.add(item.q.id);
  }
}
if (allIds.size !== 360) throw new Error("Expected 360 unique exam questions, got " + allIds.size);
for (const name of ["glossar", "vergleich", "notfall", "adaptiv", "sim", "mehr", "arch"]) {
  if (typeof app.V[name] !== "function") throw new Error("Missing academy view: " + name);
}
app.V.notfall();
const flowCount = [...view.innerHTML.matchAll(/class="hp-flow"/g)].length;
if (flowCount !== 8) throw new Error("Expected 8 visual emergency algorithms, got " + flowCount);
for (const label of ["ABCDE-Ersteinschätzung", "Säugling", "Anaphylaxie", "Hitzschlag"]) {
  if (!view.innerHTML.includes(label)) throw new Error("Missing emergency algorithm: " + label);
}
console.log("Academy checks passed: 6 x 60 unique exam questions, 50 sourced cases, " + glossaryCount + " glossary entries and " + comparisonCount + " comparison tables and " + lessonDeepCount + " lesson-specific deep dives.");
