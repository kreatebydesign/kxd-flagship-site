import type { PayloadRequest } from "payload";
import { isFounderAllowlistEmail } from "@/lib/staff/founder-allowlist";
import { isStudioPayloadOperator } from "./index.ts";

/**
 * Studio admin operators on the founder allowlist — Platform Economics and similar surfaces.
 * Accepts Payload `users` auth and Admin UI session users (typed as ClientUser in config hooks).
 */
export function isFounderStudioOperator(user: PayloadRequest["user"] | unknown): boolean {
  if (!user || typeof user !== "object") return false;
  const record = user as Record<string, unknown>;
  const email = String(record.email ?? "");
  if (!isFounderAllowlistEmail(email)) return false;
  if (record.collection === "users") {
    return isStudioPayloadOperator(user as PayloadRequest["user"]);
  }
  return record.role === "admin";
}
