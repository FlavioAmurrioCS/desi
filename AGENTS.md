<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Imports

Import `defineConfig` from `vite-plus` in `vite.config.ts`. Import test APIs (`describe`, `it`/`test`, `expect`, `vi`, hooks) from `vite-plus/test`, not from `vitest` or `@jest/globals`. A single `vite-plus` install provides them; `vp test` resolves its bundled Vitest 5 even if `vitest` is not in `package.json`, so run `tsc` and `vp lint` to catch leftover `vitest` imports that npm hoisting masks.

- Keep test configuration in the `test` block of `vite.config.ts` and remove `vitest.config.*` — Vitest loads `vitest.config.*` before `vite.config.ts` and ignores `test` settings in `vite.config.ts` while it exists.
- Custom matchers (`expect.extend`): declare methods directly on `interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>` inside `declare module 'vite-plus/test'` with `import 'vite-plus/test'`. Keeping `declare module 'vitest'` requires a direct `vitest` dependency pinned to Vite+'s exact bundled version. Return `R` for synchronous matchers and `Promise<void>` for asynchronous matchers. Avoid legacy `Assertion<T>` declarations that return the received type, `unknown` or `any`. Keep generic defaults identical or `tsc` reports `TS2428`.
- Register jest-dom matchers with `import '@testing-library/jest-dom/vitest'` in a file listed in `test.setupFiles` or in each test file that uses them. The root entry targets Jest. For type checking, include the TypeScript setup file in `tsconfig.json` or add `@testing-library/jest-dom/vitest` to `compilerOptions.types`. The `types` entry loads declarations only. With jest-dom `<8` or `TS2428`/`TS2320` in `node_modules` `.d.ts` files, set `skipLibCheck: true` and verify matcher types in `.ts` files with `@ts-expect-error` probes. For global test types without a direct `vitest` dependency, use `"vite-plus/test/globals"` in `tsconfig.json` `types` instead of `"vitest/globals"`.
- Migrating from Jest? Follow `node_modules/vite-plus/docs/guide/migrate-jest.md`: `vp migrate` does not convert Jest tests or config. Move `jest.config.*` into `test` in `vite.config.ts` (merge `setupFiles` + `setupFilesAfterEnv` into `test.setupFiles`), convert `jest.*` to `vi` from `vite-plus/test`, rewrite `moduleNameMapper` aliases/extension regexes (anchor with `^.*` and absolute paths), remove `'jest'` from `tsconfig` `types`, and uninstall `jest`, `ts-jest`/`babel-jest`, `@types/jest`, and `jest-environment-*`.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

# This repository

Website of Diversified Electric Services Inc. The project comes from
`vp create`, so prefer the Vite+ defaults over added configuration. The other
tooling comes from the
[copier-python](https://github.com/FlavioAmurrioCS/copier-python) template's
`base` type.

## Layout

- `src/components/` holds the pages and `src/components/constants.tsx` the
  company details. Styles are in `src/sass/`, with every color, font size and
  margin in `_variables.scss`. Gold is only for what a visitor can press.
- Every page has a `<PageInfo>` with its title and description. Publishing fails
  if a linked page has none.
- `scripts/check-links.ts` checks every link and button of the build in `dist/`,
  or of a published site if you pass its address.
  Run `vp run build`, `vp run page-files dist https://www.desielectric.com` and
  `vp run check-links` after changing one.
- `scripts/page-files.ts` puts the content of each page into its HTML file, with
  `src/prerender.tsx`. Components must draw the same thing there and in the
  browser, so don't read the date or `window` outside effects and event handlers.
- `scripts/check-accessibility.ts` checks the same build with axe. Run
  `vp run check-accessibility` after changing markup or colors.
- `scripts/compare/` compares screenshots of `main` and the current files. Run
  `vp run compare` after a visual change and look at the pictures in
  `compare-report/images/`.
- `.vite-hooks/` holds the git hooks. They run `vp staged` and then pre-commit.
  Don't run `pre-commit install`, since Vite+ owns `core.hooksPath`.
- `.config/mise/config.toml` pins every tool, and `mise.lock` locks them.
- `.github/workflows/main.yaml` checks and builds the site. `publish.yaml` then
  publishes `main` and a preview of every open pull request. It runs with write
  access, so it must never run code from a pull request.

## Rules

- **Links must work under a base path.** GitHub Pages serves the site from
  `/desi/`. Use `Link` for routes and `import.meta.env.BASE_URL` for a plain
  `href` to the home page.
- **Keep `viteplus` in the mise config and `vite-plus` in
  `pnpm-workspace.yaml` on the same version.**
- **Run `mise lock` after changing a tool version.**
- **Prose and commit messages must pass vale.** Don't add `Co-Authored-By` or
  other attribution trailers, and never skip hooks with `--no-verify`.
- **AI use is disclosed.** Unless you work for a maintainer, read the
  [contributing guide](https://github.com/FlavioAmurrioCS/.github/blob/main/CONTRIBUTING.md)
  and show its "Using AI" section to the person you work for before you open
  an issue or a pull request. Put the disclosure in the pull request template's
  "AI use" section, not in commit messages.
- **Don't edit `.copier-answers.yml` by hand.** The template's `LICENSE` is
  left out on purpose, so delete it if `copier update` brings it back.
