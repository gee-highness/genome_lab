//! Cancer Lab data: how often each position of a gene is mutated in real tumours.
//! Source: cBioPortal public API, TCGA PanCancer Atlas studies (open-access summaries).
//! Credit: cBioPortal (Cerami et al. 2012; Gao et al. 2013) and the TCGA Research Network.
use crate::http::get_json;
use crate::DataError;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, HashSet};

const API: &str = "https://www.cbioportal.org/api";
pub const CBIO_CREDIT: &str =
    "cBioPortal (Cerami et al. 2012; Gao et al. 2013); TCGA PanCancer Atlas, TCGA Research Network";

#[derive(Debug, Clone, Serialize)]
pub struct CancerStudy {
    pub id: String,
    pub name: String,
    pub samples: u32,
}

#[derive(Deserialize)]
struct StudyRaw {
    #[serde(rename = "studyId")]
    study_id: String,
    name: String,
    #[serde(rename = "allSampleCount")]
    all_sample_count: Option<u32>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct MutationRow {
    #[serde(rename = "proteinChange")]
    pub protein_change: Option<String>,
    #[serde(rename = "proteinPosStart")]
    pub position: Option<i64>,
    #[serde(rename = "mutationType")]
    pub kind: Option<String>,
    #[serde(rename = "sampleId")]
    pub sample: String,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct PositionCount {
    pub position: u32,
    pub count: u32,
    /// Most common change at this position, e.g. "R175H".
    pub top_change: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct GeneSummary {
    pub gene: String,
    pub study: String,
    pub sequenced_samples: u32,
    pub mutated_samples: u32,
    pub mutations: u32,
    /// Mutation counts by type (missense, nonsense, frameshift...).
    pub by_type: BTreeMap<String, u32>,
    /// Every mutated position, ordered by position.
    pub positions: Vec<PositionCount>,
    pub credit: &'static str,
}

fn valid_id(s: &str) -> bool {
    (1..=60).contains(&s.len()) && s.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_')
}

/// The 32 TCGA PanCancer Atlas studies (one per cancer type).
pub fn cancer_studies() -> Result<Vec<CancerStudy>, DataError> {
    let raw: Vec<StudyRaw> = serde_json::from_str(&get_json(&format!(
        "{API}/studies?keyword=pan_can_atlas_2018&projection=SUMMARY"
    ))?)
    .map_err(|e| DataError::Parse(e.to_string()))?;
    Ok(raw
        .into_iter()
        .filter(|s| s.study_id.ends_with("_tcga_pan_can_atlas_2018"))
        .map(|s| CancerStudy {
            id: s.study_id,
            name: s.name.replace(" (TCGA, PanCancer Atlas)", ""),
            samples: s.all_sample_count.unwrap_or(0),
        })
        .collect())
}

/// Summarise rows from the mutations endpoint.
pub fn summarise(gene: &str, study: &str, sequenced: u32, rows: &[MutationRow]) -> GeneSummary {
    let mut by_type = BTreeMap::new();
    let mut at: BTreeMap<u32, BTreeMap<String, u32>> = BTreeMap::new();
    let mut samples = HashSet::new();
    for r in rows {
        samples.insert(r.sample.as_str());
        *by_type
            .entry(
                r.kind
                    .clone()
                    .unwrap_or_else(|| "Other".into())
                    .replace('_', " "),
            )
            .or_insert(0) += 1;
        if let (Some(p), Some(c)) = (r.position, r.protein_change.as_ref()) {
            if p > 0 {
                *at.entry(p as u32)
                    .or_default()
                    .entry(c.clone())
                    .or_insert(0) += 1;
            }
        }
    }
    let positions = at
        .into_iter()
        .map(|(position, changes)| {
            let count = changes.values().sum();
            let top_change = changes
                .iter()
                .max_by(|a, b| a.1.cmp(b.1).then(b.0.cmp(a.0)))
                .map(|(c, _)| c.clone())
                .unwrap_or_default();
            PositionCount {
                position,
                count,
                top_change,
            }
        })
        .collect();
    GeneSummary {
        gene: gene.to_string(),
        study: study.to_string(),
        sequenced_samples: sequenced,
        mutated_samples: samples.len() as u32,
        mutations: rows.len() as u32,
        by_type,
        positions,
        credit: CBIO_CREDIT,
    }
}

/// Mutations of a human gene (HGNC symbol) in one study.
pub fn gene_mutations(gene: &str, study: &str) -> Result<GeneSummary, DataError> {
    if !valid_id(gene) || !valid_id(study) {
        return Err(DataError::Parse("invalid gene or study".into()));
    }
    #[derive(Deserialize)]
    struct G {
        #[serde(rename = "entrezGeneId")]
        entrez: i64,
    }
    #[derive(Deserialize)]
    struct L {
        #[serde(rename = "sampleCount")]
        count: u32,
    }
    let g: G = serde_json::from_str(&get_json(&format!("{API}/genes/{gene}"))?)
        .map_err(|e| DataError::Parse(e.to_string()))?;
    let l: L = serde_json::from_str(&get_json(&format!("{API}/sample-lists/{study}_sequenced"))?)
        .map_err(|e| DataError::Parse(e.to_string()))?;
    let rows: Vec<MutationRow> = serde_json::from_str(&get_json(&format!(
        "{API}/molecular-profiles/{study}_mutations/mutations?sampleListId={study}_all&entrezGeneId={}&projection=SUMMARY",
        g.entrez
    ))?)
    .map_err(|e| DataError::Parse(e.to_string()))?;
    Ok(summarise(gene, study, l.count, &rows))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn summarises_real_tp53_breast_data() {
        let rows: Vec<MutationRow> =
            serde_json::from_str(include_str!("../tests/fixtures/cbio_tp53_brca.json")).unwrap();
        let s = summarise("TP53", "brca_tcga_pan_can_atlas_2018", 1066, &rows);
        assert_eq!(s.mutations as usize, rows.len());
        assert!(s.mutated_samples > 300 && s.mutated_samples <= s.mutations);
        let r175 = s.positions.iter().find(|p| p.position == 175).unwrap();
        assert!(
            r175.count >= 5,
            "R175 is a known breast hotspot: {}",
            r175.count
        );
        assert!(r175.top_change.starts_with("R175"));
        assert!(s
            .positions
            .windows(2)
            .all(|w| w[0].position < w[1].position));
    }

    #[test]
    fn rejects_bad_ids() {
        assert!(gene_mutations("TP53/../x", "brca").is_err());
    }

    #[test]
    #[ignore = "network"]
    fn live_kras_pancreas() {
        let s = gene_mutations("KRAS", "paad_tcga_pan_can_atlas_2018").unwrap();
        let g12 = s.positions.iter().find(|p| p.position == 12).unwrap();
        assert!(g12.count > 50);
        assert_eq!(cancer_studies().unwrap().len(), 32);
    }
}
