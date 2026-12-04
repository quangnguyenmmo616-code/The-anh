import { freshProgress, isDue } from "./srs";
import { catalog } from "./catalog";
import { CHECKPOINT_EVERY, type Flashcard, type Lesson, type UserProgress } from "./types";

export type LessonStats = {
  total: number;
  known: number;
  learning: number;
  remaining: number;
  due: number;
  mastery: number;
  knownCards: Flashcard[];
  learningCards: Flashcard[];
  newCards: Flashcard[];
};

export function cardProgress(state: UserProgress, cardId: string) {
  return state.cards[cardId] ?? freshProgress();
}

export function lessonStats(state: UserProgress, lesson: Lesson, now = Date.now()): LessonStats {
  const knownCards: Flashcard[] = [];
  const learningCards: Flashcard[] = [];
  const newCards: Flashcard[] = [];
  let due = 0;
  for (const card of lesson.cards) {
    const progress = cardProgress(state, card.id);
    if (progress.status === "known") knownCards.push(card);
    else if (progress.status === "learning") learningCards.push(card);
    else newCards.push(card);
    if (isDue(progress, now)) due += 1;
  }
  const total = lesson.cards.length;
  const known = knownCards.length;
  const learning = learningCards.length;
  const remaining = total - known;
  const mastery = total === 0 ? 0 : Math.round(((known + learning * 0.4) / total) * 100);
  return { total, known, learning, remaining, due, mastery, knownCards, learningCards, newCards };
}

export function overallStats(state: UserProgress, now = Date.now()) {
  const lessons = catalog(state);
  const perLesson = lessons.map((lesson) => lessonStats(state, lesson, now));
  const total = perLesson.reduce((sum, item) => sum + item.total, 0);
  const known = perLesson.reduce((sum, item) => sum + item.known, 0);
  const learning = perLesson.reduce((sum, item) => sum + item.learning, 0);
  const remaining = total - known;
  const due = perLesson.reduce((sum, item) => sum + item.due, 0);
  const mastery = total === 0 ? 0 : Math.round(((known + learning * 0.4) / total) * 100);
  const knownCards = perLesson.flatMap((item) => item.knownCards);
  const learningCards = perLesson.flatMap((item) => item.learningCards);
  return { total, known, learning, remaining, due, mastery, knownCards, learningCards, perLesson };
}

export function buildQueue(state: UserProgress, lesson: Lesson, now = Date.now(), limit = CHECKPOINT_EVERY) {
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
  const seen = new Set<string>();
  return [...due, ...fresh, ...learning, ...rest].filter((card) => {
    if (seen.has(card.id)) return false;
    seen.add(card.id);
    return true;
  }).slice(0, limit);
}

export function isLessonUnlocked(state: UserProgress, lesson: Lesson) {
  return lesson.number <= state.passedCheckpoints + 1;
}

export function lessonGate(state: UserProgress, lesson: Lesson) {
  if (state.pendingQuiz && state.pendingQuiz.lessonId !== lesson.id) {
    return { ok: false, reason: `Hãy làm bài kiểm tra ${CHECKPOINT_EVERY} thẻ trước khi sang bài khác.` };
  }
  if (!isLessonUnlocked(state, lesson)) {
    return { ok: false, reason: "Học và đạt bài kiểm tra bài trước để mở khóa." };
  }
  return { ok: true, reason: "" };
}

export function formatMinutes(ms: number) {
  const minutes = Math.max(0, Math.round(ms / 60000));
  if (minutes < 1) return `${Math.max(0, Math.round(ms / 1000))} giây`;
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} giờ ${rest} phút` : `${hours} giờ`;
}
