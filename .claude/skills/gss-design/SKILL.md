---
name: gss-design
description: House rules, shared kit, tests and design references for everything GSS (Genome Lab, Geography Lab, GSS LMS and their websites). Use it before any change people can see or use, and always when adding or changing a lab, chart, form, screen, page, colour, font, layout, icon, error message or piece of interface text, and when reviewing, testing or planning any of these, even if the request does not mention design.
---

# GSS design

Read this before touching anything a person sees. Then read only the parts of the references you need.

## 1. Read first

| Working on | Read |
|---|---|
| Either lab app | `docs/DESIGN.md` (rules and tokens) and `docs/PRODUCT.md` (who it is for). In `gss-lms` both are under `geography-lab/docs/` |
| What was already found and what is still open | `docs/CRITIQUE.md`, same folder |
| Adding or planning content | `docs/COVERAGE_PLAN.md`, same folder: what each syllabus needs, what is missing, and the order of work |
| GSS LMS screens | The "GSS LMS" part of `CLAUDE.md` in the `gss-lms` repository. It has no design document yet: write one before redesigning it |
| Which outside reference helps | `references/repos.md` beside this file |

These documents win over any outside reference. A direct instruction from the owner wins over everything.

## 2. Where things are

| | Genome Lab | Geography Lab |
|---|---|---|
| Repository | `gee-highness/gss-labs` (was `genome_lab`), public | `gee-highness/gss-lms`, folder `geography-lab`, private |
| Interface | `apps/desktop/ui/` | `geography-lab/ui/` |
| Add a lab | `lab(id, title, syllabus, build)` in `labs*.js` | `geoLab(id, title, {eswatini, caps}, build)` in `labs-*.js` |
| Two checkpoint questions, required | `checkpoints.js` | `checkpoints.js` |
| Topic in the catalogue | `KIT_CFG.topics` in `index.html` | `KIT_CFG.topics` in `shell.js` |
| Build | `SKIP_WASM=1 bash scripts/build_web.sh` | `bash scripts/build_web.sh` |
| Landing page | `site/index.html` | `ui/about.html` |

`kit.css`, `kit.js`, `fonts/` and `land.css` are shared. Change them in one app, copy them to the other, then run `scripts/check_kit.sh <other ui folder>`.

## 3. Build with the kit

- Numbers from a field: `num('id')`, with `min`, `max` and `step` on the field. Never `+$('id').value`.
- Charts: `lineChart` and `bars`. Axis labels you draw yourself: `KIT.ticks`.
- Your own drawing: `KIT.ctx(canvas)` if it can use whatever width it gets, `canvas.getContext('2d')` on a kit canvas for a fixed scene. Give every canvas a text label.
- Colours come from the theme variables. No hex values in a lab, except ink on a chart plate.
- One primary button per section. The kit picks it from the verb, so start the label with one: Run, Draw, Check, Compare.

## 4. Check the science

A good-looking wrong lab is worse than none. For every model, write down the source or formula, work one case by hand, and test the extremes. For arrows and signs, check both hemispheres, both strands or both directions.

## 5. Before calling it done

1. Build, then run `node scripts/test_ui.cjs` in each app you touched. It needs `playwright`; with `axe-core` installed it also scans every tab and lab for accessibility.
2. Run the other `scripts/test_*.mjs` files. For Geography also `node scripts/make_outcomes.mjs --check`.
3. Look at real screenshots: 320 or 390px and 1280px wide, light and dark. Tests do not see ugly.
4. Try blank, lowest, highest and nonsense values in every field you added.
5. New behaviour gets a check in `test_ui.cjs`. Copy that file to the other app too.
6. Update `CHANGELOG.md`, and `docs/DESIGN.md` if a rule changed.

## 6. Words

Plain English a 14-year-old can read. Name the thing the learner controls, and match the control: do not say "slider" for a number box. Errors say what is wrong and what to do. No invented schools, numbers, quotes or awards. Never call a teaching model a prediction or advice.
