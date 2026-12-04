export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export const CHECKPOINT_EVERY = 10;
export const PASS_RATIO = 0.8;
export const PASS_SCORE = 8;

export function parseCefr(value: string, fallback: CefrLevel = "A1"): CefrLevel {
  const text = value.toUpperCase();
  for (const level of [...CEFR_LEVELS].reverse()) {
    if (text.includes(level)) return level;
  }
  return fallback;
}

export function passScoreFor(total: number) {
  return Math.max(1, Math.ceil(total * PASS_RATIO));
}

export function levelClass(level: string) {
  return CEFR_LEVELS.includes(level as CefrLevel) ? level.toLowerCase() : "a1";
}
