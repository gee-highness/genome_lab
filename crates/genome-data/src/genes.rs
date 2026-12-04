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
