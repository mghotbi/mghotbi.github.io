# Mitra Ghotbi — academic website

Static site for https://mghotbi.github.io. No build step, no tracking, no
third-party requests: the two typefaces are served from `assets/fonts/`.

## Structure

The site is a hub plus five pages, rather than one long scroll:

| File | Holds |
| --- | --- |
| `index.html` | Hub: who you are, where to go, contact. Two screens. |
| `research.html` | The three themes, the figures, the interactive diagram. |
| `publications.html` | Papers, grouped by year. |
| `software.html` | DspikeIn, HRRI, FunMel. |
| `resources.html` | Protocols and pipelines, filled from `resources.js`. |
| `cv.html` | Appointments, education, methods, teaching, awards. |
| `protocols/` | The individual SOP landing pages. |

Header, footer and navigation are repeated in each page's HTML — there is no
template engine, so a change to the nav means editing all six files. The
current page is marked with `class="active"` in that page's own markup.

## Publish

Upload the contents of this folder to the branch GitHub Pages builds from,
keeping the folder structure. **Keep `.nojekyll` in the root** — without it
Pages runs Jekyll over the site and the build fails. In Settings → Pages the
source folder must be `/ (root)`, not `/docs`.

## Figures

`research.html` carries five figures, each filed under the research theme it
belongs to, with a link in each theme card down to its own group.

Figures are rebuilt by `scripts/figures.py` (kept outside this folder): it
resizes each source image to a 1600px WebP plus a JPEG fallback and a larger
"view full size" WebP, then regenerates the whole block and renumbers it. Add
an entry to its `FIGS` list and re-run rather than editing the HTML by hand.

If any figure has been published, add its citation to the caption before this
goes live.

## Edit

- Text, publications, dates and links: the relevant page.
- Colours, type and layout: `style.css`, driven by the tokens in `:root`.
- Behaviour: `interactions.js`.
- Protocols and pipelines: `resources.js`.
- Downloadable CV: replace `assets/Mitra-Ghotbi-CV.pdf`, same filename.
- Social preview: `assets/og-card.png`, 1200x630.
- Preview locally with `python3 -m http.server 8000` from this folder.

## Content to check before publishing

- The Kiel position reads **Postdoctoral Fellow, 2026–present**, Institute of
  Plant Nutrition and Soil Science and Botanical Institute, Kiel University.
  The downloadable PDF CV still shows the older design and wording.
- Two *ISME Communications* 2025 entries are not bolded, because which
  M. Ghotbi comes first could not be verified: the HiMEx paper and the
  invasive-seaweed paper.
- The *Animal Microbiome* entry reads "Cummins, C., Sutton, W., McLeod, T.
  et al., including Ghotbi, M.", which is not valid citation format.
