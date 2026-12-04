import type { StaffSalesListData, StaffSalesProspectRow } from "./types";
import { isOpenCommercialStatus } from "@/lib/sales/attention";

export type StaffPipelineStageStat = {
  id: string;
  label: string;
  count: number;
};

export type StaffFollowUpRow = {
  id: number;
  companyName: string;
  followUpLabel: string;
  href: string;
};

export type StaffSalesProductDerivations = {
  pipelineStages: StaffPipelineStageStat[];
  followUps: StaffFollowUpRow[];
  openProspects: StaffSalesProspectRow[];
  touchedThisWeek: number;
};

const PIPELINE_STAGES: Array<{ id: string; label: string; statuses: string[] }> = [
  { id: "new", label: "New", statuses: ["new"] },
  { id: "discovery", label: "Discovery", statuses: ["discovery"] },
  { id: "nurturing", label: "In conversation", statuses: ["nurturing"] },
  { id: "proposal", label: "Proposal", statuses: ["proposal", "negotiation"] },
];

function displayCompany(name: string): string {
  return name.replace(/^\[(?:DEV|SYNTH|QA)\]\s*/i, "").trim() || name;
}

function fmtFollowUp(iso: string | null): string {
  if (!iso) return "—";
  const when = new Date(iso);
  if (Number.isNaN(when.getTime())) return "—";
  const now = new Date();
  const sameDay =
    when.getFullYear() === now.getFullYear() &&
    when.getMonth() === now.getMonth() &&
    when.getDate() === now.getDate();
  if (sameDay) {
    return when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  return when.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function deriveStaffSalesProductContext(
  data: StaffSalesListData,
): StaffSalesProductDerivations {
  const openProspects = data.prospects.filter((p) => isOpenCommercialStatus(p.status));

  const pipelineStages = PIPELINE_STAGES.map((stage) => ({
    id: stage.id,
    label: stage.label,
    count: openProspects.filter((p) => stage.statuses.includes(p.status)).length,
  }));

  const followUps: StaffFollowUpRow[] = [...openProspects]
    .filter((p) => p.nextFollowUp)
    .sort((a, b) => {
      const ta = new Date(a.nextFollowUp ?? 0).getTime();
      const tb = new Date(b.nextFollowUp ?? 0).getTime();
      return ta - tb;
    })
    .slice(0, 8)
    .map((p) => ({
      id: p.id,
      companyName: displayCompany(p.companyName),
      followUpLabel: fmtFollowUp(p.nextFollowUp),
      href: `/admin/operations/staff/sales?focus=${p.id}`,
    }));

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const touchedThisWeek = openProspects.filter((p) => {
    const t = new Date(p.updatedAt).getTime();
    return Number.isFinite(t) && t >= weekAgo;
  }).length;

  return { pipelineStages, followUps, openProspects, touchedThisWeek };
}

export function filterStaffProspectsByQuery(
  rows: StaffSalesProspectRow[],
  query: string,
): StaffSalesProspectRow[] {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((p) => {
    const hay = [
      p.companyName,
      p.contactName,
      p.email ?? "",
      p.statusLabel,
      p.nextActionLabel,
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

export function findStaffProspectRow(
  data: StaffSalesListData,
  id: number,
): StaffSalesProspectRow | null {
  return data.prospects.find((p) => p.id === id) ?? null;
}

export function stageMatchesFilter(row: StaffSalesProspectRow, stageFilter: string): boolean {
  if (stageFilter === "all") return true;
  const stage = PIPELINE_STAGES.find((s) => s.id === stageFilter);
  if (!stage) return true;
  return stage.statuses.includes(row.status);
}