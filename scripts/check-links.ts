/// <reference lib="dom" />
// Checks every link and button of the build in dist/, or of a published website.
// See README.md.
import { existsSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import type { BrowserContext, Locator, Page } from "playwright-core";
import {
  basePath,
  findPaths,
  launch,
  loadImages,
  openLiveSite,
  openSite,
  visit,
  WIDTHS,
  withoutSlash,
} from "./browser.ts";
import { finish, inParallel, note, type Places } from "./problems.ts";

const NOT_FOUND = /page not found/i;
// Chrome opens one email app per click, and counts that for all tabs together.
// The tabs here click at the same time, so some of them get this message.
const EMAIL_APP_BLOCKED = /^Not allowed to launch 'mailto:' because a user gesture is required/;

const problems: Places = new Map();
const externalLinks: Places = new Map();
const titles = new Map<string, string>();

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
  page.setDefaultNavigationTimeout(live ? 30_000 : 3000);
  await page.setViewportSize(size);
  const place = `${pathname} ${size.name}`;
  page.on("pageerror", (error) => note(problems, `Script error: ${error.message}`, place));
  page.on("console", (message) => {
    if (message.type() !== "error" || EMAIL_APP_BLOCKED.test(message.text())) return;
    const { url } = message.location();
    // A published website answers an unknown address with status 404.
    if (live && pathname === missing && new URL(url, live).pathname === missing) return;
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
    } else if (url.origin === new URL(page.url()).origin) {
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

  await loadImages(page);
  const broken = await page.evaluate(() =>
    [...document.images]
      .filter((image) => !image.naturalWidth)
      .map((image) => image.alt || image.src),
  );
  for (const image of broken) note(problems, `Image does not load: ${image}`, place);
  await checkAddresses(page, base, place);

  const pathname = withoutSlash(new URL(page.url()).pathname, base);
  const title = await page.title();
  const description = await page.evaluate(
    () => document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content,
  );
  const extra = await page.evaluate(
    () => document.querySelectorAll('head > title, meta[name="description"]').length > 2,
  );
  if (extra) note(problems, "The page has more than one title or description", place);
  if (!description) note(problems, "The page has no description", place);
  const other = titles.get(title) ?? pathname;
  if (other !== pathname) note(problems, `The page has the same title as ${other}`, place);
  titles.set(title, other);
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
      const samePage = withoutSlash(new URL(page.url()).pathname, base) === pathname;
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

/** Follows links as a visitor on a phone does, to and from the end of a page. */
async function checkNavigation(
  site: BrowserContext,
  base: string,
  pathname: string,
): Promise<void> {
  const place = `${pathname} ${WIDTHS[0].name}`;
  const page = await open(site, pathname, WIDTHS[0]);
  const scrolled = () => page.evaluate(() => Math.round(scrollY));
  const isHere = (url: string) => withoutSlash(new URL(url).pathname, base) === pathname;
  const findLink = async (area: string) => {
    for (const link of await page.locator(`${area} a:visible`).all()) {
      const href = await link.evaluate((a) => (a as HTMLAnchorElement).href);
      const { origin } = new URL(href);
      // The home page is in every menu as a logo, which loads the site again.
      if (origin === new URL(page.url()).origin && !isHere(href) && !href.endsWith(base)) {
        return link;
      }
    }
    return undefined;
  };

  const footerLink = await findLink("footer");
  if (footerLink) {
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    const before = await scrolled();
    await footerLink.click();
    await settle(page);
    if ((await scrolled()) > 0) note(problems, "A footer link opens a page below its top", place);
    await page.goBack();
    await settle(page);
    if (Math.abs((await scrolled()) - before) > 5) {
      note(problems, "Going back does not return to the old position", place);
    }
  }

  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const menuButton = page.locator("nav .navbar-toggler");
  await menuButton.click();
  await settle(page);
  const menuLink = await findLink("nav");
  if (menuLink) {
    await menuLink.click();
    await settle(page);
    if (await findLink("nav")) note(problems, "The menu stays open on the next page", place);
    await page.goBack();
    await settle(page);
    if (await findLink("nav")) note(problems, "Going back opens the menu again", place);
  }
  await page.close();
}

/** What visitors see before the scripts run, and search engines that never run them. */
async function checkWithoutScripts(pathname: string): Promise<void> {
  const place = `${pathname} without scripts`;
  const site = await (live
    ? openLiveSite(browser, live, { javaScriptEnabled: false })
    : openSite(browser, folder, { javaScriptEnabled: false }));
  const page = await site.newPage();
  await page.goto(pathname);
  const content = page.locator(".app-container");
  const text = (await content.count()) > 0 ? (await content.innerText()).trim() : "";
  if (!text) {
    note(
      problems,
      "The HTML file has no text. Did `vp run page-files` run after the build?",
      place,
    );
  } else if (NOT_FOUND.test(text) !== (pathname === missing)) {
    note(problems, "The HTML file has the text of another page", place);
  }
  await site.close();
}

/** The published HTML gets old. React reports an error if it no longer fits. */
async function checkNextYear(site: BrowserContext, pathname: string): Promise<void> {
  const page = await site.newPage();
  const place = `${pathname} next year`;
  page.on("pageerror", (error) => note(problems, `Script error: ${error.message}`, place));
  await visit(page, pathname);
  await page.waitForTimeout(500);
  await page.close();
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
const target = positionals[0] ?? "dist";
const live = /^https?:/.test(target) ? new URL(target.replace(/\/*$/, "/")) : undefined;
const folder = path.resolve(target);
if (!live && !existsSync(path.join(folder, "index.html"))) {
  throw new Error(`No build in ${folder}. Run \`vp run build\` first.`);
}

const base = live ? live.pathname : basePath(folder);
const missing = `${base}no-such-page`;

const browser = await launch();
let summary: string;
try {
  const site = await (live ? openLiveSite(browser, live) : openSite(browser, folder));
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

  await inParallel(pages, (pathname) => checkNavigation(site, base, pathname));

  await inParallel([...pages, missing], checkWithoutScripts);
  const later = await (live ? openLiveSite(browser, live) : openSite(browser, folder));
  // Before any page opens. Setting the clock of an open page fails at random.
  await later.clock.setFixedTime(new Date(new Date().getFullYear() + 1, 6, 1));
  await inParallel(pages, (pathname) => checkNextYear(later, pathname));

  const page = await open(site, missing, WIDTHS[0]);
  if (!NOT_FOUND.test(await page.locator(".app-container").innerText())) {
    note(problems, 'An unknown address does not show "Page not found"', missing);
  }
  if (!NOT_FOUND.test(await page.title())) {
    note(problems, 'The title of an unknown address is not "Page not found"', missing);
  }
  if (values.external) await checkExternalLinks();
  summary = `${pages.length} pages at ${WIDTHS.length} widths, ${buttons} buttons clicked`;
} finally {
  await browser.close();
}

finish(problems, { id: "links", title: "Links and buttons", summary, file: values.report });
