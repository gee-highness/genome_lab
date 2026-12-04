#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use genome_core::{classify_substitution, translate, EditedSequence, Effect};
use serde::Serialize;

#[derive(Serialize)]
struct Result {
    protein_before: String,
    protein_after: String,
    effect: String,
    /// 1-based protein residue affected, if the change alters one.
    residue: Option<usize>,
}

#[derive(Serialize)]
struct Structure {
    gene: Option<String>,
    description: Option<String>,
    organism: Option<String>,
    mean_plddt: f64,
    sequence_matches: bool,
    residues: Vec<(u32, f32)>,
    pdb: String,
    credit: &'static str,
}

/// Phase 0 demo command: change one letter of a coding sequence and describe the effect.
#[tauri::command]
fn mutate_one(cds: String, pos: usize, base: String) -> std::result::Result<Result, String> {
    let b = base.bytes().next().ok_or("choose a base")?;
    let mut seq = EditedSequence::new(&cds.to_uppercase()).map_err(|e| e.to_string())?;
    let before = seq.materialize();
    let effect = classify_substitution(&before, pos, b);
    seq.apply(genome_core::Edit::Substitute { pos, base: b })
        .map_err(|e| e.to_string())?;
    let residue = match &effect {
        Effect::Missense { codon, .. }
        | Effect::Nonsense { codon }
        | Effect::StopLoss { codon } => Some(*codon),
        _ => None,
    };
    let effect = match effect {
        Effect::Synonymous => "Silent: the protein does not change".to_string(),
        Effect::Missense { from, to, codon } => {
            format!("Missense: amino acid {codon} changes from {from} to {to}")
        }
        Effect::Nonsense { codon } => format!("Nonsense: protein stops early at {codon}"),
        Effect::StopLoss { codon } => format!("Stop lost at {codon}: protein gets longer"),
        Effect::Invalid => "Invalid position or base".to_string(),
    };
    Ok(Result {
        protein_before: translate(&before),
        protein_after: translate(&seq.materialize()),
        effect,
        residue,
    })
}

/// Fetch the AlphaFold prediction for a UniProt accession and return per-residue confidence.
#[tauri::command]
async fn structure(accession: String, protein: String) -> std::result::Result<Structure, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let p = genome_data::fetch_prediction(accession.trim()).map_err(|e| e.to_string())?;
        let pdb = genome_data::fetch_pdb(&p.pdb_url).map_err(|e| e.to_string())?;
        Ok(Structure {
            sequence_matches: genome_data::sequence_matches(&protein, &p),
            gene: p.gene,
            description: p.description,
            organism: p.organism,
            mean_plddt: p.mean_plddt,
            residues: genome_data::parse_plddt(&pdb),
            pdb,
            credit:
                "AlphaFold Protein Structure Database (EMBL-EBI and Google DeepMind), CC BY 4.0",
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![mutate_one, structure])
        .run(tauri::generate_context!())
        .expect("error while running Genome Lab");
}
