//! Builds the offline snapshot: fetches public data once into a staging folder, then writes
//! gzip files to data/offline/ and the table src/offline_table.rs.
//! Run: cargo run -p genome-data --example bundle --release (needs internet)
use genome_data::{http, *};
use std::{fs, io::Write, path::Path};

fn main() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"));
    let stage = &root.join("../../target/offline-stage");
    let reuse = std::env::var("BUNDLE_REUSE").is_ok();
    if !reuse {
        let _ = fs::remove_dir_all(stage);
    }
    http::set_cache_dir(Some(stage.to_path_buf()));
    if !reuse {
        let g = core_genes();
        for x in &g {
            match fetch_prediction(&x.uniprot).and_then(|p| fetch_pdb(&p.pdb_url).map(|_| ())) {
                Ok(()) => println!("structure {}", x.symbol),
                Err(e) => println!("structure {} FAILED {e}", x.symbol),
            }
            if let Err(e) = known_drugs(&x.uniprot) {
                println!("drugs {} none ({e})", x.symbol);
            }
        }
        let studies = cancer_studies().expect("studies");
        for gene in ["TP53", "KRAS", "PTEN", "BRCA1"] {
            for s in &studies {
                if let Err(e) = gene_mutations(gene, &s.id) {
                    println!("cbio {gene} {} FAILED {e}", s.id);
                }
            }
            println!("cancer {gene}");
        }
        for h in HOTSPOTS {
            let _ = clinvar_lookup(h.gene, h.from, h.position as u32, h.to);
        }
        let _ = clinvar_lookup("HBB", 'E', 6, 'V');
    }
    // Species-tree lab: the same protein across every listed species.
    for sym in ["CYCS", "TP53", "INS", "MB", "HBB"] {
        let ok = SPECIES
            .iter()
            .filter(|(sp, _)| fetch_gene(sp, sym).is_ok())
            .count();
        println!("tree {sym}: {ok}/{} species", SPECIES.len());
    }
    let out = &root.join("data/offline");
    let _ = fs::remove_dir_all(out);
    fs::create_dir_all(out).unwrap();
    let mut table = String::from("pub static BUNDLED: &[(&str, &[u8])] = &[\n");
    let mut total = 0u64;
    let mut files: Vec<_> = fs::read_dir(stage).unwrap().flatten().collect();
    files.sort_by_key(|e| e.file_name());
    for e in files {
        let name = e.file_name().to_string_lossy().to_string();
        let Some(key) = name.strip_suffix(".txt") else {
            continue;
        };
        let body = fs::read(e.path()).unwrap();
        let mut enc = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::best());
        enc.write_all(&body).unwrap();
        let gz = enc.finish().unwrap();
        total += gz.len() as u64;
        fs::write(out.join(format!("{key}.gz")), &gz).unwrap();
        table += &format!("    (\"{key}\", include_bytes!(\"../data/offline/{key}.gz\")),\n");
    }
    table += "];\n";
    fs::write(root.join("src/offline_table.rs"), table).unwrap();
    println!("bundled {} bytes (gzip)", total);
}
