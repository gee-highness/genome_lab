use std::fmt;
use std::time::Duration;

use serde::Deserialize;

const API: &str = "https://alphafold.ebi.ac.uk/api/prediction/";
const FILES_HOST: &str = "https://alphafold.ebi.ac.uk/files/";

#[derive(Debug)]
pub enum DataError {
    BadAccession(String),
    BadUrl(String),
    Network(String),
    NotFound(String),
    Parse(String),
}

impl fmt::Display for DataError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            DataError::BadAccession(a) => {
                write!(f, "{a:?} is not a UniProt accession (for example P68871)")
            }
            DataError::BadUrl(u) => write!(f, "refusing to download from {u}"),
            DataError::Network(e) => write!(f, "network problem: {e}"),
            DataError::NotFound(a) => write!(f, "no AlphaFold prediction for {a}"),
            DataError::Parse(e) => write!(f, "unexpected data: {e}"),
        }
    }
}

impl std::error::Error for DataError {}

/// The parts of an AlphaFold DB entry the app uses.
#[derive(Debug, Clone, Deserialize, PartialEq)]
pub struct Prediction {
    #[serde(rename = "uniprotAccession")]
    pub accession: String,
    pub gene: Option<String>,
    #[serde(rename = "uniprotDescription")]
    pub description: Option<String>,
    #[serde(rename = "organismScientificName")]
    pub organism: Option<String>,
    /// Mean pLDDT over the whole protein (0 to 100).
    #[serde(rename = "globalMetricValue")]
    pub mean_plddt: f64,
    pub sequence: String,
    #[serde(rename = "pdbUrl")]
    pub pdb_url: String,
    #[serde(rename = "cifUrl")]
    pub cif_url: String,
}

/// Uses the system certificate store (and SSL_CERT_FILE) and honours HTTPS_PROXY,
/// so it works behind school and corporate proxies.
pub(crate) fn agent() -> ureq::Agent {
    agent_with(Duration::from_secs(30))
}

fn agent_with(timeout: Duration) -> ureq::Agent {
    let mut b = ureq::AgentBuilder::new()
        .timeout(timeout)
        .user_agent("genome-lab");
    let env = ["HTTPS_PROXY", "https_proxy", "ALL_PROXY", "all_proxy"]
        .iter()
        .find_map(|k| std::env::var(k).ok().filter(|v| !v.is_empty()));
    if let Some(p) = env.and_then(|u| ureq::Proxy::new(u).ok()) {
        b = b.proxy(p);
    }
    b.build()
}

/// UniProt accessions are 6 to 10 letters and digits. Checked before building a URL.
fn valid_accession(a: &str) -> bool {
    (6..=10).contains(&a.len()) && a.bytes().all(|b| b.is_ascii_alphanumeric())
}

pub fn fetch_prediction(accession: &str) -> Result<Prediction, DataError> {
    if !valid_accession(accession) {
        return Err(DataError::BadAccession(accession.to_string()));
    }
    let resp = match agent().get(&format!("{API}{accession}")).call() {
        Ok(r) => r,
        Err(ureq::Error::Status(404, _)) => return Err(DataError::NotFound(accession.to_string())),
        Err(e) => return Err(DataError::Network(e.to_string())),
    };
    let body = resp
        .into_string()
        .map_err(|e| DataError::Network(e.to_string()))?;
    let mut list: Vec<Prediction> =
        serde_json::from_str(&body).map_err(|e| DataError::Parse(e.to_string()))?;
    if list.is_empty() {
        return Err(DataError::NotFound(accession.to_string()));
    }
    Ok(list.remove(0))
}

/// Download a structure file. Only AlphaFold DB file URLs are allowed.
pub fn fetch_pdb(url: &str) -> Result<String, DataError> {
    if !url.starts_with(FILES_HOST) || url.contains("..") {
        return Err(DataError::BadUrl(url.to_string()));
    }
    agent()
        .get(url)
        .call()
        .map_err(|e| DataError::Network(e.to_string()))?
        .into_string()
        .map_err(|e| DataError::Network(e.to_string()))
}

