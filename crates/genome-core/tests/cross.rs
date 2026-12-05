use genome_core::cross::*;
use genome_core::stats::chi2_p;

#[test]
fn chi_square_matches_tables() {
    // scipy.stats.chi2.sf: (3.841, 1) = 0.05, (5.991, 2) = 0.05, (1.0, 1) = 0.3173
    assert!((chi2_p(3.841, 1.0) - 0.05).abs() < 1e-3);
    assert!((chi2_p(5.991, 2.0) - 0.05).abs() < 1e-3);
    assert!((chi2_p(1.0, 1.0) - 0.3173).abs() < 1e-3);
    assert!((chi2_p(20.0, 3.0) - 0.000170).abs() < 1e-5);
}

#[test]
fn heterozygote_cross_is_three_to_one() {
    let r = cross("height", "T t", "T t", 4000, 1).unwrap();
    assert_eq!(
        r.genotype_ratio,
        vec![("T T".into(), 1), ("T t".into(), 2), ("t t".into(), 1)]
    );
    let tall = r.outcomes.iter().find(|o| o.phenotype == "tall").unwrap();
    assert_eq!(tall.expected_fraction, 0.75);
    assert!((tall.observed as f64 / 4000.0 - 0.75).abs() < 0.03);
    assert!(r.p_value > 0.001);
}

#[test]
fn abo_codominance() {
    let r = cross("abo", "IA Io", "IB Io", 100, 2).unwrap();
    let names: Vec<_> = r
        .outcomes
        .iter()
        .map(|o| (o.phenotype.as_str(), o.expected_fraction))
        .collect();
    for g in ["group A", "group B", "group AB", "group O"] {
        assert!(names.contains(&(g, 0.25)), "{g}");
    }
}

#[test]
fn sex_linked_carrier_mother() {
    let r = cross("haemophilia", "XH Xh", "XH Y", 100, 3).unwrap();
    let f = |p: &str| {
        r.outcomes
            .iter()
            .find(|o| o.phenotype == p)
            .map(|o| o.expected_fraction)
    };
    assert_eq!(f("male, haemophilia"), Some(0.25));
    assert_eq!(f("female, haemophilia"), None);
    assert_eq!(f("female, normal clotting (carrier)"), Some(0.25));
    let s = cross("sex", "X X", "X Y", 100, 1).unwrap();
    assert_eq!(
        s.outcomes
            .iter()
            .map(|o| o.expected_fraction)
            .collect::<Vec<_>>(),
        vec![0.5, 0.5]
    );
}

#[test]
fn rejects_wrong_genotypes() {
    assert!(cross("height", "T Q", "T t", 10, 1).is_err());
    assert!(cross("haemophilia", "XH Y", "XH Y", 10, 1).is_err()); // mother cannot have Y
    assert!(cross("haemophilia", "XH Xh", "XH Xh", 10, 1).is_err()); // father needs Y
    assert!(cross("nope", "T t", "T t", 10, 1).is_err());
    assert!(cross("sickle", "HbS HbA", "HbA HbS", 10, 1).is_ok()); // any order
}
