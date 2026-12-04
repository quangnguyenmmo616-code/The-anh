/** Map seed/import aliases onto one card shape. Recover swapped pos/word/gloss. */

export type LooseVocab = Record<string, unknown>;

const POS_CANON: Record<string, string> = {
  n: "n",
  noun: "n",
  nouns: "n",
  danh: "n",
  danhtu: "n",
  v: "v",
  verb: "v",
  verbs: "v",
  dongtu: "v",
  vt: "v",
  vi: "v",
  modal: "v",
  modalv: "v",
  modalverb: "v",
  modalverbs: "v",
  aux: "v",
  auxv: "v",
  auxiliary: "v",
  auxiliaryv: "v",
  auxiliaryverb: "v",
  phrasal: "v",
  phrasalv: "v",
  phrasalverb: "v",
  phrv: "v",
  linking: "v",
  linkingv: "v",
  linkingverb: "v",
  adj: "adj",
  adjective: "adj",
  adjectives: "adj",
  tinhtu: "adj",
  adv: "adv",
  adverb: "adv",
  adverbs: "adv",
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

const SHORT_CODE = "n|v|adj|adv|prep|pron|conj|det|art|int|interj|phr|vt|vi";
const POS_TOKEN = `${SHORT_CODE}|phrase|noun|verb|adverb|adjective|modal|aux|auxiliary|phrasal|linking`;
const DICT_POS_PHRASE = String.raw`modal\s+verbs?|modal\s+v|phr(?:asal)?\.?\s+verbs?|phr\.?\s+v|aux(?:iliary)?\.?\s+verbs?|aux(?:iliary)?\.?\s+v|linking\s+verbs?|linking\s+v`;
const POS_UNIT = `(?:${POS_TOKEN}|${DICT_POS_PHRASE})`;
const POS_CLUSTER_RE = new RegExp(
  String.raw`[\(\[]\s*${POS_UNIT}(?:\s*[,/&+|.]+\s*${POS_UNIT})*\s*[\)\]]|(?:${DICT_POS_PHRASE})`,
  "gi",
);
const POS_ONLY_RE = new RegExp(
  String.raw`^(?:\s*(?:[\(\[]\s*${POS_UNIT}(?:\s*[,/&+|.\s]+\s*${POS_UNIT})*\s*[\)\]]|(?:${SHORT_CODE})|(?:${DICT_POS_PHRASE}))\s*[,/&+|.]*)+$`,
  "i",
);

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

const SHORT_POS = new Set(["n", "v", "adj", "adv", "prep", "pron", "conj", "det", "art", "int", "interj", "phr", "vt", "vi"]);

export function extractPosTokens(value: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  const text = raw(value);
  if (!text) return found;
  const add = (token: string) => {
    const canon = POS_CANON[posKey(token)];
    if (!canon || seen.has(canon)) return;
    seen.add(canon);
    found.push(canon);
  };
  for (const match of text.matchAll(POS_CLUSTER_RE)) {
    const inner = match[0].replace(/^[(\[]|[)\]]$/g, "");
    add(inner);
    for (const part of inner.split(/[,/&+|.\s]+/)) add(part);
  }
  if (!found.length && POS_ONLY_RE.test(text)) {
    for (const part of text.split(/[,/&+|.\s()[\]]+/)) add(part);
  }
  return found;
}

export function stripPosClusters(value: string) {
  return raw(value)
    .replace(POS_CLUSTER_RE, " ")
    .replace(/\s+[,;:/]+\s*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isPosTag(value: string) {
  const text = raw(value);
  if (!text) return false;
  if (SHORT_POS.has(posKey(text))) return true;
  if (POS_ONLY_RE.test(text) && extractPosTokens(text).length > 0) return true;
  return !stripPosClusters(text) && extractPosTokens(text).length > 0;
}

export function canonPos(value: string) {
  const tokens = extractPosTokens(value);
  if (tokens.length) return tokens.join(",");
  return POS_CANON[posKey(value)] || "";
}

export function looksEnglish(value: string) {
  return /[a-zA-Z]/.test(value) && !/[àáạảãăằắặẳẵâầấậẩẫèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(value);
}

export function looksVietnamese(value: string) {
  return /[àáạảãăằắặẳẵâầấậẩẫèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(value);
}

export function looksLemma(value: string) {
  const cleaned = stripPosClusters(value);
  if (!cleaned || isPosTag(cleaned) || !looksEnglish(cleaned)) return false;
  if (cleaned.length > 48) return false;
  if (cleaned.split(/\s+/).length > 6) return false;
  if (/^https?:/i.test(cleaned) || /^photo:/i.test(cleaned) || /^ill:/i.test(cleaned)) return false;
  return true;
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
  const tokens = extractPosTokens(pos).length
    ? extractPosTokens(pos)
    : pos
        .split(",")
        .map((part) => POS_CANON[posKey(part)] || "")
        .filter(Boolean);
  const unique = [...new Set(tokens)];
  return unique
    .map((canon) => {
      const vi = POS_LABEL_VI[canon] || canon;
      return `${vi} (${canon}.)`;
    })
    .join(", ");
}

function recoverEnglish(record: LooseVocab, currentVi: string) {
  const candidates = [
    first(record, ["word", "english", "term", "vocabulary", "tuvung"]),
    first(record, ["front", "en"]),
    currentVi,
  ];
  for (const value of candidates) {
    const cleaned = stripPosClusters(value);
    if (cleaned && looksLemma(cleaned)) return cleaned;
  }
  return "";
}

export function hydrateVocab(record: LooseVocab) {
  const explicitWord = first(record, ["word", "english", "term", "vocabulary", "tuvung"]);
  const explicitFront = first(record, ["front", "en"]);
  const explicitPos = canonPos(
    first(record, ["pos", "partOfSpeech", "part_of_speech", "wordclass", "loaitu", "type", "grammar"]),
  );
  let vi = first(record, ["vi", "vietnamese", "meaning", "gloss", "dich", "back"]);
  const clustered = [...new Set([...extractPosTokens(explicitWord), ...extractPosTokens(explicitFront)])];
  const wordCandidates = [explicitWord, explicitFront].map(stripPosClusters).filter((value) => looksLemma(value));
  let word = wordCandidates[0] || "";
  let pos = explicitPos || clustered.join(",");

  if (!word) {
    pos = pos || clustered.join(",") || canonPos(explicitWord || explicitFront);
    const recovered = recoverEnglish(record, vi);
    if (recovered) {
      if (vi === recovered) vi = first(record, ["vi", "vietnamese", "meaning", "gloss"]);
      if (vi === recovered) vi = "";
      word = recovered;
    }
  }

  if (word && vi && looksVietnamese(word) && looksEnglish(vi) && !looksVietnamese(vi) && looksLemma(vi)) {
    const swap = word;
    word = stripPosClusters(vi);
    vi = swap;
  }

  if (isPosTag(word) || !looksLemma(word)) word = "";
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
  const value = stripPosClusters(card.front || card.word || "");
  return looksLemma(value) ? value : "";
}

export function cardPos(card: { pos?: string; front?: string; word?: string }) {
  return canonPos(card.pos || "") || extractPosTokens(card.front || card.word || "").join(",");
}

export function cardIpa(card: { phonetic?: string; ipa?: string }) {
  return (card.phonetic || card.ipa || "").trim();
}

export function cardVi(card: { back?: string; vi?: string }) {
  return (card.back || card.vi || "").trim();
}

export function isUsableVocab(card: { front?: string; word?: string }) {
  const word = cardWord(card);
  return Boolean(word) && looksEnglish(word);
}

export function isSeedCard(card: { id?: string }) {
  return /^seed-/.test(String(card.id || ""));
}

export function cardSourceNote(card: { id?: string }) {
  return isSeedCard(card) ? "Kho sẵn · 2999 từ CEFR (Mỹ)" : "Kho thêm · tệp bạn tải lên";
}
