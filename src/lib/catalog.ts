import type { Lesson, UserProgress } from "./types";
import { lessonsFromWarehouse, migrateImportedLessons } from "./warehouse";

export function catalog(progress: UserProgress): Lesson[] {
  migrateImportedLessons(progress.importedLessons);
  return lessonsFromWarehouse().map((lesson, index) => ({
    ...lesson,
    number: index + 1,
  }));
}

export function getLesson(progress: UserProgress, id: string) {
  return catalog(progress).find((lesson) => lesson.id === id);
}
