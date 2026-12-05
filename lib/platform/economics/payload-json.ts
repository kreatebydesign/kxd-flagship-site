/**
 * Payload `json` fields require plain JSON trees. Domain interfaces are serialized
 * via round-trip so stored documents stay identical to in-memory economics models.
 */

export type PayloadJsonPrimitive = string | number | boolean | null;

export type PayloadJsonValue =
  | PayloadJsonPrimitive
  | PayloadJsonValue[]
  | { [key: string]: PayloadJsonValue };

export function economicsDomainToPayloadJson<T>(value: T): PayloadJsonValue {
  return JSON.parse(JSON.stringify(value)) as PayloadJsonValue;
}

export function economicsPayloadJsonToInputs(raw: unknown): import("./types.ts").PlatformEconomicsInputs | null {
  if (raw == null || typeof raw !== "object") return null;
  return JSON.parse(JSON.stringify(raw)) as import("./types.ts").PlatformEconomicsInputs;
}