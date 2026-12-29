/// <reference lib="dom" />
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import {
  chromium,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type Page,
} from "playwright-core";

// Requests to this address are answered from the build folder, so the checks
// need no server, no free port and no network access.
const ORIGIN = "http://site.test";

export const WIDTHS = [
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
];

/** Where text and boxes run out of room first. */
export const TIGHT_WIDTHS = [
  { name: "320 px phone", width: 320, height: 568 },
  { name: "360 px phone", width: 360, height: 640 },
  // The narrowest window with the desktop layout.
  { name: "992 px desktop", width: 992, height: 900 },
];

export async function launch(): Promise<Browser> {
  try {
    return await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  } catch (error) {
    throw new Error(
      "The browser did not start. Run `vp run browser` once, or set CHROMIUM_PATH to a Chromium or Chrome program.",
      { cause: error },
    );
  }
}

/** The path a build is served from, such as `/desi/` for GitHub Pages. */
export function basePath(folder: string): string {
  const html = readFileSync(path.join(folder, "index.html"), "utf8");
  return /<script[^>]+src="([^"]*\/)assets\//.exec(html)?.[1] ?? "/";
}

/** Opens a build folder as a website, with the files that GitHub Pages would choose. */
export async function openSite(
  browser: Browser,
  folder: string,
  options: BrowserContextOptions = {},
): Promise<BrowserContext> {
  const base = basePath(folder);
  const context = await browser.newContext({
    baseURL: ORIGIN,
    reducedMotion: "reduce",
    ...options,
  });
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.startsWith(base)) {
      const file = path.join(folder, pathname.slice(base.length));
      if (existsSync(file) && statSync(file).isFile()) return route.fulfill({ path: file });
      if (route.request().isNavigationRequest()) {
        const choices = [path.join(file, "index.html"), path.join(folder, "404.html")];
        // Without page files, every page starts from the same one.
        const page = choices.find((choice) => existsSync(choice));
        return route.fulfill({ path: page ?? path.join(folder, "index.html") });
      }
    }
    await route.fulfill({ status: 404, body: "Not found" });
  });
  return context;
}

/** Opens a published website, such as `https://www.desielectric.com/`. */
export function openLiveSite(
  browser: Browser,
  address: URL,
  options: BrowserContextOptions = {},
): Promise<BrowserContext> {
  return browser.newContext({ baseURL: address.origin, reducedMotion: "reduce", ...options });
}

/** GitHub Pages adds a slash to the address of a page. */
export function withoutSlash(pathname: string, base: string): string {
  return pathname === base ? base : pathname.replace(/\/$/, "");
}

export async function visit(page: Page, pathname: string): Promise<void> {
  await page.goto(pathname, { waitUntil: "load" });
  await page.addStyleTag({
    content: `*, *::before, *::after {
      animation-duration: 0s !important;
      animation-delay: 0s !important;
      transition: none !important;
    }`,
  });
  await page.locator("#root > *").first().waitFor({ state: "attached" });
}

/** Loads every image, including the ones that wait until a visitor scrolls to them. */
export async function loadImages(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const images = [...document.images];
    for (const image of images) image.loading = "eager";
    await Promise.all(images.map((image) => image.decode().catch(() => {})));
  });
}

/** Follows the site's own links from the home page, so new pages are included. */
export async function findPaths(site: BrowserContext, base = "/"): Promise<string[]> {
  const page = await site.newPage();
  const paths = [base];
  for (const pathname of paths) {
    await visit(page, pathname);
    const links = await page
      .locator("a[href]")
      .evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    for (const link of links) {
      const url = new URL(link);
      const target = withoutSlash(url.pathname, base);
      if (
        url.origin === new URL(page.url()).origin &&
        target.startsWith(base) &&
        !paths.includes(target)
      )
        paths.push(target);
    }
  }
  await page.close();
  return paths;
}
