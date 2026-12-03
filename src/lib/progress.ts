import { catalog } from "./catalog";
import { generateQuiz } from "./quiz";
import { CHECKPOINT_EVERY, type CardProgress, type PendingQuiz, type UserProgress } from "./types";

export function recordReview(state: UserProgress, cardId: string, lessonId: string, next: CardProgress, now = Date.now()): UserProgress {
  const cards = { ...state.cards, [cardId]: next };
  const batch = state.reviewBatch.includes(cardId) ? state.reviewBatch : [...state.reviewBatch, cardId];
  let pendingQuiz: PendingQuiz | null = state.pendingQuiz;
  let reviewBatch = batch;
  if (!pendingQuiz && batch.length >= CHECKPOINT_EVERY) {
    const cardIds = batch.slice(0, CHECKPOINT_EVERY);
    const lesson = catalog(state).find((item) => item.id === lessonId);
    const quizCards = cardIds
      .map((id) => lesson?.cards.find((card) => card.id === id) || catalog(state).flatMap((item) => item.cards).find((card) => card.id === id))
      .filter((card): card is NonNullable<typeof card> => Boolean(card));
    pendingQuiz = {
      lessonId,
      cardIds,
      items: generateQuiz(quizCards),
      createdAt: now,
    };
    reviewBatch = batch.slice(CHECKPOINT_EVERY);
  }
  return {
    ...state,
    cards,
    reviewBatch,
    pendingQuiz,
    lastStudiedAt: now,
    updatedAt: now,
  };
}
