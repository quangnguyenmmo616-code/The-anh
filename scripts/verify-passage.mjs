import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CHECKPOINT_EVERY, PASS_SCORE } from "../src/lib/cefr.ts";
import { seedCards } from "../src/data/seed.ts";
import { analyzePassage, SAMPLE_PASSAGE } from "../src/lib/passage.ts";
import { isUsableMachineText } from "../src/lib/translate.ts";
import { cardWord } from "../src/lib/vocab.ts";

assert.equal(CHECKPOINT_EVERY, 10);
assert.equal(PASS_SCORE, 8);
assert.ok(seedCards.length >= 2990);
const adminSrc = readFileSync(new URL("../src/lib/admin.ts", import.meta.url), "utf8");
assert.equal(/DEFAULT|135790|baked/i.test(adminSrc), false);
assert.match(adminSrc, /the-anh:admin-pin:v2/);

const hello = analyzePassage("Hello");
assert.equal(hello.words[0]?.ipaSource, "cmu");
assert.match(hello.words[0]?.ipa ?? "", /^\/.+\/$/);
assert.match(hello.words[0]?.vi ?? "", /chào/i);

const phrase = analyzePassage("Good morning everyone");
assert.equal(phrase.words[0]?.lemma, "good morning");
assert.ok(phrase.words[0]?.ipa);

const sample = analyzePassage(SAMPLE_PASSAGE);
assert.ok(sample.words.length >= 20);
assert.ok(sample.lines.length >= 3);
assert.match(sample.lines[0]?.english ?? "", /Good morning/i);
assert.match(sample.lines[0]?.ipa ?? "", /^\/.+\/$/);
assert.equal(sample.lines[0]?.ipa.includes("→"), false);
assert.ok(sample.lines.every((line) => /^\/.+\//.test(line.ipa)));
assert.ok(sample.notes.some((note) => /their|they're|there/i.test(note.title) || /their/i.test(note.body)));
assert.ok(sample.notes.some((note) => /lose|loose/i.test(note.title) || /lose/i.test(note.body)));
assert.ok(sample.notes.some((note) => note.kind === "sound"));
assert.ok(sample.notes.some((note) => note.kind === "grammar"));
const lose = sample.words.find((word) => word.lemma === "lose");
assert.ok(lose?.vi && !/^dễ nhầm/i.test(lose.vi));
const theWord = sample.words.find((word) => word.lemma === "the");
assert.equal(theWord?.ipaSource, "cmu");
assert.match(theWord?.vi ?? "", /mạo từ|cái/);
const dont = sample.words.find((word) => word.lemma === "don't");
assert.ok(dont?.vi.includes("không"));

assert.equal(isUsableMachineText("Hello", "Xin chào"), true);
assert.equal(isUsableMachineText("Hello", "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY."), false);
assert.equal(isUsableMachineText("Hello", "Hello"), false);

const unknown = analyzePassage("xyzzyq");
assert.equal(unknown.words[0]?.ipaSource, "none");
assert.equal(unknown.words[0]?.ipa, "");
assert.equal(unknown.words[0]?.vi, "");
assert.equal(unknown.lines[0]?.ipa, "/xyzzyq/");

const firstLesson = seedCards.slice(0, CHECKPOINT_EVERY);
assert.equal(firstLesson.length, 10);
assert.ok(firstLesson.every((card) => cardWord(card)));

console.log(
  JSON.stringify({
    ok: true,
    seed: seedCards.length,
    sampleWords: sample.words.length,
    sampleLines: sample.lines.map((line) => ({ n: line.n, english: line.english, ipa: line.ipa })),
    sampleNotes: sample.notes.map((note) => note.title),
    hello: hello.words[0],
  }),
);