/// Per-residue pLDDT from a PDB file. AlphaFold stores it in the B-factor column of each CA atom.
pub fn parse_plddt(pdb: &str) -> Vec<(u32, f32)> {
    pdb.lines()
        .filter(|l| l.starts_with("ATOM") && l.len() >= 66 && l.get(12..16) == Some(" CA "))
        .filter_map(|l| {
            let res = l.get(22..26)?.trim().parse().ok()?;
            let b = l.get(60..66)?.trim().parse().ok()?;
            Some((res, b))
        })
        .collect()
}

/// AlphaFold's own confidence bands.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Band {
    VeryHigh,
    Confident,
    Low,
    VeryLow,
}

pub fn confidence_band(plddt: f32) -> Band {
    match plddt {
        p if p > 90.0 => Band::VeryHigh,
        p if p > 70.0 => Band::Confident,
        p if p > 50.0 => Band::Low,
        _ => Band::VeryLow,
    }
}

/// Does the protein translated from the user's DNA match the AlphaFold entry?
pub fn sequence_matches(translated: &str, prediction: &Prediction) -> bool {
    translated == prediction.sequence
        || prediction.sequence.starts_with(translated) && !translated.is_empty()
}

const ESM_URL: &str = "https://api.esmatlas.com/foldSequence/v1/pdb/";
/// The public ESMFold service accepts up to this many residues.
pub const ESMFOLD_MAX: usize = 400;

/// Predict a structure for an arbitrary protein with ESMFold (Meta, public ESM Atlas API).
/// Only the amino-acid sequence is sent. The result is an approximate prediction: the
/// B-factor column holds per-residue confidence on a 0 to 1 scale, converted here to 0 to 100.
pub fn fold_sequence(seq: &str) -> Result<String, DataError> {
    let seq = seq.trim().to_ascii_uppercase();
    if seq.len() < 16
        || seq.len() > ESMFOLD_MAX
        || !seq.bytes().all(|b| b"ACDEFGHIKLMNPQRSTVWY".contains(&b))
    {
        return Err(DataError::Parse(format!(
            "ESMFold needs 16 to {ESMFOLD_MAX} standard amino acids"
        )));
    }
    let pdb = agent_with(Duration::from_secs(120))
        .post(ESM_URL)
        .send_string(&seq)
        .map_err(|e| DataError::Network(e.to_string()))?
        .into_string()
        .map_err(|e| DataError::Network(e.to_string()))?;
    Ok(scale_confidence(&pdb))
}

/// ESMFold writes pLDDT as 0 to 1; AlphaFold style is 0 to 100.
fn scale_confidence(pdb: &str) -> String {
    let max = pdb
        .lines()
        .filter(|l| l.starts_with("ATOM") && l.len() >= 66)
        .filter_map(|l| l.get(60..66)?.trim().parse::<f32>().ok())
        .fold(0.0f32, f32::max);
    if max > 1.5 {
        return pdb.to_string();
    }
    pdb.lines()
        .map(|l| {
            if l.starts_with("ATOM") && l.len() >= 66 {
                if let Some(v) = l.get(60..66).and_then(|x| x.trim().parse::<f32>().ok()) {
                    return format!("{}{:6.2}{}", &l[..60], v * 100.0, &l[66..]);
                }
            }
            l.to_string()
        })
        .collect::<Vec<_>>()
        .join("\n")
}

#[cfg(test)]
mod fold_tests {
    use super::*;
    #[test]
    fn rejects_bad_sequences() {
        assert!(fold_sequence("MK").is_err());
        assert!(fold_sequence(&"M".repeat(401)).is_err());
        assert!(fold_sequence("MVHLTPVEKSAVTALXGKV").is_err());
    }
    #[test]
    fn scales_unit_confidence() {
        let l = format!(
            "ATOM  {:>5} {:<4} ALA A{:>4}    {:8.3}{:8.3}{:8.3}{:6.2}{:6.2}",
            1, " CA ", 1, 0.0, 0.0, 0.0, 1.0, 0.85
        );
        let out = scale_confidence(&l);
        assert_eq!(parse_plddt(&out), vec![(1, 85.0)]);
    }
}
