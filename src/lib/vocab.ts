/** Map seed/import aliases onto one card shape. Recover swapped pos/word/gloss. */

export type LooseVocab = Record<string, unknown>;

const POS_CANON: Record<string, string> = {
  n: "n",
  noun: "n",
  danh: "n",
  danhtu: "n",
  v: "v",
  verb: "v",
  dongtu: "v",
  adj: "adj",
  adjective: "adj",
  tinhtu: "adj",
  adv: "adv",
  adverb: "adv",
  trangtu: "adv",
  prep: "prep",
  preposition: "prep",
  gioitu: "prep",
  pron: "pron",
  pronoun: "pron",
  daitu: "pron",
  conj: "conj",
  conjunction: "conj",
  lientu: "conj",
  det: "det",
  determiner: "det",
  art: "det",
  article: "det",
  int: "int",
  interj: "int",
  interjection: "int",
  exclamation: "int",
  thantu: "int",
  phrase: "phrase",
  phr: "phrase",
  idiom: "phrase",
  cumtu: "phrase",
};

export const POS_LABEL_VI: Record<string, string> = {
  n: "danh từ",
  v: "động từ",
  adj: "tính từ",
  adv: "trạng từ",
  prep: "giới từ",
  pron: "đại từ",
  conj: "liên từ",
  det: "từ hạn định",
  int: "thán từ",
  phrase: "cụm từ",
};

function raw(value: unknown) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function posKey(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[.()]/g, "")
    .replace(/\s+/g, "");
}

const SHORT_POS = new Set(["n", "v", "adj", "adv", "prep", "pron", "conj", "det", "art", "int", "interj", "phr"]);

export function isPosTag(value: string) {
  // Only short codes. "noun" / "verb" / "phrase" are real English headwords in the deck.
  return SHORT_POS.has(posKey(value));
}

export function canonPos(value: string) {
  return POS_CANON[posKey(value)] || "";
}

export function looksEnglish(value: string) {
  return /[a-zA-Z]/.test(value) && !/[àáạảãăằắặẳẵâầấậẩẫèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(value);
}

export function looksVietnamese(value: string) {
  return /[àáạảãăằắặẳẵâầấậẩẫèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(value);
}

function first(record: LooseVocab, keys: string[]) {
  for (const key of keys) {
    const value = raw(record[key]);
    if (value) return value;
  }
  return "";
}

function guessPos(word: string) {
  const text = word.trim();
  if (!text) return "";
  if (/[\s?'’!]/.test(text) || text.length > 18) return "phrase";
  return "";
}

export function formatPos(pos: string) {
  const canon = canonPos(pos);
  if (!canon) return "";
  const vi = POS_LABEL_VI[canon] || canon;
  return `${vi} (${canon}.)`;
}

export function hydrateVocab(record: LooseVocab) {
  const explicitWord = first(record, ["word", "english", "term", "vocabulary", "tuvung"]);
  const explicitFront = first(record, ["front", "en"]);
  const explicitPos = canonPos(first(record, ["pos", "partOfSpeech", "part_of_speech", "wordclass", "loaitu"]));
  let vi = first(record, ["vi", "vietnamese", "meaning", "gloss", "dich", "back"]);
  let word = explicitWord || explicitFront;
  let pos = explicitPos;

  // Seed/import put POS in the word column (n / N / noun) and the English headword elsewhere.
  if (isPosTag(word)) {
    pos = pos || canonPos(word);
    const recovered = [explicitWord, first(record, ["english", "term", "vocabulary"]), explicitFront, vi].find(
      (value) => value && !isPosTag(value) && looksEnglish(value),
    );
    if (recovered) {
      if (vi === recovered) vi = first(record, ["vi", "vietnamese", "meaning", "gloss"]);
      if (vi === recovered) vi = "";
      word = recovered;
    } else {
      word = "";
    }
  }

  // Gloss rendered as the headword (Vietnamese on the front, English on the back).
  if (word && vi && looksVietnamese(word) && looksEnglish(vi) && !looksVietnamese(vi)) {
    const swap = word;
    word = vi;
    vi = swap;
  }

  if (!pos) pos = guessPos(word);

  const phonetic = first(record, ["phonetic", "ipa", "pronunciation", "phienam"]);
  const example = first(record, ["example", "exampleEn", "example_en"]) || word;
  const exampleVi = first(record, ["exampleVi", "example_vi", "examplevi", "viduviet"]) || vi;

  return {
    front: word,
    pos,
    phonetic,
    back: vi,
    example,
    exampleVi,
  };
}

export function cardWord(card: { front?: string; word?: string }) {
  return (card.front || card.word || "").trim();
}

export function cardPos(card: { pos?: string }) {
  return canonPos(card.pos || "");
}

export function cardIpa(card: { phonetic?: string; ipa?: string }) {
  return (card.phonetic || card.ipa || "").trim();
}

export function cardVi(card: { back?: string; vi?: string }) {
  return (card.back || card.vi || "").trim();
}
