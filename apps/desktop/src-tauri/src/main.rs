#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use genome_api::{EvolveRequest, EvolveResult, FactorInfo, FactorRun, MutationResult};
use serde::Serialize;

#[tauri::command]
fn mutate_one(cds: String, pos: usize, base: String) -> Result<MutationResult, String> {
    genome_api::mutate_one(&cds, pos, &base)
}

#[tauri::command]
fn list_factors() -> Vec<FactorInfo> {
    genome_api::list_factors()
}

#[tauri::command]
fn run_factor(cds: String, factor: String, rate: f64, seed: u64) -> Result<FactorRun, String> {
    genome_api::run_factor(&cds, &factor, rate, seed)
}

#[tauri::command]
fn evolve(req: EvolveRequest) -> Result<EvolveResult, String> {
    genome_api::evolve(&req)
}

#[derive(Serialize)]
struct GeneInfo {
    symbol: String,
    name: String,
    uniprot: String,
    chromosome: String,
    cds: String,
    protein: String,
}

/// Bundled real genes (Ensembl GRCh38 coding sequences checked against UniProt).
#[tauri::command]
fn list_genes() -> Vec<GeneInfo> {
    genome_data::genes()
        .into_iter()
        .map(|g| GeneInfo {
            symbol: g.symbol,
            name: g.name,
            uniprot: g.uniprot,
            chromosome: g.chromosome,
            cds: g.cds,
            protein: g.protein,
        })
        .collect()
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

/// Fetch the AlphaFold prediction for a UniProt accession and return per-residue confidence.
#[tauri::command]
async fn structure(accession: String, protein: String) -> Result<Structure, String> {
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

#[derive(Serialize)]
struct Folded {
    mean_plddt: f64,
    residues: Vec<(u32, f32)>,
    pdb: String,
    credit: &'static str,
}

/// Predict a structure with ESMFold. Sends only the amino-acid sequence, and only when asked.
#[tauri::command]
async fn fold(protein: String) -> Result<Folded, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let pdb = genome_data::fold_sequence(&protein).map_err(|e| e.to_string())?;
        let residues = genome_data::parse_plddt(&pdb);
        let mean = residues.iter().map(|r| r.1 as f64).sum::<f64>() / residues.len().max(1) as f64;
        Ok(Folded {
            mean_plddt: mean,
            residues,
            pdb,
            credit:
                "ESMFold (Meta AI) via the ESM Metagenomic Atlas API; an approximate prediction",
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[derive(Serialize)]
struct HotspotInfo {
    gene: &'static str,
    label: String,
    pos: usize,
    base: String,
    note: &'static str,
}

/// Widely reported cancer hotspot variants, each resolved to a one-letter DNA change.
#[tauri::command]
fn list_hotspots() -> Vec<HotspotInfo> {
    genome_data::HOTSPOTS
        .iter()
        .filter_map(|h| {
            let (pos, b) = genome_data::dna_change(h)?;
            Some(HotspotInfo {
                gene: h.gene,
                label: format!("{} {}{}{}", h.gene, h.from, h.position, h.to),
                pos,
                base: b.to_string(),
                note: h.note,
            })
        })
        .collect()
}

/// Shape difference between two predicted structures (C-alpha RMSD, angstroms), if comparable.
#[tauri::command]
fn compare_structures(a: String, b: String) -> Option<f64> {
    genome_data::ca_rmsd(&a, &b)
}

/// Species offered in the picker (any Ensembl species name also works).
#[tauri::command]
fn list_species() -> Vec<(&'static str, &'static str)> {
    genome_data::SPECIES.to_vec()
}

/// Fetch any protein-coding gene live from Ensembl.
#[tauri::command]
async fn fetch_gene(species: String, symbol: String) -> Result<GeneInfo, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let g = genome_data::fetch_gene(&species, &symbol).map_err(|e| e.to_string())?;
        Ok(GeneInfo {
            symbol: g.symbol,
            name: g.name,
            uniprot: g.uniprot,
            chromosome: g.chromosome,
            cds: g.cds,
            protein: g.protein,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            mutate_one,
            structure,
            fold,
            list_species,
            fetch_gene,
            compare_structures,
            list_hotspots,
            list_genes,
            list_factors,
            run_factor,
            evolve
        ])
        .run(tauri::generate_context!())
        .expect("error while running Genome Lab");
}
