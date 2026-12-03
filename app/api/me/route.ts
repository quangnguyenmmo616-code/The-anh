import { getIdentity } from "../../../cursor/identity";

export async function GET(request: Request) {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind === "key") {
    return Response.json({ viewer: null }, { headers: { "cache-control": "private, no-store" } });
  }
  return Response.json(
    { viewer: { name: identity.name, email: identity.email } },
    { headers: { "cache-control": "private, no-store" } },
  );
}
