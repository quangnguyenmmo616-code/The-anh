import { seedCards } from "../data/seed";
import { confuseNote } from "../data/confuse";
import { CEFR_LEVELS, CHECKPOINT_EVERY, PASS_SCORE, parseCefr, type CefrLevel } from "./cefr";
import { persistCardImage } from "./pictures";
import type { Flashcard, Lesson, WarehouseCard } from "./types";
import { cardWord, hydrateVocab, isPosTag, isUsableVocab } from "./vocab";

const KEY = "the-anh:warehouse:v1";
const MIGRATED = "the-anh:warehouse-migrated:v1";
const POS_CLEAN = "the-anh:warehouse-pos-clean:v3";
const REMOVED = "the-anh:warehouse-removed:v1";
export const DECK_EVENT = "the-anh-deck";

export function wordKey(front: string) {
  const lemma = cardWord({ front });
  if (!lemma) return "";
  return lemma
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "'")
    .replace(/\s+/g, " ");
}

function lemmaKey(card: { front?: string; word?: string }) {
  return wordKey(cardWord(card) || "");
}

export function onDeckChange(handler: () => void) {
  window.addEventListener(DECK_EVENT, handler);
  return () => window.removeEventListener(DECK_EVENT, handler);
}

function emitDeck() {
  window.dispatchEvent(new Event(DECK_EVENT));
}

export function loadWarehouse(): WarehouseCard[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WarehouseCard[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((card) => {
      if (!card || typeof card !== "object") return false;
      const row = card as WarehouseCard & { word?: string };
      return typeof row.front === "string" || typeof row.word === "string";
    });
  } catch {
    return [];
  }
}

export function saveWarehouse(cards: WarehouseCard[]) {
  localStorage.setItem(KEY, JSON.stringify(cards));
  emitDeck();
}

