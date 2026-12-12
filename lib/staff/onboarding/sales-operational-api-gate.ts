import "server-only";

import { NextResponse } from "next/server";
import type { StaffActor } from "../types";
import {
  evaluateSalesOperationalReadiness,
  staffRoleRequiresSalesOperationalGate,
} from "./sales-operational-gate";

export async function assertSalesOperationalApiReady(
  actor: StaffActor,
): Promise<NextResponse | null> {
  if (!staffRoleRequiresSalesOperationalGate(actor.staffRole)) return null;
  const readiness = await evaluateSalesOperationalReadiness(actor);
  if (readiness.ready) return null;
  return NextResponse.json(
    {
      success: false,
      error:
        "Complete your assigned staff agreements before sales operations. Open Staff Documents from your home screen.",
      missingDocuments: readiness.missingLabels,
    },
    { status: 403 },
  );
}