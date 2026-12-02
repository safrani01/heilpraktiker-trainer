const fs = require("node:fs");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");
const credits = fs.readFileSync("IMAGE_CREDITS.md", "utf8");
const errors = [];
const topicIds = [...html.matchAll(/addTopic\(\{id:'([^']+)'/g)].map(m => m[1]);
const mediaBlock = html.match(/const TOPIC_MEDIA=\{([\s\S]*?)\n\};\nconst TOPIC_MEDIA_BY_ID=/);
const keyBlock = html.match(/const TOPIC_MEDIA_KEY=\{([^}]+)\};/);
if (!mediaBlock || !keyBlock) throw new Error("Topic image maps are missing.");
const mediaKeys = new Set([...mediaBlock[1].matchAll(/^\s*([a-z]+):\{file:/gm)].map(m => m[1]));
const topicMap = Object.fromEntries([...keyBlock[1].matchAll(/([a-z]+):'([a-z]+)'/g)].map(m => [m[1], m[2]]));
for (const id of topicIds) {
  if (!topicMap[id]) errors.push("No topic-level image assignment: " + id);
  else if (!mediaKeys.has(topicMap[id])) errors.push("Unknown image key for topic " + id + ": " + topicMap[id]);
}
for (const m of mediaBlock[1].matchAll(/file:'([^']+)',page:'([^']+)',alt:'([^']+)',credit:'([^']+)'/g)) {
  if (!m[1] || !m[2].startsWith("https://commons.wikimedia.org/wiki/File:") || !m[3] || !m[4]) {
    errors.push("Incomplete or non-Commons image metadata: " + m[1]);
  }
  if (!credits.includes(m[2])) errors.push("Missing image credit row: " + m[1]);
}
if (!html.includes("TOPIC_MEDIA_BY_ID[id]||TOPIC_MEDIA[TOPIC_MEDIA_KEY[topicId]")) errors.push("Lesson image selection does not use topic-specific media.");
if (!html.includes("S.daily[today()]") || !html.includes("d.questions=(d.questions||0)+1")) errors.push("Daily question activity is not recorded.");
if (!html.includes("S.dailyGoal=Math.min(50") || !html.includes("function toggleLessonDone")) errors.push("Daily goal or lesson activity tracking is missing.");
if (!html.includes("s.box<6")) errors.push("Long-term spaced repetition does not include mastered questions.");
if (!html.includes("max-height:140px") || !html.includes("max-height:180px")) errors.push("Mobile lesson image constraints are missing.");
if (!html.includes('<script src="./enhancements.js"></script>')) errors.push("Enhancement script is not loaded.");
if (!sw.includes("'./enhancements.js'") || !/const CACHE='hp-lernademie-v[0-9]+'/.test(sw)) errors.push("Service worker cache was not updated for the enhancement script.");
if (topicIds.length !== 20) errors.push("Expected 20 topic image assignments, found " + topicIds.length);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Image and learning checks passed: " + topicIds.length + " topic mappings, documented Commons sources, mobile image sizing, daily goals and spaced repetition.");
