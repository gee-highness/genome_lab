use genome_core::{classify_substitution, translate, Effect};
use genome_data::{gene, genes};

#[test]
fn every_bundled_cds_translates_to_its_uniprot_protein() {
    let all = genes();
    assert!(all.len() >= 10);
    for g in &all {
        assert_eq!(translate(g.cds.as_bytes()), g.protein, "{}", g.symbol);
        assert!(g.cds.bytes().all(|b| b"ACGT".contains(&b)), "{}", g.symbol);
        assert_eq!(g.assembly, "GRCh38");
    }
}

#[test]
fn real_hbb_has_the_sickle_cell_site() {
    let g = gene("hbb").unwrap();
    assert_eq!(g.uniprot, "P68871");
    assert_eq!(g.chromosome, "11");
    // Codon 7 counting the start Met (E6V in the older numbering): GAG -> GTG.
    assert_eq!(
        classify_substitution(g.cds.as_bytes(), 19, b'T'),
        Effect::Missense {
            from: 'E',
            to: 'V',
            codon: 7
        }
    );
}

#[test]
fn unknown_gene_is_none() {
    assert!(gene("NOPE").is_none());
}
