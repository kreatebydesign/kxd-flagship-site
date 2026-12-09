import type { StrategicAgreementSchedule, StrategicMasterAgreementPackage } from "./types";

/** Composes full agreement body for review, PDF, and signing hash (before client-facing sanitizer). */
export function composeStrategicMasterAgreementBody(
  pkg: StrategicMasterAgreementPackage,
): string {
  const lines: string[] = [];

  lines.push("DRAFT FOR INTERNAL AND CLIENT REVIEW");
  lines.push("");
  lines.push(pkg.title.toUpperCase());
  lines.push("KREATE BY DESIGN / PRIMAL MOTORSPORTS");
  lines.push(
    `Version ${pkg.agreementVersion} | ${pkg.reviewStatusLabel} — not for signature`,
  );
  lines.push("");

  if (pkg.masterArticles?.length) {
    for (const article of pkg.masterArticles) {
      lines.push(`${article.number}. ${article.title.toUpperCase()}`);
      lines.push(article.body);
      lines.push("");
    }
  }

  for (const schedule of pkg.schedules) {
    lines.push(`SCHEDULE ${schedule.id}`);
    lines.push(`${schedule.title.toUpperCase()}`);
    lines.push(composeStrategicScheduleBody(schedule));
    lines.push("");
  }

  if (pkg.preExecutionReconciliation?.trim()) {
    lines.push("PRE-EXECUTION RECONCILIATION");
    lines.push(pkg.preExecutionReconciliation.trim());
    lines.push("");
  }

  if (pkg.executionBlock?.trim()) {
    lines.push("EXECUTION");
    lines.push(pkg.executionBlock.trim());
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Client publication body: articles and schedules only (no draft banners, pre-execution, or inline execution).
 */
export function composeStrategicMasterAgreementPublicationBody(
  pkg: StrategicMasterAgreementPackage,
): string {
  const lines: string[] = [];

  if (pkg.masterArticles?.length) {
    for (const article of pkg.masterArticles) {
      lines.push(`# ARTICLE ${article.number} — ${article.title}`);
      lines.push(article.body);
      lines.push("");
    }
  }

  for (const schedule of pkg.schedules) {
    lines.push(`# SCHEDULE ${schedule.id} — ${schedule.title}`);
    lines.push(composeStrategicScheduleBody(schedule));
    lines.push("");
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function composeStrategicScheduleBody(schedule: StrategicAgreementSchedule): string {
  const lines: string[] = [];
  for (const section of schedule.sections) {
    if (section.heading) lines.push(section.heading);
    for (const p of section.paragraphs) lines.push(p);
    if (section.bullets?.length) {
      for (const b of section.bullets) lines.push(`• ${b}`);
    }
  }
  return lines.join("\n").trim();
}

export function composeStrategicMasterPreamble(pkg: StrategicMasterAgreementPackage): string {
  const full = composeStrategicMasterAgreementBody(pkg);
  const marker = "\n\nSCHEDULE A\n";
  const idx = full.indexOf(marker);
  if (idx === -1) return full;
  return full.slice(0, idx).trim();
}