import { lessons as seedLessons } from "../data/lessons";
import { loadOverlay } from "./admin";
import type { Lesson, UserProgress } from "./types";

export function catalog(progress: UserProgress): Lesson[] {
  const overlay = loadOverlay();
  const deleted = new Set(overlay.deletedIds);
  const replaced = new Map(overlay.lessons.map((lesson) => [lesson.id, lesson]));
  const seedIds = new Set(seedLessons.map((lesson) => lesson.id));
  const importedIds = new Set(progress.importedLessons.map((lesson) => lesson.id));

  const pick = (lesson: Lesson) => {
    if (deleted.has(lesson.id)) return null;
    return replaced.get(lesson.id) ?? lesson;
  };

  const seeds = seedLessons.map(pick).filter((lesson): lesson is Lesson => Boolean(lesson));
  const added = overlay.lessons.filter(
    (lesson) => !deleted.has(lesson.id) && !seedIds.has(lesson.id) && !importedIds.has(lesson.id),
  );
  const imported = progress.importedLessons
    .map(pick)
    .filter((lesson): lesson is Lesson => Boolean(lesson))
    .filter((lesson) => !seedIds.has(lesson.id));

  return [...seeds, ...added, ...imported].map((lesson, index) => ({
    ...lesson,
    number: index + 1,
  }));
}

export function getLesson(progress: UserProgress, id: string) {
  return catalog(progress).find((lesson) => lesson.id === id);
}
