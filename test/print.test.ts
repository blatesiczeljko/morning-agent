import assert from "node:assert/strict";
import { test } from "node:test";
import { makePlan } from "../src/plan.ts";
import { isPublicLog, planText } from "../src/print.ts";

const today = "2030-05-15";
const plan = makePlan(
  [{ number: 1, id: "T-1", title: "Secret client name", project: "Portfolio", dueDate: today }],
  today,
);

test("a public log never shows a task title, but keeps the ID and the reason", () => {
  const text = planText(plan, 1, today, true);
  assert.ok(!text.includes("Secret client name"));
  assert.ok(text.includes("T-1"));
  assert.ok(text.includes("due today"));
});

test("on my own computer the title is shown", () => {
  assert.ok(planText(plan, 1, today, false).includes("Secret client name"));
});

test("GitHub Actions counts as a public log, my computer does not", () => {
  assert.equal(isPublicLog({ GITHUB_ACTIONS: "true" }), true);
  assert.equal(isPublicLog({}), false);
});
