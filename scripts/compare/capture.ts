/// <reference lib="dom" />
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright-core";

// Requests to this address are answered from the build folder, so the
// comparison needs no server, no free port and no network access.
const ORIGIN = "http://site.test";

const WIDTHS = [
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
];

/** One screenshot to take: a page at a width, with nothing or one thing open. */
export interface View {
  path: string;
  size: (typeof WIDTHS)[number];
  open?: "menu" | "contact dialog";
}

export interface Capture {
  image: Buffer;
  /** Text styles by element, such as `p "Contact Us"`. */
  text: Record<string, Record<string, string>>;
  /** Elements that stick out of the window or of their own box. */
  overflow: string[];
}

export function viewName(view: View): string {
  return `${view.path} ${view.size.name}${view.open ? `, ${view.open} open` : ""}`;
}

export async function launch(): Promise<Browser> {
  try {
    return await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  } catch (error) {
    throw new Error(
      "The browser did not start. Run `vp run compare:browser` once, or set CHROMIUM_PATH to a Chromium or Chrome program.",
      { cause: error },
    );
  }
}

/** Opens a build folder as a website. Unknown paths load the app, as in production. */
export async function openSite(browser: Browser, folder: string): Promise<BrowserContext> {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    const file = path.join(folder, decodeURIComponent(url.pathname));
    const found = existsSync(file) && statSync(file).isFile();
    await route.fulfill({ path: found ? file : path.join(folder, "index.html") });
  });
  return context;
}

async function visit(page: Page, pathname: string): Promise<void> {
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
export async function findPaths(site: BrowserContext): Promise<string[]> {
  const page = await site.newPage();
  const paths = ["/"];
  for (const pathname of paths) {
    await visit(page, pathname);
    const links = await page
      .locator("a[href]")
      .evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    for (const link of links) {
      const url = new URL(link);
      if (url.origin === ORIGIN && !paths.includes(url.pathname)) paths.push(url.pathname);
    }
  }
  await page.close();
  return paths;
}

export function listViews(paths: string[]): View[] {
  return WIDTHS.flatMap((size): View[] => [
    ...[...paths, "/no-such-page"].map((path) => ({ path, size })),
    // The home page has its own navigation bar, so open these there and on one
    // other page.
    ...["/", "/about"].flatMap((path): View[] => [
      ...(size.name !== "desktop" ? [{ path, size, open: "menu" as const }] : []),
      { path, size, open: "contact dialog" },
    ]),
  ]);
}

/** Takes screenshots until two in a row are the same, so nothing is still moving. */
async function screenshot(page: Page, fullPage: boolean): Promise<Buffer> {
  let previous = await page.screenshot({ fullPage, animations: "disabled" });
  for (let attempt = 0; attempt < 20; attempt++) {
    await page.waitForTimeout(150);
    const next = await page.screenshot({ fullPage, animations: "disabled" });
    if (next.equals(previous)) return next;
    previous = next;
  }
  throw new Error("The page never stops changing");
}

export async function capture(site: BrowserContext, view: View): Promise<Capture> {
  const page = await site.newPage();
  page.setDefaultTimeout(5000);
  try {
    await page.setViewportSize(view.size);
    await visit(page, view.path);
    if (view.open) {
      const toggler = page.locator("nav .navbar-toggler");
      if (await toggler.isVisible()) await toggler.click();
      const contact = page.locator("nav").getByRole("button", { name: "Contact Us" });
      if (view.open === "menu") {
        await contact.waitFor();
      } else {
        await contact.click().catch(() => {
          throw new Error("The Contact Us button can't be clicked");
        });
        await page.getByRole("dialog").waitFor();
      }
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
    });
    // The dialog covers the window, not the page.
    const image = await screenshot(page, view.open !== "contact dialog");
    return { image, ...(await page.evaluate(inspect)) };
  } finally {
    await page.close();
  }
}

/** Runs in the page. */
function inspect(): Omit<Capture, "image"> {
  const text: Capture["text"] = {};
  const overflow: string[] = [];
  const windowWidth = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > windowWidth) {
    overflow.push("The page scrolls sideways");
  }
  for (const element of document.querySelectorAll<HTMLElement>("body *")) {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (!box.width || !box.height || style.visibility === "hidden") continue;
    const own = [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent?.trim())
      .filter(Boolean)
      .join(" ");
    const words = (own || element.getAttribute("placeholder") || "").replace(/\s+/g, " ");
    if (!words) continue;
    const label = `${element.tagName.toLowerCase()} "${words.length > 50 ? `${words.slice(0, 50)}…` : words}"`;

    let key = label;
    for (let count = 2; key in text; count++) key = `${label} (${count})`;
    text[key] = {
      color: style.color,
      background: style.backgroundColor,
      "font size": style.fontSize,
      "font weight": style.fontWeight,
      font: style.fontFamily,
      underline: style.textDecorationLine,
    };

    if (box.left < -1 || box.right > windowWidth + 1) {
      overflow.push(`${key} sticks out of the window`);
    } else if (style.display !== "inline" && element.scrollWidth > element.clientWidth + 1) {
      overflow.push(`${key} is wider than its box`);
    }
  }
  return { text, overflow };
}
