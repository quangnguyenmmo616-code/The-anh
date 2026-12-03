import { lessons as seedLessons } from "../data/lessons";
import type { Lesson, UserProgress } from "./types";

export function catalog(progress: UserProgress): Lesson[] {
  const extras = progress.importedLessons.map((lesson, index) => ({
    ...lesson,
    number: seedLessons.length + index + 1,
  }));
  return [...seedLessons, ...extras];
}

export function getLesson(progress: UserProgress, id: string) {
  return catalog(progress).find((lesson) => lesson.id === id);
}
