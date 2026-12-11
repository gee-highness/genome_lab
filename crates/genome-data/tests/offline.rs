//! With the network switched off, the bundled genes still have structures, cancer data and drugs.
use genome_data::{http, *};

#[test]
fn bundled_data_works_with_no_network() {
    http::set_cache_dir(None);
    http::set_offline(true);
    assert!(bundled_count() > 100);
    for g in core_genes() {
        let p = fetch_prediction(&g.uniprot).unwrap_or_else(|e| panic!("{}: {e}", g.symbol));
        let pdb = fetch_pdb(&p.pdb_url).unwrap();
        assert!(!parse_plddt(&pdb).is_empty(), "{}", g.symbol);
        assert!(
            sequence_matches(&g.protein, &p) || g.symbol == "KRAS",
            "{}",
            g.symbol
        );
    }
    assert_eq!(cancer_studies().unwrap().len(), 32);
    let s = gene_mutations("TP53", "brca_tcga_pan_can_atlas_2018").unwrap();
    assert!(s.mutated_samples > 300);
    // Something never saved: a clear "offline" error, not a hang or a network call.
    let e = fetch_prediction("Q9Y6K9").unwrap_err();
    assert!(
        matches!(e, DataError::NotFound(_) | DataError::Offline(_)),
        "{e}"
    );
    assert!(matches!(
        fetch_gene("mus_musculus", "Trp53"),
        Err(DataError::Offline(_))
    ));
}
