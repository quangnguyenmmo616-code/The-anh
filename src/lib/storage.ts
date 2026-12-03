import type { AppState, CardProgress, StudySession } from "./types";

const KEY = "the-anh:v1";

const empty: AppState = { cards: {}, sessions: [] };

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...empty, cards: {}, sessions: [] };
    const parsed = JSON.parse(raw) as AppState;
    return {
      cards: parsed.cards ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return { cards: {}, sessions: [] };
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function upsertCard(state: AppState, cardId: string, progress: CardProgress): AppState {
  return { ...state, cards: { ...state.cards, [cardId]: progress } };
}

export function addSession(state: AppState, session: StudySession): AppState {
  return { ...state, sessions: [session, ...state.sessions].slice(0, 80) };
}
