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
