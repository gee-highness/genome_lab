# Changelog

## Unreleased
- “Report a mistake” on every learning page writes an email to the makers.
- Quizzes keep the question and mark the right answer; experiment buttons are highlighted in every new lab.
- New EGCSE labs: magnification, diffusion and osmosis, photosynthesis, each with a lesson and questions (40 labs).
- New EGCSE labs: transpiration, diet and digestion, respiration (43 labs).
- New labs: cells, classification, heart, kidneys, coordination, plant responses, reproduction, food chains, pollution (52 labs). Every EGCSE biology topic now has a lab.
- Eleven CAPS and IEB Grade 10 to 12 biology labs with lessons (63 labs).
- Six activities for Grades 4 to 6 (69 labs); Grade 4 to 9 topic ratings updated.
- History of life, gas exchange and five Grade 5 and 6 activities (76 labs); six new Grade 12 exam questions.
- One exam question for every Grade 10 and 11 topic; lessons and questions show grade and topic, with an “Only my grade” filter.
- Choose your syllabus and grade (CAPS, IEB or EGCSE): see your topics, which the app covers, and progress by topic in Family.
- Age levels are replaced by the grade choice.
- New design for both labs (`docs/DESIGN.md`): searchable lab catalogue, progress strip, bottom navigation on phones, readable self-hosted fonts, light and dark themes.
- Charts: round axis numbers, legends clear of the data, labels that fit on a phone, bars below zero.
- Number fields correct empty or out-of-range values and say so, instead of showing NaN or an engine error.
- A lab counts as tried as soon as the learner uses it.
- New landing page that opens with a working piece of the lab.
- `scripts/test_ui.cjs`: drives the whole app like a learner, parent and teacher, with an accessibility scan of every lab. Runs in CI.
- The web app no longer clears another GSS lab's offline files when it updates.
- The app opens on the lab list.
- Protein changes lab (R3): scores an amino-acid swap offline; optional online ESMFold contact-map comparison.
- Gene family tree for any gene (G4): online, from Ensembl gene trees.
- Content packs: optional update check against `pack-index.json`.
- Desktop app CSP now also allows rest.ensembl.org, api.esmatlas.com and gee-highness.github.io (used only by these optional online steps).

## Unreleased (branch build/full)
- Offline first: disk cache, 333-file bundled snapshot, offline switch, Evidence pack (44 references, trials snapshot)
- 24 labs (karyotype, genome map, Variant to Fix, pharmacogenomics, counselling cases, investigation planner added), Learn tab with 26 lessons / 78 questions across syllabuses incl. South Africa CAPS/IEB/NSC practice
- Trials explorer (ClinicalTrials.gov snapshot), references per lesson (PubMed)
- Installable offline web app, teacher tools, SCORM/xAPI, Python package, display modes, axe-core clean
- Languages: English, Spanish, French, Portuguese labels
- Cell model lab (PAH, LCT, HBB, CFTR: gene change to pathway, diet, oxygen, malaria selection, treatment idea) and "Where a gene works" lab
- Organism packs, region finder, population scenarios, medicine concept cards, three challenge games, age-band filter, read-aloud, checksummed content packs (declarative plugins), `genome-cli batch`
- Family mode: parent view and learner progress for every lab (active time, 2-question checkpoint per lab, marks, weekly goal, streak and badges, PIN, report files, print and CSV)
- Docs: TODO.md tracker, privacy, translating guide, data manifest refresh

## 0.0.1 (planned)
First tagged release, built by the Release workflow (owner pushes the tag).
