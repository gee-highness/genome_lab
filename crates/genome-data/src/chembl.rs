//! Drug Discovery Lab (education): approved and trial drugs known to act on a protein.
//! Source: ChEMBL (EMBL-EBI), CC BY-SA 3.0. Names, mechanism and phase only:
//! no structures, no synthesis information.
use crate::http::get_json;
use crate::DataError;
use serde::{Deserialize, Serialize};

const API: &str = "https://www.ebi.ac.uk/chembl/api/data";
pub const CHEMBL_CREDIT: &str = "ChEMBL (EMBL-EBI), CC BY-SA 3.0";

#[derive(Debug, Clone, Serialize)]
pub struct KnownDrug {
    pub chembl_id: String,
    pub name: String,
    pub mechanism: String,
    pub action: String,
    /// 4 = approved, 3/2/1 = clinical trial phase, 0.5 = early phase.
    pub max_phase: f32,
    pub first_approval: Option<u32>,
}

#[derive(Deserialize)]
struct Targets {
    targets: Vec<Target>,
}
#[derive(Deserialize)]
struct Target {
    target_chembl_id: String,
    pref_name: String,
}
#[derive(Deserialize)]
pub(crate) struct Mechs {
    pub(crate) mechanisms: Vec<Mech>,
}
#[derive(Deserialize)]
pub(crate) struct Mech {
    molecule_chembl_id: String,
    mechanism_of_action: Option<String>,
    action_type: Option<String>,
    max_phase: Option<f32>,
}
#[derive(Deserialize)]
pub(crate) struct Mols {
    pub(crate) molecules: Vec<Mol>,
}
#[derive(Deserialize)]
pub(crate) struct Mol {
    molecule_chembl_id: String,
    pref_name: Option<String>,
    max_phase: Option<String>,
    first_approval: Option<u32>,
}

fn valid_accession(a: &str) -> bool {
    (6..=10).contains(&a.len()) && a.bytes().all(|b| b.is_ascii_alphanumeric())
}

pub(crate) fn join(mechs: Mechs, mols: Mols) -> Vec<KnownDrug> {
    let mut out: Vec<KnownDrug> = Vec::new();
    for m in mechs.mechanisms {
        if out.iter().any(|d| d.chembl_id == m.molecule_chembl_id) {
            continue;
        }
        let mol = mols
            .molecules
            .iter()
            .find(|x| x.molecule_chembl_id == m.molecule_chembl_id);
        let phase = mol
            .and_then(|x| x.max_phase.as_deref())
            .and_then(|p| p.parse().ok())
            .or(m.max_phase)
            .unwrap_or(0.0);
        out.push(KnownDrug {
            name: mol
                .and_then(|x| x.pref_name.clone())
                .unwrap_or_else(|| m.molecule_chembl_id.clone()),
            chembl_id: m.molecule_chembl_id,
            mechanism: m.mechanism_of_action.unwrap_or_default(),
            action: m.action_type.unwrap_or_default().to_lowercase(),
            max_phase: phase,
            first_approval: mol.and_then(|x| x.first_approval),
        });
    }
    out.sort_by(|a, b| {
        b.max_phase
            .total_cmp(&a.max_phase)
            .then(a.name.cmp(&b.name))
    });
    out
}

/// Known drugs acting on the human protein with this UniProt accession.
/// Returns the ChEMBL target name and the drugs (best-studied first).
pub fn known_drugs(accession: &str) -> Result<(String, Vec<KnownDrug>), DataError> {
    if !valid_accession(accession) {
        return Err(DataError::BadAccession(accession.to_string()));
    }
    let t: Targets = serde_json::from_str(&get_json(&format!(
        "{API}/target.json?target_components__accession={accession}&target_type=SINGLE%20PROTEIN&organism=Homo%20sapiens"
    ))?)
    .map_err(|e| DataError::Parse(e.to_string()))?;
    let Some(target) = t.targets.into_iter().next() else {
        return Ok((String::new(), vec![]));
    };
    let mechs: Mechs = serde_json::from_str(&get_json(&format!(
        "{API}/mechanism.json?target_chembl_id={}&limit=100",
        target.target_chembl_id
    ))?)
    .map_err(|e| DataError::Parse(e.to_string()))?;
    if mechs.mechanisms.is_empty() {
        return Ok((target.pref_name, vec![]));
    }
    let ids: Vec<&str> = mechs
        .mechanisms
        .iter()
        .map(|m| m.molecule_chembl_id.as_str())
        .collect();
    let mols: Mols = serde_json::from_str(&get_json(&format!(
        "{API}/molecule.json?molecule_chembl_id__in={}&only=molecule_chembl_id,pref_name,max_phase,first_approval&limit=100",
        ids.join(",")
    ))?)
    .map_err(|e| DataError::Parse(e.to_string()))?;
    Ok((target.pref_name, join(mechs, mols)))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn joins_real_chembl_responses() {
        let mechs: Mechs =
            serde_json::from_str(include_str!("../tests/fixtures/chembl_mech_egfr.json")).unwrap();
        let mols: Mols =
            serde_json::from_str(include_str!("../tests/fixtures/chembl_mol.json")).unwrap();
        let d = join(mechs, mols);
        let g = d.iter().find(|x| x.chembl_id == "CHEMBL939").unwrap();
        assert_eq!(g.name, "GEFITINIB");
        assert_eq!(g.first_approval, Some(2003));
        assert_eq!(g.action, "inhibitor");
        assert!((g.max_phase - 4.0).abs() < 1e-6);
    }

    #[test]
    #[ignore = "network"]
    fn live_egfr() {
        let (name, d) = known_drugs("P00533").unwrap();
        assert!(name.contains("Epidermal growth factor receptor"));
        assert!(d.iter().any(|x| x.name == "GEFITINIB"));
        assert!(
            d.iter().any(|x| x.name.contains("ERLOTINIB")),
            "{:?}",
            d.iter().map(|x| &x.name).collect::<Vec<_>>()
        );
    }
}
