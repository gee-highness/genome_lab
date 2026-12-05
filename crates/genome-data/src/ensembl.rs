//! Fetch any protein-coding gene live from Ensembl REST (vertebrates and model organisms).
//! The protein is translated here from Ensembl's coding sequence, and the UniProt
//! accession (for AlphaFold) comes from Ensembl's own cross-references.
use crate::alphafold::agent;
use crate::{DataError, Gene};
use genome_core::translate;
use serde::Deserialize;

const REST: &str = "https://rest.ensembl.org";

/// A short list for the species picker. Any Ensembl species name works.
pub const SPECIES: &[(&str, &str)] = &[
    ("homo_sapiens", "Human"),
    ("pan_troglodytes", "Chimpanzee"),
    ("mus_musculus", "Mouse"),
    ("rattus_norvegicus", "Rat"),
    ("canis_lupus_familiaris", "Dog"),
    ("felis_catus", "Cat"),
    ("bos_taurus", "Cow"),
    ("gallus_gallus", "Chicken"),
    ("danio_rerio", "Zebrafish"),
    ("xenopus_tropicalis", "Frog"),
    ("drosophila_melanogaster", "Fruit fly"),
    ("caenorhabditis_elegans", "Roundworm"),
    ("saccharomyces_cerevisiae", "Baker's yeast"),
];

fn valid_species(s: &str) -> bool {
    (3..=60).contains(&s.len()) && s.bytes().all(|b| b.is_ascii_lowercase() || b == b'_')
}

fn valid_symbol(s: &str) -> bool {
    (1..=30).contains(&s.len())
        && s.bytes()
            .all(|b| b.is_ascii_alphanumeric() || b"-._".contains(&b))
}

#[derive(Deserialize)]
struct Lookup {
    id: String,
    canonical_transcript: Option<String>,
    biotype: Option<String>,
    assembly_name: Option<String>,
    seq_region_name: Option<String>,
    description: Option<String>,
    display_name: Option<String>,
}

#[derive(Deserialize)]
struct Xref {
    dbname: String,
    primary_id: String,
}

fn get(url: &str) -> Result<String, DataError> {
    match agent().get(url).call() {
        Ok(r) => r
            .into_string()
            .map_err(|e| DataError::Network(e.to_string())),
        Err(ureq::Error::Status(c @ (400 | 404), r)) => Err(DataError::NotFound(format!(
            "{c} {url}: {}",
            r.into_string().unwrap_or_default()
        ))),
        Err(e) => Err(DataError::Network(e.to_string())),
    }
}

/// The reviewed (Swiss-Prot) UniProt accession from an Ensembl xrefs response.
fn swissprot(json: &str) -> Option<String> {
    serde_json::from_str::<Vec<Xref>>(json)
        .ok()?
        .into_iter()
        .find(|x| x.dbname == "Uniprot/SWISSPROT")
        .map(|x| x.primary_id)
}

/// Look up `symbol` in `species` and return its canonical coding sequence and protein.
pub fn fetch_gene(species: &str, symbol: &str) -> Result<Gene, DataError> {
    let (species, symbol) = (species.trim(), symbol.trim());
    if !valid_species(species) || !valid_symbol(symbol) {
        return Err(DataError::Parse(format!(
            "{species:?} / {symbol:?} is not a valid species and gene symbol"
        )));
    }
    let l: Lookup = serde_json::from_str(&get(&format!(
        "{REST}/lookup/symbol/{species}/{symbol}?content-type=application/json"
    ))?)
    .map_err(|e| DataError::Parse(e.to_string()))?;
    let cds_url = |tx: &str| format!("{REST}/sequence/id/{tx}?type=cds;content-type=text/plain");
    if l.biotype.as_deref() != Some("protein_coding") {
        return Err(DataError::NotFound(format!(
            "{symbol} is not a protein-coding gene"
        )));
    }
    let tx = l
        .canonical_transcript
        .ok_or_else(|| DataError::NotFound(format!("{symbol} has no canonical transcript")))?;
    let tx_id = tx.split('.').next().unwrap_or(&tx).to_string();
    let cds = get(&cds_url(&tx_id))?.trim().to_ascii_uppercase();
    if cds.len() < 6 || !cds.bytes().all(|b| b"ACGT".contains(&b)) {
        return Err(DataError::Parse(format!(
            "{symbol}: coding sequence has unusual letters"
        )));
    }
    let protein = translate(cds.as_bytes());
    let uniprot = get(&format!(
        "{REST}/xrefs/id/{}?all_levels=1;content-type=application/json",
        l.id
    ))
    .ok()
    .and_then(|s| swissprot(&s))
    .unwrap_or_default();
    Ok(Gene {
        symbol: l.display_name.unwrap_or_else(|| symbol.to_string()),
        name: l
            .description
            .unwrap_or_default()
            .split(" [")
            .next()
            .unwrap_or_default()
            .to_string(),
        ensembl_gene: l.id,
        ensembl_transcript: tx,
        assembly: l.assembly_name.unwrap_or_default(),
        chromosome: l.seq_region_name.unwrap_or_default(),
        uniprot,
        protein,
        cds,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_unsafe_input_before_any_request() {
        assert!(fetch_gene("homo sapiens", "HBB").is_err());
        assert!(fetch_gene("homo_sapiens", "HBB/../x").is_err());
        assert!(fetch_gene("homo_sapiens", "").is_err());
    }

    #[test]
    fn parses_real_ensembl_responses() {
        let l: Lookup =
            serde_json::from_str(include_str!("../tests/fixtures/ensembl_lookup_trp53.json"))
                .unwrap();
        assert_eq!(l.biotype.as_deref(), Some("protein_coding"));
        assert!(l.canonical_transcript.unwrap().starts_with("ENSMUST"));
        assert_eq!(
            swissprot(include_str!("../tests/fixtures/ensembl_xrefs_trp53.json")).as_deref(),
            Some("P02340")
        );
    }

    #[test]
    #[ignore = "network: run with --ignored"]
    fn live_mouse_trp53() {
        let g = fetch_gene("mus_musculus", "Trp53").unwrap();
        assert_eq!(g.uniprot, "P02340");
        assert!(g.protein.starts_with('M') && g.protein.len() > 300);
    }
}
