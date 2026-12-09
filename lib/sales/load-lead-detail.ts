import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import type { SalesDoc } from "./types";

const COLLECTION = "sales-leads";

export async function loadSalesLeadDetail(id: number): Promise<SalesDoc | null> {
  if (!Number.isFinite(id) || id <= 0) return null;
  const payload = await getPayload({ config });
  try {
    const doc = await payload.findByID({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: COLLECTION as any,
      id,
      depth: 0,
      overrideAccess: true,
    });
    return doc as SalesDoc;
  } catch {
    return null;
  }
}