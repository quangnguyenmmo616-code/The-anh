import { confuseNote } from "../data/confuse";
import { seedCards } from "../data/seed";
import type { ConfuseNote } from "./types";
import { cardIpa, cardVi, cardWord } from "./vocab";

export const MAX_PASSAGE_CHARS = 2500;

export const SAMPLE_PASSAGE =
  "Good morning. Please be quiet in the library. Their house is near the school, and they're waiting outside. Don't lose your keys — this shirt is too loose. The weather is quite hot today.";

type LexItem = { word: string; ipa: string; vi: string; words: number };

function lemmaKey(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const FUNCTION_WORDS: Record<string, LexItem> = {
  the: { word: "the", ipa: "/ðə/", vi: "cái / những (mạo từ)", words: 1 },
  a: { word: "a", ipa: "/ə/", vi: "một (mạo từ)", words: 1 },
  an: { word: "an", ipa: "/æn/", vi: "một (trước nguyên âm)", words: 1 },
  is: { word: "is", ipa: "/ɪz/", vi: "thì / là", words: 1 },
  are: { word: "are", ipa: "/ɑr/", vi: "thì / là", words: 1 },
  was: { word: "was", ipa: "/wʌz/", vi: "đã là", words: 1 },
  were: { word: "were", ipa: "/wɜr/", vi: "đã là", words: 1 },
  be: { word: "be", ipa: "/bi/", vi: "là / thì", words: 1 },
  been: { word: "been", ipa: "/bɪn/", vi: "đã (been)", words: 1 },
  this: { word: "this", ipa: "/ðɪs/", vi: "này", words: 1 },
  that: { word: "that", ipa: "/ðæt/", vi: "kia / rằng", words: 1 },
  these: { word: "these", ipa: "/ðiz/", vi: "những cái này", words: 1 },
  those: { word: "those", ipa: "/ðoʊz/", vi: "những cái kia", words: 1 },
  it: { word: "it", ipa: "/ɪt/", vi: "nó", words: 1 },
  i: { word: "I", ipa: "/aɪ/", vi: "tôi", words: 1 },
  you: { word: "you", ipa: "/ju/", vi: "bạn", words: 1 },
  he: { word: "he", ipa: "/hi/", vi: "anh ấy", words: 1 },
  she: { word: "she", ipa: "/ʃi/", vi: "cô ấy", words: 1 },
  we: { word: "we", ipa: "/wi/", vi: "chúng tôi", words: 1 },
  they: { word: "they", ipa: "/ðeɪ/", vi: "họ", words: 1 },
  my: { word: "my", ipa: "/maɪ/", vi: "của tôi", words: 1 },
  me: { word: "me", ipa: "/mi/", vi: "tôi (tân ngữ)", words: 1 },
  him: { word: "him", ipa: "/hɪm/", vi: "anh ấy (tân ngữ)", words: 1 },
  her: { word: "her", ipa: "/hɜr/", vi: "cô ấy / của cô ấy", words: 1 },
  us: { word: "us", ipa: "/ʌs/", vi: "chúng tôi (tân ngữ)", words: 1 },
  our: { word: "our", ipa: "/ɑr/", vi: "của chúng tôi", words: 1 },
  them: { word: "them", ipa: "/ðɛm/", vi: "họ (tân ngữ)", words: 1 },
  his: { word: "his", ipa: "/hɪz/", vi: "của anh ấy", words: 1 },
  not: { word: "not", ipa: "/nɑt/", vi: "không", words: 1 },
  "don't": { word: "don't", ipa: "/doʊnt/", vi: "không (do not)", words: 1 },
  "doesn't": { word: "doesn't", ipa: "/dʌzənt/", vi: "không (does not)", words: 1 },
  "didn't": { word: "didn't", ipa: "/dɪdənt/", vi: "đã không", words: 1 },
  "isn't": { word: "isn't", ipa: "/ˈɪzənt/", vi: "không phải", words: 1 },
  "aren't": { word: "aren't", ipa: "/ɑrnt/", vi: "không phải", words: 1 },
  "can't": { word: "can't", ipa: "/kænt/", vi: "không thể", words: 1 },
  "won't": { word: "won't", ipa: "/woʊnt/", vi: "sẽ không", words: 1 },
  of: { word: "of", ipa: "/ʌv/", vi: "của", words: 1 },
  to: { word: "to", ipa: "/tu/", vi: "đến / để", words: 1 },
  for: { word: "for", ipa: "/fɔr/", vi: "cho", words: 1 },
  with: { word: "with", ipa: "/wɪð/", vi: "với", words: 1 },
  from: { word: "from", ipa: "/frʌm/", vi: "từ", words: 1 },
  on: { word: "on", ipa: "/ɑn/", vi: "trên", words: 1 },
  at: { word: "at", ipa: "/æt/", vi: "ở", words: 1 },
  as: { word: "as", ipa: "/æz/", vi: "như", words: 1 },
  or: { word: "or", ipa: "/ɔr/", vi: "hoặc", words: 1 },
  but: { word: "but", ipa: "/bʌt/", vi: "nhưng", words: 1 },
  if: { word: "if", ipa: "/ɪf/", vi: "nếu", words: 1 },
  so: { word: "so", ipa: "/soʊ/", vi: "vậy / vì vậy", words: 1 },
  have: { word: "have", ipa: "/hæv/", vi: "có", words: 1 },
  has: { word: "has", ipa: "/hæz/", vi: "có", words: 1 },
  had: { word: "had", ipa: "/hæd/", vi: "đã có", words: 1 },
  do: { word: "do", ipa: "/du/", vi: "làm / trợ động từ", words: 1 },
  does: { word: "does", ipa: "/dʌz/", vi: "làm", words: 1 },
  did: { word: "did", ipa: "/dɪd/", vi: "đã làm", words: 1 },
  will: { word: "will", ipa: "/wɪl/", vi: "sẽ", words: 1 },
  can: { word: "can", ipa: "/kæn/", vi: "có thể", words: 1 },
  could: { word: "could", ipa: "/kʊd/", vi: "có thể (quá khứ)", words: 1 },
  would: { word: "would", ipa: "/wʊd/", vi: "sẽ (điều kiện)", words: 1 },
  should: { word: "should", ipa: "/ʃʊd/", vi: "nên", words: 1 },
  may: { word: "may", ipa: "/meɪ/", vi: "có thể", words: 1 },
  must: { word: "must", ipa: "/mʌst/", vi: "phải", words: 1 },
  waiting: { word: "waiting", ipa: "/ˈweɪtɪŋ/", vi: "đang đợi", words: 1 },
  keys: { word: "keys", ipa: "/kiz/", vi: "chìa khóa (số nhiều)", words: 1 },
  house: { word: "house", ipa: "/haʊs/", vi: "nhà", words: 1 },
};

function recoverGloss(word: string, back: string) {
  if (back && !/^dễ nhầm với/i.test(back)) return back;
  const note = confuseNote(word);
  if (!note) return back;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = note.noteVi.match(new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*([^.]+)`, "i"));
  if (match?.[1]) return match[1].trim();
  return back;
}

const LEXICON: Map<string, LexItem> = (() => {
  const map = new Map<string, LexItem>();
  for (const card of seedCards) {
    const word = cardWord(card) || card.front;
    const key = lemmaKey(word);
    if (!key || map.has(key)) continue;
    map.set(key, {
      word,
      ipa: cardIpa(card),
      vi: recoverGloss(word, cardVi(card)),
      words: key.split(" ").filter(Boolean).length,
    });
  }
  for (const [key, item] of Object.entries(FUNCTION_WORDS)) {
    if (!map.has(key)) map.set(key, item);
  }
  return map;
})();

function lookupItem(lemma: string): LexItem | undefined {
  const direct = LEXICON.get(lemma);
  if (direct) return direct;
  const stems: string[] = [];
  if (lemma.endsWith("ing") && lemma.length > 5) {
    stems.push(lemma.slice(0, -3), `${lemma.slice(0, -3)}e`);
  }
  if (lemma.endsWith("ed") && lemma.length > 4) {
    stems.push(lemma.slice(0, -2), lemma.slice(0, -1));
  }
  if (lemma.endsWith("ies") && lemma.length > 4) stems.push(`${lemma.slice(0, -3)}y`);
  if (lemma.endsWith("es") && lemma.length > 4) stems.push(lemma.slice(0, -2));
  if (lemma.endsWith("s") && lemma.length > 3 && !lemma.endsWith("ss")) stems.push(lemma.slice(0, -1));
  for (const stem of stems) {
    const hit = LEXICON.get(stem);
    if (hit) return hit;
  }
  return FUNCTION_WORDS[lemma];
}

export type PassageWord = {
  raw: string;
  lemma: string;
  ipa: string;
  ipaSource: "cmu" | "none";
  vi: string;
  confuse?: ConfuseNote;
};

export type PassageNote = {
  kind: "confuse" | "sound" | "grammar";
  title: string;
  body: string;
};

export type PassageLine = {
  n: number;
  english: string;
  ipa: string;
  words: PassageWord[];
};

export type PassageAnalysis = {
  words: PassageWord[];
  lines: PassageLine[];
  notes: PassageNote[];
  known: number;
};

export function clipPassage(text: string) {
  return text.slice(0, MAX_PASSAGE_CHARS);
}

export function splitPassageSentences(text: string): string[] {
  const trimmed = clipPassage(text).trim();
  if (!trimmed) return [];
  const parts: string[] = [];
  const re = /[^.!?]+(?:[.!?]+|$)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(trimmed))) {
    const sentence = match[0].replace(/\s+/g, " ").trim();
    if (sentence) parts.push(sentence);
  }
  return parts;
}

function stripIpaSlashes(ipa: string) {
  return ipa.replace(/^\/+|\/+$/g, "").trim();
}

export function joinSentenceIpa(words: PassageWord[]): string {
  const inner = words
    .map((word) => (word.ipa ? stripIpaSlashes(word.ipa) : word.raw))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return inner ? `/${inner}/` : "";
}

function wordPieces(text: string) {
  return (text.match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) ?? []).map((raw) => ({
    raw,
    lemma: lemmaKey(raw),
  }));
}

function lookupSpan(lemmas: string[], from: number): { item: LexItem; span: number } | null {
  const max = Math.min(6, lemmas.length - from);
  for (let n = max; n >= 1; n -= 1) {
    const key = lemmas.slice(from, from + n).join(" ");
    const item = n === 1 ? lookupItem(key) : LEXICON.get(key);
    if (item) return { item, span: n };
  }
  return null;
}

function tokenizeWords(text: string): PassageWord[] {
  const pieces = wordPieces(text);
  const lemmas = pieces.map((piece) => piece.lemma);
  const words: PassageWord[] = [];
  let i = 0;
  while (i < pieces.length) {
    const hit = lookupSpan(lemmas, i);
    if (hit && hit.span > 1) {
      const raw = pieces
        .slice(i, i + hit.span)
        .map((piece) => piece.raw)
        .join(" ");
      words.push({
        raw,
        lemma: lemmaKey(raw),
        ipa: hit.item.ipa,
        ipaSource: hit.item.ipa ? "cmu" : "none",
        vi: hit.item.vi,
        confuse: confuseNote(raw) || confuseNote(hit.item.word),
      });
      i += hit.span;
      continue;
    }
    const piece = pieces[i];
    const item = hit?.item;
    words.push({
      raw: piece.raw,
      lemma: piece.lemma,
      ipa: item?.ipa ?? "",
      ipaSource: item?.ipa ? "cmu" : "none",
      vi: item?.vi ?? "",
      confuse: confuseNote(piece.raw) || confuseNote(piece.lemma),
    });
    i += 1;
  }
  return words;
}

export function analyzePassage(text: string): PassageAnalysis {
  const clipped = clipPassage(text);
  const lines: PassageLine[] = splitPassageSentences(clipped).map((english, index) => {
    const words = tokenizeWords(english);
    return {
      n: index + 1,
      english,
      ipa: joinSentenceIpa(words),
      words,
    };
  });
  const words = lines.flatMap((line) => line.words);
  return {
    words,
    lines,
    notes: collectNotes(clipped, words),
    known: words.filter((word) => word.ipaSource === "cmu").length,
  };
}

function addNote(notes: PassageNote[], seen: Set<string>, note: PassageNote) {
  const id = `${note.kind}:${note.title}`;
  if (seen.has(id)) return;
  seen.add(id);
  notes.push(note);
}

function collectNotes(text: string, words: PassageWord[]): PassageNote[] {
  const notes: PassageNote[] = [];
  const seen = new Set<string>();
  const ipa = words.map((word) => word.ipa).join(" ");
  const lower = ` ${text.toLowerCase()} `;

  for (const word of words) {
    if (!word.confuse) continue;
    addNote(notes, seen, {
      kind: "confuse",
      title: `Dễ nhầm: ${word.raw} / ${word.confuse.with}`,
      body: `${word.confuse.noteVi} Ví dụ: ${word.confuse.thisEn} (${word.confuse.thisVi}).`,
    });
  }

  if (/[θð]/.test(ipa) || /\bth[aeiouy]/i.test(text)) {
    addNote(notes, seen, {
      kind: "sound",
      title: "Âm th /θ/ /ð/",
      body: "Think, three: lưỡi giữa răng, không giọng (/θ/). This, the, weather: có rung dây thanh (/ð/). Không đọc thành /s/ hay /z/.",
    });
  }
  if (/ʃ/.test(ipa) || /sh|tion|sure/i.test(text)) {
    addNote(notes, seen, {
      kind: "sound",
      title: "Âm /ʃ/ (sh)",
      body: "Ship, she, shirt: môi hơi tròn, gió qua khe — không phải /s/ như sip.",
    });
  }
  if (/æ/.test(ipa)) {
    addNote(notes, seen, {
      kind: "sound",
      title: "Nguyên âm /æ/",
      body: "Cat, have, thank: miệng mở ngang, khác /e/ trong bed. Giọng Mỹ (CMUdict) thường mở hơn giọng Anh.",
    });
  }
  if (/\br\b|r[aeiou]|[aeiou]r/i.test(text)) {
    addNote(notes, seen, {
      kind: "sound",
      title: "R tiếng Mỹ và tiếng Anh",
      body: "Giọng Mỹ (CMUdict) đọc r sau nguyên âm (car, near). Giọng Anh thường bỏ r đó, trừ khi từ sau bắt đầu bằng nguyên âm.",
    });
  }

  if (/\b(their|there|they're|there're)\b/i.test(text)) {
    addNote(notes, seen, {
      kind: "grammar",
      title: "their / there / they're",
      body: "their = của họ; there = ở đó; they're = they are. Không đổi chỗ được dù phát âm gần giống.",
    });
  }
  if (/\b(your|you're)\b/i.test(text)) {
    addNote(notes, seen, {
      kind: "grammar",
      title: "your / you're",
      body: "your = của bạn. you're = you are. Nếu thay bằng you are mà câu vẫn đúng thì phải viết you're.",
    });
  }
  if (/\b(its|it's)\b/i.test(text)) {
    addNote(notes, seen, {
      kind: "grammar",
      title: "its / it's",
      body: "its = của nó (không có dấu nháy). it's = it is / it has.",
    });
  }
  if (/\b(a|an|the)\b/i.test(lower)) {
    addNote(notes, seen, {
      kind: "grammar",
      title: "Mạo từ a / an / the",
      body: "a + phụ âm (a school). an + nguyên âm (an apple). the khi người nghe đã biết vật đó (the library).",
    });
  }
  if (/\b\w+ing\b/i.test(text) && /\b(am|is|are|'re|'m|'s|was|were)\b/i.test(text)) {
    addNote(notes, seen, {
      kind: "grammar",
      title: "Hiện tại tiếp diễn",
      body: "be + V-ing (they're waiting) = đang xảy ra lúc nói. Không dùng với động từ trạng thái như know, want.",
    });
  }
  if (/\b(don't|doesn't|didn't|isn't|aren't|can't|won't|shouldn't)\b/i.test(text)) {
    addNote(notes, seen, {
      kind: "grammar",
      title: "Dạng rút gọn phủ định",
      body: "don't = do not; doesn't = does not (ngôi 3 số ít). Dấu nháy thay cho chữ bị lược.",
    });
  }

  return notes;
}

export function wordGlossLines(words: PassageWord[]) {
  return words
    .filter((word) => word.vi)
    .map((word) => `${word.raw}: ${word.vi}`)
    .filter((line, index, all) => all.indexOf(line) === index);
}
