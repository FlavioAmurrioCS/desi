/// <reference lib="dom" />
// Checks every link and button of the build in dist/. See README.md.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import type { BrowserContext, Locator, Page } from "playwright-core";
import { basePath, findPaths, launch, openSite, ORIGIN, visit, WIDTHS } from "./browser.ts";

const PAGES_AT_ONCE = 6;
const NOT_FOUND = /page not found/i;
// Chrome opens one email app per click, and counts that for all tabs together.
// The tabs here click at the same time, so some of them get this message.
const EMAIL_APP_BLOCKED = /^Not allowed to launch 'mailto:' because a user gesture is required/;

/** Each problem, with every place it appears in. */
const problems = new Map<string, Set<string>>();
const externalLinks = new Map<string, Set<string>>();

function note(list: Map<string, Set<string>>, key: string, place: string): void {
  list.set(key, (list.get(key) ?? new Set()).add(place));
}

async function inParallel<T>(items: T[], work: (item: T) => Promise<void>): Promise<void> {
  const queue = items.values();
  await Promise.all(
    Array.from({ length: PAGES_AT_ONCE }, async () => {
      for (const item of queue) await work(item);
    }),
  );
}

/** Waits until the page has not changed for half a second, and returns its content. */
async function settle(page: Page): Promise<string> {
  const read = () => page.evaluate(() => location.href + document.body.outerHTML);
  let content = await read();
  // Dialogs and menus finish opening on a timer, with pauses between changes.
  for (let same = 0, attempt = 0; same < 5 && attempt < 50; attempt++) {
    await page.waitForTimeout(100);
    const next = await read();
    same = next === content ? same + 1 : 0;
    content = next;
  }
  return content;
}

async function open(site: BrowserContext, pathname: string, size: (typeof WIDTHS)[number]) {
  const page = await site.newPage();
  page.setDefaultTimeout(3000);
  await page.setViewportSize(size);
  const place = `${pathname} ${size.name}`;
  page.on("pageerror", (error) => note(problems, `Script error: ${error.message}`, place));
  page.on("console", (message) => {
    if (message.type() !== "error" || EMAIL_APP_BLOCKED.test(message.text())) return;
    const { url } = message.location();
    note(problems, `Console error: ${message.text()} ${url}`.trim(), place);
  });
  await visit(page, pathname);
  await settle(page);
  return page;
}

async function checkAddresses(page: Page, base: string, place: string): Promise<void> {
  const links = await page.locator("a").evaluateAll((all) =>
    all.map((a) => ({
      text: a.textContent?.trim() || a.querySelector("img")?.alt || a.outerHTML.slice(0, 80),
      written: a.getAttribute("href"),
      href: (a as HTMLAnchorElement).href,
    })),
  );
  for (const { text, written, href } of links) {
    const problem = (what: string) =>
      note(problems, `Link "${text}" ${what}: ${written ?? "no address"}`, place);
    if (!written || written === "#" || !URL.canParse(href)) {
      problem("goes nowhere");
      continue;
    }
    const url = new URL(href);
    const address = decodeURIComponent(url.pathname);
    if (url.protocol === "tel:" || url.protocol === "fax:") {
      if (!/^\+\d{8,15}$/.test(address)) problem("needs a number such as +15713180076");
    } else if (url.protocol === "mailto:") {
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(address)) problem("needs an email address");
    } else if (url.origin === ORIGIN) {
      if (!url.pathname.startsWith(base)) problem(`leaves the site, which is under ${base}`);
    } else if (url.protocol === "https:") {
      note(externalLinks, href, place);
    } else {
      problem("does not use https");
    }
  }
}

async function checkPage(page: Page, base: string, place: string): Promise<void> {
  const content = page.locator(".app-container");
  const text = (await content.innerText()).trim();
  if (NOT_FOUND.test(text)) note(problems, "A link leads to a page that does not exist", place);
  else if (!text) note(problems, "A link leads to a blank page", place);

  const broken = await page.evaluate(async () => {
    const images = [...document.images];
    await Promise.all(images.map((image) => image.decode().catch(() => {})));
    return images.filter((image) => !image.naturalWidth).map((image) => image.alt || image.src);
  });
  for (const image of broken) note(problems, `Image does not load: ${image}`, place);
  await checkAddresses(page, base, place);
}

/** The buttons a visitor can use now. An open dialog covers the others. */
async function findButtons(page: Page): Promise<Map<string, Locator>> {
  const dialog = page.getByRole("dialog");
  const area = (await dialog.isVisible()) ? dialog : page.locator("body");
  const found = new Map<string, Locator>();
  for (const button of await area.locator("button:enabled, [role=button]").all()) {
    if (!(await button.isVisible())) continue;
    const name = await button.evaluate(
      (element) =>
        element.textContent?.trim() || element.getAttribute("aria-label") || element.className,
    );
    const kind = await button.evaluate((element) => element.className);
    let key = `"${name}" (${kind})`;
    for (let count = 2; found.has(key); count++) key = `"${name}" (${kind}, number ${count})`;
    found.set(key, button);
  }
  return found;
}

