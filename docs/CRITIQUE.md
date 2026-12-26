# Design critique, December 2026

⚠️ DEGRADED: single-context (one reviewer did the design review and the checks, and also made the changes, so the scores are a self-assessment).

Covers Genome Lab, Geography Lab and both landing pages. Method: the critique and audit guides of the `impeccable` reference, 73 labs photographed on a phone in light and dark, every field tried with blank, extreme and wrong values, and `scripts/test_ui.cjs`. No learners, parents or teachers have tried the new design yet.

## Scores

| Nielsen heuristic (0 to 4) | Before | After | Why not higher |
|---|---|---|---|
| Visibility of status | 2 | 3 | Online labs only say "loading" |
| Match with the real world | 3 | 3 | A few labs still use university terms |
| Control and freedom | 2 | 3 | No "reset this lab" button |
| Consistency | 1 | 3 | Some labs update as you type, others need a button |
| Error prevention | 1 | 3 | Free text (DNA) is checked only when you run it |
| Recognition over recall | 1 | 3 | No "recent labs" |
| Flexibility | 2 | 2 | No shortcuts for a teacher who demonstrates often |
| Simple, focused design | 1 | 3 | Long introductions on phones |
| Recovery from errors | 1 | 3 | |
| Help | 2 | 2 | No first-use guide |
| **Total of 40** | **16** | **28** | |

| Technical audit (0 to 4) | Before | After | Why not higher |
|---|---|---|---|
| Accessibility | 2 | 3 | Not tried with a real screen reader |
| Speed | 3 | 3 | Not measured on a slow phone |
| Themes | 2 | 4 | |
| Phones and other sizes | 1 | 3 | A few wide tables scroll sideways in their box |
| Soundness of the build | 2 | 3 | Two copies of the kit to keep in step |
| **Total of 20** | **10** | **16** | |

## Findings

P0 blocks people, P1 serious, P2 worth fixing, P3 small.

| ID | P | Where | What | Status |
|---|---|---|---|---|
| 1 | P1 | Geography, wind | The Coriolis arrow pointed the wrong way in the southern hemisphere | Fixed |
| 2 | P1 | Both, fields | Blank or extreme numbers gave NaN, broken charts or raw engine errors | Fixed |
| 3 | P1 | Both, Labs | Labs could only be found in one long drop-down | Fixed: searchable catalogue |
| 4 | P1 | Both, phones | Too many tabs wrapped over several lines | Fixed: bottom bar, at most five |
| 5 | P1 | Geography, migration | Countries losing people were drawn off the chart | Fixed |
| 6 | P1 | Landing pages | Old claims about installers and numbers of labs | Fixed |
| 7 | P1 | Both, charts | Odd axis numbers, labels on top of each other or cut off | Fixed |
| 8 | P2 | Both, Learn | The question vanished after an answer | Fixed |
| 9 | P2 | Both, Family | A lab counted as tried only after a delay | Fixed |
| 10 | P2 | Genome web app | An update could delete the other lab's offline files | Fixed |
| 11 | P2 | Several labs | Text spoke of sliders where there are number boxes | Fixed |
| 12 | P2 | Both, phones | The introduction pushes the experiment below the first screen in many labs | Open |
| 13 | P2 | Both | No "reset this lab" | Open |
| 14 | P2 | Both | No first-use guide for a learner or parent | Open |
| 15 | P2 | Both | Mixed behaviour: update as you type, or press a button | Open |
| 16 | P3 | Genome, pharmacogenomics | The table is too wide for a phone and scrolls in its box | Open |
| 17 | P3 | Both | Heavy use of numbers to type; sliders would suit some models better | Open |

## People to test with next

- A learner on a small Android phone: can they find a lab and explain the result?
- A parent opening Family for the first time: do they understand the marks without help?
- A teacher: can they set an assignment and collect it without instructions?
