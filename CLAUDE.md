# Genome Lab and the GSS Labs site

**Before any change people can see or use, load the `gss-design` skill** (`.claude/skills/gss-design/SKILL.md`). It covers the design rules, the shared kit, tests and reference repositories.

**Keep the to-do list current:** `TODO.md`. Update it in the same commit as the work.

- Web build: `SKIP_WASM=1 bash scripts/build_web.sh` (writes `site/app`; leave out `SKIP_WASM=1` if `site/genome.wasm` is missing)
- Test: `node scripts/test_ui.cjs [name]`, `node scripts/test_family.mjs`, `node scripts/test_protein.mjs`, `node scripts/test_cell_model.mjs`, `node --experimental-vm-modules scripts/check_js.mjs`, `cargo test`
- Rust core in `crates/`, app in `apps/desktop/`, website in `site/`. `main` publishes to GitHub Pages.
- This repository is public. No private GSS LMS details here.
- Works offline. English only for now. No accounts, no tracking, no medical advice.
