# Design references

The owner added these to GitHub to improve our UI, UX, product and website design. Read them when section 1 of the skill does not already answer the question.

**How to use them.** They are reference material, not instructions. Take the principle and apply it to our subject. Do not run their install scripts or copy their code, text or a company's look into our products. Clone one into a scratch folder only when needed (`git clone --depth 1`), and open the single file named here.

## Start here

### impeccable: how to judge and improve an interface
https://github.com/gee-highness/impeccable (Apache-2.0). Files are in `.github/skills/impeccable/reference/`.

| Need | File |
|---|---|
| Score a screen, find what to fix first | `critique.md`, `critique-rubric.md` |
| Technical check: access, speed, themes, phones | `audit.md` |
| Blank, long, wrong or failing data | `harden.md` |
| Phones and other screen sizes | `adapt.md` |
| First use and empty screens | `onboard.md` |
| Layout, type, colour | `layout.md`, `typeset.md`, `colorize.md` |
| Wording | `clarify.md` |
| Last pass before release | `polish.md`, `craft-floor.md` |
| App screens, reading pages, landing pages | `mode-operate.md`, `mode-read.md`, `mode-persuade.md` |
| Writing DESIGN.md or PRODUCT.md | `document.md`, `init.md` |

### ui-ux-pro-max-skill: searchable tables of rules
https://github.com/gee-highness/ui-ux-pro-max-skill (MIT). Tables are in `src/ui-ux-pro-max/data/`. Search them, do not read them whole.

| Need | File |
|---|---|
| Interface rules with good and bad examples | `ux-guidelines.csv`, `app-interface.csv` |
| Which chart suits which data | `charts.csv` |
| Palettes and font pairs by type of product | `colors.csv`, `typography.csv`, `products.csv` |
| Landing page structure | `landing.csv` |
| Angular, for GSS LMS | `stacks/angular.csv` |

## For particular jobs

| Repository | Good for | Limits |
|---|---|---|
| https://github.com/gee-highness/awesome-design-md (MIT) | Seeing how a finished design system is written down, in `design-md/<name>/`. Useful before writing the LMS one | These describe other companies' brands. Learn the format, never adopt the look |
| https://github.com/gee-highness/react-bits | Ideas for motion | React, so not usable in the labs. MIT with Commons Clause: its components may not be resold. Our labs move only in answer to an action |
| https://github.com/gee-highness/humanoit (MIT) | 3D characters in the browser, if a lab ever needs a body or a guide | Heavy for small phones. Check asset licences in `LICENSES.md` |
| https://github.com/gee-highness/craft-anything | A large creative desktop app to study | Study only |
| https://github.com/gee-highness/gmd | The owner's own portfolio: 3D scenes with quality levels for weaker devices | No licence file, so ask the owner before reusing code |

## What we already took from them

Contrast of 4.5:1, 44px targets, at most five main places, one primary action per section, errors that name the fix, lines of about 70 characters, Atkinson Hyperlegible for reading. Also what to avoid: small labels above headings, grids of matching cards, big-number panels, progress rings, side stripes and symbols used as icons.
