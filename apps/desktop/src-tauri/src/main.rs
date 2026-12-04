#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use genome_core::{classify_substitution, translate, Effect, EditedSequence};
use serde::Serialize;

#[derive(Serialize)]
struct Result {
    protein_before: String,
    protein_after: String,
    effect: String,
}

/// Phase 0 demo command: change one letter of a coding sequence and describe the effect.
#[tauri::command]
fn mutate_one(cds: String, pos: usize, base: String) -> std::result::Result<Result, String> {
    let b = base.bytes().next().ok_or("choose a base")?;
    let mut seq = EditedSequence::new(&cds.to_uppercase()).map_err(|e| e.to_string())?;
    let before = seq.materialize();
    let effect = classify_substitution(&before, pos, b);
    seq.apply(genome_core::Edit::Substitute { pos, base: b }).map_err(|e| e.to_string())?;
    let effect = match effect {
        Effect::Synonymous => "Silent: the protein does not change".to_string(),
        Effect::Missense { from, to, codon } => format!("Missense: amino acid {codon} changes from {from} to {to}"),
        Effect::Nonsense { codon } => format!("Nonsense: protein stops early at {codon}"),
        Effect::StopLoss { codon } => format!("Stop lost at {codon}: protein gets longer"),
        Effect::Invalid => "Invalid position or base".to_string(),
    };
    Ok(Result { protein_before: translate(&before), protein_after: translate(&seq.materialize()), effect })
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![mutate_one])
        .run(tauri::generate_context!())
        .expect("error while running Genome Lab");
}
