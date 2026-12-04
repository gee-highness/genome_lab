use genome_core::evolution::*;

#[test]
fn neutral_fixation_chance_equals_starting_frequency() {
    let p = EvolutionParams {
        pop_size: 30,
        initial_freq: 0.3,
        ..Default::default()
    };
    let s = replicate(&p, 5000, 3000, 11).unwrap();
    assert_eq!(
        s.fixed + s.lost,
        s.replicates,
        "every run should end fixed or lost"
    );
    let rate = s.fixed as f64 / s.replicates as f64;
    assert!((rate - 0.3).abs() < 0.04, "fixation rate {rate}");
}

#[test]
fn advantage_makes_fixation_far_more_likely() {
    let neutral = EvolutionParams {
        pop_size: 100,
        initial_freq: 0.1,
        ..Default::default()
    };
    let fit = EvolutionParams {
        selection: 0.2,
        ..neutral.clone()
    };
    let a = replicate(&neutral, 3000, 300, 5).unwrap();
    let b = replicate(&fit, 3000, 300, 5).unwrap();
    assert!(
        b.fixed > 2 * a.fixed && b.fixed as f64 / 300.0 > 0.8,
        "{} vs {}",
        b.fixed,
        a.fixed
    );
}

#[test]
fn disadvantage_is_purged() {
    let p = EvolutionParams {
        pop_size: 200,
        initial_freq: 0.5,
        selection: -0.3,
        ..Default::default()
    };
    let s = replicate(&p, 2000, 100, 2).unwrap();
    assert_eq!(s.lost, 100);
}

#[test]
fn same_seed_same_history_and_validation() {
    let p = EvolutionParams {
        mutation_gain: 0.01,
        mutation_loss: 0.01,
        ..Default::default()
    };
    assert_eq!(simulate(&p, 50, 9).unwrap(), simulate(&p, 50, 9).unwrap());
    assert_ne!(simulate(&p, 50, 9).unwrap(), simulate(&p, 50, 10).unwrap());
    assert!(EvolutionParams {
        pop_size: 0,
        ..Default::default()
    }
    .validate()
    .is_err());
    assert!(EvolutionParams {
        selection: -1.0,
        ..Default::default()
    }
    .validate()
    .is_err());
    assert!(EvolutionParams {
        initial_freq: 1.5,
        ..Default::default()
    }
    .validate()
    .is_err());
}

#[test]
fn two_way_mutation_settles_near_balance() {
    let p = EvolutionParams {
        pop_size: 2000,
        initial_freq: 0.9,
        mutation_gain: 0.02,
        mutation_loss: 0.02,
        ..Default::default()
    };
    let run = simulate(&p, 400, 3).unwrap();
    let tail = &run[300..];
    let mean = tail.iter().sum::<f64>() / tail.len() as f64;
    assert!((mean - 0.5).abs() < 0.05, "mean {mean}");
}
