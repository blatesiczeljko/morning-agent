// The command you run: read the tasks, make the plan, print it.

import { readOpenTasks } from "./linear.ts";
import { makePlan, workDay } from "./plan.ts";

const TEAM = "ZEL";

try {
  const apiKey = process.env.LINEAR_API_KEY?.trim();
  if (!apiKey) throw new Error("LINEAR_API_KEY is missing. Copy .env.example to .env and add your key.");

  const tasks = await readOpenTasks(apiKey, TEAM);
  const today = workDay(new Date());
  const plan = makePlan(tasks, today);

  console.log(`\nMorning plan for ${today} (${plan.length} of ${tasks.length} open tasks)\n`);
  if (plan.length === 0) console.log("No open tasks assigned to you in Linear.");
  plan.forEach((task, i) => {
    console.log(`${i + 1}. ${task.id}  ${task.title}`);
    console.log(`   ${task.area}: ${task.reason}\n`);
  });
} catch (error) {
  console.error(`\nNo plan today: ${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 1;
}
