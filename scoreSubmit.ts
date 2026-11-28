import type { ScoreSubmission } from "./contracts";

/**
 * Sends score to trusted server. This endpoint is a required integration:
 * server must validate auth, rate limits, session integrity, score bounds and game rules,
 * then calculate coin/xp awards itself and persist atomically.
 */
export async function submitScore(payload: ScoreSubmission, endpoint = "/api/games/submit-score") {
  if (!Number.isInteger(payload.score) || payload.score < 0) throw new Error("Invalid score");
  if (!Number.isInteger(payload.duration_seconds) || payload.duration_seconds < 0) throw new Error("Invalid session duration");
  const response = await fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || "Score submission failed");
  return data;
}
