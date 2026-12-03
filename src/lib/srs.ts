import type { CardProgress, Rating } from "./types";

const DAY = 24 * 60 * 60 * 1000;

export function freshProgress(): CardProgress {
  return {
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    lapses: 0,
    due: 0,
    lastReviewed: null,
    status: "new",
  };
}

export function reviewCard(prev: CardProgress | undefined, rating: Rating, now: number): CardProgress {
  const state = prev ?? freshProgress();
  let ease = state.ease;
  let interval = state.interval;
  let repetitions = state.repetitions;
  let lapses = state.lapses;
  let due = now;

  if (rating === "again") {
    ease = Math.max(1.3, ease - 0.2);
    interval = 0;
    repetitions = 0;
    lapses += 1;
    due = now;
  } else if (rating === "good") {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 3;
    else interval = Math.max(1, Math.round(interval * ease));
    repetitions += 1;
    due = now + interval * DAY;
  } else {
    ease = Math.min(3.2, ease + 0.15);
    if (repetitions === 0) interval = 4;
    else interval = Math.max(4, Math.round(Math.max(interval, 1) * ease * 1.3));
    repetitions += 1;
    due = now + interval * DAY;
  }

  const status = interval >= 4 && repetitions >= 1 ? "known" : "learning";
  return { ease, interval, repetitions, lapses, due, lastReviewed: now, status };
}

export function isDue(progress: CardProgress | undefined, now: number) {
  if (!progress || progress.status === "new") return false;
  return progress.due <= now;
}
