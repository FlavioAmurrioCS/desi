import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { viewName, type Capture, type View } from "./capture.ts";

export interface Result {
  view: View;
  name: string;
  /** Share of the picture that changed, from 0 to 1. */
  changed: number;
  before?: Buffer;
  after?: Buffer;
  difference?: Buffer;
  notes: string[];
}

/** A change to text or layout, with every view it appears in. */
export type Findings = Map<string, { items: Set<string>; views: Set<string> }>;

/** Copies a picture onto a canvas of the given size, so two sizes can be compared. */
function resize(image: PNG, width: number, height: number): PNG {
  const canvas = new PNG({ width, height });
  PNG.bitblt(image, canvas, 0, 0, image.width, image.height, 0, 0);
  return canvas;
}

function compareImages(before: Buffer, after: Buffer) {
  if (before.equals(after)) return { changed: 0 };
  const [a, b] = [PNG.sync.read(before), PNG.sync.read(after)];
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const output = new PNG({ width, height });
  // Both pictures come from the same browser, so every differing pixel counts.
  const pixels = pixelmatch(
    resize(a, width, height).data,
    resize(b, width, height).data,
    output.data,
    width,
    height,
    { threshold: 0, includeAA: true },
  );
  const resized = a.width !== b.width || a.height !== b.height;
  return {
    changed: pixels / (width * height),
    difference: PNG.sync.write(output),
    note: resized ? `Size: ${a.width}×${a.height} → ${b.width}×${b.height}` : undefined,
  };
}

function add(findings: Findings, change: string, item: string, view: string): void {
  const found = findings.get(change) ?? { items: new Set(), views: new Set() };
  found.items.add(item);
  found.views.add(view);
  findings.set(change, found);
}

/** Shows `rgb(6, 12, 38)` as `#060c26`. */
function readable(value: string): string {
  const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(value);
  if (!rgb) return value === "rgba(0, 0, 0, 0)" ? "none" : value;
  return `#${rgb
    .slice(1)
    .map((part) => Number(part).toString(16).padStart(2, "0"))
    .join("")}`;
}

export function compareView(
  view: View,
  before: Capture | Error,
  after: Capture | Error,
  findings: Findings,
  existing: Findings,
): Result {
  const name = viewName(view);
  if (before instanceof Error && after instanceof Error) {
    add(existing, "Could not capture", after.message, name);
    return { view, name, changed: 0, notes: [after.message] };
  }
  if (before instanceof Error || after instanceof Error) {
    const notes = [
      ...(before instanceof Error ? [`Could not capture before: ${before.message}`] : []),
      ...(after instanceof Error ? [`Could not capture after: ${after.message}`] : []),
    ];
    return {
      view,
      name,
      changed: 1,
      before: before instanceof Error ? undefined : before.image,
      after: after instanceof Error ? undefined : after.image,
      notes,
    };
  }

  for (const [key, was] of Object.entries(before.text)) {
    const is = after.text[key];
    if (!is) {
      add(findings, "Text removed", key, name);
      continue;
    }
    for (const property of Object.keys(was)) {
      if (was[property] === is[property]) continue;
      const change = `${property}: ${readable(was[property])} → ${readable(is[property])}`;
      add(findings, change, key, name);
    }
  }
  for (const key of Object.keys(after.text)) {
    if (!(key in before.text)) add(findings, "Text added", key, name);
  }
  for (const problem of after.overflow) {
    if (before.overflow.includes(problem)) add(existing, "Overflow", problem, name);
    else add(findings, "New overflow", problem, name);
  }

  const { changed, difference, note } = compareImages(before.image, after.image);
  return {
    view,
    name,
    changed,
    before: before.image,
    after: after.image,
    difference,
    notes: note ? [note] : [],
  };
}

const count = (number: number, noun: string) => `${number} ${noun}${number === 1 ? "" : "s"}`;

export function percent(share: number): string {
  if (share > 0 && share < 0.001) return "under 0.1%";
  return `${(share * 100).toFixed(1)}%`;
}

function shorten(items: Iterable<string>, limit: number): string[] {
  const all = [...items];
  return all.length > limit ? [...all.slice(0, limit), `and ${all.length - limit} more`] : all;
}

