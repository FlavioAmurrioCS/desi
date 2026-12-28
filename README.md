# desi

Website of Diversified Electric Services Inc., built with React and
[Vite+](https://viteplus.dev/guide/).

## Development

`.config/mise/config.toml` pins the tools, including `vp`.

```sh
mise install
mise run setup  # install dependencies, vale styles and git hooks
vp dev          # start the dev server
vp check        # format, lint and type check
vp run build    # type check and build into dist/
mise run lint   # every pre-commit hook on every file
```

## Visual comparison

```sh
vp run compare:browser  # once: download the browser
vp run compare          # compare your files with main
```

This builds `main` and your current files, and takes screenshots of every page
at phone, tablet, and desktop widths. It also opens the menu and the contact
dialog. `compare-report/report.html` shows each view that changed, before and
after, with the differences in red. It also lists changed text styles and
anything that sticks out of the window. The unchanged views come last, with the
widths side by side.

- `vp run compare --base <commit>` compares with another commit, or with a
  folder that has a finished build.
- `CHROMIUM_PATH` selects another Chromium or Chrome program.

Each pull request runs the same comparison and links the report in its comment.

## Deployment

A push to `main` publishes the site to
[GitHub Pages](https://flavioamurriocs.github.io/desi/), built with
`--base=/desi/`. `vp run surge-deploy` publishes to
[the company domain](https://www.desielectric.com) by hand.
