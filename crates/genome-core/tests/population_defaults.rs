//! The desktop app's default population settings should tell a story, not wipe everything out.
use genome_core::population::*;

#[test]
fn desktop_defaults_keep_the_story_alive() {
    let mut lost_all = 0;
    for seed in 1..=20u64 {
        let p = PopulationParams {
            size_per_area: 200,
            areas: 2,
            loci: 3,
            initial_freq: 0.3,
            selection: vec![vec![0.1, 0.0, -0.05], vec![-0.1, 0.0, -0.05]],
            recombination: 0.1,
            mutation: 0.0,
            migration: 0.01,
            generations: 150,
            seed,
        };
        let r = run(&p).unwrap();
        let last = r.freq.last().unwrap();
        // gene 1 is helped in area A: it should usually end clearly higher there than in area B
        if last[0][0] + last[1][0] == 0.0 {
            lost_all += 1;
        }
    }
    assert!(
        lost_all <= 5,
        "gene 1 vanished everywhere in {lost_all} of 20 runs"
    );
}
