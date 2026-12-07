use genome_data::evidence::{self, Pack};

#[test]
fn bundled_pack_verifies_and_has_refs() {
    let (p, info) = evidence::active();
    assert_eq!(info.origin, "bundled");
    let refs: serde_json::Value =
        serde_json::from_str(p.section("refs").expect("refs section")).unwrap();
    assert!(refs["refs"].as_array().unwrap().len() >= 40);
    // every lesson reference points at a real entry with a DOI or PubMed id
    let ids: Vec<&str> = refs["refs"]
        .as_array()
        .unwrap()
        .iter()
        .map(|r| r["pmid"].as_str().unwrap())
        .collect();
    assert_eq!(refs["lessons"].as_object().unwrap().len(), 21);
    for (lesson, list) in refs["lessons"].as_object().unwrap() {
        assert!(
            !list.as_array().unwrap().is_empty(),
            "{lesson} has no references"
        );
        for id in list.as_array().unwrap() {
            assert!(
                ids.contains(&id.as_str().unwrap()),
                "{lesson}: unknown {id}"
            );
        }
    }
    assert!(refs["attribution"].as_str().unwrap().contains("PubMed"));
}

#[test]
fn damaged_pack_is_rejected() {
    let (p, _) = evidence::active();
    let mut bad = p.clone();
    bad.sections[0].text.push(' ');
    let err = Pack::parse(&serde_json::to_string(&bad).unwrap()).unwrap_err();
    assert!(err.contains("checksum"), "{err}");
    let mut weird = p.clone();
    weird.sections[0].name = "../etc".into();
    assert!(Pack::parse(&serde_json::to_string(&weird).unwrap()).is_err());
    assert!(Pack::parse("{}").is_err());
}

#[test]
fn install_newer_wins_and_older_is_refused() {
    let dir = std::env::temp_dir().join(format!("gl-evidence-{}", std::process::id()));
    evidence::set_dir(Some(dir.clone()));
    let (p, _) = evidence::active();
    let mut newer = p.clone();
    newer.version = "2999.1.1".into();
    let info = evidence::install(&serde_json::to_string(&newer).unwrap()).unwrap();
    assert_eq!(info.origin, "installed");
    assert_eq!(evidence::active().1.version, "2999.1.1");
    let err = evidence::install(&serde_json::to_string(&p).unwrap()).unwrap_err();
    assert!(err.contains("older"), "{err}");
    evidence::set_dir(None);
    let _ = std::fs::remove_dir_all(dir);
}

#[test]
fn trials_section_is_complete_and_labelled() {
    let (p, _) = evidence::active();
    let t: serde_json::Value =
        serde_json::from_str(p.section("trials").expect("trials section")).unwrap();
    assert!(t["note"].as_str().unwrap().contains("not medical advice"));
    let conds = t["conditions"].as_array().unwrap();
    assert!(conds.len() >= 10);
    for c in conds {
        assert!(c["recruiting_total"].as_u64().is_some());
        for s in c["studies"].as_array().unwrap() {
            assert!(s["nct"].as_str().unwrap().starts_with("NCT"));
        }
    }
}
