import { MAX_PROGRESS_BYTES } from "./limits";
import type { UserProgress } from "./types";

export async function pullRemoteProgress(): Promise<UserProgress | null> {
  if (!navigator.onLine) return null;
  try {
    const response = await fetch("/api/progress", { headers: { accept: "application/json" } });
    if (!response.ok) return null;
    const data = (await response.json()) as { progress?: UserProgress | null };
    return data.progress ?? null;
  } catch {
    return null;
  }
}

export async function pushRemoteProgress(progress: UserProgress) {
  if (!navigator.onLine) return;
  try {
    const body = JSON.stringify({ progress });
    if (body.length > MAX_PROGRESS_BYTES) return;
    await fetch("/api/progress", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body,
    });
  } catch {
    /* offline or no backend yet */
  }
}
