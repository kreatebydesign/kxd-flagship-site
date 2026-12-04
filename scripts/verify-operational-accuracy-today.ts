/**
 * Operational accuracy — Founder Today metrics, calendar copy, attention dedupe.
 *
 *   npx tsx scripts/verify-operational-accuracy-today.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  buildCalendarFreshnessLabel,
  buildScheduleEmptyMessage,
  isCalendarNotConnectedMessage,
} from "@/lib/executive-today/calendar-freshness";
import {
  countUniquePriorityWork,
  filterPrioritiesNotInWaiting,
} from "@/lib/executive-today/founder-today-sections";

const root = process.cwd();
let failed = 0;

function check(label: string, pass: boolean, detail?: string) {
  console.log(pass ? `  ✔ ${label}` : `  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
  if (!pass) failed += 1;
}

function read(rel: string) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

console.log("\nOperational accuracy — Founder Today\n");

{
  const focus = [
    { id: "w1", title: "A", meta: "", href: "/admin/work/1" },
    { id: "w2", title: "B", meta: "", href: "/admin/work/2" },
  ];
  const priorities = focus.slice(0, 2);
  let pass = true;
  try {
    assert.equal(countUniquePriorityWork(focus, priorities), 2);
    assert.equal(countUniquePriorityWork(focus, []), 2);
  } catch {
    pass = false;
  }
  check("priority work count uses unique ids (no double-count)", pass);
}

{
  const waiting = [{ id: "wait-1", title: "Review", meta: "", href: "/admin/work/9" }];
  const priorities = [
    { id: "w9", title: "Same", meta: "", href: "/admin/work/9" },
    { id: "w10", title: "Other", meta: "", href: "/admin/work/10" },
  ];
  let pass = true;
  try {
    const filtered = filterPrioritiesNotInWaiting(waiting, priorities);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.id, "w10");
  } catch {
    pass = false;
  }
  check("attention drops priorities duplicated by waiting href", pass);
}

{
  let pass = true;
  try {
    const notConnected = buildCalendarFreshnessLabel({
      calendarAvailable: false,
      calendarFailureMessage: "Google Calendar is not connected.",
      calendarObservedAt: null,
    });
    assert.match(notConnected, /not connected/i);
    assert.match(notConnected, /Work intelligence/i);

    const apiFail = buildCalendarFreshnessLabel({
      calendarAvailable: false,
      calendarFailureMessage: "authorization_failure",
      calendarObservedAt: null,
    });
    assert.match(apiFail, /renewed/i);
  } catch {
    pass = false;
  }
  check("calendar freshness labels (not connected vs auth failure)", pass);
}

{
  let pass = true;
  try {
    assert.equal(isCalendarNotConnectedMessage("Google Calendar is not connected."), true);
    assert.equal(isCalendarNotConnectedMessage("rate_limit"), false);
  } catch {
    pass = false;
  }
  check("calendar failure classification", pass);
}

{
  let pass = true;
  try {
    const empty = buildScheduleEmptyMessage({
      calendarAvailable: false,
      calendarFailureMessage: null,
    });
    assert.match(empty, /No Google Calendar connection/i);
  } catch {
    pass = false;
  }
  check("schedule empty surfaces missing connection", pass);
}

const hybrid = read("components/admin/founder-hybrid/FounderHybridTodayScreen.tsx");
check(
  "Today metric uses countUniquePriorityWork",
  hybrid.includes("countUniquePriorityWork") &&
    !hybrid.includes("data.focus.length + xp.priorities.length"),
);
check("Today attention dedupes priorities", hybrid.includes("filterPrioritiesNotInWaiting"));

console.log("");
if (failed > 0) {
  console.error(`FAILED ${failed} check(s)`);
  process.exit(1);
}
console.log("Operational accuracy Today checks passed.\n");