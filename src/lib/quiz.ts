import { CHECKPOINT_EVERY, PASS_SCORE, passScoreFor } from "./cefr";
import type { Flashcard, QuizItem } from "./types";
import { cardWord } from "./vocab";

export { CHECKPOINT_EVERY, PASS_SCORE, passScoreFor };

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function shuffle<T>(items: T[], seed: string) {
  const copy = [...items];
  let n = hash(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    n = Math.imul(n, 1664525) + 1013904223;
    const j = (n >>> 0) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateQuiz(cards: Flashcard[]): QuizItem[] {
  const unique = cards.filter((card, index, all) => all.findIndex((item) => item.id === card.id) === index);
  const pool = unique.slice(0, CHECKPOINT_EVERY);
  return pool.map((card, index) => {
    const kind = index % 2 === 0 ? "mcq" : "type";
    const word = cardWord(card) || card.front;
    const item: QuizItem = {
      id: `${card.id}-${kind}-${index}`,
      kind,
      cardId: card.id,
      prompt: card.back,
      answer: word,
    };
    if (kind === "mcq") {
      const others = pool.filter((other) => other.id !== card.id).map((other) => cardWord(other) || other.front);
      const distractors = shuffle(others, card.id).slice(0, 3);
      item.options = shuffle([word, ...distractors], `${card.id}-opts`);
    }
    return item;
  });
}

export function normalizeAnswer(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'? ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function answersMatch(input: string, expected: string) {
  return normalizeAnswer(input) === normalizeAnswer(expected);
}
