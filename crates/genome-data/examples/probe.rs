fn main() {
    let a: Vec<String> = std::env::args().collect();
    match genome_data::fetch_gene(&a[1], &a[2]) {
        Ok(g) => println!(
            "{} {} cds={} protein={} {}",
            g.symbol,
            g.uniprot,
            g.cds.len(),
            g.protein.len(),
            &g.protein[..20.min(g.protein.len())]
        ),
        Err(e) => println!("ERR {e}"),
    }
}
