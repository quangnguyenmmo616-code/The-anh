import type { CefrLevel } from "./cefr";

export type { CefrLevel } from "./cefr";
export { CEFR_LEVELS, CHECKPOINT_EVERY, PASS_SCORE } from "./cefr";

export type Rating = "again" | "good" | "easy";

export type CardStatus = "new" | "learning" | "known";

export type ConfuseNote = {
  with: string;
  noteVi: string;
  thisEn: string;
  thisVi: string;
  otherEn: string;
  otherVi: string;
};

export type Flashcard = {
  id: string;
  lessonId: string;
  front: string;
  pos: string;
  phonetic: string;
  back: string;
  example: string;
  exampleVi: string;
  image: string;
  confuse?: ConfuseNote;
};

export type Lesson = {
  id: string;
  number: number;
  titleVi: string;
  titleEn: string;
  level: CefrLevel;
  topic: string;
  blurb: string;
  cards: Flashcard[];
};

export type WarehouseCard = Flashcard & { level: CefrLevel };

export type CardProgress = {
  ease: number;
  interval: number;
  repetitions: number;
  lapses: number;
  due: number;
  lastReviewed: number | null;
  status: CardStatus;
};

export type StudySession = {
  id: string;
  lessonId: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  reviewed: number;
  again: number;
  good: number;
  easy: number;
};

export type QuizKind = "mcq" | "type";

export type QuizItem = {
  id: string;
  kind: QuizKind;
  cardId: string;
  prompt: string;
  answer: string;
  options?: string[];
};

export type PendingQuiz = {
  lessonId: string;
  cardIds: string[];
  items: QuizItem[];
  createdAt: number;
};

export type QuizAttempt = {
  id: string;
  lessonId: string;
  at: number;
  score: number;
  total: number;
  passed: boolean;
  durationMs: number;
};

export type UserProgress = {
  cards: Record<string, CardProgress>;
  sessions: StudySession[];
  quizzes: QuizAttempt[];
  reviewBatch: string[];
  pendingQuiz: PendingQuiz | null;
  passedCheckpoints: number;
  lastStudiedAt: number | null;
  studyMsTotal: number;
  studyMsToday: number;
  studyDay: string;
  importedLessons: Lesson[];
  speakScores: Record<string, { score: number; at: number }>;
  writeScores: Record<string, { correct: number; tries: number; at: number }>;
  updatedAt: number;
};

export type LocalAccount = {
  id: string;
  name: string;
  pinSalt: string;
  pinHash: string;
  createdAt: number;
};

export const DAILY_GOAL_MS = 10 * 60 * 1000;
