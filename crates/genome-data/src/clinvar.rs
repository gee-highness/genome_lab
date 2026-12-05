//! Variant-to-Fix: what ClinVar (NCBI) records about a protein change. Public domain data.
//! Reports the classification as recorded; this is not medical advice.
use crate::http::get_json;
use crate::DataError;
use serde::Serialize;

const EUTILS: &str = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
pub const CLINVAR_CREDIT: &str = "ClinVar, National Center for Biotechnology Information (NCBI)";

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct ClinVarRecord {
    pub id: String,
    pub title: String,
    pub germline: String,
    pub review_status: String,
    pub oncogenicity: String,
    pub url: String,
    /// Empty normally. Set when the record was found under the older numbering that does not count the first Met.
    pub note: String,
}

const AA3: [(char, &str); 21] = [
    ('A', "Ala"),
    ('R', "Arg"),
    ('N', "Asn"),
    ('D', "Asp"),
    ('C', "Cys"),
    ('Q', "Gln"),
    ('E', "Glu"),
    ('G', "Gly"),
    ('H', "His"),
    ('I', "Ile"),
    ('L', "Leu"),
    ('K', "Lys"),
    ('M', "Met"),
    ('F', "Phe"),
    ('P', "Pro"),
    ('S', "Ser"),
    ('T', "Thr"),
    ('W', "Trp"),
    ('Y', "Tyr"),
    ('V', "Val"),
    ('*', "Ter"),
];

fn three(c: char) -> Option<&'static str> {
    AA3.iter()
        .find(|x| x.0 == c.to_ascii_uppercase())
        .map(|x| x.1)
}

/// HGVS protein notation, e.g. ('R', 175, 'H') -> "p.Arg175His".
pub fn hgvs_protein(from: char, pos: u32, to: char) -> Option<String> {
    Some(format!("p.{}{pos}{}", three(from)?, three(to)?))
}

pub(crate) fn parse_summary(json: &str, wanted: &str) -> Vec<ClinVarRecord> {
    let v: serde_json::Value = match serde_json::from_str(json) {
        Ok(v) => v,
        Err(_) => return vec![],
    };
    let Some(result) = v.get("result") else {
        return vec![];
    };
    let ids: Vec<String> = result
        .get("uids")
        .and_then(|u| u.as_array())
        .map(|a| {
            a.iter()
                .filter_map(|x| x.as_str().map(String::from))
                .collect()
        })
        .unwrap_or_default();
    let s = |r: &serde_json::Value, a: &str, b: &str| {
        r.get(a)
            .and_then(|x| x.get(b))
            .and_then(|x| x.as_str())
            .unwrap_or("")
            .to_string()
    };
    ids.iter()
        .filter_map(|id| {
            let r = result.get(id)?;
            let title = r.get("title")?.as_str()?.to_string();
            if !title.ends_with(&format!("({wanted})")) {
                return None;
            }
            Some(ClinVarRecord {
                note: String::new(),
                id: id.clone(),
                germline: s(r, "germline_classification", "description"),
                review_status: s(r, "germline_classification", "review_status"),
                oncogenicity: s(r, "oncogenicity_classification", "description"),
                url: format!("https://www.ncbi.nlm.nih.gov/clinvar/variation/{id}/"),
                title,
            })
        })
        .collect()
}

/// ClinVar records for a single amino-acid change in a human gene (Met = 1 numbering).
pub fn lookup(gene: &str, from: char, pos: u32, to: char) -> Result<Vec<ClinVarRecord>, DataError> {
    let found = lookup_exact(gene, from, pos, to)?;
    if found.is_empty() && pos > 1 {
        // Some classic variants (sickle cell, HBB) are recorded without counting the start Met.
        let mut legacy = lookup_exact(gene, from, pos - 1, to)?;
        for r in &mut legacy {
            r.note = format!(
                "Recorded as position {} in the older numbering that does not count the first Met (your position {pos}).",
                pos - 1
            );
        }
        return Ok(legacy);
    }
    Ok(found)
}

fn lookup_exact(
    gene: &str,
    from: char,
    pos: u32,
    to: char,
) -> Result<Vec<ClinVarRecord>, DataError> {
    if gene.is_empty()
        || gene.len() > 20
        || !gene.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
    {
        return Err(DataError::Parse("invalid gene symbol".into()));
    }
    let wanted =
        hgvs_protein(from, pos, to).ok_or_else(|| DataError::Parse("invalid amino acid".into()))?;
    let term = format!("{gene}[gene] AND \"{wanted}\"[variant name]")
        .replace(' ', "%20")
        .replace('"', "%22")
        .replace('[', "%5B")
        .replace(']', "%5D");
    let search: serde_json::Value = serde_json::from_str(&get_json(&format!(
        "{EUTILS}/esearch.fcgi?db=clinvar&retmode=json&retmax=20&tool=genome-lab&term={term}"
    ))?)
    .map_err(|e| DataError::Parse(e.to_string()))?;
    let ids: Vec<&str> = search["esearchresult"]["idlist"]
        .as_array()
        .map(|a| a.iter().filter_map(|x| x.as_str()).collect())
        .unwrap_or_default();
    if ids.is_empty() {
        return Ok(vec![]);
    }
    let summary = get_json(&format!(
        "{EUTILS}/esummary.fcgi?db=clinvar&retmode=json&tool=genome-lab&id={}",
        ids.join(",")
    ))?;
    Ok(parse_summary(&summary, &wanted))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hgvs_names() {
        assert_eq!(hgvs_protein('R', 175, 'H').unwrap(), "p.Arg175His");
        assert_eq!(hgvs_protein('E', 7, 'V').unwrap(), "p.Glu7Val");
        assert_eq!(hgvs_protein('Q', 4, '*').unwrap(), "p.Gln4Ter");
        assert!(hgvs_protein('B', 1, 'A').is_none());
    }

    #[test]
    fn parses_real_clinvar_summary() {
        let r = parse_summary(
            include_str!("../tests/fixtures/clinvar_tp53_r175h.json"),
            "p.Arg175His",
        );
        assert_eq!(r.len(), 1);
        assert_eq!(r[0].germline, "Pathogenic");
        assert!(r[0].review_status.contains("expert panel"));
        assert!(parse_summary(
            include_str!("../tests/fixtures/clinvar_tp53_r175h.json"),
            "p.Arg175Cys"
        )
        .is_empty());
    }

    #[test]
    #[ignore = "network"]
    fn live_sickle_cell() {
        let r = lookup("HBB", 'E', 7, 'V').unwrap();
        assert!(r.iter().any(|x| x.germline.contains("Pathogenic")), "{r:?}");
    }
}
