use genome_api::{
    EvolveRequest, EvolveResult, ExperimentRequest, ExperimentResult, FactorInfo, FactorRun,
    MutationResult, PopulationParams, PopulationRun,
};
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
    categories: Vec<String>,
    function: Option<String>,
    start: Option<u64>,
    end: Option<u64>,
    strand: Option<i8>,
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
            categories: g.categories,
            function: g.function,
            start: g.start,
            end: g.end,
            strand: g.strand,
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
    match_len: usize,
    entry_len: usize,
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
            match_len: genome_data::matching_prefix(&protein, &p),
            entry_len: p.sequence.len(),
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
            categories: g.categories,
            function: g.function,
            start: g.start,
            end: g.end,
            strand: g.strand,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[derive(Serialize)]
struct OfflineInfo {
    offline: bool,
    files: usize,
    bytes: u64,
    bundled: usize,
}

fn offline_info() -> OfflineInfo {
    let (files, bytes) = genome_data::http::cache_size();
    OfflineInfo {
        offline: genome_data::http::is_offline(),
        files,
        bytes,
        bundled: genome_data::bundled_count(),
    }
}

/// Offline mode on or off; the answer says how much is saved on this device.
#[tauri::command]
fn set_offline(offline: bool) -> OfflineInfo {
    genome_data::http::set_offline(offline);
    offline_info()
}

/// Evidence pack in use (version, date, sections, bundled or installed).
#[tauri::command]
fn evidence_status() -> genome_data::evidence::PackInfo {
    genome_data::evidence::active().1
}

/// Installs an evidence pack from the text of a file the user picked; verifies checksums first.
#[tauri::command]
fn evidence_import(text: String) -> Result<genome_data::evidence::PackInfo, String> {
    genome_data::evidence::install(&text)
}

/// One section (JSON text) of the evidence pack in use, for example "refs".
#[tauri::command]
fn evidence_section(name: String) -> Option<String> {
    genome_data::evidence::section(&name)
}

#[tauri::command]
fn offline_status() -> OfflineInfo {
    offline_info()
}

#[tauri::command]
fn clear_cache() -> OfflineInfo {
    genome_data::http::clear_cache();
    offline_info()
}

/// Generic JSON gateway to every offline teaching model in genome-api (labs, lessons, scenarios).
#[tauri::command]
fn api(request: String) -> String {
    genome_api::handle(&request)
}

#[derive(Serialize)]
struct SpeciesTree {
    tree: genome_api::TreeResult,
    missing: Vec<String>,
    lengths: Vec<usize>,
}

/// Tree lab: fetch the same gene in several species (Ensembl, cached for offline use), compare the
/// proteins and build a tree of relatedness.
#[tauri::command]
async fn species_tree(symbol: String) -> Result<SpeciesTree, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let found: Vec<(String, Result<genome_data::Gene, String>)> = std::thread::scope(|sc| {
            let hs: Vec<_> = genome_data::SPECIES
                .iter()
                .map(|(sp, name)| {
                    let symbol = symbol.clone();
                    sc.spawn(move || (name.to_string(), genome_data::fetch_gene(sp, &symbol).map_err(|e| e.to_string())))
                })
                .collect();
            hs.into_iter().filter_map(|h| h.join().ok()).collect()
        });
        let (mut names, mut seqs, mut missing, mut lengths) = (vec![], vec![], vec![], vec![]);
        for (name, r) in found {
            match r {
                Ok(g) if g.protein.len() >= 20 && g.protein.len() <= 2500 => {
                    lengths.push(g.protein.len());
                    names.push(name);
                    seqs.push(g.protein.trim_end_matches('*').to_string());
                }
                _ => missing.push(name),
            }
        }
        if names.len() < 3 {
            return Err(format!("only {} species had this gene; try another symbol (for example TP53, INS, MB, CYCS)", names.len()));
        }
        Ok(SpeciesTree { tree: genome_api::tree(&names, &seqs)?, missing, lengths })
    })
    .await
    .map_err(|e| e.to_string())?
}

/// Cross lab: list of teaching traits.
#[tauri::command]
fn traits() -> Vec<genome_core::cross::Trait> {
    genome_core::cross::TRAITS.to_vec()
}

