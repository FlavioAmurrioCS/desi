/// <reference lib="dom" />
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright-core";

// Requests to this address are answered from the build folder, so the checks
// need no server, no free port and no network access.
export const ORIGIN = "http://site.test";

export const WIDTHS = [
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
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

/** Opens a build folder as a website. Unknown pages load the app, as in production. */
export async function openSite(browser: Browser, folder: string): Promise<BrowserContext> {
  const base = basePath(folder);
  const context = await browser.newContext({ reducedMotion: "reduce" });
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.startsWith(base)) {
      const file = path.join(folder, pathname.slice(base.length));
      if (existsSync(file) && statSync(file).isFile()) return route.fulfill({ path: file });
      if (route.request().isNavigationRequest()) {
        return route.fulfill({ path: path.join(folder, "index.html") });
      }
    }
    await route.fulfill({ status: 404, body: "Not found" });
  });
  return context;
}

export async function visit(page: Page, pathname: string): Promise<void> {
  await page.goto(ORIGIN + pathname, { waitUntil: "load" });
  await page.addStyleTag({
    content: `*, *::before, *::after {
      animation-duration: 0s !important;
      animation-delay: 0s !important;
      transition: none !important;
    }`,
  });
  await page.locator("#root > *").first().waitFor({ state: "attached" });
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
      if (url.origin === ORIGIN && url.pathname.startsWith(base) && !paths.includes(url.pathname))
        paths.push(url.pathname);
    }
  }
  await page.close();
  return paths;
}
