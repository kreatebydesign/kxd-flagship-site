/**
 * Single-run lock for local product certification (prevents concurrent bundle runs).
 */
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "storage/qa/product-route-certification");
const LOCK_PATH = path.join(OUT_DIR, "cert-run.lock");
const LIVE_PATH = path.join(OUT_DIR, "cert-run-live.json");
const LOG_PATH = path.join(OUT_DIR, "cert-run.log");

export type CertRunLiveState = {
  pid: number;
  startedAt: string;
  commit: string;
  currentStage: string | null;
  stageStartedAt: string | null;
  completedStages: string[];
  elapsedMs: number;
};

type LockPayload = {
  pid: number;
  startedAt: string;
  commit: string;
};

function ensureOutDir(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

function appendLog(line: string): void {
  ensureOutDir();
  const stamp = new Date().toISOString();
  fs.appendFileSync(LOG_PATH, `[${stamp}] ${line}\n`);
}

function isPidAlive(pid: number): boolean {
  if (!pid || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function readLock(): LockPayload | null {
  try {
    const raw = fs.readFileSync(LOCK_PATH, "utf8");
    return JSON.parse(raw) as LockPayload;
  } catch {
    return null;
  }
}

function lockAgeMs(payload: LockPayload): number {
  const t = Date.parse(payload.startedAt);
  if (Number.isNaN(t)) return Number.POSITIVE_INFINITY;
  return Date.now() - t;
}

const STALE_MS = 6 * 60 * 60 * 1000;

export function acquireProductCertRunLock(commit: string): {
  release: () => void;
  setStage: (stage: string) => void;
  markStageComplete: (stage: string) => void;
} {
  ensureOutDir();

  const force = process.env.KXD_PRODUCT_CERT_FORCE === "1";
  const existing = readLock();
  if (existing && !force) {
    const alive = isPidAlive(existing.pid);
    const stale = lockAgeMs(existing) > STALE_MS;
    if (alive && !stale) {
      const live = fs.existsSync(LIVE_PATH)
        ? fs.readFileSync(LIVE_PATH, "utf8")
        : "(no live state file)";
      appendLog(
        `refused concurrent run — holder pid=${existing.pid} stage file: ${live.slice(0, 200)}`,
      );
      console.error(
        `\nProduct certification already running (pid ${existing.pid}, started ${existing.startedAt}).`,
      );
      console.error(
        `Live state: ${LIVE_PATH}\nLog: ${LOG_PATH}\nTo override after verifying no active run: KXD_PRODUCT_CERT_FORCE=1\n`,
      );
      process.exit(3);
    }
    if (!alive || stale) {
      appendLog(
        `reclaiming stale lock pid=${existing.pid} alive=${alive} ageMs=${lockAgeMs(existing)}`,
      );
      try {
        fs.unlinkSync(LOCK_PATH);
      } catch {
        /* ignore */
      }
    }
  }

  const startedAt = new Date().toISOString();
  const payload: LockPayload = { pid: process.pid, startedAt, commit };
  try {
    fs.writeFileSync(LOCK_PATH, JSON.stringify(payload, null, 2), { flag: "wx" });
  } catch {
    console.error("Could not acquire certification lock (another run may have started).");
    process.exit(3);
  }

  const completedStages: string[] = [];
  let currentStage: string | null = null;
  let stageStartedAt: string | null = null;

  const writeLive = (): void => {
    const elapsedMs = Date.now() - Date.parse(startedAt);
    const live: CertRunLiveState = {
      pid: process.pid,
      startedAt,
      commit,
      currentStage,
      stageStartedAt,
      completedStages: [...completedStages],
      elapsedMs,
    };
    fs.writeFileSync(LIVE_PATH, JSON.stringify(live, null, 2));
  };

  writeLive();
  appendLog(`run started pid=${process.pid} commit=${commit}`);

  const release = (): void => {
    try {
      const held = readLock();
      if (held?.pid === process.pid) {
        fs.unlinkSync(LOCK_PATH);
      }
    } catch {
      /* ignore */
    }
    currentStage = null;
    stageStartedAt = null;
    writeLive();
    appendLog(`run finished pid=${process.pid}`);
  };

  const setStage = (stage: string): void => {
    currentStage = stage;
    stageStartedAt = new Date().toISOString();
    writeLive();
    appendLog(`stage start: ${stage}`);
  };

  const markStageComplete = (stage: string): void => {
    completedStages.push(stage);
    appendLog(`stage complete: ${stage}`);
    currentStage = null;
    stageStartedAt = null;
    writeLive();
  };

  return { release, setStage, markStageComplete };
}