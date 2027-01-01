// The command you run: read the tasks, make the plan, print it.

import { readOpenTasks } from "./linear.ts";
import { makePlan, workDay } from "./plan.ts";
import { isPublicLog, planText } from "./print.ts";

const TEAM = "ZEL";

try {
  const apiKey = process.env.LINEAR_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "LINEAR_API_KEY is missing. Add it to .env, or to the repository secrets on GitHub Actions.",
    );
  }

  const tasks = await readOpenTasks(apiKey, TEAM);
  const today = workDay(new Date());
  console.log(planText(makePlan(tasks, today), tasks.length, today, isPublicLog(process.env)));
} catch (error) {
  console.error(`\nNo plan today: ${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 1;
}
