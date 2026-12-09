# Translating Genome Lab

Strings live in `apps/desktop/ui/i18n-*.js` (and `site/i18n-es.js` for the website). Each file maps a key to text per language code (`en`, `es`, `fr`, `pt`).

1. Copy an existing language block and translate the values, never the keys.
2. Keep placeholders (`{n}`) and keep scientific terms accurate; use the school term for your syllabus.
3. Run the app (`cargo tauri dev`), choose the language and check every tab for overflow.
4. Open a pull request. A second speaker should review. Medicine wording must stay informational.

**South African languages and siSwati** need native-speaker review before release: start from the English glossary (`docs/glossary-template.csv`, to come) and list reviewers in the PR. Machine translation alone is not accepted for these.

Lessons and quiz questions (`lessons-data.js`) are English for now; translating them is welcome, one lesson per PR.
