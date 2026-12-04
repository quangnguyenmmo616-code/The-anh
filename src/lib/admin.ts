import { hashPin, randomSalt, verifyPin } from "./hash";

const PIN_KEY = "the-anh:admin-pin:v2";
const SESSION_KEY = "the-anh:admin-session";

type AdminPinRecord = { salt: string; hash: string };

export { onDeckChange } from "./warehouse";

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
