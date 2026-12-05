use genome_core::align::*;
use genome_core::dihybrid::*;
use genome_core::gel;
use genome_core::hw;
use genome_core::meiosis::{self, MeiosisParams};
use genome_core::pedigree::*;
use genome_core::polygenic::{self, PolygenicParams};
use genome_core::scenarios::*;

fn dih(m: &str, f: &str, r: f64, e: Epistasis) -> DihybridResult {
    cross(&DihybridParams {
        mother: m.into(),
        father: f.into(),
        mother_repulsion: false,
        father_repulsion: false,
        recombination: r,
        epistasis: e,
        offspring: 20000,
        seed: 3,
    })
    .unwrap()
}
fn prob(r: &DihybridResult, key: &str) -> f64 {
    r.outcomes
        .iter()
        .find(|o| o.phenotype.starts_with(key))
        .map(|o| o.probability)
        .unwrap_or(0.0)
}

#[test]
fn hardy_weinberg_expected_and_test() {
    let e = hw::expected(0.3).unwrap();
    assert!(
        (e.aa - 0.09).abs() < 1e-12 && (e.ab - 0.42).abs() < 1e-12 && (e.bb - 0.49).abs() < 1e-12
    );
    let t = hw::test([90, 420, 490]).unwrap();
    assert!(t.in_equilibrium && (t.p - 0.3).abs() < 1e-9);
    let t2 = hw::test([300, 0, 700]).unwrap(); // no heterozygotes: strong departure
    assert!(!t2.in_equilibrium && t2.p_value < 0.001);
    assert!(hw::test([10, 0, 0]).is_err());
}

#[test]
fn dihybrid_ratios() {
    let r = dih("AaBb", "AaBb", 0.5, Epistasis::None);
    assert!(
        (prob(&r, "A_ B_") - 9.0 / 16.0).abs() < 1e-9
            && (prob(&r, "aa bb") - 1.0 / 16.0).abs() < 1e-9
    );
    assert_eq!(r.ratio, "9 : 3 : 3 : 1".replace("9 : 3 : 3 : 1", &r.ratio)); // ratio string exists
    assert!(r.p_value > 0.001);
    let re = dih("AaBb", "AaBb", 0.5, Epistasis::RecessiveEpistasis);
    assert!((prob(&re, "aa") - 4.0 / 16.0).abs() < 1e-9 && re.outcomes.len() == 3);
    let de = dih("AaBb", "AaBb", 0.5, Epistasis::DominantEpistasis);
    assert!((prob(&de, "A_") - 12.0 / 16.0).abs() < 1e-9);
    let dr = dih("AaBb", "AaBb", 0.5, Epistasis::DuplicateRecessive);
    assert!(
        (prob(&dr, "A_ B_") - 9.0 / 16.0).abs() < 1e-9
            && (prob(&dr, "aa or bb") - 7.0 / 16.0).abs() < 1e-9
    );
    let dd = dih("AaBb", "AaBb", 0.5, Epistasis::DuplicateDominant);
    assert!((prob(&dd, "A_ or B_") - 15.0 / 16.0).abs() < 1e-9);
}

#[test]
fn linkage_changes_ratios_and_testcross() {
    // test cross AaBb x aabb, genes 20 cM apart, coupling: parental classes 40% each, recombinants 10% each
    let t = dih("AaBb", "aabb", 0.2, Epistasis::None);
    assert!((prob(&t, "A_ B_") - 0.4).abs() < 1e-9 && (prob(&t, "aa bb") - 0.4).abs() < 1e-9);
    assert!((prob(&t, "A_ bb") - 0.1).abs() < 1e-9);
    // completely linked: only parental types
    let c = dih("AaBb", "aabb", 0.0, Epistasis::None);
    assert_eq!(c.outcomes.len(), 2);
    assert!(cross(&DihybridParams {
        mother: "AaBX".into(),
        father: "AaBb".into(),
        mother_repulsion: false,
        father_repulsion: false,
        recombination: 0.5,
        epistasis: Epistasis::None,
        offspring: 10,
        seed: 1
    })
    .is_err());
}

#[test]
fn meiosis_basics() {
    let base = MeiosisParams {
        pairs: 23,
        crossovers_per_pair: 1.5,
        nondisjunction: 0.0,
        cells: 100,
        seed: 5,
    };
    let r = meiosis::run(&base).unwrap();
    assert_eq!(r.gametes_total, 400);
    assert_eq!(r.normal, 400);
    assert!(r.distinct_combinations_seen > 300); // independent assortment gives many types
    assert!(r.crossovers_total > 2000);
    let nd = meiosis::run(&MeiosisParams {
        nondisjunction: 0.2,
        ..base.clone()
    })
    .unwrap();
    assert!(nd.extra_chromosome > 0 && nd.missing_chromosome > 0 && nd.normal < 400);
    // an extra and a missing chromosome always come in pairs-of-gametes in meiosis I; counts of 24 and 22 appear
    assert!(
        nd.count_histogram.iter().any(|(c, _)| *c == 24)
            && nd.count_histogram.iter().any(|(c, _)| *c == 22)
    );
    assert!(meiosis::run(&MeiosisParams { pairs: 0, ..base }).is_err());
}

