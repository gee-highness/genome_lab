use genome_core::factors::{self, Factor, UvLight};
use genome_core::EditedSequence;

#[test]
fn every_factor_is_reproducible_and_changes_something() {
    let seq = format!(
        "ACGTTCCAGCTTCG{}",
        "ACGTTCCAGCTTCAAAAAG".to_string() + "CAGCAGCAGCAGCAGCAG"
    )
    .repeat(100);
    for f in factors::all() {
        let run = |seed| {
            let mut s = EditedSequence::new(&seq).unwrap();
            let n = f.apply(&mut s, 0.2, seed);
            (n, s.materialize())
        };
        assert_eq!(run(7), run(7), "{} must be reproducible", f.id());
        // Chromothripsis is one rare event, checked at rate 1 in another test.
        if f.id() != "chromothripsis" {
            assert!(run(7).0 > 0, "{} changed nothing", f.id());
        }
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
fn thirty_two_cards_are_registered_with_unique_ids() {
    let all = factors::all();
    assert_eq!(all.len(), 32);
    let mut ids: Vec<_> = all.iter().map(|f| f.id()).collect();
    ids.sort_unstable();
    ids.dedup();
    assert_eq!(ids.len(), 32);
}

const TEST_SEQ: &str = "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCACTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAAGTGCTCGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACCTTTGCCACACTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCCTGGGCAACGTGCTGGTCTGTGTGCTGGCCCATCACTTTGGCAAAGAATTCACCCCACCAGTGCAGGCTGCCTATCAGAAAGTGGTGGCTGGTGTGGCTAATGCCCTGGCCCACAAGTATCACTAA";

#[test]
fn every_card_is_reproducible_inert_at_zero_and_keeps_valid_letters() {
    for f in factors::all() {
        let run = |rate, seed| {
            let mut s = EditedSequence::new(TEST_SEQ).unwrap();
            let n = f.apply(&mut s, rate, seed);
            (n, s.materialize())
        };
        let (n0, s0) = run(0.0, 7);
        assert_eq!(n0, 0, "{} changed something at rate 0", f.id());
        assert_eq!(s0, TEST_SEQ.as_bytes(), "{}", f.id());
        let (a, sa) = run(0.5, 42);
        let (b, sb) = run(0.5, 42);
        assert_eq!((a, &sa), (b, &sb), "{} is not reproducible", f.id());
        assert!(sa.iter().all(|c| b"ACGT".contains(c)), "{}", f.id());
        let (_, s1) = run(1.0, 3);
        assert_ne!(s1, TEST_SEQ.as_bytes(), "{} did nothing at rate 1", f.id());
        assert!(!f.summary().is_empty() && !f.name().is_empty());
    }
}

fn card(id: &str) -> Box<dyn genome_core::factors::Factor> {
    factors::all().into_iter().find(|f| f.id() == id).unwrap()
}

fn diffs(id: &str, rate: f64) -> Vec<(u8, u8)> {
    let mut s = EditedSequence::new(TEST_SEQ).unwrap();
    card(id).apply(&mut s, rate, 9);
    let out = s.materialize();
    assert_eq!(out.len(), TEST_SEQ.len(), "{id} must only substitute");
    TEST_SEQ.bytes().zip(out).filter(|(a, b)| a != b).collect()
}

#[test]
fn substitution_cards_make_only_their_own_changes() {
    assert!(diffs("hydroxylamine", 0.5)
        .iter()
        .all(|&d| d == (b'C', b'T')));
    assert!(diffs("oxidative-damage", 0.5)
        .iter()
        .all(|&d| d == (b'G', b'T') || d == (b'C', b'A')));
    assert!(diffs("aristolochic-acid", 0.5)
        .iter()
        .all(|&d| d == (b'A', b'T') || d == (b'T', b'A')));
    assert!(diffs("base-analog", 0.5)
        .iter()
        .all(|&d| d == (b'T', b'C') || d == (b'A', b'G')));
    assert!(diffs("platinum-chemo", 1.0)
        .iter()
        .all(|&d| d == (b'C', b'T')));
}

#[test]
fn apobec_only_hits_tcw() {
    let mut s = EditedSequence::new(TEST_SEQ).unwrap();
    card("apobec").apply(&mut s, 1.0, 1);
    let out = s.materialize();
    let r = TEST_SEQ.as_bytes();
    for i in 0..r.len() {
        if r[i] != out[i] {
            let ok = (r[i] == b'C' && r[i - 1] == b'T' && b"AT".contains(&r[i + 1]))
                || (r[i] == b'G' && r[i + 1] == b'A' && b"AT".contains(&r[i - 1]));
            assert!(ok, "unexpected APOBEC change at {i}");
        }
    }
}

#[test]
fn length_changing_cards_change_length() {
    for id in [
        "intercalator",
        "mmr-deficiency",
        "microhomology-deletion",
        "tandem-duplication",
        "viral-integration",
        "cut-and-repair",
    ] {
        let mut s = EditedSequence::new(TEST_SEQ).unwrap();
        card(id).apply(&mut s, 0.3, 5);
        assert_ne!(s.len(), TEST_SEQ.len(), "{id}");
    }
    let mut s = EditedSequence::new(TEST_SEQ).unwrap();
    card("tandem-duplication").apply(&mut s, 0.3, 5);
    assert!(s.len() > TEST_SEQ.len());
}
