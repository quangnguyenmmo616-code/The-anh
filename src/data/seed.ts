import { parseCefr } from "../lib/cefr";
import type { WarehouseCard } from "../lib/types";
import rows from "./seed-cards.json";

type SeedRow = {
  id: string;
  front: string;
  phonetic: string;
  back: string;
  example: string;
  exampleVi: string;
  level: string;
};

export const seedCards: WarehouseCard[] = (rows as SeedRow[]).map((row) => ({
  id: row.id,
  lessonId: "",
  front: row.front,
  phonetic: row.phonetic || "",
  back: row.back,
  example: row.example || row.front,
  exampleVi: row.exampleVi || row.back,
  image: `photo:${row.id.replace(/^seed-/, "")}`,
  level: parseCefr(row.level),
}));
