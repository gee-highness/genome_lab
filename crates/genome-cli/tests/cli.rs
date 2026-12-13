use std::process::Command;

fn cli() -> Command {
    Command::new(env!("CARGO_BIN_EXE_genome-cli"))
}

fn tmp(name: &str, content: &str) -> std::path::PathBuf {
    let p = std::env::temp_dir().join(format!("genome-cli-test-{}-{name}", std::process::id()));
    std::fs::write(&p, content).unwrap();
    p
}

#[test]
fn lists_factors() {
    let o = cli().arg("factors").output().unwrap();
    assert!(o.status.success());
    let s = String::from_utf8_lossy(&o.stdout);
    assert!(s.contains("uv-light") && s.contains("inversion"));
}

#[test]
fn mutate_is_reproducible_and_translate_works() {
    let f = tmp("a.fa", ">hbb\nATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC\n");
    let run = || {
        let o = cli()
            .args([
                "mutate",
                "--fasta",
                f.to_str().unwrap(),
                "--factor",
                "replication-error",
                "--rate",
                "0.2",
                "--seed",
                "4",
            ])
            .output()
            .unwrap();
        assert!(o.status.success(), "{}", String::from_utf8_lossy(&o.stderr));
        String::from_utf8(o.stdout).unwrap()
    };
    assert_eq!(run(), run());
    let o = cli()
        .args(["translate", "--fasta", f.to_str().unwrap()])
        .output()
        .unwrap();
    assert_eq!(String::from_utf8_lossy(&o.stdout).trim(), "MVHLTPEEKSA");
}

#[test]
fn bad_input_gives_clear_errors() {
    let f = tmp("b.fa", ">x\nACGN\n");
    let o = cli()
        .args(["translate", "--fasta", f.to_str().unwrap()])
        .output()
        .unwrap();
    assert_eq!(o.status.code(), Some(2));
    assert!(String::from_utf8_lossy(&o.stderr).contains("unsupported character"));
    let o = cli()
        .args([
            "mutate",
            "--fasta",
            f.to_str().unwrap(),
            "--factor",
            "nope",
            "--rate",
            "0.1",
        ])
        .output()
        .unwrap();
    assert!(!o.status.success());
}

#[test]
fn evolve_summary_runs() {
    let o = cli()
        .args([
            "evolve", "--n", "50", "--p0", "0.5", "--s", "0.3", "--gens", "500", "--reps", "50",
        ])
        .output()
        .unwrap();
    assert!(o.status.success());
    assert!(String::from_utf8_lossy(&o.stdout).contains("50 runs"));
}

#[test]
fn batch_answers_every_line_and_skips_comments() {
    let f = tmp("b.jsonl", "# two requests\n{\"op\":\"factors\"}\n\n{\"op\":\"mutate_one\",\"cds\":\"ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC\",\"pos\":19,\"base\":\"T\"}\n");
    let o = cli().arg("batch").arg(&f).output().unwrap();
    assert!(o.status.success());
    let s = String::from_utf8_lossy(&o.stdout);
    let lines: Vec<&str> = s.lines().collect();
    assert_eq!(lines.len(), 2);
    assert!(lines[0].contains("uv-light") && lines[1].contains("ok"));
}
