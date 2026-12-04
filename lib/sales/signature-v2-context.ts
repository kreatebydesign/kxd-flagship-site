import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import type { SalesWorkspaceData } from "./workspace";
import { getEliteExecutiveContext, type EliteExecutiveContext } from "./elite-executive-context";
import { pipelineStageVisuals, type PipelineStageVisual } from "./signature-visuals";
import { executiveAttentionQueue, executiveNeedsYouCount } from "./signature-executive-attention";

export type TeamPerformanceRow = {
  staffLabel: string;
  totalPoints: number;
  eventCount: number;
  latestKind: string | null;
};

export type ActivitySparkPoint = {
  dayKey: string;
  label: string;
  count: number;
};

export type SignatureV2Context = {
  executive: EliteExecutiveContext;
  needsYouCount: number;
  attentionQueue: ReturnType<typeof executiveAttentionQueue>;
  pipelineStages: PipelineStageVisual[];
  teamPerformance: TeamPerformanceRow[];
  activitySparkline: ActivitySparkPoint[];
  sparseData: boolean;
};

function dayBuckets(days: number): ActivitySparkPoint[] {
  const out: ActivitySparkPoint[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayKey = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    out.push({ dayKey, label, count: 0 });
  }
  return out;
}

export async function getSignatureV2Context(
  data: SalesWorkspaceData,
  user: { firstName?: string | null; name?: string | null; email?: string | null },
): Promise<SignatureV2Context> {
  const executive = await getEliteExecutiveContext(data, user);
  const attentionQueue = executiveAttentionQueue(data, 12);
  const needsYouCount = executiveNeedsYouCount(data);
  const pipelineStages = pipelineStageVisuals(data);

  const buckets = dayBuckets(14);
  const bucketMap = new Map(buckets.map((b) => [b.dayKey, b]));

  const teamMap = new Map<string, TeamPerformanceRow>();

  try {
    const payload = await getPayload({ config });
    const [activities, achievements] = await Promise.all([
      payload.find({
        collection: "sales-activities",
        limit: 300,
        depth: 0,
        sort: "-occurredAt",
        overrideAccess: true,
      }),
      payload.find({
        collection: "sales-achievement-events",
        limit: 100,
        depth: 1,
        sort: "-awardedAt",
        overrideAccess: true,
      }),
    ]);

    for (const raw of activities.docs as Array<{ occurredAt?: string }>) {
      const occurred = raw.occurredAt ? String(raw.occurredAt).slice(0, 10) : null;
      if (!occurred) continue;
      const bucket = bucketMap.get(occurred);
      if (bucket) bucket.count += 1;
    }

    for (const raw of achievements.docs as Array<Record<string, unknown>>) {
      const staff = raw.staffUser;
      let staffLabel = "Team";
      if (staff && typeof staff === "object" && "displayName" in staff) {
        staffLabel = String((staff as { displayName?: string }).displayName || "Team");
      }
      const points = Number(raw.points ?? 0);
      const kind = raw.eventKind ? String(raw.eventKind) : null;
      const row = teamMap.get(staffLabel) ?? {
        staffLabel,
        totalPoints: 0,
        eventCount: 0,
        latestKind: kind,
      };
      row.totalPoints += points;
      row.eventCount += 1;
      if (!row.latestKind && kind) row.latestKind = kind;
      teamMap.set(staffLabel, row);
    }
  } catch {
    /* isolated dev without collections */
  }

  const teamPerformance = [...teamMap.values()].sort((a, b) => b.totalPoints - a.totalPoints);
  const highlightOpen = data.sections
    .flatMap((s) => s.opportunities)
    .filter((c) => c.companyName.includes("[DEV]") || !/^Certification Co/i.test(c.companyName));
  const sparseData = highlightOpen.length < 2;

  return {
    executive,
    needsYouCount,
    attentionQueue,
    pipelineStages,
    teamPerformance,
    activitySparkline: buckets,
    sparseData,
  };
}