import { namedLessons } from "../data/named-lessons";
import { applyEnrichment } from "./enrich";
import type { Lesson, UserProgress } from "./types";
import { lessonsFromWarehouse, migrateImportedLessons, wordKey } from "./warehouse";

export function catalog(progress: UserProgress): Lesson[] {
  migrateImportedLessons(progress.importedLessons);
  const named = namedLessons();
  const taken = new Set(
    named.flatMap((lesson) => lesson.cards.map((card) => wordKey(card.front))).filter(Boolean),
  );
  const rest = lessonsFromWarehouse()
    .map((lesson) => ({
      ...lesson,
      cards: lesson.cards.filter((card) => !taken.has(wordKey(card.front))),
    }))
    .filter((lesson) => lesson.cards.length > 0);
  return [...named, ...rest].map((lesson, index) => ({
    ...lesson,
    number: index + 1,
    cards: lesson.cards.map(applyEnrichment),
  }));
}

export function getLesson(progress: UserProgress, id: string) {
  return catalog(progress).find((lesson) => lesson.id === id);
}
