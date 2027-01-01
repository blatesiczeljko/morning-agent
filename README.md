# Morning agent

[![Tests](https://github.com/blatesiczeljko/morning-agent/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/blatesiczeljko/morning-agent/actions/workflows/test.yml)

A small command-line tool that reads my open Linear tasks and shows a short, ordered plan for the day, with a reason for each task. It only reads from Linear and never changes anything.

This first version uses fixed rules, not an AI model. AI suggestions are the next step.

## Problem

I keep my work in Linear, but on a busy day opening the app and deciding what comes first is the step I skip. Small tasks then slip past their deadlines. I also need every day to include portfolio work, learning and job search, not only the task that feels most urgent.

## Solution

One command prints up to 5 tasks:

```
Morning plan for 2030-05-15 (4 of 4 open tasks)

1. DEMO-3  Write the README
   Portfolio: overdue since 2030-05-14; first Portfolio task

2. DEMO-2  Finish one lesson
   Learning: due today; first Learning task

3. DEMO-4  Update my profile
   LinkedIn/Upwork: no due date; first LinkedIn/Upwork task

4. DEMO-1  Tidy up the board
   Other: no due date; not in one of the three areas, so it goes last
```

(Made-up tasks.)

![Terminal output of the morning agent: a plan with four made-up tasks](docs/morning-plan.png)

The rules:

1. Take the most urgent task from each area: portfolio, learning, LinkedIn/Upwork.
2. Fill the free places, up to 5, with the other tasks from those areas, then with everything else.
3. "Most urgent" means the earliest due date, so overdue tasks come first. Tasks with no due date come last. If two tasks are equal, the lower task number wins.
4. The day changes at 05:00, not at midnight, because I work until 01:00.

## Result

| What I measure | Before (by hand) | After (with the agent) |
| --- | --- | --- |
| Time to plan the day | 2 minutes (one measurement, 28 Dec 2026) | 7 seconds (one measurement, 28 Dec 2026) |

## Decisions

- **No AI model yet.** Sorting existing tasks needs clear rules that I can test. A model comes in when the agent starts to suggest new tasks.
- **Read-only access.** The code contains only a read query, and the Linear key has only Read permission.
- **Rules and Linear code are separate.** `src/plan.ts` never contacts Linear, so I can test the rules with made-up tasks.
- **Errors are never an empty plan.** A wrong key or no internet stops the program with a clear message.

## Run it

You need Node.js 24 or newer (I tested it on version 26). There are no packages to install.

1. In Linear, create a personal API key with **Read** permission only.
2. Copy `.env.example` to `.env` and add the key.
3. Set your team key in `src/morning.ts` (`TEAM`) and your Linear project names in `src/plan.ts` (`AREA_BY_PROJECT`).
4. Run `npm run morning`.

Run the tests with `npm test`. They use made-up data and need no key.

## Run it on GitHub Actions

The [Morning plan](.github/workflows/morning.yml) workflow runs on working days at 08:47 Banja Luka time, or when I press **Run workflow**.

- The Linear key is a repository secret called `LINEAR_API_KEY`, with Read permission only. It is never in the code.
- This repository is public, so the logs are public too. On GitHub Actions the agent prints task IDs and reasons, but never task titles. A test checks this.

## What the agent got wrong and how I fixed it

**A task with no due date came before a task due tomorrow.** The first rule treated "due later" and "no due date" as equally urgent, so the lower task number won. One of the tests expected the wrong order, so all tests passed. A review of the code found it. I added two tests that failed, then changed the rule to compare the due dates themselves.

It has only had its first few runs on my real board so far. I record each mistake in [mistakes.md](mistakes.md) with the data that proves it.

## Limits and next steps

- It shows at most 5 tasks. The top line says how many are open in total.
- It knows areas only by Linear project name. A task in an unknown project goes last.
- Next: suggest new tasks for the day and wait for my approval before creating them in Linear.

I built this with Claude Code.
