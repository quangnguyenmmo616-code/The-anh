import { seedCards } from "../data/seed";
import { persistCardImage } from "./pictures";
import { translateEnglish } from "./translate";
import type { Flashcard } from "./types";
import { cardVi, cardWord } from "./vocab";
import { DECK_EVENT, wordKey } from "./warehouse";

const KEY = "the-anh:enrich:v1";
const seedByLemma = new Map(seedCards.map((card) => [wordKey(card.front), card]));

type Overlay = Partial<Pick<Flashcard, "back" | "example" | "exampleVi" | "image">>;

function readOverlay(): Record<string, Overlay> {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "{}") as Record<string, Overlay>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeOverlay(id: string, patch: Overlay) {
  try {
    const next = readOverlay();
    next[id] = { ...next[id], ...patch };
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(DECK_EVENT));
  } catch {
    /* quota */
  }
}

function exampleFor(word: string, pos: string) {
  const w = word.trim();
  if (!w) return "";
  if (pos === "adj") return `It is ${w.toLowerCase()}.`;
  if (pos === "adv") return `I ${w.toLowerCase()} do that.`;
  if (pos === "v") return `They ${w.toLowerCase()}.`;
  if (/^[aeiou]/i.test(w)) return `This is an ${w}.`;
  return `This is a ${w}.`;
}

export function applyEnrichment(card: Flashcard): Flashcard {
  const overlay = typeof localStorage === "undefined" ? undefined : readOverlay()[card.id];
  return overlay ? { ...card, ...overlay } : card;
}

function needsFill(card: Flashcard) {
  const word = cardWord(card) || card.front;
  const back = cardVi(card);
  const example = card.example.trim();
  const exampleVi = card.exampleVi.trim();
  return !back || !example || example === word || !exampleVi || exampleVi === back;
}

export async function enrichCard(card: Flashcard): Promise<Flashcard> {
  const word = cardWord(card) || card.front;
  if (!word) return card;
  const seed = seedByLemma.get(wordKey(word));
  let back = cardVi(card) || seed?.back || "";
  let example = card.example.trim() && card.example.trim() !== word ? card.example.trim() : seed?.example || "";
  let exampleVi = card.exampleVi.trim() && card.exampleVi.trim() !== back ? card.exampleVi.trim() : seed?.exampleVi || "";

  if (!back) {
    back = (await translateEnglish(word)) || "";
  }
  if (!example) {
    example = exampleFor(word, card.pos);
  }
  if (example && (!exampleVi || exampleVi === back)) {
    exampleVi = (await translateEnglish(example)) || exampleVi || back;
  }

  const image = persistCardImage(card.image || seed?.image, word, card.id);
  const next: Flashcard = {
    ...card,
    back: back || card.back,
    example: example || card.example,
    exampleVi: exampleVi || card.exampleVi,
    image,
  };
  if (
    next.back !== card.back ||
    next.example !== card.example ||
    next.exampleVi !== card.exampleVi ||
    next.image !== card.image
  ) {
    writeOverlay(card.id, {
      back: next.back,
      example: next.example,
      exampleVi: next.exampleVi,
      image: next.image,
    });
  }
  return next;
}

export async function enrichLessonCards(cards: Flashcard[]): Promise<Flashcard[]> {
  return Promise.all(cards.map((card) => (needsFill(card) ? enrichCard(card) : Promise.resolve(applyEnrichment(card)))));
}
