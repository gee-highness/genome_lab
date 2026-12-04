use genome_core::*;

// Start of the human beta-globin (HBB) coding sequence, used here as a small sample.
// Codon 7 counting the start Met is GAG (Glu); the classic sickle-cell change is A->T in its middle base.
const HBB_START: &str = "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC";

#[test]
fn translates_hbb_start() {
    let s = EditedSequence::new(HBB_START).unwrap();
    assert_eq!(translate(&s.materialize()), "MVHLTPEEKSA");
}

#[test]
fn sickle_cell_style_change_is_missense_glu_to_val() {
    let s = EditedSequence::new(HBB_START).unwrap();
    assert_eq!(
        classify_substitution(&s.materialize(), 19, b'T'),
        Effect::Missense {
            from: 'E',
            to: 'V',
            codon: 7
        }
    );
}

#[test]
fn synonymous_and_nonsense() {
    let cds = HBB_START.as_bytes();
    assert_eq!(classify_substitution(cds, 8, b'T'), Effect::Synonymous); // CAC -> CAT, His stays His
    assert_eq!(
        classify_substitution(cds, 18, b'T'),
        Effect::Nonsense { codon: 7 }
    ); // GAG->TAG
}

#[test]
fn edits_apply_and_undo() {
    let mut s = EditedSequence::new("ACGT").unwrap();
    s.apply(Edit::Substitute { pos: 1, base: b'T' }).unwrap();
    s.apply(Edit::Insert {
        pos: 4,
        bases: b"GG".to_vec(),
    })
    .unwrap();
    s.apply(Edit::Delete { pos: 0, len: 1 }).unwrap();
    assert_eq!(s.materialize(), b"TGTGG");
    s.undo();
    s.undo();
    s.undo();
    assert_eq!(s.materialize(), b"ACGT");
    assert!(s.undo().is_none());
}

#[test]
fn rejects_bad_edits() {
    let mut s = EditedSequence::new("ACGT").unwrap();
    assert!(EditedSequence::new("ACGN").is_err());
    assert_eq!(
        s.apply(Edit::Substitute { pos: 4, base: b'A' }),
        Err(EditError::OutOfRange { pos: 4, len: 4 })
    );
    assert_eq!(
        s.apply(Edit::Substitute { pos: 0, base: b'x' }),
        Err(EditError::InvalidBase(b'x'))
    );
    assert!(s.apply(Edit::Delete { pos: 3, len: 2 }).is_err());
}

#[test]
fn random_mutation_is_reproducible() {
    let seq = "ACGT".repeat(500);
    let run = |seed| {
        let mut s = EditedSequence::new(&seq).unwrap();
        let n = s.mutate_random(0.01, seed);
        (n, s.materialize())
    };
    assert_eq!(run(42), run(42));
    assert_ne!(run(42).1, run(43).1);
    let (n, out) = run(42);
    assert!(n > 0 && out != seq.as_bytes());
}