/// Cross lab: Punnett square, expected ratios and simulated offspring.
#[tauri::command]
fn cross(
    trait_id: String,
    mother: String,
    father: String,
    offspring: u32,
    seed: u64,
) -> Result<genome_core::cross::CrossResult, String> {
    genome_core::cross::cross(&trait_id, &mother, &father, offspring, seed)
        .map_err(|e| e.to_string())
}

/// Debug helper: appends a line to the file named by GL_AUTOTEST_LOG (does nothing otherwise).
#[tauri::command]
fn gl_log(line: String) {
    if let Ok(path) = std::env::var("GL_AUTOTEST_LOG") {
        use std::io::Write;
        if let Ok(mut f) = std::fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(path)
        {
            let _ = writeln!(f, "{}", line.replace('\n', " ⏎ "));
        }
    }
}

#[tauri::command]
fn population(p: PopulationParams) -> Result<PopulationRun, String> {
    genome_api::population(&p)
}

#[tauri::command]
fn experiment(req: ExperimentRequest) -> Result<ExperimentResult, String> {
    genome_api::experiment(&req)
}

/// The 32 TCGA PanCancer Atlas cancer types (live from cBioPortal).
#[tauri::command]
async fn cancer_studies() -> Result<Vec<genome_data::CancerStudy>, String> {
    tauri::async_runtime::spawn_blocking(|| {
        genome_data::cancer_studies().map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

/// How often each position of a gene is mutated in one cancer type.
#[tauri::command]
async fn gene_mutations(gene: String, study: String) -> Result<genome_data::GeneSummary, String> {
    tauri::async_runtime::spawn_blocking(move || {
        genome_data::gene_mutations(gene.trim(), study.trim()).map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[derive(Serialize)]
struct Drugs {
    target: String,
    drugs: Vec<genome_data::KnownDrug>,
    credit: &'static str,
}

/// Known drugs acting on a protein (ChEMBL): names, mechanism, phase. Education only.
#[tauri::command]
async fn known_drugs(accession: String) -> Result<Drugs, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let (target, drugs) =
            genome_data::known_drugs(accession.trim()).map_err(|e| e.to_string())?;
        Ok(Drugs {
            target,
            drugs,
            credit: genome_data::CHEMBL_CREDIT,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[derive(Serialize)]
struct ClinVar {
    hgvs: String,
    records: Vec<genome_data::ClinVarRecord>,
    credit: &'static str,
}

/// What ClinVar records for an amino-acid change. Education only, not medical advice.
#[tauri::command]
async fn clinvar(gene: String, from: String, pos: u32, to: String) -> Result<ClinVar, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let (f, t) = (
            from.chars().next().ok_or("missing amino acid")?,
            to.chars().next().ok_or("missing amino acid")?,
        );
        let hgvs = genome_data::hgvs_protein(f, pos, t).ok_or("unknown amino acid letter")?;
        let records =
            genome_data::clinvar_lookup(gene.trim(), f, pos, t).map_err(|e| e.to_string())?;
        Ok(ClinVar {
            hgvs,
            records,
            credit: genome_data::CLINVAR_CREDIT,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Debug builds only: GL_AUTOTEST=<script.js> runs a UI script a few seconds after start.
            // Used to drive the real app for screenshots and end-to-end checks.
            #[cfg(debug_assertions)]
            if let Ok(path) = std::env::var("GL_AUTOTEST") {
                use tauri::Manager;
                if let (Some(w), Ok(js)) = (
                    app.get_webview_window("main"),
                    std::fs::read_to_string(path),
                ) {
                    std::thread::spawn(move || {
                        std::thread::sleep(std::time::Duration::from_secs(5));
                        let _ = w.eval(&js);
                    });
                }
            }
            {
                use tauri::Manager;
                if let Ok(d) = app.path().app_cache_dir() {
                    genome_data::http::set_cache_dir(Some(d.join("data")));
                }
                if let Ok(d) = app.path().app_data_dir() {
                    genome_data::evidence::set_dir(Some(d));
                }
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            mutate_one,
            structure,
            fold,
            gl_log,
            api,
            species_tree,
            traits,
            cross,
            set_offline,
            offline_status,
            evidence_status,
            evidence_import,
            evidence_section,
            clear_cache,
            population,
            experiment,
            cancer_studies,
            gene_mutations,
            known_drugs,
            clinvar,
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
