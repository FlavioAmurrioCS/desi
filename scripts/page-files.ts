// Gives every page of a build its own index.html. GitHub Pages then opens a
// direct link such as /desi/about, instead of answering "not found".
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { basePath, findPaths, launch, openSite } from "./browser.ts";

const folder = path.resolve(process.argv[2] ?? "dist");
const index = path.join(folder, "index.html");
const base = basePath(folder);

const browser = await launch();
try {
  const pages = await findPaths(await openSite(browser, folder), base);
  for (const page of pages.filter((pathname) => pathname !== base)) {
    const target = path.join(folder, decodeURIComponent(page.slice(base.length)));
    mkdirSync(target, { recursive: true });
    copyFileSync(index, path.join(target, "index.html"));
  }
  console.log(`Pages: ${pages.join(", ")}`);
} finally {
  await browser.close();
}
// GitHub Pages shows this for every other address.
copyFileSync(index, path.join(folder, "404.html"));
