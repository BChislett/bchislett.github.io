# bchislett.github.io

Personal portfolio for Ben Chislett, published with GitHub Pages at https://bchislett.github.io/.

## What it is

A zero-build static site: plain HTML, one stylesheet (`css/site.css`), and three small ES modules (`js/`). No framework, no bundler, no third-party requests.

| Page | Purpose |
|---|---|
| `index.html` | Home: hero, featured work, experience, about, skills, education, contact |
| `fitlens.html`, `enginuity.html`, `homeserver.html`, `teleportal.html` | Case studies |
| `resume.html` | Print-friendly résumé (`PDFs/resume.pdf` is generated from it) |
| `404.html` | Not-found page |

## Working on it

Requires Node 20+. Everything committed here is served by GitHub Pages, including `tests/` and `scripts/`. Never put a private string in any file in this repo, not even inside a test regex.

```bash
npm install                 # dev dependencies only
npx playwright install chromium
npm run serve               # http://localhost:4173
npm test                    # Playwright + axe: layout, accessibility, links, print, content rules
npm run assets              # rebuild fonts and WebP images from the originals in images/projects/
npm run og                  # rebuild the 1200x630 social cards in images/og/
npm run pdf                 # rebuild PDFs/resume.pdf from resume.html
npm run lighthouse          # mobile Lighthouse; fails below 95 in any category
```

After editing `resume.html` or `css/site.css`, run `npm run pdf` to rebuild `PDFs/resume.pdf`.

## Notes

- Colours, type and spacing are tokens at the top of `css/site.css`; light and dark themes use `light-dark()`.
- A strict Content-Security-Policy is set per page. There are no inline styles, and the one inline script (theme bootstrap) is allowed by hash. If you change the inline theme script, change it in every page and in `THEME_BOOTSTRAP` in `tests/pages.mjs`; `tests/site.spec.mjs` recomputes the CSP hash from it.
- Every page must pass the test suite before publishing.
