import { hashPin, randomSalt, verifyPin } from "./hash";
import type { Flashcard, Lesson } from "./types";

const PIN_KEY = "the-anh:admin-pin:v2";
const OVERLAY_KEY = "the-anh:deck-overlay:v1";
const SESSION_KEY = "the-anh:admin-session";
const DECK_EVENT = "the-anh-deck";

type AdminPinRecord = { salt: string; hash: string };

export type DeckOverlay = {
  deletedIds: string[];
  lessons: Lesson[];
};

function emitDeck() {
  window.dispatchEvent(new Event(DECK_EVENT));
}

export function onDeckChange(handler: () => void) {
  window.addEventListener(DECK_EVENT, handler);
  return () => window.removeEventListener(DECK_EVENT, handler);
}

function loadPinRecord(): AdminPinRecord | null {
  try {
    const raw = localStorage.getItem(PIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminPinRecord;
    if (parsed?.salt && parsed?.hash) return parsed;
  } catch {
    /* ignore */
  }
  return null;
}

export function hasAdminPin() {
  return loadPinRecord() !== null;
}

function assertPinShape(pin: string) {
  if (pin.trim().length < 4 || pin.trim().length > 32) {
    throw new Error("PIN/mật khẩu mới cần 4–32 ký tự.");
  }
}

export function isAdminUnlocked() {
  return sessionStorage.getItem(SESSION_KEY) === "1";
}

export function lockAdmin() {
  sessionStorage.removeItem(SESSION_KEY);
}

export async function createAdminPin(pin: string) {
  if (loadPinRecord()) throw new Error("PIN quản trị đã được đặt trên máy này.");
  assertPinShape(pin);
  const salt = randomSalt();
  const hash = await hashPin(pin.trim(), salt);
  localStorage.setItem(PIN_KEY, JSON.stringify({ salt, hash }));
  sessionStorage.setItem(SESSION_KEY, "1");
}

export async function unlockAdmin(pin: string) {
  const record = loadPinRecord();
  if (!record) throw new Error("Chưa có PIN quản trị. Hãy tạo PIN trước.");
  const ok = await verifyPin(pin.trim(), record.salt, record.hash);
  if (!ok) throw new Error("PIN quản trị chưa đúng.");
  sessionStorage.setItem(SESSION_KEY, "1");
}

export async function changeAdminPin(current: string, next: string) {
  assertPinShape(next);
  const record = loadPinRecord();
  if (!record) throw new Error("Chưa có PIN quản trị. Hãy tạo PIN trước.");
  const ok = await verifyPin(current.trim(), record.salt, record.hash);
  if (!ok) throw new Error("PIN hiện tại chưa đúng.");
  const salt = randomSalt();
  const hash = await hashPin(next.trim(), salt);
  localStorage.setItem(PIN_KEY, JSON.stringify({ salt, hash }));
}

export function loadOverlay(): DeckOverlay {
  try {
    const raw = localStorage.getItem(OVERLAY_KEY);
    if (!raw) return { deletedIds: [], lessons: [] };
    const parsed = JSON.parse(raw) as DeckOverlay;
    return {
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
      lessons: Array.isArray(parsed.lessons) ? parsed.lessons : [],
    };
  } catch {
    return { deletedIds: [], lessons: [] };
  }
}

function saveOverlay(overlay: DeckOverlay) {
  localStorage.setItem(OVERLAY_KEY, JSON.stringify(overlay));
  emitDeck();
}

export function upsertOverlayLesson(lesson: Lesson) {
  const overlay = loadOverlay();
  const lessons = overlay.lessons.filter((item) => item.id !== lesson.id);
  lessons.push(lesson);
  saveOverlay({
    deletedIds: overlay.deletedIds.filter((id) => id !== lesson.id),
    lessons,
  });
}

export function deleteOverlayLesson(id: string) {
  const overlay = loadOverlay();
  saveOverlay({
    deletedIds: overlay.deletedIds.includes(id) ? overlay.deletedIds : [...overlay.deletedIds, id],
    lessons: overlay.lessons.filter((item) => item.id !== id),
  });
}

export function slugPart(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "bai"
  );
}

export function blankCard(lessonId: string, index: number): Flashcard {
  const id = `${lessonId}-new-${index}-${Date.now().toString(36)}`;
  return {
    id,
    lessonId,
    front: "",
    phonetic: "",
    back: "",
    example: "",
    exampleVi: "",
    image: `ill:tu`,
  };
}

export function blankLesson(): Lesson {
  const id = `admin-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
  return {
    id,
    number: 0,
    titleVi: "Bài mới",
    titleEn: "New lesson",
    level: "A1",
    topic: "Tùy chỉnh",
    blurb: "Bài do quản trị thêm.",
    cards: [blankCard(id, 0)],
  };
}
