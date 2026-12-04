import { persistCardImage } from "./pictures";
import type { Lesson, UserProgress } from "./types";
import { cardWord } from "./vocab";
import { migrateImportedLessons } from "./warehouse";

function keyFor(accountId: string) {
  return `the-anh:progress:${accountId}`;
}

function withCardImages(lesson: Lesson): Lesson {
  return {
    ...lesson,
    cards: (lesson.cards ?? []).map((card) => ({
      ...card,
      image: persistCardImage(card.image, cardWord(card) || card.front, card.id),
    })),
  };
}

export function emptyProgress(): UserProgress {
  return {
    cards: {},
    sessions: [],
    quizzes: [],
    reviewBatch: [],
    pendingQuiz: null,
    passedCheckpoints: 0,
    lastStudiedAt: null,
    studyMsTotal: 0,
    studyMsToday: 0,
    studyDay: dayKey(),
    importedLessons: [],
    speakScores: {},
    writeScores: {},
    updatedAt: Date.now(),
  };
}

export function dayKey(now = Date.now()) {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function loadProgress(accountId: string): UserProgress {
  try {
    const raw = localStorage.getItem(keyFor(accountId));
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as UserProgress;
    const progress = normalizeProgress(parsed);
    migrateImportedLessons(progress.importedLessons);
    if (progress.importedLessons.length) {
      const stripped = { ...progress, importedLessons: [], updatedAt: Date.now() };
      saveProgress(accountId, stripped);
      return stripped;
    }
    return progress;
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(accountId: string, progress: UserProgress) {
  localStorage.setItem(keyFor(accountId), JSON.stringify({ ...progress, updatedAt: Date.now() }));
}

function normalizeProgress(parsed: UserProgress): UserProgress {
  const base = emptyProgress();
  const today = dayKey();
  const studyDay = parsed.studyDay || today;
  const rolled = studyDay === today ? parsed.studyMsToday || 0 : 0;
  return {
    ...base,
    ...parsed,
    cards: parsed.cards ?? {},
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    quizzes: Array.isArray(parsed.quizzes) ? parsed.quizzes : [],
    reviewBatch: Array.isArray(parsed.reviewBatch) ? parsed.reviewBatch : [],
    pendingQuiz: parsed.pendingQuiz ?? null,
    passedCheckpoints: parsed.passedCheckpoints ?? 0,
    importedLessons: Array.isArray(parsed.importedLessons) ? parsed.importedLessons.map(withCardImages) : [],
    speakScores: parsed.speakScores ?? {},
    writeScores: parsed.writeScores ?? {},
    studyMsToday: rolled,
    studyDay: today,
  };
}

export function addStudyTime(progress: UserProgress, ms: number, now = Date.now()): UserProgress {
  const today = dayKey(now);
  const todayMs = progress.studyDay === today ? progress.studyMsToday : 0;
  return {
    ...progress,
    studyDay: today,
    studyMsToday: todayMs + ms,
    studyMsTotal: progress.studyMsTotal + ms,
    lastStudiedAt: now,
    updatedAt: now,
  };
}