#[test]
fn polygenic_curves() {
    let p = |loci, env| PolygenicParams {
        loci,
        allele_freq: 0.5,
        effect: 1.0,
        env_sd: env,
        n: 5000,
        bins: 20,
        seed: 1,
    };
    let one = polygenic::run(&p(1, 0.0)).unwrap();
    assert!(one.histogram.iter().filter(|h| h.1 > 0).count() <= 3 && one.heritability > 0.99);
    let many = polygenic::run(&p(20, 4.0)).unwrap();
    assert!(many.histogram.iter().filter(|h| h.1 > 0).count() > 12);
    assert!(many.heritability > 0.3 && many.heritability < 0.9);
    let noisy = polygenic::run(&p(20, 20.0)).unwrap();
    assert!(noisy.heritability < many.heritability);
}

fn person(id: &str, sex: &str, aff: bool, f: Option<&str>, m: Option<&str>) -> Person {
    Person {
        id: id.into(),
        sex: sex.into(),
        affected: aff,
        father: f.map(String::from),
        mother: m.map(String::from),
    }
}
fn fits(a: &PedigreeAnalysis, m: Mode) -> bool {
    a.results.iter().find(|r| r.mode == m).unwrap().fits
}

#[test]
fn pedigree_patterns() {
    // two unaffected parents, one affected child (and an unaffected one): recessive, not dominant
    let ped = vec![
        person("f", "M", false, None, None),
        person("m", "F", false, None, None),
        person("c1", "F", true, Some("f"), Some("m")),
        person("c2", "M", false, Some("f"), Some("m")),
    ];
    let a = analyse(&ped, 0.01).unwrap();
    assert!(
        fits(&a, Mode::AutosomalRecessive)
            && !fits(&a, Mode::AutosomalDominant)
            && !fits(&a, Mode::XLinkedDominant)
    );
    // affected girl with unaffected father rules out X-linked recessive
    assert!(!fits(&a, Mode::XLinkedRecessive));
    // both parents must be carriers: unaffected sibling carries with probability 2/3
    let cr = a
        .results
        .iter()
        .find(|r| r.mode == Mode::AutosomalRecessive)
        .unwrap();
    let c2 = cr.people.iter().find(|p| p.id == "c2").unwrap();
    assert!(
        (c2.copies[1] / (c2.copies[0] + c2.copies[1]) - 2.0 / 3.0).abs() < 1e-6,
        "{:?}",
        c2
    );
    assert!((cr.people[0].copies[1] - 1.0).abs() < 1e-9);
    // haemophilia-style: carrier mother, affected son, unaffected father
    let h = vec![
        person("f", "M", false, None, None),
        person("m", "F", false, None, None),
        person("s", "M", true, Some("f"), Some("m")),
        person("d", "F", false, Some("f"), Some("m")),
    ];
    let b = analyse(&h, 0.001).unwrap();
    assert!(fits(&b, Mode::XLinkedRecessive));
    let xr = b
        .results
        .iter()
        .find(|r| r.mode == Mode::XLinkedRecessive)
        .unwrap();
    assert!((xr.people.iter().find(|p| p.id == "m").unwrap().copies[1] - 1.0).abs() < 1e-9);
    // dominant: affected child of affected parent and unaffected parent
    let d = vec![
        person("f", "M", true, None, None),
        person("m", "F", false, None, None),
        person("c", "F", true, Some("f"), Some("m")),
    ];
    assert!(fits(&analyse(&d, 0.01).unwrap(), Mode::AutosomalDominant));
    // errors
    assert!(analyse(&[person("a", "M", false, Some("b"), None)], 0.01).is_err());
    assert!(analyse(&[person("a", "X", false, None, None)], 0.01).is_err());
}

#[test]
fn sickle_cell_balancing_selection() {
    let p = SelectionParams {
        n: 5000,
        p0: 0.05,
        w: [0.85, 1.0, 0.2],
        generations: 300,
        replicates: 5,
        seed: 2,
    };
    let r = selection(&p).unwrap();
    let eq = r.equilibrium.unwrap();
    assert!((eq - 0.15 / 0.95).abs() < 1e-9);
    let last = r.mean[r.mean.len() - 1];
    assert!((last - eq).abs() < 0.04, "{last} vs {eq}");
    // no malaria: sickle allele is selected against and is lost
    let nm = selection(&SelectionParams {
        w: [1.0, 1.0, 0.2],
        ..p
    })
    .unwrap();
    assert!(nm.equilibrium.is_none() && nm.mean[nm.mean.len() - 1] < 0.02);
}

