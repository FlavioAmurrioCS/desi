/// <reference lib="dom" />
// Checks that everyone can read and use the build in dist/. See README.md.
import { existsSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import axe, { type AxeResults, type NodeResult } from "axe-core";
import { basePath, findPaths, launch, openSite, SMALL_PHONES, WIDTHS } from "./browser.ts";
import { inspect, listViews, openView, viewName } from "./compare/capture.ts";
import { finish, inParallel, note, type Places } from "./problems.ts";

interface Contrast {
  fgColor?: string;
  bgColor?: string;
  contrastRatio?: number;
  expectedContrastRatio?: string;
}

/** The colors of a text that is hard to read, or nothing if axe can't tell. */
function describeContrast(node: NodeResult): string | undefined {
  const { fgColor, bgColor, contrastRatio, expectedContrastRatio } = (node.any[0]?.data ??
    {}) as Contrast;
  if (!contrastRatio) return undefined;
  return `${fgColor} on ${bgColor} has a contrast of ${contrastRatio}, and needs ${expectedContrastRatio}`;
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { report: { type: "string" } },
});
const folder = path.resolve(positionals[0] ?? "dist");
if (!existsSync(path.join(folder, "index.html"))) {
  throw new Error(`No build in ${folder}. Run \`vp run build\` first.`);
}

const problems: Places = new Map();
// Text on top of a picture, for example. Only a person can judge these.
const unsure: Places = new Map();
const browser = await launch();
let summary: string;
try {
  const site = await openSite(browser, folder);
  const base = basePath(folder);
  const views = listViews(await findPaths(site, base), base, [...SMALL_PHONES, ...WIDTHS]);
  await inParallel(views, async (view) => {
    const page = await openView(site, view);
    // The dialog fades in on a timer, and half-faded text has other colors.
    await page.waitForTimeout(500);
    // Text that is wider than only its own box can still be fine.
    const tooWide = (await page.evaluate(inspect)).overflow.filter((problem) =>
      /scrolls sideways|sticks out of the window/.test(problem),
    );
    if (tooWide.length > 0) {
      const more = tooWide.length > 2 ? `, and ${tooWide.length - 2} more` : "";
      note(problems, `Too wide: ${tooWide.slice(0, 2).join(", ")}${more}`, viewName(view));
    }
    await page.evaluate(axe.source);
    const { violations, incomplete } = await page.evaluate((): Promise<AxeResults> =>
      (globalThis as unknown as { axe: typeof axe }).axe.run(),
    );
    for (const { help, helpUrl, nodes } of violations) {
      for (const node of nodes) {
        const details = describeContrast(node);
        note(
          problems,
          `${help}: ${node.target.join(" ")}${details ? ` (${details})` : ""} ${helpUrl}`,
          viewName(view),
        );
      }
    }
    for (const { help, nodes } of incomplete) {
      for (const node of nodes) {
        const element = node.target.join(" ");
        // axe is unsure about text in the exact color of its background.
        const details = describeContrast(node);
        if (details) note(problems, `Text is invisible: ${element} (${details})`, viewName(view));
        else note(unsure, `${help}: ${element}`, viewName(view));
      }
    }
    await page.close();
  });
  summary = `${views.length} views checked, ${unsure.size} elements need a look by eye`;
} finally {
  await browser.close();
}

for (const [element, places] of unsure) console.log(`? ${element}\n    on ${[...places][0]}`);
finish(problems, { id: "accessibility", title: "Accessibility", summary, file: values.report });
