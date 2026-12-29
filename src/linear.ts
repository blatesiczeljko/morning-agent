// Reads open tasks from Linear. There is only a query here and no mutation,
// so this code has no way to change anything in Linear.

import type { Task } from "./plan.ts";

const API_URL = "https://api.linear.app/graphql";

// "Open" is decided here: assigned to me, and not completed, canceled or duplicate.
const QUERY = `
  query OpenTasks($team: String!, $after: String) {
    issues(
      first: 50
      after: $after
      filter: {
        team: { key: { eq: $team } }
        assignee: { isMe: { eq: true } }
        state: { type: { nin: ["completed", "canceled", "duplicate"] } }
      }
    ) {
      nodes { number identifier title dueDate project { name } }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

type Issue = {
  number: number;
  identifier: string;
  title: string;
  dueDate: string | null;
  project: { name: string } | null;
};
type Page = { nodes: Issue[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };

// Any problem throws an error. An empty list only ever means "no open tasks".
export async function readOpenTasks(
  apiKey: string,
  team: string,
  fetchFn: typeof fetch = fetch, // the tests pass a fake one
): Promise<Task[]> {
  const tasks: Task[] = [];
  let after: string | null = null;

  do {
    const page: Page = await readPage(apiKey, { team, after }, fetchFn);
    for (const issue of page.nodes) {
      tasks.push({
        number: issue.number,
        id: issue.identifier,
        title: issue.title,
        project: issue.project?.name ?? null,
        dueDate: issue.dueDate,
      });
    }
    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after !== null);

  return tasks;
}

async function readPage(
  apiKey: string,
  variables: { team: string; after: string | null },
  fetchFn: typeof fetch,
): Promise<Page> {
  let response: Response;
  try {
    response = await fetchFn(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: apiKey },
      body: JSON.stringify({ query: QUERY, variables }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (cause) {
    throw new Error("Could not reach Linear. Check your internet connection.", { cause });
  }

  const body = await response.json().catch(() => null);
  const problem: string | undefined = body?.errors?.[0]?.message;

  if (response.status === 401 || body?.errors?.[0]?.extensions?.code === "AUTHENTICATION_ERROR") {
    throw new Error("Linear did not accept the key. Check LINEAR_API_KEY in .env.");
  }
  if (!response.ok || problem || !body?.data?.issues) {
    throw new Error(`Linear returned an error (HTTP ${response.status}): ${problem ?? "no details"}`);
  }
  return body.data.issues;
}
