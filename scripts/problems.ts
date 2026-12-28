import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const PAGES_AT_ONCE = 6;

/** Each problem, with every place it appears in. */
export type Places = Map<string, Set<string>>;

export function note(list: Places, key: string, place: string): void {
  list.set(key, (list.get(key) ?? new Set()).add(place));
}

export async function inParallel<T>(items: T[], work: (item: T) => Promise<void>): Promise<void> {
  const queue = items.values();
  await Promise.all(
    Array.from({ length: PAGES_AT_ONCE }, async () => {
      for (const item of queue) await work(item);
    }),
  );
}

interface Report {
  id: string;
  title: string;
  summary: string;
  /** Where to write the section for the pull request comment. */
  file?: string;
}

/** Prints the problems, and fails the command if there are any. */
export function finish(problems: Places, { id, title, summary, file }: Report): void {
  const list = [...problems].map(([name, places]) => ({ name, note: [...places].join(", ") }));
  for (const problem of list) console.log(`✗ ${problem.name}\n    on ${problem.note}`);
  console.log(`${list.length === 0 ? "No problems" : `${list.length} problems`}: ${summary}`);
  if (file) {
    mkdirSync(path.dirname(file), { recursive: true });
    const status = list.length === 0 ? "success" : "failure";
    writeFileSync(
      file,
      JSON.stringify({
        version: 1,
        id,
        title,
        status,
        summary: `${list.length} problems · ${summary}`,
        items: list.map((item) => ({ ...item, status: "failure" })),
      }),
    );
  }
  if (list.length > 0) process.exitCode = 1;
}
