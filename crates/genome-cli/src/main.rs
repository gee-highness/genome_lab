use std::collections::HashMap;
use std::fs;
use std::process::ExitCode;

use genome_core::evolution::{replicate, simulate, EvolutionParams};
use genome_core::{factors, translate, EditedSequence};

const HELP: &str = "genome-cli: Genome Lab on the command line

USAGE
  genome-cli factors
      List factor cards with their evidence level.
  genome-cli mutate --fasta FILE --factor ID --rate R [--seed N] [--out FILE]
      Apply a factor card to the first FASTA record. Writes FASTA (stdout or --out).
  genome-cli translate --fasta FILE
      Translate the first record from its first base (frame 0) to protein.
  genome-cli evolve [--n 100] [--p0 0.1] [--s 0] [--gain 0] [--loss 0] [--gens 200] [--reps 0] [--seed 1]
      One population run (prints a frequency chart), or with --reps N a summary of N runs.

  genome-cli api [FILE|-]
      JSON in, JSON out: runs any teaching model (see crates/genome-api). Reads FILE or stdin.
  genome-cli batch [FILE|-]
      Many JSON requests, one per line (blank lines and # comments skipped), one JSON answer per line.

Results from teaching models are rough estimates. Rates are yours to choose.";

fn parse_flags(args: &[String]) -> Result<HashMap<String, String>, String> {
    let mut m = HashMap::new();
    let mut it = args.iter();
    while let Some(k) = it.next() {
        let key = k
            .strip_prefix("--")
            .ok_or(format!("unexpected argument {k:?}"))?;
        let v = it.next().ok_or(format!("--{key} needs a value"))?;
        m.insert(key.to_string(), v.clone());
    }
    Ok(m)
}

fn num<T: std::str::FromStr>(
    f: &HashMap<String, String>,
    k: &str,
    default: T,
) -> Result<T, String> {
    match f.get(k) {
        None => Ok(default),
        Some(v) => v
            .parse()
            .map_err(|_| format!("--{k}: {v:?} is not a valid number")),
    }
}

/// First FASTA record as (header, sequence). Rejects anything but A, C, G, T.
fn read_fasta(path: &str) -> Result<(String, String), String> {
    let text = fs::read_to_string(path).map_err(|e| format!("{path}: {e}"))?;
    let mut header = String::new();
    let mut seq = String::new();
    for line in text.lines() {
        if let Some(h) = line.strip_prefix('>') {
            if !header.is_empty() || !seq.is_empty() {
                break;
            }
            header = h.trim().to_string();
        } else {
            seq.extend(line.trim().chars().map(|c| c.to_ascii_uppercase()));
        }
    }
    if seq.is_empty() {
        return Err(format!("{path}: no sequence found"));
    }
    if let Some(bad) = seq.chars().find(|c| !"ACGT".contains(*c)) {
        return Err(format!(
            "{path}: unsupported character {bad:?} (only A, C, G, T)"
        ));
    }
    Ok((header, seq))
}

fn fasta(header: &str, seq: &[u8]) -> String {
    let mut out = format!(">{header}\n");
    for chunk in seq.chunks(70) {
        out.push_str(&String::from_utf8_lossy(chunk));
        out.push('\n');
    }
    out
}

fn chart(freqs: &[f64]) -> String {
    const BARS: [char; 8] = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
    let step = (freqs.len() / 60).max(1);
    freqs
        .iter()
        .step_by(step)
        .map(|&f| BARS[((f * 7.0).round() as usize).min(7)])
        .collect()
}

fn run(args: &[String]) -> Result<(), String> {
    let (cmd, rest) = args.split_first().ok_or("missing command (try --help)")?;
    match cmd.as_str() {
        "--help" | "-h" | "help" => println!("{HELP}"),
        "factors" => {
            for f in factors::all() {
                println!(
                    "{:<24} {:<28} [{:?}] {}",
                    f.id(),
                    f.name(),
                    f.evidence(),
                    f.summary()
                );
            }
        }
        "mutate" => {
            let f = parse_flags(rest)?;
            let path = f.get("fasta").ok_or("--fasta is required")?;
            let id = f
                .get("factor")
                .ok_or("--factor is required (see `genome-cli factors`)")?;
            let rate: f64 = num(&f, "rate", -1.0)?;
            if !(0.0..=1.0).contains(&rate) {
                return Err("--rate is required and must be between 0 and 1".into());
            }
            let seed: u64 = num(&f, "seed", 1)?;
            let card = factors::all()
                .into_iter()
                .find(|c| c.id() == id)
                .ok_or(format!("unknown factor {id:?}"))?;
            let (header, seq) = read_fasta(path)?;
            let mut s = EditedSequence::new(&seq).map_err(|e| e.to_string())?;
            let n = card.apply(&mut s, rate, seed);
            let out = fasta(
                &format!("{header} | {id} rate={rate} seed={seed} changes={n}"),
                &s.materialize(),
            );
            match f.get("out") {
                Some(p) => fs::write(p, out).map_err(|e| format!("{p}: {e}"))?,
                None => print!("{out}"),
            }
            eprintln!(
                "{n} change(s) applied by {} [{:?}]",
                card.name(),
                card.evidence()
            );
        }
        "api" => {
            let text = match rest.first().map(String::as_str) {
                None | Some("-") => {
                    let mut t = String::new();
                    std::io::Read::read_to_string(&mut std::io::stdin(), &mut t)
                        .map_err(|e| e.to_string())?;
                    t
                }
                Some(f) => fs::read_to_string(f).map_err(|e| format!("{f}: {e}"))?,
            };
            println!("{}", genome_api::handle(text.trim()));
        }
        "batch" => {
            // One JSON request per line in, one JSON response per line out (blank lines and # comments skipped).
            let text = match rest.first().map(String::as_str) {
                None | Some("-") => {
                    let mut t = String::new();
                    std::io::Read::read_to_string(&mut std::io::stdin(), &mut t)
                        .map_err(|e| e.to_string())?;
                    t
                }
                Some(f) => fs::read_to_string(f).map_err(|e| format!("{f}: {e}"))?,
            };
            for line in text
                .lines()
                .map(str::trim)
                .filter(|l| !l.is_empty() && !l.starts_with('#'))
            {
                println!("{}", genome_api::handle(line));
            }
        }
        "translate" => {
            let f = parse_flags(rest)?;
            let (_, seq) = read_fasta(f.get("fasta").ok_or("--fasta is required")?)?;
            println!("{}", translate(seq.as_bytes()));
        }
        "evolve" => {
            let f = parse_flags(rest)?;
            let p = EvolutionParams {
                pop_size: num(&f, "n", 100)?,
                initial_freq: num(&f, "p0", 0.1)?,
                selection: num(&f, "s", 0.0)?,
                mutation_gain: num(&f, "gain", 0.0)?,
                mutation_loss: num(&f, "loss", 0.0)?,
            };
            let gens: u32 = num(&f, "gens", 200)?;
            let reps: u32 = num(&f, "reps", 0)?;
            let seed: u64 = num(&f, "seed", 1)?;
            if reps > 0 {
                let s = replicate(&p, gens, reps, seed)?;
                println!(
                    "{} runs: variant fixed in {}, lost in {}, mean final frequency {:.3}",
                    s.replicates, s.fixed, s.lost, s.mean_final_freq
                );
            } else {
                let run = simulate(&p, gens, seed)?;
                println!("{}", chart(&run));
                println!(
                    "start {:.2}  end {:.2}  ({} generations shown)",
                    run[0],
                    run[run.len() - 1],
                    run.len() - 1
                );
            }
        }
        other => return Err(format!("unknown command {other:?} (try --help)")),
    }
    Ok(())
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match run(&args) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("error: {e}");
            ExitCode::from(2)
        }
    }
}
