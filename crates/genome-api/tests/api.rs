use genome_api::handle;
use serde_json::Value;

fn call(req: &str) -> Value {
    serde_json::from_str(&handle(req)).unwrap()
}

#[test]
fn lists_all_factors() {
    let v = call(r#"{"op":"factors"}"#);
    assert_eq!(v["ok"].as_array().unwrap().len(), 32);
}

#[test]
fn mutate_one_reports_missense() {
    let v = call(
        r#"{"op":"mutate_one","cds":"ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC","pos":19,"base":"T"}"#,
    );
    assert_eq!(v["ok"]["kind"], "Missense");
    assert_eq!(v["ok"]["from"], "E");
    assert_eq!(v["ok"]["to"], "V");
    assert_eq!(v["ok"]["residue"], 7);
}

#[test]
fn run_factor_is_reproducible_and_validated() {
    let req = r#"{"op":"run_factor","cds":"ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC","factor":"tobacco-smoke","rate":0.5,"seed":3}"#;
    assert_eq!(call(req), call(req));
    assert!(
        call(r#"{"op":"run_factor","cds":"ATG","factor":"nope","rate":0.1,"seed":1}"#)["error"]
            .is_string()
    );
    assert!(
        call(r#"{"op":"run_factor","cds":"ATG","factor":"uv-light","rate":2,"seed":1}"#)["error"]
            .is_string()
    );
}

#[test]
fn evolve_single_and_summary() {
    let one = call(r#"{"op":"evolve","n":50,"p0":0.5,"s":0.2,"gens":300,"seed":2}"#);
    assert!(one["ok"]["frequencies"].as_array().unwrap().len() > 1);
    let many = call(r#"{"op":"evolve","n":50,"p0":0.5,"s":0.2,"gens":300,"seed":2,"reps":40}"#);
    assert_eq!(many["ok"]["replicates"], 40);
}

#[test]
fn bad_requests_give_errors_not_panics() {
    assert!(call("not json")["error"].is_string());
    assert!(call(r#"{"op":"unknown"}"#)["error"].is_string());
    assert!(call(r#"{"op":"evolve","n":0}"#)["error"].is_string());
    assert!(call(r#"{"op":"mutate_one","cds":"ATGX","pos":0,"base":"A"}"#)["error"].is_string());
}

#[test]
fn population_and_experiment_ops_work() {
    let v = call(
        r#"{"op":"population","size_per_area":100,"areas":1,"loci":2,"initial_freq":0.2,"selection":[[0.1,0.0]],"recombination":0.5,"mutation":0.0,"migration":0.0,"generations":20,"seed":5}"#,
    );
    assert_eq!(v["ok"]["freq"].as_array().unwrap().len(), 21);

    let side = |s: f64| {
        format!(
            r#"{{"size_per_area":150,"areas":1,"loci":1,"initial_freq":0.3,"selection":[[{s}]],"recombination":0.5,"mutation":0.0,"migration":0.0,"generations":60,"seed":9}}"#
        )
    };
    let req = format!(
        r#"{{"op":"experiment","control":{},"treatment":{},"replicates":12,"measure":"freq","locus":0,"area":0}}"#,
        side(0.0),
        side(0.15)
    );
    let v = call(&req);
    let r = &v["ok"];
    assert!(r["difference"].as_f64().unwrap() > 0.2, "{r}");
    assert!(r["p"].as_f64().unwrap() < 0.01, "{r}");
    assert_eq!(r["control"]["values"].as_array().unwrap().len(), 12);

    let bad = call(&req.replace("\"replicates\":12", "\"replicates\":1"));
    assert!(bad["error"].as_str().unwrap().contains("replicates"));
}

#[test]
fn cross_op_works() {
    let out = genome_api::handle(
        r#"{"op":"cross","trait_id":"sickle","mother":"HbA HbS","father":"HbA HbS","offspring":400,"seed":1}"#,
    );
    assert!(
        out.contains("sickle cell anaemia") && out.contains("\"ok\""),
        "{out}"
    );
    assert!(genome_api::handle(r#"{"op":"traits"}"#).contains("haemophilia"));
}

#[test]
fn teaching_ops_work() {
    let ok = |r: &str| {
        let o = genome_api::handle(r);
        assert!(o.contains("\"ok\""), "{r} -> {o}");
        o
    };
    ok(r#"{"op":"hw_test","observed":[90,420,490]}"#);
    ok(
        r#"{"op":"dihybrid","mother":"AaBb","father":"AaBb","recombination":0.5,"epistasis":"none","offspring":100,"seed":1}"#,
    );
    ok(
        r#"{"op":"meiosis","pairs":23,"crossovers_per_pair":1.0,"nondisjunction":0.05,"cells":10,"seed":1}"#,
    );
    ok(
        r#"{"op":"polygenic","loci":10,"allele_freq":0.5,"effect":1,"env_sd":2,"n":500,"bins":15,"seed":1}"#,
    );
    ok(
        r#"{"op":"pedigree","q":0.01,"people":[{"id":"f","sex":"M","affected":false},{"id":"m","sex":"F","affected":false},{"id":"c","sex":"F","affected":true,"father":"f","mother":"m"}]}"#,
    );
    ok(
        r#"{"op":"selection","n":1000,"p0":0.05,"w":[0.85,1,0.2],"generations":50,"replicates":3,"seed":1}"#,
    );
    ok(
        r#"{"op":"drift","sizes":[[0,1000],[10,10]],"p0":0.5,"generations":40,"replicates":5,"seed":1}"#,
    );
    ok(
        r#"{"op":"breeding","n":500,"mean0":100,"sd":10,"heritability":0.4,"selected":0.2,"generations":5,"seed":1}"#,
    );
    ok(r#"{"op":"align","a":"MKTAYIAKQR","b":"MKTAYLAKQR"}"#);
    ok(r#"{"op":"tree","names":["a","b","c"],"seqs":["MKTAYIAKQR","MKTAYIAKQR","MKTWWWWKQR"]}"#);
    ok(r#"{"op":"gel_digest","seq":"AAAAGAATTCCCCCCGAATTCAAAA","enzymes":["EcoRI"]}"#);
    ok(r#"{"op":"gel_case","seed":3}"#);
    ok(r#"{"op":"aneuploidy"}"#);
    assert!(genome_api::handle(r#"{"op":"hw_test","observed":[5,0,0]}"#).contains("error"));
}

#[test]
fn central_dogma_op() {
    let o = genome_api::handle(r#"{"op":"central_dogma","dna":"ATGGTGCACCTGACT"}"#);
    assert!(
        o.contains("MVHLT") && o.contains("AUGGUGCACCUGACU") && o.contains("TACCACGTGGACTGA"),
        "{o}"
    );
}
