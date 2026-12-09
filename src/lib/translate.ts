import { MAX_PASSAGE_CHARS, type PassageLine, type PassageWord } from "./passage";

export type TranslationSource = "mymemory" | "words";

export type TranslationResult = {
  text: string;
  source: TranslationSource;
  label: string;
};

const MYMEMORY = "https://api.mymemory.translated.net/get";

function splitChunks(text: string, max = 420) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return [cleaned];
  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let buf = "";
  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((buf ? `${buf} ${sentence}` : sentence).length > max) {
      if (buf) chunks.push(buf);
      buf = sentence.length <= max ? sentence : sentence.slice(0, max);
    } else buf = buf ? `${buf} ${sentence}` : sentence;
  }
  if (buf) chunks.push(buf);
  return chunks;
}

export function isUsableMachineText(english: string, translated: string) {
  const text = translated.trim();
  if (!text) return false;
  if (/MYMEMORY WARNING|USED ALL AVAILABLE|QUERY LENGTH|INVALID LANGUAGE|NO QUERY|PLEASE SELECT TWO DISTINCT/i.test(text)) {
    return false;
  }
  if (text.toLowerCase() === english.trim().toLowerCase()) return false;
  return true;
}

function wordFallback(words: PassageWord[], lines?: PassageLine[]): TranslationResult {
  const groups = lines?.length
    ? lines.map((line) =>
        line.words
          .map((word) => word.vi)
          .filter(Boolean)
          .join(" "),
      )
    : [words.map((word) => word.vi).filter(Boolean).join(" ")];
  const paragraph = groups
    .filter(Boolean)
    .join(". ")
    .replace(/\s+/g, " ")
    .trim();
  return {
    text: paragraph,
    source: "words",
    label:
      "Không phải bản dịch câu. Đây là nghĩa các từ lấy từ kho CEFR 2999 từ, viết thành một đoạn. Từ không có trong kho không được đoán.",
  };
}

type MemoryPayload = {
  responseData?: { translatedText?: string };
  responseStatus?: number;
};

async function memoryChunk(english: string): Promise<string | null> {
  const url = `${MYMEMORY}?q=${encodeURIComponent(english)}&langpair=en|vi`;
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    const payload = (await response.json()) as MemoryPayload;
    const translated = payload.responseData?.translatedText?.trim() ?? "";
    if (!isUsableMachineText(english, translated)) return null;
    return translated;
  } catch {
    return null;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export async function translateEnglish(english: string): Promise<string | null> {
  const text = english.replace(/\s+/g, " ").trim();
  if (!text) return null;
  const online = typeof navigator === "undefined" || navigator.onLine;
  if (!online) return null;
  const direct = await memoryChunk(text);
  if (direct) return direct;
  const viaServer = await serverChunk(text);
  if (viaServer && isUsableMachineText(text, viaServer)) return viaServer;
  return viaServer;
}

async function serverChunk(english: string): Promise<string | null> {
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: english }),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { text?: string };
    const translated = payload.text?.trim() ?? "";
    return translated || null;
  } catch {
    return null;
  }
}

export async function translatePassage(
  english: string,
  words: PassageWord[],
  lines?: PassageLine[],
): Promise<TranslationResult> {
  const text = english.replace(/\s+/g, " ").trim().slice(0, MAX_PASSAGE_CHARS);
  if (!text) {
    return { text: "", source: "words", label: "Chưa có đoạn để dịch." };
  }

  const chunks = splitChunks(text);
  const translated: string[] = [];
  let usedMemory = false;

  for (const chunk of chunks) {
    const direct = navigator.onLine ? await memoryChunk(chunk) : null;
    const viaServer = !direct && navigator.onLine ? await serverChunk(chunk) : null;
    const piece = direct || viaServer;
    if (!piece) {
      return wordFallback(words, lines);
    }
    usedMemory = true;
    translated.push(piece);
  }

  if (!usedMemory) return wordFallback(words, lines);

  return {
    text: translated.join(" "),
    source: "mymemory",
    label:
      "Bản dịch cả đoạn từ MyMemory (máy dịch miễn phí, có thể sai). Không phải dịch giả. Ảnh/đoạn của bạn chỉ được gửi khi bấm Dịch cả đoạn.",
  };
}
