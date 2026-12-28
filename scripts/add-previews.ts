// Adds the preview of every open pull request to a build, and a page that lists
// them. The previews are files that CI made. This only copies them.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

interface PullRequest {
  number: number;
  title: string;
  url: string;
  headRefName: string;
  isCrossRepository: boolean;
}

interface Run {
  id: number;
  head_sha: string;
  updated_at: string;
  head_repository: { full_name: string } | null;
}

const gh = (...args: string[]) => execFileSync("gh", args, { encoding: "utf8" });

const repository = (
  JSON.parse(
    gh(
      "repo",
      "view",
      ...(process.env.GH_REPO ? [process.env.GH_REPO] : []),
      "--json",
      "nameWithOwner",
    ),
  ) as {
    nameWithOwner: string;
  }
).nameWithOwner;
const folder = path.join(path.resolve(process.argv[2] ?? "dist"), "prs");

/** The last run of the pull request that passed every check. */
function findRun(pullRequest: PullRequest): Run | undefined {
  const query = new URLSearchParams({
    branch: pullRequest.headRefName,
    event: "pull_request",
    status: "success",
  });
  const { workflow_runs: runs } = JSON.parse(
    gh("api", `repos/${repository}/actions/workflows/main.yaml/runs?${query}`),
  ) as { workflow_runs: Run[] };
  // A fork can have a branch with the same name, and its files must stay out.
  return runs.find((run) => run.head_repository?.full_name === repository);
}

function download(run: Run, artifact: string, target: string): boolean {
  try {
    gh("run", "download", String(run.id), "-R", repository, "--name", artifact, "--dir", target);
    return true;
  } catch {
    console.log(`Run ${run.id} has no ${artifact}`);
    return false;
  }
}

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

const pullRequests = (
  JSON.parse(
    gh(
      "pr",
      "list",
      "-R",
      repository,
      "--limit",
      "100",
      "--json",
      "number,title,url,headRefName,isCrossRepository",
    ),
  ) as PullRequest[]
).filter((pullRequest) => !pullRequest.isCrossRepository);

rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });
const rows = pullRequests.map((pullRequest) => {
  const { number, title, url } = pullRequest;
  const target = path.join(folder, String(number));
  const run = findRun(pullRequest);
  const ready = run !== undefined && download(run, `preview-${number}`, target);
  if (ready) download(run, `preview-report-${number}`, target);
  console.log(`#${number} ${ready ? `at ${run.head_sha.slice(0, 7)}` : "has no preview yet"}`);

  const links = ready
    ? [
        `<a href="${number}/">Open the site</a>`,
        ...(existsSync(path.join(target, "report.html"))
          ? [`<a href="${number}/report.html">See what changed</a>`]
          : []),
        `updated ${run.updated_at.slice(0, 10)}`,
      ].join(" · ")
    : "The preview is not ready yet.";
  return `<li><h2>${escape(title)} <a href="${escape(url)}">#${number}</a></h2><p>${links}</p></li>`;
});

writeFileSync(
  path.join(folder, "index.html"),
  `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="robots" content="noindex">
<title>Previews</title>
<style>
  body { font: 16px/1.5 system-ui, sans-serif; margin: 2rem auto; max-width: 45rem; padding: 0 1rem; color: #1a1a1a; background: #fff; }
  ul { list-style: none; padding: 0; }
  li { border: 1px solid #ccc; border-radius: 6px; margin: 0.75rem 0; padding: 0.75rem 1rem; }
  h2 { font-size: 1.1rem; margin: 0; }
  p { margin: 0.25rem 0 0; }
  a { color: #0a58ca; }
</style>
<main>
<h1>Previews</h1>
<p>Changes that are not on <a href="../">the site</a> yet.</p>
${rows.length > 0 ? `<ul>${rows.join("\n")}</ul>` : "<p>There are no open changes.</p>"}
</main>
</html>
`,
);
