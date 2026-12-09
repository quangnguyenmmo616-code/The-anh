/** Real-life photos keyed to the English word (Wikimedia / Wikipedia, cached for PWA). */

import { cardWord } from "./vocab";

function photoWord(card: { front?: string; word?: string }) {
  return cardWord(card) || "";
}

const MAX_IMAGE = 80_000;
const PHOTO_KEY = "the-anh:photos:v2";
const PHOTO_CACHE = "the-anh-photos-v2";
const inflight = new Map<string, Promise<string>>();

export function slugWord(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "tu"
  );
}

export function photoQuery(front: string) {
  return front.replace(/[?!.,]/g, "").replace(/\s+/g, " ").trim() || "English language";
}

export function sanitizeImage(value: string | undefined): string | null {
  const raw = (value ?? "").trim();
  if (!raw || raw.length > MAX_IMAGE) return null;
  if ((raw.startsWith("ill:") || raw.startsWith("photo:")) && raw.length < 80) return raw;
  if (
    raw.startsWith("data:image/svg+xml") ||
    raw.startsWith("data:image/png") ||
    raw.startsWith("data:image/jpeg") ||
    raw.startsWith("data:image/webp")
  ) {
    return raw;
  }
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\")) return raw;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" || url.protocol === "http:") return raw;
  } catch {
    /* ignore */
  }
  return null;
}

export function persistCardImage(raw: string | undefined, front: string, id: string) {
  const word = cardWord({ front }) || front;
  return sanitizeImage(raw) ?? `photo:${slugWord(word) || slugWord(id)}`;
}

function placeholder(word: string) {
  const letter = (word.trim()[0] || "?").toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" role="img"><rect width="640" height="480" fill="#d7c4a8"/><rect x="36" y="28" width="568" height="424" rx="12" fill="#f4efe6"/><text x="320" y="268" text-anchor="middle" font-size="180" font-family="Georgia,serif" fill="#6b6158">${letter}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function readCache(): Record<string, string> {
  try {
    const parsed = JSON.parse(localStorage.getItem(PHOTO_KEY) || "{}") as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeCache(key: string, url: string) {
  try {
    const next = readCache();
    next[key] = url;
    const keys = Object.keys(next);
    if (keys.length > 4000) {
      for (const extra of keys.slice(0, keys.length - 3500)) delete next[extra];
    }
    localStorage.setItem(PHOTO_KEY, JSON.stringify(next));
  } catch {
    /* quota */
  }
}

function isPhotoUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

async function cacheBlob(url: string) {
  if (typeof caches === "undefined" || !isPhotoUrl(url)) return;
  try {
    const cache = await caches.open(PHOTO_CACHE);
    const hit = await cache.match(url);
    if (hit) return;
    const res = await fetch(url, { mode: "cors", credentials: "omit" });
    if (res.ok) await cache.put(url, res.clone());
  } catch {
    /* offline or opaque host */
  }
}

const VISUAL_TOPIC: Record<string, string> = {
  hello: "Handshake",
  hi: "Wave (gesture)",
  "good morning": "Sunrise",
  "good afternoon": "Afternoon",
  "good evening": "Evening",
  goodbye: "Wave (gesture)",
  "see you later": "Wave (gesture)",
  "thank you": "Thank you",
  "you're welcome": "Smile",
  "youre welcome": "Smile",
  please: "Courtesy",
  "excuse me": "Conversation",
  "nice to meet you": "Handshake",
  "how are you": "Conversation",
  "im fine": "Smile",
  "i'm fine": "Smile",
  yes: "Thumbs up",
  no: "Head shake",
  sorry: "Apology",
  water: "Drinking water",
  coffee: "Coffee",
  tea: "Tea",
  family: "Family",
  home: "House",
  school: "School",
  affect: "Causality",
  effect: "Causality",
  short: "Measuring tape",
  shape: "Geometric shape",
  english: "English language",
  vacation: "Beach",
  vision: "Human eye",
  usually: "Coffee",
  conclusion: "Book",
  garage: "Garage",
  decisions: "Crossroads",
  delicious: "Cake",
  lamb: "Domestic sheep",
  movie: "Film",
  sum: "Addition",
  more: "Drinking water",
  arm: "Human arm",
  lamp: "Table lamp",
  mirror: "Mirror",
  manage: "Shopkeeper",
  miss: "Bus",
  honest: "Handshake",
  ignore: "Traffic sign",
  son: "Child",
  novel: "Hardcover book",
  never: "Clock",
  pain: "Headache",
  resign: "Resignation",
  cinema: "Movie theater",
  town: "Town",
  rain: "Rain",
  looking: "Map",
  anxious: "Anxiety",
  tangy: "Lemon",
  junk: "Waste",
  banker: "Bank",
  writing: "Letter (message)",
  sing: "Choir",
  living: "Apartment",
  pink: "Pink",
  ceiling: "Ceiling",
};

function isBitmapUrl(url: string) {
  const lower = url.toLowerCase();
  if (lower.includes(".svg") || lower.includes("svg+") || lower.includes(".gif") || lower.includes(".webm")) return false;
  return /^https:\/\//.test(url);
}

function firstImageUrl(
  pages: Array<{ title?: string; imageinfo?: Array<{ mime?: string; thumburl?: string; url?: string }> }>,
  query: string,
) {
  const needle = query.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const tokens = needle.split(" ").filter((part) => part.length > 2);
  const ranked = [...pages].sort((a, b) => {
    const at = (a.title || "").toLowerCase();
    const bt = (b.title || "").toLowerCase();
    const as = tokens.some((token) => at.includes(token)) ? 0 : 1;
    const bs = tokens.some((token) => bt.includes(token)) ? 0 : 1;
    return as - bs;
  });
  for (const page of ranked) {
    for (const info of page.imageinfo || []) {
      const mime = (info.mime || "").toLowerCase();
      if (mime.includes("svg") || mime.includes("gif") || mime.includes("webm")) continue;
      const url = info.thumburl || info.url;
      if (url && isBitmapUrl(url)) return url;
    }
  }
  return null;
}

async function commonsPhoto(query: string): Promise<string | null> {
  const url =
    "https://commons.wikimedia.org/w/api.php?origin=*&action=query&format=json" +
    "&generator=search&gsrnamespace=6&gsrlimit=12" +
    `&gsrsearch=${encodeURIComponent(`${query} photograph`)}` +
    "&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=640";
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    query?: { pages?: Record<string, { title?: string; imageinfo?: Array<{ mime?: string; thumburl?: string; url?: string }> }> };
  };
  return firstImageUrl(Object.values(data.query?.pages || {}), query);
}

async function wikipediaThumb(query: string): Promise<string | null> {
  const title = query.replace(/\s+/g, "_");
  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    type?: string;
    thumbnail?: { source?: string };
    originalimage?: { source?: string };
  };
  if (data.type === "disambiguation") return null;
  const url = data.thumbnail?.source || data.originalimage?.source;
  return url && isBitmapUrl(url) ? url : null;
}

