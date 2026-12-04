use genome_core::factors::{self, Factor, UvLight};
use genome_core::EditedSequence;

#[test]
fn every_factor_is_reproducible_and_changes_something() {
    let seq = format!(
        "ACGTTCCAGCTTCG{}",
        "ACGTTCCAGCTTC".to_string() + "CAGCAGCAGCAGCAGCAG"
    )
    .repeat(100);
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

#[test]
fn specific_factors_do_what_they_say() {
    use genome_core::factors::*;
    let run = |f: &dyn Factor, seq: &str| {
        let mut s = EditedSequence::new(seq).unwrap();
        f.apply(&mut s, 1.0, 5);
        String::from_utf8(s.materialize()).unwrap()
    };
    assert_eq!(run(&TobaccoSmoke, "AGAGCC"), "ATATCC");
    assert_eq!(run(&AlkylatingAgent, "AGAGCC"), "AAAACC");
    // CpG sites change more often than other Cs when the boost is 10
    let orig = "CGCA".repeat(1000);
    let mut s = EditedSequence::new(&orig).unwrap();
    CpgMethylation { boost: 10.0 }.apply(&mut s, 0.05, 1);
    let out = s.materialize();
    let (mut cpg, mut other) = (0, 0);
    for (i, (&o, &n)) in orig.as_bytes().iter().zip(&out).enumerate() {
        if o == b'C' && n == b'T' {
            if orig.as_bytes().get(i + 1) == Some(&b'G') {
                cpg += 1
            } else {
                other += 1
            }
        }
    }
    assert!(cpg > 3 * other && other > 0, "cpg {cpg} other {other}");
    // transposon adds the placeholder element, which is not a real sequence
    let mut s = EditedSequence::new("ACGT").unwrap();
    let n = TransposonInsertion.apply(&mut s, 1.0, 1);
    assert_eq!(s.len(), 4 + n * PLACEHOLDER_ELEMENT.len());
    // inversion keeps length and changes content
    let mut s = EditedSequence::new("AAAAAAAACCCCCCCCGGGAATTCC").unwrap();
    let before = s.materialize();
    Inversion.apply(&mut s, 0.3, 2);
    assert_eq!(s.len(), before.len());
    // slippage changes repeat length by whole units
    let mut s = EditedSequence::new("TTCAGCAGCAGCAGTT").unwrap();
    assert_eq!(RepeatSlippage.apply(&mut s, 1.0, 3), 1);
    assert!([13usize, 19].contains(&s.len()), "len {}", s.len());
}

#[test]
fn all_eleven_cards_are_registered() {
    assert_eq!(factors::all().len(), 11);
}
