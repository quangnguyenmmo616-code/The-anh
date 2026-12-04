import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TARGET_EXTRA = 2900;

function norm(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function slug(value) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "tu"
  );
}

function displayFront(front) {
  const trimmed = front.trim();
  if (!trimmed) return trimmed;
  return trimmed[0].toUpperCase() + trimmed.slice(1);
}

function cleanFront(front) {
  let word = front.trim();
  word = word.replace(
    /_(v|n|adj|adv|pron|prep|conj|nm|time|fruit|plants|garden|home|water|day|drink|weather|party|house)$/i,
    "",
  );
  word = word.replace(/_/g, " ");
  word = word.replace(/\s+/g, " ").trim();
  return word;
}

function coreFronts() {
  const src = readFileSync(join(root, "src/data/lessons.ts"), "utf8");
  return [...src.matchAll(/c\("[^"]+", "[^"]+", "([^"]+)"/g)].map((m) => m[1]);
}

function article(word) {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

function examplesFor(front, pos, back) {
  if (pos === "v") return [`I want to ${front}.`, `Tôi muốn ${back}.`];
  if (pos === "adj") return [`It is ${front}.`, `Nó ${back}.`];
  if (pos === "adv") return [`She did it ${front}.`, `Cô ấy làm một cách ${back}.`];
  if (pos === "prep") return [`The book is ${front} the bag.`, `Quyển sách ${back} túi.`];
  if (pos === "pron") return [`${displayFront(front)} is here.`, `${back} ở đây.`];
  if (pos === "conj") return [`Wait ${front} listen.`, `Hãy đợi ${back} hãy nghe.`];
  return [`This is ${article(front)} ${front}.`, `Đây là ${back}.`];
}

function parseTsv(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const parts = trimmed.split("\t").map((item) => item.trim());
    let front;
    let pos;
    let back;
    let example;
    let exampleVi;
    let level;
    let topic;
    if (parts.length === 5) {
      [front, pos, back, level, topic] = parts;
      front = cleanFront(front);
      [example, exampleVi] = examplesFor(front, pos, back);
    } else if (parts.length >= 7) {
      [front, pos, back, example, exampleVi, level, topic] = parts;
      front = cleanFront(front);
    } else {
      throw new Error(`Bad TSV line: ${trimmed}`);
    }
    if (!front || !back || !example || !exampleVi) {
      throw new Error(`Bad TSV line: ${trimmed}`);
    }
    rows.push({
      front,
      pos: pos || "n",
      back,
      example,
      exampleVi,
      level: level === "A2" || level === "B1" ? "A2" : "A1",
      topic: topic || "Từ vựng",
    });
  }
  return rows;
}

function topicNumber(topic) {
  const match = topic.match(/(\d+)\s*$/);
  return match ? Number(match[1]) : 0;
}

function isJargonTopic(topic) {
  const n = topicNumber(topic);
  if (topic.startsWith("Động từ nhóm") && n >= 13) return true;
  if (topic.startsWith("Trường hợp") && n >= 26) return true;
  if (topic.startsWith("Động từ nghĩ") && n >= 8) return true;
  if (topic.startsWith("Động từ cảm") && n >= 14) return true;
  if (topic.startsWith("Tính từ cảm") && n >= 11) return true;
  if (topic.startsWith("Tính từ học") && n >= 7) return true;
  if (topic.startsWith("Tính từ kết") && n >= 6) return true;
  if (topic.startsWith("Tính từ nhóm") && n >= 3) return true;
  if (topic.startsWith("Nơi công") && n >= 4) return true;
  if (topic.startsWith("Nơi nghệ") && n >= 3) return true;
  if (topic.startsWith("Nơi học") && n >= 3) return true;
  return false;
}

function isLearnerFront(front) {
  if (!/^[A-Za-z][A-Za-z0-9 '\-]{0,28}$/.test(front)) return false;
  const words = front.split(/\s+/);
  if (words.length > 4) return false;
  if (words.some((word) => word.length > 16)) return false;
  const last = words[words.length - 1].toLowerCase();
  if (["v", "n", "adj", "adv", "pron", "prep", "conj", "nm"].includes(last) && words.length > 1) {
    return false;
  }
  return true;
}

function parseConfuseCards() {
  const src = readFileSync(join(root, "src/data/confuse.ts"), "utf8");
  const cards = [];
  const pairRe =
    /\.\.\.pair\(\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)"\s*,?\s*\)/g;
  const trioRe =
    /\.\.\.trio\(\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)"\s*,?\s*\)/g;
  let match;
  while ((match = pairRe.exec(src))) {
    const [, a, b, , aEn, aVi, bEn, bVi] = match;
    cards.push({ front: a, back: `dễ nhầm với ${b}`, example: aEn, exampleVi: aVi });
    cards.push({ front: b, back: `dễ nhầm với ${a}`, example: bEn, exampleVi: bVi });
  }
  while ((match = trioRe.exec(src))) {
    const [, a, b, c, , aEn, aVi, bEn, bVi, cEn, cVi] = match;
    cards.push({ front: a, back: `dễ nhầm với ${b}, ${c}`, example: aEn, exampleVi: aVi });
    cards.push({ front: b, back: `dễ nhầm với ${a}, ${c}`, example: bEn, exampleVi: bVi });
    cards.push({ front: c, back: `dễ nhầm với ${a}, ${b}`, example: cEn, exampleVi: cVi });
  }
  return cards.map((card) => ({
    front: cleanFront(card.front),
    pos: "n",
    back: card.back,
    example: card.example,
    exampleVi: card.exampleVi,
    level: "A2",
    topic: "Từ dễ nhầm",
  }));
}

function card(lessonId, row, index) {
  const shown = displayFront(row.front);
  const s = slug(shown);
  return {
    id: `${lessonId}-${index}-${s}`,
    lessonId,
    front: shown,
    phonetic: "",
    back: row.back,
    example: row.example,
    exampleVi: row.exampleVi,
    image: `ill:${s}`,
  };
}

const seen = new Set(coreFronts().map(norm));
const files = readdirSync(join(root, "scripts/vocab"))
  .filter((name) => name.endsWith(".tsv"))
  .sort();
const rows = [];
for (const file of files) {
  rows.push(...parseTsv(readFileSync(join(root, "scripts/vocab", file), "utf8")));
}

const unique = [];
function take(row) {
  const front = cleanFront(row.front);
  const k = norm(front);
  if (!k || seen.has(k) || !isLearnerFront(front) || isJargonTopic(row.topic || "")) return false;
  seen.add(k);
  unique.push({ ...row, front });
  return true;
}

for (const row of parseConfuseCards()) take(row);
for (const row of rows) take(row);

if (unique.length < TARGET_EXTRA) {
  throw new Error(`Need ~${TARGET_EXTRA} new unique words, got ${unique.length}`);
}

const keep = unique.slice(0, TARGET_EXTRA);
const groups = new Map();
for (const row of keep) {
  const list = groups.get(row.topic) ?? [];
  list.push(row);
  groups.set(row.topic, list);
}

const lessons = [];
let n = 0;
function flush(titleVi, titleEn, level, topic, batch) {
  if (batch.length !== 20) throw new Error(`Lesson ${titleEn} has ${batch.length} cards`);
  n += 1;
  const id = `bai-${String(n).padStart(3, "0")}-${slug(titleEn)}`;
  lessons.push({
    id,
    number: n,
    titleVi,
    titleEn,
    level: level === "A2" || level === "B1" ? "A2" : "A1",
    topic,
    blurb: `${batch.length} từ về ${titleVi.toLowerCase()}.`,
    cards: batch.map((row, index) => card(id, row, index)),
  });
}

const remainder = [];
for (const [topic, list] of groups) {
  let i = 0;
  let part = 1;
  while (i + 20 <= list.length) {
    const batch = list.slice(i, i + 20);
    const level = batch.filter((row) => row.level === "A2").length >= 10 ? "A2" : "A1";
    const suffix = list.length > 20 ? ` ${part}` : "";
    const titleVi = topic + suffix;
    const titleEn = topic.startsWith("Từ dễ nhầm") ? `Easily confused${suffix}` : titleVi;
    flush(titleVi, titleEn, level, topic, batch);
    part += 1;
    i += 20;
  }
  remainder.push(...list.slice(i));
}
while (remainder.length >= 20) {
  const batch = remainder.splice(0, 20);
  flush(`Từ thêm ${n + 1}`, `Extra ${n + 1}`, "A2", "Từ thêm", batch);
}

writeFileSync(join(root, "src/data/extra-lessons.json"), JSON.stringify(lessons));
const extraCards = lessons.reduce((sum, lesson) => sum + lesson.cards.length, 0);
const fronts = lessons.flatMap((lesson) => lesson.cards.map((item) => norm(item.front)));
const dup = fronts.length - new Set(fronts).size;
const report = {
  extraLessons: lessons.length,
  extraCards,
  skippedCore: coreFronts().length,
  leftoverDropped: keep.length - extraCards,
  duplicateFronts: dup,
};
console.log(JSON.stringify(report, null, 2));
if (extraCards < 2800) throw new Error("Deck too small");
if (dup) throw new Error("Duplicate fronts in extra deck");
if (lessons.some((lesson) => lesson.cards.length !== 20)) throw new Error("Lesson size != 20");
