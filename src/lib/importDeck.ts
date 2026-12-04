import { parseCefr, type CefrLevel, CEFR_LEVELS } from "./cefr";
import { persistCardImage } from "./pictures";
import type { Flashcard, Lesson, WarehouseCard } from "./types";
import { hydrateVocab, isPosTag, looksEnglish as vocabLooksEnglish, looksLemma, looksVietnamese as vocabLooksVietnamese } from "./vocab";

type LooseCard = {
  id?: string;
  front?: string;
  english?: string;
  word?: string;
  pos?: string;
  back?: string;
  vietnamese?: string;
  meaning?: string;
  vi?: string;
  phonetic?: string;
  ipa?: string;
  example?: string;
  exampleVi?: string;
  example_vi?: string;
  image?: string;
  img?: string;
  illustration?: string;
};

type LooseLesson = {
  id?: string;
  titleVi?: string;
  title?: string;
  titleEn?: string;
  level?: CefrLevel;
  topic?: string;
  blurb?: string;
  cards?: LooseCard[];
};

const FRONT_HEADERS = ["front", "english", "word", "en", "term", "tu", "từ", "từ vựng", "tuvung", "vocabulary"];
const BACK_HEADERS = ["back", "vietnamese", "meaning", "vi", "nghia", "nghĩa", "dịch", "dich", "definition", "gloss"];
const POS_HEADERS = [
  "pos",
  "part of speech",
  "partofspeech",
  "wordclass",
  "word class",
  "loai tu",
  "loại từ",
  "type",
  "loai",
  "grammar",
  "word type",
  "wordtype",
];
const LESSON_HEADERS = ["lesson", "bai", "bài", "unit", "chapter", "deck", "chu de", "chủ đề"];
const PHONETIC_HEADERS = ["phonetic", "ipa", "phien am", "phiên âm", "pronunciation"];
const EXAMPLE_HEADERS = ["example", "vi du", "ví dụ"];
const EXAMPLE_VI_HEADERS = ["examplevi", "example_vi", "viduviet", "ví dụ việt"];
const IMAGE_HEADERS = ["image", "img", "illustration", "hinh", "hình", "anh", "ảnh", "picture", "photo"];
const LEVEL_HEADERS = ["level", "trinh do", "trình độ", "cefr", "band", "cap do", "cấp độ"];

function slug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "bai";
}

function cell(value: unknown) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function headerKey(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^#\s*/, "")
    .trim();
}

function findCol(headers: string[], names: string[]) {
  return headers.findIndex((header) => names.includes(headerKey(header)));
}

function toCard(lessonId: string, card: LooseCard, index: number): Flashcard | null {
  const vocab = hydrateVocab(card as Record<string, unknown>);
  if (!vocab.front || isPosTag(vocab.front) || !looksLemma(vocab.front) || !vocab.back) return null;
  const id = card.id || `${lessonId}-${index}-${slug(vocab.front)}`;
  return {
    id,
    lessonId,
    front: vocab.front,
    pos: vocab.pos,
    phonetic: vocab.phonetic || card.ipa || "",
    back: vocab.back,
    example: vocab.example || vocab.front,
    exampleVi: vocab.exampleVi || vocab.back,
    image: persistCardImage(card.image || card.img || card.illustration, vocab.front, id),
  };
}

function toLesson(raw: LooseLesson, fallbackTitle: string, index: number): Lesson | null {
  const titleVi = (raw.titleVi || raw.title || fallbackTitle).trim();
  const id = raw.id || `nhap-${slug(titleVi)}-${index}-${Math.abs(hashCode(titleVi + String(raw.cards?.length ?? 0)))}`;
  const cards = (raw.cards || []).map((card, cardIndex) => toCard(id, card, cardIndex)).filter((card): card is Flashcard => Boolean(card));
  if (cards.length === 0) return null;
  return {
    id,
    number: index + 1,
    titleVi,
    titleEn: raw.titleEn || titleVi,
    level: parseCefr(raw.level || "", "A1"),
    topic: raw.topic || "Nhập từ tệp",
    blurb: raw.blurb || `${cards.length} thẻ từ tệp của bạn.`,
    cards,
  };
}

export function parseLevel(value: string, fallback: CefrLevel = "A1"): CefrLevel {
  return parseCefr(value, fallback);
}

export function warehouseCardsFromLessons(lessons: Lesson[]): WarehouseCard[] {
  return lessons.flatMap((lesson) =>
    lesson.cards.map((card) => ({
      ...card,
      level: parseCefr(lesson.level),
    })),
  );
}

function hashCode(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h << 5) - h + value.charCodeAt(i);
  return h;
}

function looksEnglish(value: string) {
  return vocabLooksEnglish(value);
}

function looksVietnamese(value: string) {
  return vocabLooksVietnamese(value);
}

