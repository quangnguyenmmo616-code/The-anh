import { hashPin, randomSalt, verifyPin } from "./hash";
import type { LocalAccount } from "./types";

const KEY = "the-anh:accounts:v1";
const SESSION = "the-anh:session:v1";

export function loadAccounts(): LocalAccount[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LocalAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: LocalAccount[]) {
  localStorage.setItem(KEY, JSON.stringify(accounts));
}

export function currentAccountId() {
  return localStorage.getItem(SESSION);
}

export function setSession(accountId: string) {
  localStorage.setItem(SESSION, accountId);
}

export function clearSession() {
  localStorage.removeItem(SESSION);
}

export async function createAccount(name: string, pin: string) {
  const trimmed = name.trim();
  if (trimmed.length < 2) throw new Error("Tên cần ít nhất 2 ký tự.");
  if (!/^\d{4,8}$/.test(pin)) throw new Error("PIN gồm 4–8 chữ số.");
  const accounts = loadAccounts();
  if (accounts.some((item) => item.name.toLowerCase() === trimmed.toLowerCase())) {
    throw new Error("Tên này đã có trên máy.");
  }
  const pinSalt = randomSalt();
  const pinHash = await hashPin(pin, pinSalt);
  const account: LocalAccount = {
    id: crypto.randomUUID(),
    name: trimmed,
    pinSalt,
    pinHash,
    createdAt: Date.now(),
  };
  saveAccounts([...accounts, account]);
  setSession(account.id);
  return account;
}

export async function loginAccount(accountId: string, pin: string) {
  const account = loadAccounts().find((item) => item.id === accountId);
  if (!account) throw new Error("Không tìm thấy tài khoản.");
  const ok = await verifyPin(pin, account.pinSalt, account.pinHash);
  if (!ok) throw new Error("PIN chưa đúng.");
  setSession(account.id);
  return account;
}
