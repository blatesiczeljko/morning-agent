// The rules: which open tasks to do today, and in what order.
// This file never talks to Linear, so the rules can be tested with made-up tasks.

export type Task = {
  number: number;
  id: string; // for example "ZEL-5"
  title: string;
  project: string | null;
  dueDate: string | null; // "YYYY-MM-DD"
};

export type Area = "Portfolio" | "Learning" | "LinkedIn/Upwork" | "Other";
export type PlannedTask = Task & { area: Area; reason: string };

export const MAX_TASKS = 5;
const TIME_ZONE = "Europe/Sarajevo"; // same time as Banja Luka
const DAY_STARTS_AT_HOUR = 5; // the shift ends at 01:00, so 00:30 is still "yesterday"

// Linear project name -> area. A new project in Linear needs a line here.
const AREA_BY_PROJECT = new Map<string, Area>([
  ["Portfolio", "Portfolio"],
  ["Lične automatizacije", "Portfolio"],
  ["Edukacija", "Learning"],
  ["LinkedIn i Upwork", "LinkedIn/Upwork"],
]);

// The order in which areas get their first task.
const AREA_ORDER: Area[] = ["Portfolio", "Learning", "LinkedIn/Upwork", "Other"];

export function areaOf(task: Task): Area {
  return AREA_BY_PROJECT.get(task.project ?? "") ?? "Other";
}

export function workDay(now: Date): string {
  const shifted = new Date(now.getTime() - DAY_STARTS_AT_HOUR * 60 * 60 * 1000);
  // The "en-CA" format is YYYY-MM-DD, the same as Linear's due dates.
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(shifted);
}

// Lower comes first. YYYY-MM-DD text sorts in date order, so < works on it.
function urgency(task: Task, today: string): number {
  if (task.dueDate !== null && task.dueDate < today) return 0; // overdue
  if (task.dueDate === today) return 1;
  return 2; // due later, or no due date
}

function dueText(task: Task, today: string): string {
  if (task.dueDate === null) return "no due date";
  if (task.dueDate < today) return `overdue since ${task.dueDate}`;
  if (task.dueDate === today) return "due today";
  return `due ${task.dueDate}`;
}

export function makePlan(tasks: Task[], today: string): PlannedTask[] {
  const sorted = [...tasks].sort(
    (a, b) => urgency(a, today) - urgency(b, today) || a.number - b.number,
  );

  // Step 1: the first task from each real area, so no area is forgotten.
  const firsts = AREA_ORDER.filter((area) => area !== "Other").flatMap(
    (area) => sorted.find((task) => areaOf(task) === area) ?? [],
  );

  // Step 2: fill the free places. Tasks outside the three areas go last.
  const rest = sorted.filter((task) => !firsts.includes(task));
  const fill = [
    ...rest.filter((task) => areaOf(task) !== "Other"),
    ...rest.filter((task) => areaOf(task) === "Other"),
  ];

  return [...firsts, ...fill].slice(0, MAX_TASKS).map((task) => {
    const area = areaOf(task);
    const why = firsts.includes(task)
      ? `first ${area} task`
      : area === "Other"
        ? "not in one of the three areas, so it goes last"
        : `extra ${area} task, if there is time`;
    return { ...task, area, reason: `${dueText(task, today)}; ${why}` };
  });
}