export function parseTableRows(rows: string[][], sheetTitle: string): Lesson[] {
  const filled = rows.map((row) => row.map(cell)).filter((row) => row.some(Boolean));
  if (filled.length === 0) return [];
  const header = filled[0];
  const headerKeys = header.map(headerKey);
  const hasHeader =
    findCol(headerKeys, FRONT_HEADERS) >= 0 ||
    findCol(headerKeys, BACK_HEADERS) >= 0 ||
    findCol(headerKeys, POS_HEADERS) >= 0 ||
    findCol(headerKeys, ["english", "vietnamese", "front", "back", "word"]);
  const body = hasHeader ? filled.slice(1) : filled;
  const sample = body.slice(0, 12);
  const posFirst =
    sample.length >= 3 &&
    sample.every((row) => isPosTag(row[0] || "")) &&
    sample.some((row) => vocabLooksEnglish(row[1] || ""));
  const frontCol = posFirst
    ? 1
    : hasHeader
      ? Math.max(0, findCol(headerKeys, FRONT_HEADERS))
      : 0;
  const backCol = hasHeader ? (findCol(headerKeys, BACK_HEADERS) >= 0 ? findCol(headerKeys, BACK_HEADERS) : posFirst ? 2 : 1) : posFirst ? 2 : 1;
  const posCol = hasHeader ? findCol(headerKeys, POS_HEADERS) : posFirst ? 0 : -1;
  const lessonCol = hasHeader ? findCol(headerKeys, LESSON_HEADERS) : -1;
  const phoneticCol = hasHeader ? findCol(headerKeys, PHONETIC_HEADERS) : -1;
  const exampleCol = hasHeader ? findCol(headerKeys, EXAMPLE_HEADERS) : -1;
  const exampleViCol = hasHeader ? findCol(headerKeys, EXAMPLE_VI_HEADERS) : -1;
  const imageCol = hasHeader ? findCol(headerKeys, IMAGE_HEADERS) : -1;
  const levelCol = hasHeader ? findCol(headerKeys, LEVEL_HEADERS) : -1;
  const sheetLevel = parseLevel(sheetTitle);

  const groups = Object.fromEntries(CEFR_LEVELS.map((level) => [level, [] as LooseCard[]])) as Record<CefrLevel, LooseCard[]>;
  for (const row of body) {
    let front = row[frontCol] || "";
    let back = row[backCol] || "";
    let pos = posCol >= 0 ? row[posCol] : "";
    if (isPosTag(back) && !pos) {
      const viCell = row.find((cell, index) => index !== frontCol && index !== backCol && vocabLooksVietnamese(cell));
      if (viCell) {
        pos = back;
        back = viCell;
      }
    }
    if (isPosTag(front) || !looksLemma(front)) {
      const enCell = row.find((cell, index) => index !== backCol && index !== posCol && looksLemma(cell));
      if (enCell) {
        if (isPosTag(front) && !pos) pos = front;
        front = enCell;
      }
    }
    if (isPosTag(front) && vocabLooksEnglish(back) && looksLemma(back)) {
      pos = pos || front;
      front = back;
      back = row.find((cell, index) => index !== frontCol && index !== backCol && vocabLooksVietnamese(cell)) || "";
    }
    if (!vocabLooksVietnamese(back)) {
      const viCell = row.find((cell, index) => index !== frontCol && index !== posCol && vocabLooksVietnamese(cell));
      if (viCell) back = viCell;
    }
    const card: LooseCard = {
      front,
      word: front,
      pos,
      back,
      vi: back,
      phonetic: phoneticCol >= 0 ? row[phoneticCol] : "",
      ipa: phoneticCol >= 0 ? row[phoneticCol] : "",
      example: exampleCol >= 0 ? row[exampleCol] : "",
      exampleVi: exampleViCol >= 0 ? row[exampleViCol] : "",
      image: imageCol >= 0 ? row[imageCol] : "",
    };
    if (!card.front || !card.back || isPosTag(card.front) || !looksLemma(card.front)) continue;
    const lessonHint = lessonCol >= 0 && row[lessonCol] ? row[lessonCol] : "";
    const level = parseLevel(levelCol >= 0 ? row[levelCol] : "", parseLevel(lessonHint, sheetLevel));
    groups[level].push(card);
  }
  return CEFR_LEVELS
    .map((level, index) => toLesson({ titleVi: `Kho ${level}`, level, cards: groups[level] }, `Kho ${level}`, index))
    .filter((lesson): lesson is Lesson => Boolean(lesson));
}

export function parsePlainPairs(text: string, title: string): Lesson[] {
  const lines = text
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const cards: LooseCard[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].replace(/^\d+[\.)]\s*/, "");
    const pair = splitPair(line);
    if (pair) {
      cards.push(pair);
      continue;
    }
    const next = lines[i + 1];
    if (next && looksEnglish(line) && looksVietnamese(next)) {
      cards.push({ front: line.replace(/^\d+[\.)]\s*/, ""), back: next });
      i += 1;
    }
  }
  return [toLesson({ titleVi: title, cards }, title, 0)].filter((lesson): lesson is Lesson => Boolean(lesson));
}

