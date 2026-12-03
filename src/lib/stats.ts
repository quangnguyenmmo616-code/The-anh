import { allCards, lessons } from "../data/lessons";
import { freshProgress, isDue } from "./srs";
import type { AppState, CardProgress, Lesson } from "./types";

export type LessonStats = {
  total: number;
  known: number;
  learning: number;
  remaining: number;
  due: number;
  mastery: number;
};

export function cardProgress(state: AppState, cardId: string): CardProgress {
  return state.cards[cardId] ?? freshProgress();
}

export function lessonStats(state: AppState, lesson: Lesson, now = Date.now()): LessonStats {
  const total = lesson.cards.length;
  let known = 0;
  let learning = 0;
  let due = 0;
  for (const card of lesson.cards) {
    const progress = cardProgress(state, card.id);
    if (progress.status === "known") known += 1;
    else if (progress.status === "learning") learning += 1;
    if (isDue(progress, now)) due += 1;
  }
  const remaining = total - known;
  const mastery = total === 0 ? 0 : Math.round(((known + learning * 0.4) / total) * 100);
  return { total, known, learning, remaining, due, mastery };
}

export function overallStats(state: AppState, now = Date.now()) {
  const perLesson = lessons.map((lesson) => lessonStats(state, lesson, now));
  const total = allCards.length;
  const known = perLesson.reduce((sum, item) => sum + item.known, 0);
  const learning = perLesson.reduce((sum, item) => sum + item.learning, 0);
  const remaining = total - known;
  const due = perLesson.reduce((sum, item) => sum + item.due, 0);
  const mastery = total === 0 ? 0 : Math.round(((known + learning * 0.4) / total) * 100);
  const studiedToday = state.sessions.some((session) => {
    const start = new Date(session.startedAt);
    const today = new Date(now);
    return start.toDateString() === today.toDateString();
  });
  const cardsToday = state.sessions
    .filter((session) => new Date(session.startedAt).toDateString() === new Date(now).toDateString())
    .reduce((sum, session) => sum + session.reviewed, 0);
  return { total, known, learning, remaining, due, mastery, studiedToday, cardsToday };
}

export function buildQueue(state: AppState, lesson: Lesson, now = Date.now(), limit = 12) {
  const due = lesson.cards.filter((card) => isDue(cardProgress(state, card.id), now));
  const learning = lesson.cards.filter((card) => {
    const progress = cardProgress(state, card.id);
    return progress.status === "learning" && !isDue(progress, now);
  });
  const fresh = lesson.cards.filter((card) => cardProgress(state, card.id).status === "new");
  const rest = lesson.cards.filter((card) => {
    const progress = cardProgress(state, card.id);
    return progress.status === "known" && !isDue(progress, now);
  });
  const ordered = [...due, ...fresh, ...learning, ...rest];
  const seen = new Set<string>();
  return ordered.filter((card) => {
    if (seen.has(card.id)) return false;
    seen.add(card.id);
    return true;
  }).slice(0, limit);
}
