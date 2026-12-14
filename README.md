# docs-theme

[![npm](https://img.shields.io/npm/v/@pulzr/docs-theme.svg)](https://www.npmjs.com/package/@pulzr/docs-theme)
[![CI](https://github.com/pulzar-net/docs-theme/actions/workflows/ci.yml/badge.svg)](https://github.com/pulzar-net/docs-theme/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/demo-oss.pulzr.net-blue)](https://oss.pulzr.net/docs-theme/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

One [Starlight](https://starlight.astro.build) theme for every Pulzr docs site,
the open-source projects' and the Pulzr app's (app.pulzr.net/docs) alike, so
they read as one product: the same brand, the same chrome, the same API
reference, the same components for the pages every project needs, and a
starter that gives a new project its docs site in one command.

**[Demo and component gallery](https://oss.pulzr.net/docs-theme/)**

## What it provides

- **The Pulzr app's look.** Colors are [`@pulzr/ui`](https://github.com/pulzar-net/pulzr-ui)'s
  tokens, the same file both Pulzr consoles import, so light and dark follow
  the browser (there is no switch) and a docs tab beside a console tab reads
  as one product. Inter for text, Outfit (the wordmark's face) for titles and
  headings, the system's mono for code; prose kept to a readable measure,
  numbered steps in boxes, framed tables with a header band.
- **A header bar, no footer.** The mark, the wordmark and the site's name;
  the site's **tabs** (each with its own sidebar, from
  [starlight-sidebar-topics](https://github.com/HiDeoo/starlight-sidebar-topics));
  the API reference; and at the end the way back (the project's GitHub
  repository, or the app the docs describe). Search heads the sidebar; under
  a page are only the previous and next pages. No edit links, no
  last-updated line, no "Built with" credit.
- **A page head** with breadcrumbs (site, tab, section), the title, and
  **Copy markdown**, which copies the page's Markdown for an agent or an
  editor.
- **An API reference page.** Give the site its OpenAPI and AsyncAPI documents
  (`api`) and it gets a full-page reference by
  [Scalar](https://github.com/scalar/scalar) at `<base>/api`, as the header's
  last tab: every operation in Scalar's sidebar, a switch between the
  documents, a client to try a request, both documents to download, all in
  the theme's colors. The page fetches the documents when it opens, so the
  reference is the one they say now.
- **Logos where we name a real thing, under each owner's rules.**
  [`marks.mjs`](marks.mjs) lists every language, protocol, registry and
  platform the sites name. Where an owner's policy allows our use, its own
  logo file is shown unmodified (Rust, Python, GitHub, Starlight); elsewhere
  the name is shown with the owner's trademark symbol. Every site gets a
  **Trademarks and attributions** page (`attributions.html`), linked from the
  foot of the sidebar, with each owner's notice and the files' credits. Never
  use an icon that redraws a logo, such as Starlight's `seti:rust` or
  `github` icons.
- **A project switcher** across the open-source family
  ([`projects.mjs`](projects.mjs)), beside the site's name.
- **Link checking.** Every internal link is checked at build time
  ([starlight-links-validator](https://github.com/HiDeoo/starlight-links-validator));
  a broken link fails the build.
- **Components** for MDX pages:

| Component | For |
|---|---|
| `Hero` | a landing page's name, one line, the project's stack from `projects.mjs`, and actions |
| `Features` | what a project does, as a list of entries; an entry may show a `mark`, never a stock icon |
| `Mark` | a language, protocol, registry or platform: its logo where allowed, else its name |
| `ApiReference` | OpenAPI or AsyncAPI documents as a reference inside a page |
| `AsyncApiReference` | one AsyncAPI document (an MQTT API) inside a page |
| `StatusBadge` | a tested, expected, in progress, planned or unsupported pill |
| `StatusMatrix` | a feature matrix with status badges and versions |
| `HardwareTable` | hardware with tested, expected and unsupported badges |
| `ReleaseDownload` | download a release binary and check it against `SHA256SUMS` |
| `MqttTopic` | one MQTT topic: direction, retention, purpose, example payload |
| `Snippet` | a code region from another file (between `ANCHOR:` lines), so docs show code a test runs |

A plain Markdown table needs no component for its badges: in a column headed
**State** or **Status**, a cell that is only a status word (`tested`,
`expected`, `in progress`, `planned`, `unsupported`, ...) is drawn as that
badge.

The API reference page and `ApiReference` render with Scalar's API
reference, an optional peer dependency, so only a site that uses one
installs it:

```sh
npm install --save-exact @scalar/api-reference@1.82.1
```

A site's whole API belongs on its API reference page (the `api` option
below). For a reference that is part of a page:

```mdx
---
title: MQTT reference
tableOfContents: false
---
import ApiReference from '@pulzr/docs-theme/components/ApiReference.astro';

<ApiReference sources={[{ title: 'MQTT', url: '/my-project/asyncapi.json' }]} />
```

Neither is in `@pulzr/docs-theme/components`, so sites without one never
load Scalar.

The [component gallery](https://oss.pulzr.net/docs-theme/components.html)
shows each one with its props.

## A new project's docs, in one command

In the root of the project's repository:

```sh
npx --yes @pulzr/docs-theme init --project my-project --description "What it is, in one sentence."
```

This writes `docs/` (a Starlight site with the theme, a landing page and a
getting started page) and `.github/workflows/docs.yml` (build, link check,
publish to GitHub Pages). It never overwrites a file. Then:

```sh
cd docs && npm install && npm run dev
```

Enable GitHub Pages with the source "GitHub Actions". The site is served at
`https://oss.pulzr.net/<repository>/`: the organization's Pages site has that
custom domain, so every project site without its own domain is served under
it. Add the project to [`projects.mjs`](projects.mjs) (with `docs: true`) so
it appears in every site's switcher and on the [landing page](https://oss.pulzr.net/).

The site pins the theme at an exact version. To get each new release as a
pull request, give Dependabot the docs directory:

```yaml
# .github/dependabot.yml, under updates:
- package-ecosystem: npm
  directory: /docs
  schedule:
    interval: weekly
```

## Using the theme in an existing Starlight site

```sh
npm install --save-exact @pulzr/docs-theme
```

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { pulzarPlugins } from '@pulzr/docs-theme';

export default defineConfig({
  site: 'https://oss.pulzr.net',
  base: '/my-project',
  build: { format: 'file' },
  integrations: [
    starlight({
      title: 'my-project',
      plugins: pulzarPlugins({
        project: 'my-project',
        tabs: [
          { label: 'Guide', link: '/my-project/getting-started', items: [{ label: 'Start here', items: ['getting-started'] }] },
          { label: 'Reference', link: '/my-project/configuration', items: [{ label: 'Reference', items: ['configuration', 'mqtt'] }] },
        ],
        api: { sources: [{ title: 'MQTT', url: '/my-project/asyncapi.json' }] },
      }),
    }),
  ],
});
```

| Option | Default | What |
|---|---|---|
| `project` | none | an open-source project's id, as in `projects.mjs`, and its repository name: the switcher, the GitHub link. Leave out for a site that is not one (the Pulzr app's docs) |
| `name` | `project`, else `Docs` | what the header shows beside the wordmark |
| `repo` | `https://github.com/pulzar-net/<project>` | the repository the header links to |
| `back` | the GitHub repository | `{ label, href }`: the link at the header's end, such as `{ label: 'Console', href: '/' }` |
| `tabs` | none | the header's tabs, each `{ label, link, items }` with `items` as Starlight's `sidebar` takes them. Replaces Starlight's `sidebar`; without it the site has one sidebar and no tabs |
| `api` | none | `{ sources: [{ title, url, slug? }], label?, path? }`: the API reference page at `<base>/<path>` (`api`), the header's last tab (`API Reference`) |
| `externalScripts` | `false` | after the build, move every inline script into `<base>/_astro/inline.<hash>.js`, for a site served under a Content-Security-Policy of `script-src 'self'` (no hashes, no `'unsafe-inline'`) |
| `validateLinks` | `true` | fail the build on a broken internal link |
| `linkExclude` | `[]` | link patterns the validator skips, such as files in `public/` |
| `linkValidator` | `{}` | more [starlight-links-validator options](https://starlight-links-validator.vercel.app/configuration/), such as `errorOnRelativeLinks: false` for a page that embeds a README |

Components:

```mdx
import { Hero, StatusMatrix } from '@pulzr/docs-theme/components';
```

### Conventions every site follows

- **URLs are `page.html`** (`build: { format: 'file' }`), the way GitHub Pages
  and Cloudflare Pages serve files, so links keep working with or without `.html`. An index page
  in a folder (`library/index.md`) is `library.html`; if an older site had
  `library/index.html`, add `redirects: { '/library/index': '/<base>/library.html' }`.
- **Links in pages are absolute with the base**, such as
  `/my-project/mqtt.html#topics`, so the link checker can follow them.
- **Generated pages** (a configuration reference from the code, one page per
  board from its config file) are written into `src/content/docs` before the
  build by the project's own tooling, and their freshness is checked in CI.

## Developing the theme

```sh
npm install
npm run dev      # the demo site, with every component
npm run build
```

To release, set `version` in `package.json` and push an annotated tag
`vX.Y.Z` on main whose message is the release notes
(`git tag -a vX.Y.Z --cleanup=whitespace -F notes.md`). The release
workflow publishes `@pulzr/docs-theme` to npm with provenance and makes the
GitHub release with those notes. There is no changelog file: what changed is
in the [releases](https://github.com/pulzar-net/docs-theme/releases). New
sites from the starter link there too. Sites pin an exact version and
move to a new one with a one-line change.

## License

MIT. See [LICENSE](LICENSE). The Pulzr mark and wordmark are Pulzar LLC's
trademarks; use them only for Pulzr's own projects.

## Maintained by Pulzr

Maintained by [Pulzr](https://pulzr.net) for its open-source projects.