function splitPair(line: string): LooseCard | null {
  const seps = [" — ", " – ", " − ", " - ", "\t", " / ", " | ", ": "];
  for (const sep of seps) {
    const index = line.indexOf(sep);
    if (index <= 0) continue;
    const front = line.slice(0, index).trim().replace(/^\d+[\.)]\s*/, "");
    const back = line.slice(index + sep.length).trim();
    if (front && back && front.length < 80 && back.length < 180) return { front, back };
  }
  const spaced = line.split(/ {2,}/);
  if (spaced.length >= 2 && spaced[0] && spaced[1]) return { front: spaced[0], back: spaced.slice(1).join(" ") };
  return null;
}

function parseCsv(text: string): Lesson[] {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length === 0) return [];
  const rows = lines.map((line) => line.split(",").map((part) => part.trim().replace(/^"|"$/g, "")));
  return parseTableRows(rows, "Bài CSV");
}

function parseJson(text: string): Lesson[] {
  const data = JSON.parse(text) as unknown;
  if (Array.isArray(data)) {
    if (data[0] && typeof data[0] === "object" && "cards" in (data[0] as object)) {
      return (data as LooseLesson[])
        .map((item, index) => toLesson(item, `Bài ${index + 1}`, index))
        .filter((lesson): lesson is Lesson => Boolean(lesson));
    }
    return [toLesson({ titleVi: "Bài nhập", cards: data as LooseCard[] }, "Bài nhập", 0)].filter(
      (lesson): lesson is Lesson => Boolean(lesson),
    );
  }
  if (data && typeof data === "object") {
    const obj = data as { lessons?: LooseLesson[]; cards?: LooseCard[]; titleVi?: string };
    if (Array.isArray(obj.lessons)) {
      return obj.lessons
        .map((item, index) => toLesson(item, `Bài ${index + 1}`, index))
        .filter((lesson): lesson is Lesson => Boolean(lesson));
    }
    return [toLesson(obj, obj.titleVi || "Bài nhập", 0)].filter((lesson): lesson is Lesson => Boolean(lesson));
  }
  return [];
}

async function parseExcel(buffer: ArrayBuffer, fileName: string): Promise<Lesson[]> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(buffer, { type: "array", raw: false });
  const lessons: Lesson[] = [];
  workbook.SheetNames.forEach((name, sheetIndex) => {
    const sheet = workbook.Sheets[name];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: false }) as unknown[][];
    const table = rows.map((row) => (Array.isArray(row) ? row.map(cell) : [cell(row)]));
    const title = name && !/^sheet\s*\d+$/i.test(name) ? name : fileName.replace(/\.[^.]+$/, "") || `Bài ${sheetIndex + 1}`;
    parseTableRows(table, title).forEach((lesson) => lessons.push(lesson));
  });
  return lessons;
}

async function parsePdf(buffer: ArrayBuffer, fileName: string): Promise<Lesson[]> {
  const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist");
  const workerMod = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  const pdfWorker = typeof workerMod.default === "string" ? workerMod.default : String(workerMod.default ?? "");
  if (pdfWorker && pdfWorker !== "[object Object]") GlobalWorkerOptions.workerSrc = pdfWorker;
  const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true }).promise;
  const lines: string[] = [];
  const maxPages = Math.min(pdf.numPages, 80);
  for (let pageNumber = 1; pageNumber <= maxPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const items = content.items
      .map((item) => {
        if (!("str" in item) || !("transform" in item)) return null;
        const transform = item.transform as number[];
        return { str: String(item.str), x: transform[4] ?? 0, y: Math.round((transform[5] ?? 0) * 10) / 10 };
      })
      .filter((item): item is { str: string; x: number; y: number } => Boolean(item && item.str.trim()));
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    let currentY = items[0]?.y;
    let current = "";
    for (const item of items) {
      if (currentY !== undefined && Math.abs(item.y - currentY) > 3) {
        if (current.trim()) lines.push(current.trim());
        current = item.str;
        currentY = item.y;
      } else {
        current = current ? `${current} ${item.str}` : item.str;
        currentY = item.y;
      }
    }
    if (current.trim()) lines.push(current.trim());
  }
  const title = fileName.replace(/\.[^.]+$/, "") || "Bài PDF";
  return parsePlainPairs(lines.join("\n"), title).map((lesson) => ({
    ...lesson,
    level: parseLevel(title, lesson.level),
  }));
}

export async function parseDeckFile(file: File): Promise<Lesson[]> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".xlsx") || name.endsWith(".xls") || name.endsWith(".ods")) {
    return await parseExcel(await file.arrayBuffer(), file.name);
  }
  if (name.endsWith(".pdf")) {
    return parsePdf(await file.arrayBuffer(), file.name);
  }
  const text = await file.text();
  if (name.endsWith(".csv") || name.endsWith(".tsv")) {
    return parseCsv(text.replace(/\t/g, ","));
  }
  return parseJson(text);
}
