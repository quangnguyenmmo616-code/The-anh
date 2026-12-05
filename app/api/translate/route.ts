const MYMEMORY = "https://api.mymemory.translated.net/get";
const MAX_CHARS = 2500;

function noStore(init?: ResponseInit) {
  return { ...init, headers: { "cache-control": "private, no-store", ...(init?.headers ?? {}) } };
}

const hits = new Map<string, { n: number; t: number }>();

function limited(ip: string) {
  const now = Date.now();
  const row = hits.get(ip);
  if (!row || now - row.t > 60_000) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  row.n += 1;
  return row.n > 30;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return Response.json({ error: "rate_limited" }, noStore({ status: 429 }));
  }

  let body: { text?: unknown };
  try {
    body = (await request.json()) as { text?: unknown };
  } catch {
    return Response.json({ error: "invalid_json" }, noStore({ status: 400 }));
  }

  const text = typeof body.text === "string" ? body.text.replace(/\s+/g, " ").trim() : "";
  if (!text) return Response.json({ error: "empty" }, noStore({ status: 400 }));
  if (text.length > MAX_CHARS) return Response.json({ error: "too_long" }, noStore({ status: 413 }));

  const url = `${MYMEMORY}?q=${encodeURIComponent(text)}&langpair=en|vi`;
  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!upstream.ok) {
      return Response.json({ error: "upstream" }, noStore({ status: 502 }));
    }
    const payload = (await upstream.json()) as { responseData?: { translatedText?: string } };
    const translated = payload.responseData?.translatedText?.trim() ?? "";
    if (!translated || /MYMEMORY WARNING|USED ALL AVAILABLE|QUERY LENGTH|NO QUERY/i.test(translated)) {
      return Response.json({ error: "empty_translation" }, noStore({ status: 502 }));
    }
    return Response.json({ text: translated }, noStore());
  } catch {
    return Response.json({ error: "upstream" }, noStore({ status: 502 }));
  }
}
