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
vp run browser  # once: download the browser
vp run compare  # compare your files with main
```

This builds `main` and your current files, and takes screenshots of every page
at phone, tablet, and desktop widths. It also opens the menu and the contact
dialog. `compare-report/report.html` shows each view that changed, before and
after, with the differences in red. It also lists changed text styles and
anything that sticks out of the window. The unchanged views come last, with the
widths side by side.

- `vp run compare --base <commit>` compares with another commit, or with a
  folder that has a finished build.
- `CHROMIUM_PATH` selects another Chromium or Chrome program. The link check
  uses it too.

Each pull request runs the same comparison and links the report in its comment.

## Links and buttons

```sh
vp run build
vp run check-links
```

This opens every page of the build in `dist/` at the same three widths. It
fails if:

- a link leads to a blank or missing page
- a phone, fax, or email link is malformed
- a button does nothing or cannot be reached
- an image does not load, or the console shows an error

It also clicks buttons that appear later, such as the one in the contact form.
CI runs this before each deploy. A weekly workflow adds `--external` to check
links to other websites, which can break at any time.

## Accessibility

```sh
vp run build
vp run check-accessibility
```

This runs [axe](https://github.com/dequelabs/axe-core) on every page of the
build. It opens the menu and the contact dialog too. The check fails on problems
such as faint text or a field without a label.

Lines that start with `?` need a look by eye, such as text on top of a photo.
They don't fail the check. An automated check finds only some problems, so go
through a changed page with only the keyboard too.

## Previews

Each pull request gets its own copy of the site, such as
`desi-electric-pr-20.surge.sh`. The pull request comment links to it and to the
visual comparison. Anyone with the link can open it, and search engines skip it.
Closing the pull request removes it.

This needs a [Surge](https://surge.sh) token that can only publish previews. Paste
the token from the second command into the third:

```sh
vp exec surge login
vp exec surge tokens add --domain 'desi-electric-pr-*.surge.sh' -m 'desi previews'
gh secret set SURGE_TOKEN
```

## Deployment

A push to `main` publishes the site to
[GitHub Pages](https://flavioamurriocs.github.io/desi/), built with
`--base=/desi/`. `vp run surge-deploy` publishes to
[the company domain](https://www.desielectric.com) by hand.
