export type Rating = "again" | "good" | "easy";

export type CardStatus = "new" | "learning" | "known";

export type Flashcard = {
  id: string;
  lessonId: string;
  front: string;
  phonetic: string;
  back: string;
  example: string;
  exampleVi: string;
};

export type Lesson = {
  id: string;
  number: number;
  titleVi: string;
  titleEn: string;
  level: "A1" | "A2";
  topic: string;
  blurb: string;
  cards: Flashcard[];
};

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
  reviewed: number;
  again: number;
  good: number;
  easy: number;
};

export type AppState = {
  cards: Record<string, CardProgress>;
  sessions: StudySession[];
};
