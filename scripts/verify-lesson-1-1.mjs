import assert from "node:assert/strict";
import { namedLessons } from "../src/data/named-lessons.ts";
import { isLessonUnlocked, lessonGate } from "../src/lib/stats.ts";
import { emptyProgress } from "../src/lib/storage.ts";

const expected = {
  "Bài 1.1": [
    ["short", "/ʃɔːrt/"],
    ["shape", "/ʃeɪp/"],
    ["English", "/ˈɪŋɡlɪʃ/"],
    ["vacation", "/veɪˈkeɪʃn/"],
    ["vision", "/ˈvɪʒn/"],
    ["usually", "/ˈjuːʒuəli/"],
    ["conclusion", "/kənˈkluːʒn/"],
    ["garage", "/ɡəˈrɑːʒ/"],
    ["decisions", "/dɪˈsɪʒnz/"],
    ["delicious", "/dɪˈlɪʃəs/"],
  ],
  "Bài 2.1": [
    ["lamb", "/læm/"],
    ["family", "/ˈfæməli/"],
    ["movie", "/ˈmuːvi/"],
    ["sum", "/sʌm/"],
    ["more", "/mɔːr/"],
    ["arm", "/ɑːrm/"],
    ["lamp", "/læmp/"],
    ["mirror", "/ˈmɪrər/"],
    ["manage", "/ˈmænɪdʒ/"],
    ["miss", "/mɪs/"],
  ],
  "Bài 2.2": [
    ["honest", "/ˈɑːnɪst/"],
    ["ignore", "/ɪɡˈnɔːr/"],
    ["son", "/sʌn/"],
    ["novel", "/ˈnɑːvl/"],
    ["never", "/ˈnevər/"],
    ["pain", "/peɪn/"],
    ["resign", "/rɪˈzaɪn/"],
    ["cinema", "/ˈsɪnəmə/"],
    ["town", "/taʊn/"],
    ["rain", "/reɪn/"],
  ],
  "Bài 2.3": [
    ["looking", "/ˈlʊkɪŋ/"],
    ["anxious", "/ˈæŋkʃəs/"],
    ["tangy", "/ˈtæŋi/"],
    ["junk", "/dʒʌŋk/"],
    ["banker", "/ˈbæŋkər/"],
    ["writing", "/ˈraɪtɪŋ/"],
    ["sing", "/sɪŋ/"],
    ["living", "/ˈlɪvɪŋ/"],
    ["pink", "/pɪŋk/"],
    ["ceiling", "/ˈsiːlɪŋ/"],
  ],
};

const lessons = namedLessons();
assert.equal(lessons.map((lesson) => lesson.titleVi).join(","), Object.keys(expected).join(","));

for (const lesson of lessons) {
  const rows = expected[lesson.titleVi];
  assert.equal(lesson.cards.length, 10, lesson.titleVi);
  for (const [i, [word, ipa]] of rows.entries()) {
    const card = lesson.cards[i];
    assert.equal(card.front, word, `${lesson.titleVi} word`);
    assert.equal(card.phonetic, ipa, `${lesson.titleVi} ${word} IPA`);
    assert.ok(card.back.trim(), `${word} missing Vietnamese`);
    assert.notEqual(card.back.trim().toLowerCase(), word.toLowerCase());
    assert.ok(card.example.trim() && card.example !== word, `${word} missing EN example`);
    assert.ok(card.exampleVi.trim(), `${word} missing VI example`);
    assert.match(card.image, /^photo:/);
  }
}

const progress = emptyProgress();
const later = { ...lessons[0], id: "kho-a1-2", number: 5 };
assert.equal(isLessonUnlocked(progress, later), true);
assert.equal(lessonGate({ ...progress, pendingQuiz: { lessonId: "bai-1-1", cardIds: [], items: [], createdAt: 0 } }, later).ok, true);

console.log("named lessons ok", lessons.length);
