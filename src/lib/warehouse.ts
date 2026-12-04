import { confuseNote } from "../data/confuse";
import { persistCardImage } from "./pictures";
import { CHECKPOINT_EVERY, PASS_SCORE, type Flashcard, type Lesson, type WarehouseCard } from "./types";

const KEY = "the-anh:warehouse:v1";
const MIGRATED = "the-anh:warehouse-migrated:v1";
export const DECK_EVENT = "the-anh-deck";

export function wordKey(front: string) {
  return front
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "'")
    .replace(/\s+/g, " ");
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
    return parsed.filter((card) => card && typeof card.front === "string");
  } catch {
    return [];
  }
}

export function saveWarehouse(cards: WarehouseCard[]) {
  localStorage.setItem(KEY, JSON.stringify(cards));
  emitDeck();
}

function slugId(front: string) {
  return wordKey(front).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "tu";
}

export function normalizeCard(card: WarehouseCard): WarehouseCard {
  const id = card.id || `kho-${slugId(card.front)}-${Math.abs(hashCode(wordKey(card.front) || String(Date.now())))}`;
  return {
    ...card,
    id,
    level: card.level === "A2" ? "A2" : "A1",
    front: card.front.trim(),
    back: (card.back || "").trim(),
    phonetic: card.phonetic || "",
    example: card.example || card.front.trim(),
    exampleVi: card.exampleVi || (card.back || "").trim(),
    image: persistCardImage(card.image, card.front, id),
  };
}

function hashCode(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h << 5) - h + value.charCodeAt(i);
  return h;
}

export function mergeUnique(existing: WarehouseCard[], incoming: WarehouseCard[]) {
  const next = existing.map(normalizeCard);
  const seen = new Set(next.map((card) => wordKey(card.front)).filter(Boolean));
  let added = 0;
  let skipped = 0;
  for (const raw of incoming) {
    const card = normalizeCard(raw);
    const key = wordKey(card.front);
    if (!key) continue;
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
  const { cards, added, skipped } = mergeUnique(loadWarehouse(), incoming);
  saveWarehouse(cards);
  return { added, skipped, total: cards.length };
}

function decorate(card: Flashcard): Flashcard {
  const note = confuseNote(card.front);
  return note ? { ...card, confuse: note } : card;
}

export function buildLessons(cards: WarehouseCard[]): Lesson[] {
  const groups: { A1: WarehouseCard[]; A2: WarehouseCard[] } = { A1: [], A2: [] };
  for (const card of cards) groups[card.level === "A2" ? "A2" : "A1"].push(card);
  const lessons: Lesson[] = [];
  let number = 1;
  for (const level of ["A1", "A2"] as const) {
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
        blurb: `${slice.length} từ từ kho Excel/PDF. Học xong ${CHECKPOINT_EVERY} thẻ thì kiểm tra (cần ${PASS_SCORE}/${CHECKPOINT_EVERY}) để mở bài sau.`,
        cards: slice.map((card) => decorate({ ...card, lessonId: id })),
      });
      number += 1;
    }
  }
  return lessons;
}

export function lessonsFromWarehouse() {
  return buildLessons(loadWarehouse());
}

export function replaceLessonInWarehouse(previous: Lesson, nextLesson: Lesson) {
  const warehouse = loadWarehouse();
  const oldIds = new Set(previous.cards.map((card) => card.id));
  const insertAt = Math.max(
    0,
    warehouse.findIndex((card) => oldIds.has(card.id)),
  );
  const without = warehouse.filter((card) => !oldIds.has(card.id));
  const keptKeys = new Set(without.map((card) => wordKey(card.front)).filter(Boolean));
  const incoming: WarehouseCard[] = [];
  for (const card of nextLesson.cards) {
    const key = wordKey(card.front);
    if (key && keptKeys.has(key)) continue;
    if (key) keptKeys.add(key);
    incoming.push(
      normalizeCard({
        ...card,
        level: nextLesson.level === "A2" ? "A2" : "A1",
        lessonId: nextLesson.id,
      }),
    );
  }
  without.splice(insertAt, 0, ...incoming);
  saveWarehouse(without);
}

export function removeLessonFromWarehouse(lesson: Lesson) {
  const ids = new Set(lesson.cards.map((card) => card.id));
  saveWarehouse(loadWarehouse().filter((card) => !ids.has(card.id)));
}

export function blankWarehouseCard(level: "A1" | "A2" = "A1"): WarehouseCard {
  const id = `kho-new-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
  return {
    id,
    lessonId: "",
    front: "",
    phonetic: "",
    back: "",
    example: "",
    exampleVi: "",
    image: "ill:tu",
    level,
  };
}

export function addBlankToWarehouse(level: "A1" | "A2" = "A1"): WarehouseCard {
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
          level: lesson.level === "A2" ? "A2" : "A1",
        })),
      ),
    );
  }
  localStorage.setItem(MIGRATED, "1");
}