function loadRemoved(): Set<string> {
  try {
    const raw = localStorage.getItem(REMOVED);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveRemoved(keys: Set<string>) {
  localStorage.setItem(REMOVED, JSON.stringify([...keys]));
}

function slugId(front: string) {
  return wordKey(front).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "tu";
}

export function normalizeCard(card: WarehouseCard): WarehouseCard {
  const vocab = hydrateVocab(card as unknown as Record<string, unknown>);
  const front = cardWord({ front: vocab.front, word: vocab.front }) || vocab.front;
  const id = card.id || `kho-${slugId(front)}-${Math.abs(hashCode(wordKey(front) || String(Date.now())))}`;
  return {
    ...card,
    id,
    level: parseCefr(card.level),
    front,
    pos: vocab.pos || card.pos || "",
    back: vocab.back,
    phonetic: vocab.phonetic,
    example: vocab.example || front,
    exampleVi: vocab.exampleVi || vocab.back,
    image: persistCardImage(card.image, front, id),
  };
}

function hashCode(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h << 5) - h + value.charCodeAt(i);
  return h;
}

function usableCard(card: WarehouseCard) {
  const word = cardWord(card);
  return Boolean(word) && !isPosTag(word) && isUsableVocab(card);
}

export function mergeUnique(existing: WarehouseCard[], incoming: WarehouseCard[]) {
  const next = existing.map(normalizeCard).filter(usableCard);
  const seen = new Set(next.map(lemmaKey).filter(Boolean));
  let added = 0;
  let skipped = 0;
  for (const raw of incoming) {
    const card = normalizeCard(raw);
    const key = lemmaKey(card);
    if (!key || !usableCard(card)) continue;
    if (seen.has(key)) {
      skipped += 1;
      continue;
    }
    seen.add(key);
    next.push(card);
    added += 1;
  }
  return { cards: next, added, skipped };
}

export function mergeIntoWarehouse(incoming: WarehouseCard[]) {
  const removed = loadRemoved();
  const normalizedIncoming = incoming.map(normalizeCard);
  for (const card of normalizedIncoming) {
    const key = lemmaKey(card);
    if (key) removed.delete(key);
  }
  saveRemoved(removed);
  const seedKeys = new Set(seedCards.map(lemmaKey).filter(Boolean));
  const uniqueIncoming = normalizedIncoming.filter((card) => {
    const key = lemmaKey(card);
    return key && !seedKeys.has(key);
  });
  const skippedSeed = normalizedIncoming.length - uniqueIncoming.length;
  const { cards, added, skipped } = mergeUnique(loadWarehouse(), uniqueIncoming);
  saveWarehouse(cards);
  return { added, skipped: skipped + skippedSeed, total: allWarehouseCards().length };
}

function decorate(card: Flashcard): Flashcard {
  const note = confuseNote(cardWord(card) || card.front);
  return note ? { ...card, confuse: note } : card;
}

export function allWarehouseCards(): WarehouseCard[] {
  const extras = loadWarehouse();
  const cleaned = extras.map(normalizeCard).filter(usableCard);
  const removed = loadRemoved();
  const seed = seedCards.filter((card) => {
    const key = lemmaKey(card);
    return key && !removed.has(key);
  });
  const seedKeys = new Set(seed.map(lemmaKey).filter(Boolean));
  const extraOnly = cleaned.filter((card) => {
    const key = lemmaKey(card);
    return key && !seedKeys.has(key);
  });
  if (typeof localStorage !== "undefined") {
    const dirty =
      extras.length !== extraOnly.length ||
      extras.some((card) => isPosTag(card.front) || card.front !== hydrateVocab(card as unknown as Record<string, unknown>).front);
    try {
      if (dirty && localStorage.getItem(POS_CLEAN) !== "1") {
        saveWarehouse(extraOnly);
        localStorage.setItem(POS_CLEAN, "1");
      }
    } catch {
      /* ignore quota */
    }
  }
  return mergeUnique(seed, extraOnly).cards;
}

export function buildLessons(cards: WarehouseCard[]): Lesson[] {
  const groups = Object.fromEntries(CEFR_LEVELS.map((level) => [level, [] as WarehouseCard[]])) as Record<
    CefrLevel,
    WarehouseCard[]
  >;
  for (const card of cards) groups[parseCefr(card.level)].push(card);
  const lessons: Lesson[] = [];
  let number = 1;
  for (const level of CEFR_LEVELS) {
    const list = groups[level];
    for (let i = 0; i < list.length; i += CHECKPOINT_EVERY) {
      const slice = list.slice(i, i + CHECKPOINT_EVERY);
      const part = Math.floor(i / CHECKPOINT_EVERY) + 1;
      const id = `kho-${level.toLowerCase()}-${part}`;
      lessons.push({
        id,
        number,
        titleVi: `Bài ${level} · ${part}`,
        titleEn: `${level} lesson ${part}`,
        level,
        topic: "Kho từ",
        blurb: `Học xong bài thì kiểm tra (cần ${PASS_SCORE}/${CHECKPOINT_EVERY} với bài ${CHECKPOINT_EVERY} từ) để mở bài sau.`,
        cards: slice.map((card) => decorate({ ...card, lessonId: id })),
      });
      number += 1;
    }
  }
  return lessons;
}

export function lessonsFromWarehouse() {
  return buildLessons(allWarehouseCards());
}

export function replaceLessonInWarehouse(previous: Lesson, nextLesson: Lesson) {
  const warehouse = loadWarehouse();
  const oldIds = new Set(previous.cards.map((card) => card.id));
  const oldKeys = previous.cards.map((card) => wordKey(card.front)).filter(Boolean);
  const insertAt = Math.max(
    0,
    warehouse.findIndex((card) => oldIds.has(card.id)),
  );
  const without = warehouse.filter((card) => !oldIds.has(card.id) && !oldKeys.includes(wordKey(card.front)));
  const keptKeys = new Set(without.map((card) => wordKey(card.front)).filter(Boolean));
  const incoming: WarehouseCard[] = [];
  for (const card of nextLesson.cards) {
    const key = wordKey(card.front);
    if (key && keptKeys.has(key)) continue;
    if (key) keptKeys.add(key);
    incoming.push(
      normalizeCard({
        ...card,
        level: parseCefr(nextLesson.level),
        lessonId: nextLesson.id,
      }),
    );
  }
  const removed = loadRemoved();
  for (const key of oldKeys) removed.delete(key);
  for (const card of incoming) removed.delete(wordKey(card.front));
  saveRemoved(removed);
  without.splice(insertAt === -1 ? without.length : insertAt, 0, ...incoming);
  saveWarehouse(without);
}

export function removeLessonFromWarehouse(lesson: Lesson) {
  const ids = new Set(lesson.cards.map((card) => card.id));
  const keys = lesson.cards.map((card) => wordKey(card.front)).filter(Boolean);
  const removed = loadRemoved();
  for (const key of keys) removed.add(key);
  saveRemoved(removed);
  saveWarehouse(loadWarehouse().filter((card) => !ids.has(card.id) && !keys.includes(wordKey(card.front))));
}

export function blankWarehouseCard(level: CefrLevel = "A1"): WarehouseCard {
  const id = `kho-new-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
  return {
    id,
    lessonId: "",
    front: "",
    pos: "",
    phonetic: "",
    back: "",
    example: "",
    exampleVi: "",
    image: "photo:tu",
    level,
  };
}

export function addBlankToWarehouse(level: CefrLevel = "A1"): WarehouseCard {
  const card = blankWarehouseCard(level);
  saveWarehouse([...loadWarehouse(), card]);
  return card;
}

export function migrateImportedLessons(imported: Lesson[]) {
  if (typeof localStorage === "undefined") return;
  if (localStorage.getItem(MIGRATED) === "1") return;
  if (loadWarehouse().length === 0 && imported.length > 0) {
    mergeIntoWarehouse(
      imported.flatMap((lesson) =>
        lesson.cards.map((card) => ({
          ...card,
          level: parseCefr(lesson.level),
        })),
      ),
    );
  }
  localStorage.setItem(MIGRATED, "1");
}
