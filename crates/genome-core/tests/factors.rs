use genome_core::factors::{self, Factor, UvLight};
use genome_core::EditedSequence;

#[test]
fn every_factor_is_reproducible_and_changes_something() {
    let seq = "ACGTTCCAGCTTC".repeat(200);
    for f in factors::all() {
        let run = |seed| {
            let mut s = EditedSequence::new(&seq).unwrap();
            let n = f.apply(&mut s, 0.2, seed);
            (n, s.materialize())
        };
        assert_eq!(run(7), run(7), "{} must be reproducible", f.id());
        assert!(run(7).0 > 0, "{} changed nothing", f.id());
        assert!(!f.summary().is_empty() && !f.name().is_empty());
    }
}

#[test]
fn factor_ids_are_unique() {
    let mut ids: Vec<_> = factors::all().iter().map(|f| f.id()).collect();
    ids.sort();
    let n = ids.len();
    ids.dedup();
    assert_eq!(ids.len(), n);
}

#[test]
fn uv_only_hits_c_next_to_c_or_t() {
    // The lone C between A and G is never eligible; the CC pair is.
    let mut s = EditedSequence::new("AGCGAACCAG").unwrap();
    let n = UvLight.apply(&mut s, 1.0, 1);
    assert_eq!(n, 2);
    assert_eq!(s.materialize(), b"AGCGAATTAG");
}

#[test]
fn zero_rate_changes_nothing() {
    for f in factors::all() {
        let mut s = EditedSequence::new("CCCCTTTT").unwrap();
        assert_eq!(f.apply(&mut s, 0.0, 3), 0);
        assert_eq!(s.materialize(), b"CCCCTTTT");
    }
}
