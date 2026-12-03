function bytesToB64(bytes: Uint8Array) {
  let s = "";
  bytes.forEach((b) => {
    s += String.fromCharCode(b);
  });
  return btoa(s);
}

function b64ToBytes(value: string) {
  const bin = atob(value);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

export function randomSalt() {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return bytesToB64(salt);
}

export async function hashPin(pin: string, saltB64: string) {
  const salt = b64ToBytes(saltB64);
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 120_000, hash: "SHA-256" },
    key,
    256,
  );
  return bytesToB64(new Uint8Array(bits));
}

export async function verifyPin(pin: string, saltB64: string, hashB64: string) {
  const next = await hashPin(pin, saltB64);
  if (next.length !== hashB64.length) return false;
  let diff = 0;
  for (let i = 0; i < next.length; i += 1) diff |= next.charCodeAt(i) ^ hashB64.charCodeAt(i);
  return diff === 0;
}
