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
mise run lint   # vp check and every pre-commit hook on every file
```

## Deployment

A push to `main` publishes the site to
[GitHub Pages](https://flavioamurriocs.github.io/desi/), built with
`--base=/desi/`. `vp run surge-deploy` publishes to
[the company domain](https://www.desielectric.com) by hand.
