# Contributing

1. Open an issue describing what you want to change.
2. Fork, branch, and keep changes small and focused.
3. Science changes need a source (dataset, paper) and an evidence label: measured, validated model, or rough estimate.
4. By contributing you agree your work is licensed under Apache-2.0.

Safety rule: no contributions that add lab protocols, synthesis-ready sequences, toxin optimisation or ordering exports.

## Adding a factor card
1. Create a type in `crates/genome-core/src/factors.rs` that implements `Factor` (id, name, one-sentence summary, evidence level, `apply`).
2. Add it to `all()`.
3. Make `apply` deterministic for a given seed and rate. `cargo test` checks that for every card.
4. Pick the honest evidence level. If the rates are not from measurements, use `RoughEstimate`.
5. Put sources for the science in your pull request.