async function fillForm(page: Page): Promise<void> {
  for (const field of await page.locator("form :is(input, textarea)").all()) {
    if (!(await field.isVisible())) continue;
    const type = await field.getAttribute("type");
    await field.fill(
      type === "email" ? "visitor@example.com" : type === "tel" ? "5550100000" : "Test",
    );
  }
}

/** Clicks each button, and then the buttons that appear because of it. */
async function checkButtons(
  site: BrowserContext,
  base: string,
  pathname: string,
  size: (typeof WIDTHS)[number],
): Promise<number> {
  const place = `${pathname} ${size.name}`;
  const seen = new Set<string>();
  const paths: string[][] = [[]];
  for (const clicks of paths) {
    const page = await open(site, pathname, size);
    let before = await settle(page);
    let works = true;
    for (const [index, key] of clicks.entries()) {
      await fillForm(page);
      before = await settle(page);
      const button = (await findButtons(page)).get(key);
      works = button
        ? await button.click().then(
            () => true,
            () => false,
          )
        : false;
      if (index < clicks.length - 1) continue;
      if (!works) note(problems, `Button ${key} can't be clicked`, place);
      else if ((await settle(page)) === before) {
        note(problems, `Button ${key} does nothing`, place);
        works = false;
      }
    }
    if (works) {
      if (clicks.length > 0) await checkAddresses(page, base, place);
      const samePage = new URL(page.url()).pathname === pathname;
      for (const key of samePage ? (await findButtons(page)).keys() : []) {
        if (seen.has(key)) continue;
        seen.add(key);
        paths.push([...clicks, key]);
      }
    }
    await page.close();
  }
  return seen.size;
}

/** Other websites, which can fail for reasons that have nothing to do with a change. */
async function checkExternalLinks(): Promise<void> {
  await inParallel([...externalLinks], async ([href, places]) => {
    const result = await fetch(href, { signal: AbortSignal.timeout(20_000) }).then(
      // Some sites refuse automated requests but work for visitors.
      ({ status }) => (status < 400 || [401, 403, 429].includes(status) ? "" : `status ${status}`),
      (error: Error) => (error.cause instanceof Error ? error.cause.message : error.message),
    );
    for (const place of result ? places : []) {
      note(problems, `Website does not open (${result}): ${href}`, place);
    }
  });
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { external: { type: "boolean", default: false }, report: { type: "string" } },
});
const folder = path.resolve(positionals[0] ?? "dist");
if (!existsSync(path.join(folder, "index.html"))) {
  throw new Error(`No build in ${folder}. Run \`vp run build\` first.`);
}

const browser = await launch();
let summary: string;
try {
  const site = await openSite(browser, folder);
  const base = basePath(folder);
  const pages = await findPaths(site, base);
  let buttons = 0;
  await inParallel(
    WIDTHS.flatMap((size) => pages.map((pathname) => ({ pathname, size }))),
    async ({ pathname, size }) => {
      const page = await open(site, pathname, size);
      await checkPage(page, base, `${pathname} ${size.name}`);
      await page.close();
      const clicked = await checkButtons(site, base, pathname, size);
      buttons += clicked;
    },
  );

  const missing = `${base}no-such-page`;
  const page = await open(site, missing, WIDTHS[0]);
  if (!NOT_FOUND.test(await page.locator(".app-container").innerText())) {
    note(problems, 'An unknown address does not show "Page not found"', missing);
  }
  if (values.external) await checkExternalLinks();
  summary = `${pages.length} pages at ${WIDTHS.length} widths, ${buttons} buttons clicked`;
} finally {
  await browser.close();
}

const list = [...problems].map(([problem, places]) => ({
  name: problem,
  note: [...places].join(", "),
}));
for (const { name, note: places } of list) console.log(`✗ ${name}\n    on ${places}`);
console.log(`${list.length === 0 ? "No problems" : `${list.length} problems`}: ${summary}`);
if (values.report) {
  mkdirSync(path.dirname(values.report), { recursive: true });
  const status = list.length === 0 ? "success" : "failure";
  writeFileSync(
    values.report,
    JSON.stringify({
      version: 1,
      id: "links",
      title: "Links and buttons",
      status,
      summary: `${list.length} problems · ${summary}`,
      items: list.map((item) => ({ ...item, status: "failure" })),
    }),
  );
}
if (list.length > 0) process.exitCode = 1;
