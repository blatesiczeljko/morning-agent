import assert from "node:assert/strict";
import { test } from "node:test";
import { makePlan, workDay, type Task } from "../src/plan.ts";

const TODAY = "2030-05-15";

function task(number: number, project: string | null, dueDate: string | null = null): Task {
  return { number, id: `T-${number}`, title: `Made-up task ${number}`, project, dueDate };
}
const ids = (tasks: Task[]) => makePlan(tasks, TODAY).map((t) => t.id);

test("takes one task from each area first, then the extras, then tasks with no project", () => {
  const tasks = [
    task(1, null),
    task(3, "LinkedIn i Upwork", TODAY),
    task(4, "Edukacija", TODAY),
    task(5, "Lične automatizacije", TODAY),
    task(6, "Portfolio", TODAY),
  ];
  assert.deepEqual(ids(tasks), ["T-5", "T-4", "T-3", "T-6", "T-1"]);
});

test("inside an area: overdue, due today, due later, then no due date", () => {
  const tasks = [
    task(1, "Portfolio"),
    task(2, "Portfolio", "2030-05-20"),
    task(3, "Portfolio", TODAY),
    task(4, "Portfolio", "2030-05-14"),
  ];
  assert.deepEqual(ids(tasks), ["T-4", "T-3", "T-2", "T-1"]);
});

test("a task due tomorrow comes before a task with no due date", () => {
  assert.deepEqual(ids([task(1, "Portfolio"), task(2, "Portfolio", "2030-05-16")]), ["T-2", "T-1"]);
});

test("earlier due dates come first, also among overdue tasks", () => {
  const tasks = [
    task(1, "Portfolio", "2030-05-20"),
    task(2, "Portfolio", "2030-05-16"),
    task(3, "Portfolio", "2030-05-14"),
    task(4, "Portfolio", "2030-05-10"),
  ];
  assert.deepEqual(ids(tasks), ["T-4", "T-3", "T-2", "T-1"]);
});

test("never plans more than 5 tasks, and still includes every area", () => {
  const tasks = [1, 2, 3, 4, 5, 6].map((n) => task(n, "Portfolio", "2030-05-01"));
  tasks.push(task(7, "Edukacija"), task(8, "LinkedIn i Upwork"));
  assert.deepEqual(ids(tasks), ["T-1", "T-7", "T-8", "T-2", "T-3"]);
});

test("a project the agent does not know is kept and goes last", () => {
  assert.deepEqual(ids([task(1, "New project", TODAY), task(2, "Edukacija")]), ["T-2", "T-1"]);
});

test("no tasks gives an empty plan", () => {
  assert.deepEqual(ids([]), []);
});

test("the work day changes at 05:00 Banja Luka time, not at midnight", () => {
  // Winter time is UTC+1
  assert.equal(workDay(new Date("2030-01-15T17:00:00+01:00")), "2030-01-15");
  assert.equal(workDay(new Date("2030-01-16T00:30:00+01:00")), "2030-01-15");
  assert.equal(workDay(new Date("2030-01-16T05:00:00+01:00")), "2030-01-16");
  // Summer time is UTC+2
  assert.equal(workDay(new Date("2030-07-16T04:59:00+02:00")), "2030-07-15");
});
