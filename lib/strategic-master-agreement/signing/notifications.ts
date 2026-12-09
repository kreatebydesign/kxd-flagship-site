import "server-only";

import { Resend } from "resend";
import { appendAudit, normalizeLifecyclePackage } from "@/lib/proposal-lifecycle/package";
import type { ContractLifecyclePackage } from "@/lib/proposal-lifecycle/types";

export type StrategicSigningNotificationKind =
  | "client-invitation"
  | "founder-awaiting-countersign"
  | "execution-complete";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fromAddress(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || "Kreate by Design <onboarding@resend.dev>";
}

function isDryRun(): boolean {
  if (process.env.STRATEGIC_SIGNING_NOTIFY_DRY_RUN === "1") return true;
  if (!process.env.RESEND_API_KEY?.trim()) return true;
  return false;
}

function recipientOverride(): string | null {
  return process.env.STRATEGIC_SIGNING_TEST_RECIPIENT?.trim() || null;
}

function hasAudit(lifecycle: ContractLifecyclePackage, action: string): boolean {
  return (lifecycle.auditEvents ?? []).some((e) => e.action === action);
}

async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; dryRun: boolean; error?: string }> {
  if (isDryRun()) {
    console.info("[strategic-signing-notify:dry-run]", {
      to: input.to,
      subject: input.subject,
    });
    return { sent: false, dryRun: true };
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: fromAddress(),
      to: input.to,
      subject: input.subject,
      html: input.html,
    });
    return { sent: true, dryRun: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[strategic-signing-notify]", message);
    return { sent: false, dryRun: false, error: message };
  }
}

export async function notifyStrategicClientSigningInvitation(input: {
  lifecycle: ContractLifecyclePackage;
  recipientEmail: string;
  recipientName: string;
  clientDisplayName: string;
  agreementVersion: string;
  signingUrl: string;
  actorEmail?: string | null;
}): Promise<ContractLifecyclePackage> {
  const action = "strategic-agreement.notify.client-invitation";
  if (hasAudit(input.lifecycle, action)) return input.lifecycle;

  const to = recipientOverride() ?? input.recipientEmail;
  const html = `
    <div style="font-family:Georgia,'Times New Roman',serif;color:#1f1c19;max-width:560px">
      <p style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#c2aa72;margin:0 0 14px">Kreate by Design</p>
      <h1 style="font-size:22px;font-weight:500;line-height:1.3;margin:0 0 12px">Strategic partnership agreement</h1>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px">Hello ${escapeHtml(input.recipientName)},</p>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px">
        You are invited to review and sign the Master Strategic Services &amp; Proprietary Technology Agreement
        (version ${escapeHtml(input.agreementVersion)}) for ${escapeHtml(input.clientDisplayName)}.
        Each authorized Primal entity must sign separately.
      </p>
      <p style="margin:0 0 20px">
        <a href="${escapeHtml(input.signingUrl)}" style="display:inline-block;padding:11px 18px;background:#0c0b0a;color:#f4efe6;text-decoration:none;border-radius:3px;font-size:13px">Review and sign securely</a>
      </p>
      <p style="font-size:12px;line-height:1.5;color:#666;margin:0">This link is personal to you and expires after the stated period. Do not forward it.</p>
    </div>`;

  const result = await sendEmail({
    to,
    subject: `Strategic agreement — secure signing invitation (v${input.agreementVersion})`,
    html,
  });

  let next = appendAudit(input.lifecycle, {
    actor: input.actorEmail,
    action,
    reason: result.dryRun ? "dry-run" : result.sent ? "sent" : result.error ?? "failed",
  });
  return next;
}

export async function notifyFounderAwaitingStrategicCountersign(input: {
  lifecycle: ContractLifecyclePackage;
  contractId: number;
  clientDisplayName: string;
  agreementVersion: string;
  founderReviewUrl: string;
}): Promise<ContractLifecyclePackage> {
  const action = "strategic-agreement.notify.founder-awaiting-countersign";
  if (hasAudit(input.lifecycle, action)) return input.lifecycle;

  const founderEmail =
    recipientOverride() ??
    process.env.KXD_FOUNDER_NOTIFICATION_EMAIL?.trim() ??
    "matt@kreatebydesign.com";

  const html = `
    <div style="font-family:Georgia,'Times New Roman',serif;color:#1f1c19;max-width:560px">
      <p style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#c2aa72;margin:0 0 14px">KXD OS</p>
      <h1 style="font-size:20px;font-weight:500;margin:0 0 12px">Awaiting your countersignature</h1>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px">
        Both required Primal client entity signatures are complete for ${escapeHtml(input.clientDisplayName)}
        (agreement v${escapeHtml(input.agreementVersion)}). Review signatures and integrity, then countersign for Kreate by Design.
      </p>
      <p style="margin:0">
        <a href="${escapeHtml(input.founderReviewUrl)}" style="display:inline-block;padding:11px 18px;background:#0c0b0a;color:#f4efe6;text-decoration:none;border-radius:3px;font-size:13px">Open founder review</a>
      </p>
    </div>`;

  const result = await sendEmail({
    to: founderEmail,
    subject: `Primal strategic agreement — awaiting KXD countersignature (v${input.agreementVersion})`,
    html,
  });

  return appendAudit(input.lifecycle, {
    actor: "system",
    action,
    reason: result.dryRun ? "dry-run" : result.sent ? "sent" : result.error ?? "failed",
  });
}

export async function notifyStrategicExecutionComplete(input: {
  lifecycle: ContractLifecyclePackage;
  clientDisplayName: string;
  agreementVersion: string;
  recipientEmails: string[];
  retrievalNote: string;
}): Promise<ContractLifecyclePackage> {
  const action = "strategic-agreement.notify.execution-complete";
  if (hasAudit(input.lifecycle, action)) return input.lifecycle;

  const targets = recipientOverride()
    ? [recipientOverride()!]
    : input.recipientEmails.filter(Boolean);

  let next = input.lifecycle;
  for (const to of targets) {
    const html = `
      <div style="font-family:Georgia,'Times New Roman',serif;color:#1f1c19;max-width:560px">
        <p style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#c2aa72;margin:0 0 14px">Kreate by Design</p>
        <h1 style="font-size:20px;font-weight:500;margin:0 0 12px">Agreement fully executed</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 16px">
          The Master Strategic Services &amp; Proprietary Technology Agreement for
          ${escapeHtml(input.clientDisplayName)} (v${escapeHtml(input.agreementVersion)}) is fully executed.
        </p>
        <p style="font-size:14px;line-height:1.6;margin:0">${escapeHtml(input.retrievalNote)}</p>
      </div>`;

    const result = await sendEmail({
      to,
      subject: `Strategic agreement executed — ${input.clientDisplayName} (v${input.agreementVersion})`,
      html,
    });

    next = appendAudit(next, {
      actor: "system",
      action: `${action}.${to}`,
      reason: result.dryRun ? "dry-run" : result.sent ? "sent" : result.error ?? "failed",
    });
  }
  return next;
}