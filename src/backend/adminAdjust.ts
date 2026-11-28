import type { AdminAdjustmentRequest } from "./contracts";
import { apiFetch } from "../lib/apiFetch.js";

/** Server endpoint must authorize admin role and write audit + ledger in a transaction. */
export async function adminAdjustPlayer(request: AdminAdjustmentRequest, endpoint = "/api/admin/player-adjustment") {
  if (!request.reason.trim()) throw new Error("Adjustment reason is required");
  const response = await apiFetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || "Admin adjustment failed");
  return data;
}
