// Compares how the site looks before and after a change. See README.md.
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { findPaths, launch, openSite } from "../browser.ts";
import { capture, listViews, type Capture } from "./capture.ts";
import { compareView, describe, percent, toHtml, toMarkdown, type Findings } from "./report.ts";

const root = path.resolve(import.meta.dirname, "../..");
const output = path.join(root, "compare-report");
const PAGES_AT_ONCE = 4;

const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

function build(folder: string, outDir: string): void {
  const vp = path.join(folder, "node_modules/.bin/vp");
  execFileSync(vp, ["build", "--outDir", outDir, "--emptyOutDir", "--logLevel", "error"], {
    cwd: folder,
    // Sass prints many deprecation warnings. A failed build still shows its output.
    stdio: "pipe",
  });
}

/** Puts the files of a commit in a folder, with its dependencies. */
function checkOut(commit: string, folder: string): void {
  mkdirSync(folder);
  const files = execFileSync("git", ["archive", commit], { cwd: root, maxBuffer: 2 ** 30 });
  execFileSync("tar", ["-x", "-C", folder], { input: files });
  const same = ["package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"].every((name) => {
    const [a, b] = [path.join(root, name), path.join(folder, name)];
    return existsSync(b) && readFileSync(a).equals(readFileSync(b));
  });
  if (same) {
    symlinkSync(path.join(root, "node_modules"), path.join(folder, "node_modules"));
    return;
  }
  execFileSync("vp", ["install", "--frozen-lockfile", "--prefer-offline", "--ignore-scripts"], {
    cwd: folder,
    stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, MISE_TRUSTED_CONFIG_PATHS: folder },
  });
}

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { base: { type: "string", default: "origin/main" } } });
  const temporary = mkdtempSync(path.join(tmpdir(), "compare-"));
  const browser = await launch();
  try {
    // --base is a commit, or a folder with a finished build.
    let before = path.resolve(values.base);
    let baseName = values.base;
    if (!existsSync(path.join(before, "index.html"))) {
      // Where the branch started, so newer changes on main don't show up.
      const commit = git("merge-base", values.base, "HEAD");
      baseName = `${values.base} (${commit.slice(0, 7)})`;
      before = path.join(temporary, "before");
      const source = path.join(temporary, "source");
      checkOut(commit, source);
      build(source, before);
    }
    const after = path.join(temporary, "after");
    build(root, after);

    const sites = await Promise.all([openSite(browser, before), openSite(browser, after)]);
    const paths = new Set((await Promise.all(sites.map((site) => findPaths(site)))).flat());
    const views = listViews([...paths]);

    const captures: (Capture | Error)[][] = [];
    const queue = views.entries();
    await Promise.all(
      Array.from({ length: PAGES_AT_ONCE }, async () => {
        for (const [index, view] of queue) {
          captures[index] = await Promise.all(
            sites.map((site) => capture(site, view).catch((error: Error) => error)),
          );
        }
      }),
    );

    const broken = captures.flat().find((result) => result instanceof Error);
    if (broken && captures.flat().every((result) => result instanceof Error)) throw broken;

    const findings: Findings = new Map();
    const existing: Findings = new Map();
    const results = views.map((view, index) => {
      const [was, is] = captures[index];
      return compareView(view, was, is, findings, existing);
    });
    const changed = results
      .filter((result) => result.changed > 0)
      .sort((a, b) => b.changed - a.changed);

    rmSync(output, { recursive: true, force: true });
    mkdirSync(path.join(output, "images"), { recursive: true });
    const report = path.join(output, "report.html");
    writeFileSync(
      report,
      toHtml(`Changes since ${baseName}`, results, changed, findings, existing),
    );
    for (const result of changed) {
      const name = result.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-/, "");
      for (const kind of ["before", "after", "difference"] as const) {
        const image = result[kind];
        if (image) writeFileSync(path.join(output, "images", `${name}-${kind}.png`), image);
      }
    }
    const summary = describe(changed, views.length);
    const same = changed.length === 0 && findings.size === 0;
    writeFileSync(
      path.join(output, "summary.json"),
      JSON.stringify({
        status: same ? "success" : "neutral",
        summary,
        details: toMarkdown(changed, findings, existing),
      }),
    );

    console.log(`${summary} since ${baseName}`);
    for (const result of changed) console.log(`  ${percent(result.changed)}  ${result.name}`);
    for (const [heading, group] of [
      ["Text and layout", findings],
      ["Problems that were already there", existing],
    ] as const) {
      if (group.size > 0) console.log(`${heading}:`);
      for (const [change, { items, views: where }] of group) {
        console.log(`  ${change}: ${[...items].slice(0, 3).join(", ")} (${where.size} views)`);
      }
    }
    console.log(`Report: ${report}`);
  } finally {
    await browser.close();
    rmSync(temporary, { recursive: true, force: true });
  }
}

await main();
