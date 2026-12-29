# What the agent got wrong and how I fixed it

Only real mistakes go here. Copy this block for each one:

    ## YYYY-MM-DD: short name of the mistake
    - What the agent did:
    - What it should have done:
    - Data that proves it (the output, the task IDs):
    - Cause:
    - Fix (file and rule):
    - Test that would catch it next time:

## 2026-12-28: a task with no due date came before a task due tomorrow
- What the agent did: put task 1 (no due date) before task 2 (due 2030-05-16).
- What it should have done: put task 2 first, because it has a deadline.
- Data that proves it: made-up tasks, both in Portfolio, with today set to 2030-05-15. Expected T-2, T-1; got T-1, T-2. Found when Claude reviewed the repo, not on my real board.
- Cause: the rule gave "due later" and "no due date" the same urgency, so the lower task number won. Overdue tasks had the same problem: the oldest did not always come first. One of the first tests expected the wrong order, so all tests passed.
- Fix (file and rule): `byDueDate` in `src/plan.ts` now compares the dates themselves: earlier due date first, no due date last, then the lower task number.
- Test that would catch it next time: "a task due tomorrow comes before a task with no due date" and "earlier due dates come first, also among overdue tasks" in `test/plan.test.ts`. Both failed before the fix. I also corrected the test that expected the wrong order.
