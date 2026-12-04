import { parseCefr } from "../lib/cefr";
import type { WarehouseCard } from "../lib/types";
import { cardWord, hydrateVocab } from "../lib/vocab";
import rows from "./seed-cards.json";

type SeedRow = Record<string, unknown>;

export const seedCards: WarehouseCard[] = (rows as SeedRow[]).map((row) => {
  const vocab = hydrateVocab(row);
  const id = String(row.id || "").trim() || `seed-${vocab.front.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return {
    id,
    lessonId: "",
    front: cardWord({ front: vocab.front, word: String(row.word || vocab.front) }) || vocab.front,
    pos: vocab.pos,
    phonetic: vocab.phonetic,
    back: vocab.back,
    example: vocab.example || vocab.front,
    exampleVi: vocab.exampleVi || vocab.back,
    image: String(row.image || "").trim() || `photo:${id.replace(/^seed-/, "")}`,
    level: parseCefr(String(row.level || "")),
  };
});