function visualTopic(front: string) {
  const key = front
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return VISUAL_TOPIC[key] || front;
}

async function lookupPhoto(query: string): Promise<string | null> {
  const topic = visualTopic(query);
  try {
    const wiki = await wikipediaThumb(topic);
    if (wiki) return wiki;
  } catch {
    /* try commons */
  }
  try {
    const commons = await commonsPhoto(topic);
    if (commons) return commons;
  } catch {
    /* try raw query */
  }
  if (topic !== query) {
    try {
      const wiki = await wikipediaThumb(query);
      if (wiki) return wiki;
    } catch {
      /* ignore */
    }
  }
  return null;
}

export function fallbackPhoto(word: string) {
  return placeholder(word);
}

export function cardImageSrc(card: { image?: string; front: string; word?: string; id: string }) {
  const word = photoWord(card) || card.front;
  const stored = (card.image ?? "").trim();
  if (isPhotoUrl(stored)) return stored;
  const cached = readCache()[slugWord(word)];
  if (cached) return cached;
  const safe = sanitizeImage(stored);
  if (safe && isPhotoUrl(safe)) return safe;
  return placeholder(word);
}

export async function resolveCardPhoto(card: { image?: string; front: string; word?: string; id: string }): Promise<string> {
  const word = photoWord(card) || card.front;
  const stored = sanitizeImage(card.image);
  if (stored && isPhotoUrl(stored)) {
    void cacheBlob(stored);
    return stored;
  }
  const key = slugWord(word);
  const cached = readCache()[key];
  if (cached) {
    void cacheBlob(cached);
    return cached;
  }
  const pending = inflight.get(key);
  if (pending) return pending;
  const job = (async () => {
    const url = await lookupPhoto(photoQuery(word));
    if (url) {
      writeCache(key, url);
      void cacheBlob(url);
      return url;
    }
    return placeholder(word);
  })();
  inflight.set(key, job);
  try {
    return await job;
  } finally {
    inflight.delete(key);
  }
}
