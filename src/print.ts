// Turns the plan into text. Kept apart from morning.ts so the tests can check
// exactly what would be printed, without contacting Linear.

import type { PlannedTask } from "./plan.ts";

// This repository is public, so its GitHub Actions logs are public too.
// GitHub sets GITHUB_ACTIONS to "true" on every run, so nobody has to remember a switch.
export function isPublicLog(env: Record<string, string | undefined>): boolean {
  return env.GITHUB_ACTIONS === "true";
}

export function planText(
  plan: PlannedTask[],
  openCount: number,
  today: string,
  hideTitles: boolean,
): string {
  const lines = ["", `Morning plan for ${today} (${plan.length} of ${openCount} open tasks)`, ""];
  if (plan.length === 0) lines.push("No open tasks assigned to you in Linear.");
  plan.forEach((task, i) => {
    lines.push(`${i + 1}. ${task.id}  ${hideTitles ? "(title hidden, this log is public)" : task.title}`);
    lines.push(`   ${task.area}: ${task.reason}`, "");
  });
  return lines.join("\n");
}
