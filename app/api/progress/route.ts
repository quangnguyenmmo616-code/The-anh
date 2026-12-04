import { getIdentity } from "../../../cursor/identity";
import { MAX_PROGRESS_BYTES } from "../../../src/lib/limits";
import { sql } from "../../../server/db";

function noStore(init?: ResponseInit) {
  return { ...init, headers: { "cache-control": "private, no-store", ...(init?.headers ?? {}) } };
}

export async function GET(request: Request) {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind === "key") {
    return Response.json({ progress: null }, noStore({ status: 401 }));
  }
  const rows = await sql<{ payload: string }>(
    "select payload from user_progress_by_stage where owner = $1 and stage = $2",
    [identity.sub, identity.stage],
  );
  return Response.json(
    { progress: rows[0]?.payload ? JSON.parse(rows[0].payload) : null },
    noStore(),
  );
}

export async function PUT(request: Request) {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind === "key") {
    return new Response(null, noStore({ status: 401 }));
  }

  const declared = Number(request.headers.get("content-length") || "0");
  if (declared > MAX_PROGRESS_BYTES) {
    return Response.json({ error: "too_large" }, noStore({ status: 413 }));
  }

  const raw = await request.text();
  if (raw.length > MAX_PROGRESS_BYTES) {
    return Response.json({ error: "too_large" }, noStore({ status: 413 }));
  }

  let body: { progress?: unknown };
  try {
    body = JSON.parse(raw) as { progress?: unknown };
  } catch {
    return Response.json({ error: "invalid_json" }, noStore({ status: 400 }));
  }

  if (body.progress === undefined || body.progress === null || typeof body.progress !== "object" || Array.isArray(body.progress)) {
    return Response.json({ error: "invalid_progress" }, noStore({ status: 400 }));
  }

  const payload = JSON.stringify(body.progress);
  if (payload.length > MAX_PROGRESS_BYTES) {
    return Response.json({ error: "too_large" }, noStore({ status: 413 }));
  }

  await sql(
    `insert into user_progress_by_stage (owner, stage, payload, updated_at)
     values ($1, $2, $3, now())
     on conflict (owner, stage) do update set payload = excluded.payload, updated_at = now()`,
    [identity.sub, identity.stage, payload],
  );
  return Response.json({ ok: true }, noStore());
}