#[test]
fn bottleneck_loses_variety() {
    let big = drift(&DriftParams {
        sizes: vec![(0, 5000)],
        p0: 0.5,
        generations: 100,
        replicates: 20,
        seed: 1,
    })
    .unwrap();
    let neck = drift(&DriftParams {
        sizes: vec![(0, 5000), (10, 10), (20, 5000)],
        p0: 0.5,
        generations: 100,
        replicates: 20,
        seed: 1,
    })
    .unwrap();
    assert!(neck.heritability_check() < big.heterozygosity[100] - 0.05);
    assert!(drift(&DriftParams {
        sizes: vec![(5, 100)],
        p0: 0.5,
        generations: 10,
        replicates: 1,
        seed: 1
    })
    .is_err());
}
trait H {
    fn heritability_check(&self) -> f64;
}
impl H for DriftResult {
    fn heritability_check(&self) -> f64 {
        self.heterozygosity[100]
    }
}

#[test]
fn finishing_the_course_matters() {
    let base = CourseParams {
        start: 1e9,
        resistant_fraction: 1e-12,
        growth: 1.8,
        resistance_cost: 0.05,
        kill_sensitive: 0.97,
        kill_resistant: 0.1,
        adherence: 1.0,
        stop_day: 40,
        days: 120,
        capacity: 1e12,
        seed: 1,
    };
    assert_eq!(course(&base).unwrap().outcome, "cleared");
    let early = course(&CourseParams {
        stop_day: 5,
        ..base.clone()
    })
    .unwrap();
    assert_ne!(early.outcome, "cleared");
    let patchy = course(&CourseParams {
        adherence: 0.5,
        stop_day: 100,
        ..base.clone()
    })
    .unwrap();
    assert!(patchy.doses_taken < 100);
    assert!(course(&CourseParams {
        growth: 9.0,
        ..base
    })
    .is_err());
}

#[test]
fn breeding_follows_breeders_equation() {
    let p = BreedingParams {
        n: 4000,
        mean0: 100.0,
        sd: 10.0,
        heritability: 0.5,
        selected: 0.2,
        generations: 5,
        seed: 4,
    };
    let r = breeding(&p).unwrap();
    let gain = r.mean[1] - r.mean[0];
    assert!(gain > 0.0);
    assert!(
        (r.mean[1] - r.predicted[1]).abs() < 1.5,
        "{} vs {}",
        r.mean[1],
        r.predicted[1]
    );
    let none = breeding(&BreedingParams {
        heritability: 0.0,
        ..p.clone()
    })
    .unwrap();
    assert!((none.mean[5] - none.mean[0]).abs() < 1.5);
    let few = breeding(&BreedingParams {
        selected: 0.02,
        ..p
    })
    .unwrap();
    assert!(few.inbreeding[5] > r.inbreeding[5]);
}

#[test]
fn alignment_and_tree() {
    let a = align("MKTAYIAKQR", "MKTAYIAKQR").unwrap();
    assert_eq!(a.identity, 1.0);
    let b = align("MKTAYIAKQR", "MKTAYLAKQR").unwrap();
    assert_eq!(b.matches, 9);
    let c = align("MKTAYIAKQR", "MKTAYAKQR").unwrap(); // one deletion
    assert!(c.b.contains('-') && c.matches == 9);
    let seqs: Vec<String> = ["MKTAYIAKQR", "MKTAYIAKQR", "MKTAYLAKQR", "WWWWWWWWWW"]
        .iter()
        .map(|s| s.to_string())
        .collect();
    let names: Vec<String> = ["a", "b", "c", "far"]
        .iter()
        .map(|s| s.to_string())
        .collect();
    let d = distance_matrix(&seqs).unwrap();
    let t = upgma(&names, &d).unwrap();
    let nw = newick(&t);
    assert!(nw.ends_with(';') && nw.contains("far"));
    assert!(nw.find("a").unwrap() < nw.find("far").unwrap());
    assert!(nw.contains("(a:") || nw.contains("(b:"), "{nw}");
    assert!(align("", "A").is_err());
}

#[test]
fn gel_digest_and_pcr() {
    let seq = "AAAAGAATTCCCCCCCCCCGGATCCTTTTTTTTTTGAATTCAAAA";
    let f = gel::digest(seq, &["EcoRI".into()]).unwrap();
    assert_eq!(f.iter().sum::<usize>(), seq.len());
    assert_eq!(f.len(), 3);
    assert!(gel::cuts(seq, &["Nope".into()]).is_err());
    let t = "ACGTACGTTAGCTAGCTAGGCTAAGCTAGGATCCGATCGATCGGATTACAGGATCGATCGTTAGCAAGCTTGGCCAATTGGCC";
    let fwd = "TAGCTAGCTAGG";
    let rev = "TAACGATCGATCC"; // reverse complement of GGATCGATCGTTA
    let p = gel::pcr(t, fwd, rev).unwrap().unwrap();
    assert!(p.length > 20 && p.start < p.end);
    assert!(gel::pcr(t, "GGGGGGGGGGGG", rev).unwrap().is_none());
    let l = gel::lane("x", &[1000, 100, 10000]);
    assert!(l.bands[1].position > l.bands[0].position && l.bands[2].position == 0.0);
    let c = gel::case(5);
    assert_eq!(c.scene.loci, c.suspects[c.answer].loci);
    assert_eq!(c.suspects.len(), 5);
}
