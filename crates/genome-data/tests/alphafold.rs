use genome_data::*;

// Two CA lines in real PDB column layout (residue 6 and 7 of an HBB-like chain).
const PDB: &str = "\
ATOM     41  N   THR A   6      11.000  12.000  13.000  1.00 97.50           N
ATOM     42  CA  THR A   6      11.500  12.500  13.500  1.00 97.50           C
ATOM     49  CA  GLU A   7      14.100  15.100  16.100  1.00 42.25           C
HETATM   99  CA  CA  A 900       1.000   1.000   1.000  1.00 99.00          CA
";

#[test]
fn reads_plddt_from_ca_atoms_only() {
    assert_eq!(parse_plddt(PDB), vec![(6, 97.5), (7, 42.25)]);
}

#[test]
fn bands_follow_alphafold_thresholds() {
    assert_eq!(confidence_band(97.5), Band::VeryHigh);
    assert_eq!(confidence_band(80.0), Band::Confident);
    assert_eq!(confidence_band(60.0), Band::Low);
    assert_eq!(confidence_band(42.25), Band::VeryLow);
}

#[test]
fn rejects_unsafe_input_before_any_network_call() {
    assert!(matches!(
        fetch_prediction("../etc"),
        Err(DataError::BadAccession(_))
    ));
    assert!(matches!(
        fetch_prediction("P6"),
        Err(DataError::BadAccession(_))
    ));
    assert!(matches!(
        fetch_pdb("https://evil.example/x.pdb"),
        Err(DataError::BadUrl(_))
    ));
    assert!(matches!(
        fetch_pdb("https://alphafold.ebi.ac.uk/files/../x"),
        Err(DataError::BadUrl(_))
    ));
}

/// Live check against AlphaFold DB. Run with: cargo test -p genome-data -- --ignored
#[test]
#[ignore]
fn live_hbb_lookup() {
    let p = fetch_prediction("P68871").unwrap();
    assert_eq!(p.gene.as_deref(), Some("HBB"));
    assert!(p.sequence.starts_with("MVHLTPEEKSA"));
    let plddt = parse_plddt(&fetch_pdb(&p.pdb_url).unwrap());
    assert_eq!(plddt.len(), p.sequence.len());
    assert!(sequence_matches("MVHLTPEEKSA", &p));
}
