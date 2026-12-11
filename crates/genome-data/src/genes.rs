use serde::Deserialize;

/// Bundled gene data (see scripts/fetch_genes.py). Sources: Ensembl REST (GRCh38) and UniProt.
const JSON: &str = include_str!("../data/genes.json");

#[derive(Debug, Clone, Deserialize, PartialEq)]
pub struct Gene {
    pub symbol: String,
    pub name: String,
    pub ensembl_gene: String,
    pub ensembl_transcript: String,
    pub assembly: String,
    pub chromosome: String,
    /// UniProt accession, also the key for AlphaFold DB.
    pub uniprot: String,
    /// Protein sequence from UniProt.
    pub protein: String,
    /// Coding sequence from Ensembl, start codon to stop codon.
    pub cds: String,
    /// "uniprot" when the CDS translates to the UniProt canonical protein, "ensembl" when the isoforms differ.
    #[serde(default)]
    pub protein_source: Option<String>,
    /// Teaching categories (library genes only).
    #[serde(default)]
    pub categories: Vec<String>,
    #[serde(default)]
    pub function: Option<String>,
    /// GRCh38 gene span (1-based, inclusive) and strand (+1 or -1), library genes only.
    #[serde(default)]
    pub start: Option<u64>,
    #[serde(default)]
    pub end: Option<u64>,
    #[serde(default)]
    pub strand: Option<i8>,
}

#[derive(Deserialize)]
struct File {
    genes: Vec<Gene>,
}

pub fn genes() -> Vec<Gene> {
    serde_json::from_str::<File>(JSON)
        .expect("bundled genes.json is valid")
        .genes
}

pub fn gene(symbol: &str) -> Option<Gene> {
    genes()
        .into_iter()
        .find(|g| g.symbol.eq_ignore_ascii_case(symbol))
}

/// The first 10 genes in the file are the core set that ships with structures, cancer data and
/// drugs inside the app. The rest of the library works offline for sequences and notes; their
/// structures come from the structures content pack or a one-time download.
pub const CORE_GENES: usize = 10;

pub fn core_genes() -> Vec<Gene> {
    genes().into_iter().take(CORE_GENES).collect()
}
