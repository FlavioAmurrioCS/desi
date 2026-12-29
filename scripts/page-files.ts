// Gives every page of a build its own index.html. GitHub Pages then opens a
// direct link such as /desi/about, instead of answering "not found". Each file
// has the title, description, picture and content of its page, because search
// engines and apps that show a shared link may not run the site's scripts.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { findPage, NOT_FOUND, type PageInfo } from "../src/pages.ts";
import { basePath, findPaths, launch, openSite } from "./browser.ts";

const [, , target = "dist", website] = process.argv;
if (!website) {
  throw new Error(
    "Add the address of the website: vp run page-files dist https://www.desielectric.com",
  );
}
const folder = path.resolve(target);
const template = readFileSync(path.join(folder, "index.html"), "utf8");
const base = basePath(folder);

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

/** Builds the site as a program that returns the HTML of a page. */
async function loadRenderer(): Promise<(pathname: string) => Promise<string>> {
  const root = path.resolve(import.meta.dirname, "..");
  // Inside node_modules, because the program loads React from there.
  const outDir = path.join(root, "node_modules/.tmp/prerender");
  execFileSync(
    path.join(root, "node_modules/.bin/vp"),
    [
      "build",
      "--ssr",
      "src/prerender.tsx",
      "--base",
      base,
      "--outDir",
      outDir,
      "--emptyOutDir",
      "--logLevel",
      "error",
    ],
    { cwd: root, stdio: "pipe" },
  );
  const program = (await import(pathToFileURL(path.join(outDir, "prerender.js")).href)) as {
    renderPage: (pathname: string) => Promise<string>;
  };
  return program.renderPage;
}

/** Links to pictures must be complete addresses here. */
function fillIn({ title, description }: PageInfo, content: string, pathname?: string): string {
  const shared: Record<string, string> = {
    "og:type": "website",
    "og:title": title,
    "og:description": description,
    "og:image": new URL(`${base}share.jpg`, website).href,
    "og:image:width": "1200",
    "og:image:height": "630",
    ...(pathname && { "og:url": new URL(pathname, website).href }),
  };
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    ...Object.entries(shared).map(
      ([property, content]) => `<meta property="${property}" content="${escape(content)}" />`,
    ),
    '<meta name="twitter:card" content="summary_large_image" />',
  ];
  const placeholder = /<title>.*<\/title>\s*<meta name="description" content="" \/>/;
  if (!placeholder.test(template)) throw new Error(`No empty title and description in ${folder}`);
  const root = '<div id="root"></div>';
  if (!template.includes(root)) throw new Error(`No empty ${root} in ${folder}`);
  return template
    .replace(placeholder, () => tags.join("\n    "))
    .replace(root, () => root.replace("><", () => `>${content}<`));
}

const browser = await launch();
let pages: string[];
try {
  pages = await findPaths(await openSite(browser, folder), base);
} finally {
  await browser.close();
}
const renderPage = await loadRenderer();
for (const pathname of pages) {
  const name = decodeURIComponent(pathname.slice(base.length));
  const info = findPage(`/${name}`);
  if (!info) throw new Error(`Add a title and description for /${name} to src/pages.ts`);
  mkdirSync(path.join(folder, name), { recursive: true });
  writeFileSync(
    path.join(folder, name, "index.html"),
    fillIn(info, await renderPage(pathname), pathname),
  );
}
// GitHub Pages shows this for every other address.
const missing = await renderPage(`${base}no-such-page`);
writeFileSync(path.join(folder, "404.html"), fillIn(NOT_FOUND, missing));
console.log(`Pages: ${pages.join(", ")}`);
