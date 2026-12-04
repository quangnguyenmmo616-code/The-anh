import assert from "node:assert/strict";
import { cardWord, formatPos, hydrateVocab, isPosTag, looksLemma } from "../src/lib/vocab.ts";

assert.equal(isPosTag("n"), true);
assert.equal(isPosTag("(v)(n)"), true);
assert.equal(isPosTag("(n)(n)(n)"), true);
assert.equal(isPosTag("(adj, adv)"), true);
assert.equal(isPosTag("adj, adv"), true);
assert.equal(isPosTag("(modal v)"), true);
assert.equal(isPosTag("modal v"), true);
assert.equal(isPosTag("(modal v) (modal v)"), true);
assert.equal(isPosTag("phr. v."), true);
assert.equal(isPosTag("Phrase"), false);
assert.equal(isPosTag("Hello"), false);
assert.equal(isPosTag("Noun"), false);
assert.equal(looksLemma("Hello"), true);
assert.equal(looksLemma("(modal v)"), false);

assert.equal(cardWord({ front: "(v)(n)" }), "");
assert.equal(cardWord({ front: "work (v)(n)" }), "work");
assert.equal(cardWord({ front: "Hello" }), "Hello");
assert.equal(cardWord({ front: "Phrase" }), "Phrase");
assert.equal(cardWord({ front: "(modal v) (modal v)" }), "");
assert.equal(cardWord({ front: "can (modal v)" }), "can");

const recovered = hydrateVocab({ front: "(v)(n)", word: "work", vi: "làm việc" });
assert.equal(recovered.front, "work");
assert.equal(recovered.pos.includes("v"), true);
assert.equal(recovered.back, "làm việc");

const stripped = hydrateVocab({ front: "affect (v)(n)", back: "ảnh hưởng" });
assert.equal(stripped.front, "affect");
assert.match(formatPos(stripped.pos), /động từ/);

const posOnly = hydrateVocab({ front: "(adj, adv)", back: "tốt" });
assert.equal(posOnly.front, "");

const modalOnly = hydrateVocab({ front: "(modal v) (modal v)", back: "có thể" });
assert.equal(modalOnly.front, "");
assert.equal(isPosTag("(modal v) (modal v)"), true);

const modalWord = hydrateVocab({ front: "(modal v)", word: "can", vi: "có thể" });
assert.equal(modalWord.front, "can");

const phrase = hydrateVocab({ word: "Phrase", pos: "n", vi: "cụm từ" });
assert.equal(phrase.front, "Phrase");
assert.equal(phrase.pos, "n");

const hello = hydrateVocab({ word: "Hello", pos: "phrase", vi: "Xin chào" });
assert.equal(hello.front, "Hello");
assert.equal(formatPos(hello.pos), "cụm từ (phrase.)");

console.log("vocab ok");
