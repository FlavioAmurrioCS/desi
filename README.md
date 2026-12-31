# desi

[![Tests](https://github.com/FlavioAmurrioCS/desi/actions/workflows/main.yaml/badge.svg?branch=main)](https://github.com/FlavioAmurrioCS/desi/actions/workflows/main.yaml?query=branch%3Amain)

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
vp run page-files dist https://www.desielectric.com
vp run check-links
```

This opens every page of the build in `dist/` at the same three widths. It
fails if:

- a link leads to a blank or missing page
- a phone, fax, or email link is malformed
- a button does nothing or cannot be reached
- an image does not load, or the console shows an error
- a link opens a page below its top, or does not close the phone menu
- a page has no description, or the same title as another page
- a page has no text until the scripts run

It also clicks buttons that appear later, such as the one in the contact form.
CI runs this before each deploy. After it, CI checks the published site the same
way, and `publish.yaml` fails if something is broken. To check a published site
by hand, add its address:

```sh
vp run check-links https://flavioamurriocs.github.io/desi/
```

A weekly workflow adds `--external` to check
links to other websites, which can break at any time.

## Accessibility

```sh
vp run build
vp run check-accessibility
```

This runs [axe](https://github.com/dequelabs/axe-core) on every page of the
build. It opens the menu and the contact dialog too. The check fails on problems
such as faint text or a field without a label. It also fails if a page scrolls
sideways or text sticks out of the window, including on phones that are only 320
or 360 pixels wide and in a narrow desktop window.

Lines that start with `?` need a look by eye, such as text on top of a photo.
They don't fail the check. An automated check finds only some problems, so go
through a changed page with only the keyboard too.

## Titles and descriptions

The `<PageInfo>` in a page sets its title and description, for search results,
shared links, and browser tabs. Add one to a new page.
`scripts/page-files.ts` puts them into the published files, together with the
picture for shared links, `public/share.jpg`.

## Page files

`vp run page-files` finishes a build. It gives every page its own HTML file with
the text and pictures already in it, so search engines can read the page and
visitors see it before the scripts arrive. `src/prerender.tsx` makes that HTML.
In the browser, React then takes over the page instead of drawing it again.

This only works if the first drawing in the browser is the same as the HTML. Things
that differ between visitors, such as the date or the window size, belong in an
effect.

## Deployment

A push to `main` publishes the site to
[GitHub Pages](https://flavioamurriocs.github.io/desi/), built with
`--base=/desi/`. The same workflow, `publish.yaml`, adds a preview of every open
pull request and [a page that lists them](https://flavioamurriocs.github.io/desi/prs/).
Anyone can open a preview, but search engines skip it. A preview goes away when
its pull request closes, and forks never get one.

`vp run surge-deploy` publishes to
[the company domain](https://www.desielectric.com) by hand.