export function describe(changed: Result[], total: number): string {
  return changed.length === 0
    ? `No visual changes in ${total} views`
    : `${changed.length} of ${total} views changed`;
}

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

/** The short version, for the pull request comment. */
export function toMarkdown(changed: Result[], findings: Findings, existing: Findings): string {
  // Text from the site goes into code spans, so it can't add links or mentions.
  const code = (text: string) => `\`${text.replaceAll("`", "'")}\``;
  const lines: string[] = [];
  if (changed.length > 0) {
    lines.push("| View | Changed |", "| --- | --- |");
    for (const result of changed)
      lines.push(`| ${code(result.name)} | ${percent(result.changed)} |`);
  }
  for (const [title, group] of [
    ["Text and layout", findings],
    ["Problems that were already there", existing],
  ] as const) {
    if (group.size > 0) lines.push("", `**${title}**`, "");
    for (const [change, { items, views }] of group) {
      const examples = shorten(items, 3).map(code).join(", ");
      lines.push(`- ${code(change)} in ${count(views.size, "view")}: ${examples}`);
    }
  }
  return lines.join("\n");
}

/** The full report, as one file with the pictures inside. */
export function toHtml(
  title: string,
  results: Result[],
  changed: Result[],
  findings: Findings,
  existing: Findings,
): string {
  const picture = (label: string, image?: Buffer) =>
    image
      ? `<figure><figcaption>${label}</figcaption><img alt="${label}" src="data:image/png;base64,${image.toString("base64")}"></figure>`
      : `<figure><figcaption>${label}</figcaption><p>None</p></figure>`;
  const list = (items: string[]) =>
    `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`;

  const section = (heading: string, group: Findings) =>
    group.size > 0 ? `<h2>${heading}</h2>${[...group].map(describeFinding).join("\n")}` : "";
  const describeFinding = ([change, { items, views }]: [
    string,
    { items: Set<string>; views: Set<string> },
  ]) => `<details><summary><b>${escape(change)}</b> (${count(items.size, "item")}, ${count(views.size, "view")})</summary>
      <div class="columns"><div>${list(shorten(items, 40))}</div><div>${list([...views])}</div></div></details>`;
  const views = changed.map(
    (result) =>
      `<details open><summary><b>${escape(result.name)}</b> (${percent(result.changed)} changed)</summary>
      ${result.notes.length > 0 ? list(result.notes) : ""}
      <div class="columns">${picture("Before", result.before)}${picture("After", result.after)}${picture("Difference, in red", result.difference)}</div></details>`,
  );
  // The same page at every width, side by side.
  const unchanged = Map.groupBy(
    results.filter((result) => result.changed === 0),
    ({ view }) => (view.open ? `${view.path}, ${view.open} open` : view.path),
  );
  const pages = [...unchanged].map(
    ([page, sizes]) =>
      `<details open><summary><b>${escape(page)}</b></summary>
      <div class="columns">${sizes
        .map(({ view, after, notes }) =>
          after
            ? picture(view.size.name, after)
            : `<figure><figcaption>${view.size.name}</figcaption><p>${escape(notes.join(". "))}</p></figure>`,
        )
        .join("")}</div></details>`,
  );
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="robots" content="noindex">
<title>${escape(title)}</title>
<style>
  body { font: 16px/1.5 system-ui, sans-serif; margin: 2rem; color: #1a1a1a; background: #fff; }
  details { border: 1px solid #ccc; border-radius: 6px; margin: 0.75rem 0; padding: 0.75rem 1rem; }
  summary { cursor: pointer; }
  .columns { display: flex; gap: 1rem; align-items: flex-start; }
  .columns > * { flex: 1; min-width: 0; margin: 0.75rem 0 0; }
  img { max-width: 100%; border: 1px solid #ccc; }
</style>
<h1>${escape(title)}</h1>
<p>${describe(changed, results.length)}.</p>
${section("Text and layout", findings)}
${views.length > 0 ? `<h2>Changed views, largest change first</h2>${views.join("\n")}` : ""}
${section("Problems that were already there", existing)}
${pages.length > 0 ? `<h2>Unchanged views</h2>${pages.join("\n")}` : ""}
</html>
`;
}
