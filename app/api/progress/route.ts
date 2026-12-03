import { getIdentity } from "../../../cursor/identity";
import { sql } from "../../../server/db";

export async function GET(request: Request) {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind === "key") {
    return Response.json({ progress: null }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }
  const rows = await sql<{ payload: string }>("select payload from user_progress where owner = $1", [identity.sub]);
  return Response.json(
    { progress: rows[0]?.payload ? JSON.parse(rows[0].payload) : null },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function PUT(request: Request) {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind === "key") {
    return new Response(null, { status: 401, headers: { "cache-control": "private, no-store" } });
  }
  const body = (await request.json()) as { progress?: unknown };
  const payload = JSON.stringify(body.progress ?? {});
  await sql(
    `insert into user_progress (owner, payload, updated_at)
     values ($1, $2, now())
     on conflict (owner) do update set payload = excluded.payload, updated_at = now()`,
    [identity.sub, payload],
  );
  return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
}
