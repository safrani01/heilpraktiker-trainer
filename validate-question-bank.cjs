const fs = require("node:fs");
const html = fs.readFileSync("index.html", "utf8");
const errors = [];
const topicIds = [...html.matchAll(/addTopic\\(\\{id:'([^']+)'/g)].map(m => m[1]);
const lessonIds = new Set([...html.matchAll(/\\{id:'([^']+)',title:'[^']+',pts:\\[/g)].map(m => m[1]));
const pattern = /Q\\('([^']+)','([^']+)','([^']*)',"((?:[^"\\\\]|\\\\.)*)",(\\[[\\s\\S]*?\\]),(\\[[\\d,\\s]*\\]),"((?:[^"\\\\]|\\\\.)*)"(?:,'([^']*)')?\\);/g;
const questions = [...html.matchAll(pattern)].map((m, i) => {
  let options, correct;
  try { options = JSON.parse(m[5]); correct = JSON.parse(m[6]); }
  catch { errors.push("Question " + i + " has malformed option/answer JSON."); return null; }
  return { topic:m[1], lesson:m[2], type:m[3], prompt:JSON.parse('"' + m[4] + '"'), options, correct, explanation:JSON.parse('"' + m[7] + '"') };
}).filter(Boolean);
const byTopic = Object.fromEntries(topicIds.map(id => [id, 0]));
const byLesson = new Map();
const seen = new Map();
for (const [i,q] of questions.entries()) {
  byTopic[q.topic] = (byTopic[q.topic] || 0) + 1;
  byLesson.set(q.lesson, (byLesson.get(q.lesson) || 0) + 1);
  if (!topicIds.includes(q.topic)) errors.push("Question " + i + " references unknown topic " + q.topic + ".");
  if (!lessonIds.has(q.lesson)) errors.push("Question " + i + " references unknown lesson " + q.lesson + ".");
  if (!q.prompt.trim() || q.prompt.length < 12) errors.push("Question " + i + " has an empty/too-short prompt.");
  if (!Array.isArray(q.options) || q.options.length < 4) errors.push("Question " + i + " has fewer than four options.");
  if (!Array.isArray(q.correct) || !q.correct.length || q.correct.some(x => !Number.isInteger(x) || x < 0 || x >= q.options.length) || new Set(q.correct).size !== q.correct.length) errors.push("Question " + i + " has invalid correct-answer indices.");
  if (q.options.some(x => typeof x !== "string" || !x.trim())) errors.push("Question " + i + " has an empty option.");
  if (!q.explanation.trim()) errors.push("Question " + i + " has no explanation.");
  const key = q.prompt.toLocaleLowerCase("de-DE").normalize("NFC").replace(/[^\\p{L}\\p{N}]+/gu, " ").trim();
  if (seen.has(key)) errors.push("Duplicate question prompt: \"" + q.prompt + "\" (records " + seen.get(key) + " and " + i + ").");
  else seen.set(key, i);
}
for (const id of topicIds) if ((byTopic[id] || 0) < 15) errors.push("Topic " + id + " has fewer than 15 questions.");
for (const id of lessonIds) if (!byLesson.has(id)) errors.push("Lesson " + id + " has no linked question.");
if (topicIds.length !== 20) errors.push("Expected 20 topics, found " + topicIds.length + ".");
if (lessonIds.size !== 84) errors.push("Expected 84 lesson records, found " + lessonIds.size + ".");
if (questions.length !== 466) errors.push("Expected 466 question records, found " + questions.length + ".");
if (errors.length) { console.error(errors.join("\\n")); process.exit(1); }
console.log("Question-bank audit passed: " + topicIds.length + " topics, " + lessonIds.size + " lessons, " + questions.length + " unique questions; options, answer indices, explanations and lesson links valid.");
console.log("Per-topic question counts: " + Object.entries(byTopic).map(([id,n]) => id + "=" + n).join(", "));
