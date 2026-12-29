import assert from "node:assert/strict";
import { test } from "node:test";
import { readOpenTasks } from "../src/linear.ts";

// A fake Linear that gives these answers one by one.
function fakeLinear(...answers: { status?: number; body: unknown }[]): typeof fetch {
  return async () => {
    const answer = answers.shift();
    assert.ok(answer, "asked Linear more often than expected");
    return Response.json(answer.body, { status: answer.status ?? 200 });
  };
}
const issue = (number: number) => ({
  number, identifier: `T-${number}`, title: "Made-up", dueDate: null, project: null,
});
const page = (nodes: unknown[], endCursor: string | null) => ({
  body: { data: { issues: { nodes, pageInfo: { hasNextPage: endCursor !== null, endCursor } } } },
});

test("reads every page of tasks", async () => {
  const tasks = await readOpenTasks("key", "T", fakeLinear(page([issue(1)], "next"), page([issue(2)], null)));
  assert.deepEqual(tasks.map((t) => t.id), ["T-1", "T-2"]);
});

test("a wrong key is an error, not an empty list", async () => {
  const body = { errors: [{ message: "no", extensions: { code: "AUTHENTICATION_ERROR" } }] };
  await assert.rejects(readOpenTasks("bad", "T", fakeLinear({ status: 400, body })), /did not accept the key/);
});

test("an error inside a normal HTTP 200 answer is still an error", async () => {
  await assert.rejects(
    readOpenTasks("key", "T", fakeLinear({ body: { errors: [{ message: "bad query" }] } })),
    /bad query/,
  );
});

test("no internet is an error, not an empty list", async () => {
  const offline = async () => { throw new TypeError("fetch failed"); };
  await assert.rejects(readOpenTasks("key", "T", offline), /Could not reach Linear/);
});
