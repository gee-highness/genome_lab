// NSC-style practice questions (Grade 12 Life Sciences style): marks, command words, marking guidelines.
// All questions are original, written for Genome Lab; they are NOT past-paper questions. Check your own teacher's guidance for the exact exam format.
// Part types: mc (one mark, auto-marked), term (one-word answer, 1 mark), w (written; one mark per marking point, "any N" via m).
(function () {
  const MC = (q, o, a, why) => ({ t: 'mc', q, o, a, m: 1, g: [why] });
  const TERM = (q, ans) => ({ t: 'term', q, g: [ans], m: 1 });
  const W = (q, g, m) => ({ t: 'w', q, g, m: m || g.length });
  window.GL_NSC = [
    { id: 'n-dna1', topic: 'DNA: the code of life', title: 'Protein synthesis', intro: 'Part of a gene has this template strand of DNA: TAC CCT GGA ACT.\nUse this part of the genetic code: AUG = methionine, GGA = glycine, CCU = proline, CCC = proline, UGA = stop.', parts: [
      TERM('Name the process in which mRNA is made from a DNA template.', 'Transcription'),
      W('Write down the base sequence of the mRNA made from this template strand.', ['AUG GGA CCU UGA', 'every base is the complement of the template, with U instead of T (mark for correct complement; the second mark is for U in place of T)'].slice(0, 1).concat(['U used (not T) in the mRNA']), 2),
      W('How many amino acids will the protein contain? Explain your answer.', ['3', 'UGA is a stop codon and codes for no amino acid'], 2),
      MC('Which molecule carries amino acids to the ribosome?', ['mRNA', 'tRNA', 'rRNA', 'DNA'], 1, 'tRNA carries amino acids and matches its anticodon to the mRNA codon.'),
      W('A substitution changes the third codon on the mRNA from CCU to CCC, but the protein does not change. Explain why.', ['The genetic code is degenerate / more than one codon codes for the same amino acid', 'Both CCU and CCC code for proline'], 2),
      W('Give THREE differences between a DNA molecule and an mRNA molecule.', ['DNA is double stranded; mRNA is single stranded', 'DNA has deoxyribose; mRNA has ribose', 'DNA has thymine; mRNA has uracil', 'DNA is much longer / stays in the nucleus; mRNA leaves the nucleus (accept)'], 3)] },
    { id: 'n-dna2', topic: 'DNA: the code of life', title: 'Replication and mutation', intro: 'Before a cell divides, its DNA is copied.', parts: [
      TERM('During which stage of the cell cycle is DNA replicated?', 'Interphase (S phase)'),
      MC('DNA replication is described as semi-conservative because each new DNA molecule has…', ['two old strands', 'two new strands', 'one old strand and one new strand', 'a mixture of RNA and DNA'], 2, 'Each new molecule keeps one original strand and gets one newly made strand.'),
      W('Explain why DNA must be replicated before a cell divides by mitosis.', ['So that each daughter cell receives a full/identical set of DNA (genetic information)', 'Otherwise the daughter cells would have half the DNA / would not function'], 2),
      W('Distinguish between a gene mutation and a chromosomal mutation.', ['Gene mutation: a change in the base sequence of a gene (one or a few bases)', 'Chromosomal mutation: a change in the structure or number of chromosomes'], 2),
      W('State TWO factors that increase the rate of mutation.', ['Ionising radiation (X-rays, gamma rays, UV light)', 'Mutagenic chemicals (e.g. chemicals in tobacco smoke)', 'Some viruses (accept)'], 2)] },
    { id: 'n-mei1', topic: 'Meiosis', title: 'Gametes and non-disjunction', intro: 'A human body cell has 46 chromosomes.', parts: [
      MC('How many chromosomes are in a normal human sperm cell?', ['23', '46', '22', '92'], 0, 'Gametes are haploid: 23 chromosomes.'),
      TERM('Name the phase of meiosis in which crossing over takes place.', 'Prophase I'),
      W('Explain how crossing over leads to genetic variation.', ['Chromatids of homologous chromosomes exchange pieces / genes (segments)', 'This forms new combinations of alleles on the chromatids / in the gametes'], 2),
      W('Describe what happens to the chromosomes during anaphase I and during anaphase II.', ['Anaphase I: homologous chromosomes separate and move to opposite poles', 'Anaphase II: the chromatids of each chromosome separate and move to opposite poles'], 2),
      W('Explain how non-disjunction of chromosome pair 21 during meiosis can lead to a child with Down syndrome.', ['Chromosomes (or chromatids) of pair 21 fail to separate', 'One gamete gets two chromosomes 21 (and one gets none)', 'Fertilisation of that gamete by a normal gamete gives a zygote with three chromosomes 21'], 3),
      MC('How many chromosomes does the zygote in the previous question have?', ['45', '46', '47', '48'], 2, '23 + 24 = 47 chromosomes in total (an extra chromosome 21).')] },
    { id: 'n-gen1', topic: 'Genetics and inheritance', title: 'Hornless cattle (monohybrid cross)', intro: 'In cattle the allele for hornless (H) is dominant over the allele for horned (h).', parts: [
      W('Write down the genotype of a heterozygous hornless bull.', ['Hh'], 1),
      W('A heterozygous hornless bull is crossed with a heterozygous hornless cow. Use a Punnett square to show the genotypes of the possible offspring and give the percentage expected to be horned.', ['Gametes of both parents: H and h', 'Correct Punnett square: HH, Hh, Hh, hh', '25% (1 in 4) horned'], 3),
      W('A hornless bull and a horned cow have a horned calf. Give the genotypes of the bull and the cow and explain how you know the bull’s genotype.', ['Cow: hh', 'Bull: Hh', 'The calf (hh) must have received an h allele from each parent, so the bull carries h and, being hornless, must be Hh'], 3),
      W('Describe how a farmer could find out whether a hornless bull is homozygous or heterozygous.', ['Cross the bull with horned cows (hh) (a test cross)', 'If any offspring are horned, the bull is heterozygous (Hh)', 'If many offspring are all hornless, the bull is probably homozygous (HH)'], 3)] },
    { id: 'n-gen2', topic: 'Genetics and inheritance', title: 'Blood groups (codominance)', intro: 'ABO blood groups are controlled by three alleles: I^A, I^B and i. I^A and I^B are both dominant over i.', parts: [
      TERM('What name is given to the relationship between alleles I^A and I^B?', 'Codominance'),
      W('A woman with blood group A (I^A i) and a man with blood group B (I^B i) have children. List all the blood groups their children could have.', ['A', 'B', 'AB', 'O'], 2),
      W('What is the probability that their child has blood group AB?', ['25% (1 in 4 / 0.25)'], 1),
      W('Write down the genotype of a person with blood group O.', ['ii'], 1),
      W('A man with blood group AB says he is the father of a child with blood group O. Explain why this is not possible.', ['A child with group O is genotype ii and must receive an i allele from each parent', 'A man with group AB (I^A I^B) has no i allele to pass on'], 2)] },
    { id: 'n-gen3', topic: 'Genetics and inheritance', title: 'Sex-linked inheritance (haemophilia)', intro: 'Haemophilia is caused by a recessive allele (h) on the X chromosome. X^H is the normal allele.', parts: [
      W('Explain why haemophilia is more common in males than in females.', ['Males have only one X chromosome', 'One recessive allele is enough to show the condition in a male', 'A female needs two recessive alleles (X^h X^h) to show the condition'], 3),
      W('A woman who is a carrier (X^H X^h) and a man without haemophilia (X^H Y) have children. Use a Punnett square to determine the probability that a child is a boy with haemophilia.', ['Gametes: X^H, X^h and X^H, Y', 'Correct Punnett square: X^H X^H, X^H Y, X^H X^h, X^h Y', '25% (1 in 4 / 0.25) of the children'], 3),
      W('A man with haemophilia cannot pass the allele to his son. Explain why.', ['A son receives the Y chromosome from his father', 'The haemophilia allele is carried on the X chromosome (so a son gets his X from his mother)'], 2)] },
    { id: 'n-gen4', topic: 'Genetics and inheritance', title: 'Reading a pedigree', intro: 'A condition is shown in a family. Two unaffected parents (I-1 male, I-2 female) have two children: II-1 is an affected girl and II-2 is an unaffected boy.', parts: [
      W('Is the allele for the condition dominant or recessive? Give a reason.', ['Recessive', 'Two unaffected parents have an affected child, so each parent carries a hidden (recessive) allele'], 2),
      W('Explain why the condition cannot be caused by an X-linked recessive allele.', ['An affected daughter must receive an X with the allele from her father', 'Her father is unaffected, so he does not carry the allele on his X chromosome'], 2),
      W('Write down the genotype of II-1 (use A and a).', ['aa'], 1),
      W('What is the probability that II-2, who is unaffected, is a carrier?', ['2/3 (66.7%): the unaffected possibilities are AA, Aa, Aa'], 1)] },
    { id: 'n-evo1', topic: 'Evolution', title: 'Natural selection and resistance', intro: 'Mosquitoes in a region are sprayed with an insecticide. After several years most mosquitoes survive the spray.', parts: [
      W('Use the theory of natural selection to explain how the population became resistant.', ['There is variation in the population; some mosquitoes already have an allele for resistance (arising by mutation)', 'The insecticide kills the non-resistant mosquitoes', 'Resistant mosquitoes survive and reproduce', 'They pass the resistance allele to their offspring', 'The frequency of the allele increases over the generations'], 5),
      TERM('Name the source of new alleles in a population.', 'Mutation'),
      W('Explain how Lamarck’s explanation of long necks in giraffes differs from Darwin’s.', ['Lamarck: use and disuse; neck lengthened by stretching and this acquired feature was passed on', 'Darwin: variation in neck length exists; longer-necked giraffes survived and reproduced more, passing on the inherited trait'], 2)] },
    { id: 'n-evo2', topic: 'Evolution', title: 'Speciation and evidence', intro: 'Two populations of a lizard species are separated when a river changes course.', parts: [
      W('Define the term species.', ['A group of organisms that can interbreed', 'and produce fertile offspring'], 2),
      W('Describe how the separation of the two populations could lead to the formation of two new species.', ['The river is a geographical barrier: no gene flow between the populations', 'The environments differ, so different phenotypes are selected', 'Mutations occur independently in each population', 'Over time the populations can no longer interbreed (reproductive isolation), so they are separate species'], 4),
      MC('Which of these is evidence for evolution from molecular biology?', ['Fossils in rock layers', 'Similar DNA or protein sequences in related species', 'Similar bones in limbs', 'Pollination by insects'], 1, 'Comparing DNA or protein sequences shows how closely species are related.'),
      W('Fossils of early hominids have been found in the Cradle of Humankind in South Africa. State TWO reasons why African fossils support the Out of Africa hypothesis.', ['The oldest hominid fossils (and the oldest modern human fossils) are found in Africa', 'Genetic diversity is highest in African populations, suggesting they are the oldest', 'Fossil and DNA evidence show later migration from Africa to other continents (accept)'], 2)] },
    { id: 'n-dna3', topic: 'DNA: the code of life', title: 'DNA profiling', intro: 'DNA profiles (band positions on a gel) were made for a child, its mother and two men, A and B.\nChild: 3, 5, 7, 9.   Mother: 3, 7.   Man A: 5, 9.   Man B: 2, 4.', parts: [
      W('Which man is the biological father? Explain your answer.', ['Man A', 'The child has bands 3 and 7 from the mother, and the remaining bands 5 and 9 must come from the father; Man A has 5 and 9'], 2),
      W('Explain why short DNA fragments are found further from the wells than long ones.', ['Short fragments move more easily/faster through the gel pores', 'Longer fragments are slowed more by the gel'], 2),
      W('Give ONE reason why DNA profiles are more reliable than blood group tests to decide parentage.', ['DNA profiles compare many places in the genome, so a chance match is very unlikely; blood groups have only a few types'], 1)] },
    { id: 'n-skills1', topic: 'Investigations (skills)', title: 'Variation in a class', intro: 'A learner tested 40 learners in her class to see who can roll their tongue. 28 could roll their tongue and 12 could not.', parts: [
      W('Calculate the percentage who could roll their tongue. Show your working.', ['28 ÷ 40 × 100', '70%'], 2),
      TERM('Is tongue rolling an example of continuous or discontinuous variation?', 'Discontinuous'),
      W('Give a reason for your answer.', ['There are two clear classes (can or cannot roll); no intermediate values'], 1),
      W('Suggest ONE way to make the results more reliable.', ['Test a larger sample (more learners)', 'Repeat the test with other classes / test each learner twice (accept)'], 1)] },
    { id: 'n-gen5', topic: 'Genetics and inheritance', title: 'Two carriers (cystic fibrosis)', intro: 'Cystic fibrosis is caused by a recessive allele (c). A healthy couple are both carriers (Cc).', parts: [
      W('Write down the genotypes of the gametes each parent can make.', ['C', 'c'], 2),
      W('Use a Punnett square to find the probability that their child has cystic fibrosis.', ['Offspring genotypes CC, Cc, Cc, cc shown correctly', 'cc = 1 in 4 (25%)'], 2),
      W('Give the phenotype ratio of healthy children to children with cystic fibrosis.', ['3 : 1'], 1),
      MC('A healthy child of these parents is a carrier with probability:', ['1/4', '1/2', '2/3', '3/4'], 2, 'Of the healthy outcomes (CC, Cc, Cc), two of three are carriers.')] },
    { id: 'n-mei2', topic: 'Meiosis', title: 'Mitosis and meiosis compared', intro: 'A human body cell has 46 chromosomes.', parts: [
      TERM('How many chromosomes does a human sperm cell have?', '23'),
      W('Give TWO differences between mitosis and meiosis.', ['Mitosis gives 2 cells, meiosis gives 4', 'Mitosis daughter cells are genetically identical, meiosis daughter cells are genetically different', 'Mitosis keeps the chromosome number (diploid), meiosis halves it (haploid)', 'Meiosis has crossing over, mitosis does not'], 2),
      W('Explain how meiosis leads to genetic variation.', ['Crossing over exchanges genes between homologous chromosomes', 'Random arrangement (independent assortment) of homologous pairs at the equator', 'Random fertilisation combines different gametes'], 3),
      MC('Crossing over takes place during:', ['prophase I', 'metaphase II', 'anaphase II', 'telophase II'], 0, 'Homologous chromosomes pair up and exchange parts in prophase I.')] },
    { id: 'n-gen6', topic: 'Genetics and inheritance', title: 'Sickle cell mutation', intro: 'In sickle cell disease, one DNA base in the gene for haemoglobin is replaced by a different base. This changes one amino acid in the protein.', parts: [
      TERM('Name the type of gene mutation in which one base is replaced by another.', 'Substitution (point mutation)'),
      W('Explain how a change of one base can change the protein.', ['The base change alters the mRNA codon', 'A different amino acid is coded for, so the shape of the protein changes'], 2),
      W('People with one sickle allele (HbA HbS) survive malaria better than people with two normal alleles. Explain why the sickle allele stays common in malaria regions.', ['Heterozygous people have an advantage in malaria areas', 'They survive and reproduce more and pass on the allele', 'Natural selection keeps the allele in the population'], 3),
      MC('A person with genotype HbA HbS is called:', ['homozygous dominant', 'homozygous recessive', 'heterozygous', 'haploid'], 2, 'The two alleles are different.')] },
    { id: 'n-evo3', topic: 'Evolution', title: 'Human origins: the evidence', intro: 'Fossils of early humans have mostly been found in Africa. DNA studies compare people living today.', parts: [
      W('Name TWO kinds of evidence that scientists use to study human evolution.', ['Fossils', 'DNA comparison (genetic evidence)', 'Cultural evidence such as tools', 'Comparative anatomy'], 2),
      W('Mitochondrial DNA is passed on only from mothers. Give ONE reason why this makes it useful for tracing ancestry.', ['It is not mixed by meiosis and fertilisation, so it changes only by mutation', 'Differences can be counted to show how closely related people are'], 1),
      W('Explain why fossil evidence is incomplete.', ['Few organisms become fossils', 'Fossils may be destroyed or not yet found'], 2),
      MC('Which feature is evidence of walking upright (bipedalism)?', ['Long arms', 'Foramen magnum under the skull', 'Large canine teeth', 'Narrow chest'], 1, 'The spinal cord enters the skull from below when the head is balanced on an upright spine.')] },
    { id: 'n-dna4', topic: 'DNA: the code of life', title: 'Making human insulin in bacteria', intro: 'Bacteria can be given the human gene for insulin so that they make the hormone for people with diabetes.', parts: [
      TERM('Name the type of enzyme that cuts DNA at a specific base sequence.', 'Restriction enzyme (endonuclease)'),
      TERM('Name the enzyme that joins the human gene into the plasmid.', 'Ligase'),
      W('Give TWO reasons bacteria are used to make insulin.', ['They reproduce quickly', 'Large amounts can be made cheaply', 'They can be grown in fermenters', 'They can be given the human gene (the code is universal)'], 2),
      W('Give ONE concern some people have about genetically modified organisms.', ['Possible effects on other species or the environment', 'Safety for health is questioned', 'Ethical or cost concerns'], 1)] },
    { id: 'n-mei3', topic: 'Meiosis', title: 'Down syndrome karyotype', intro: 'A karyotype of a baby shows three copies of chromosome 21 (47 chromosomes in total).', parts: [
      TERM('Name the abnormal division in meiosis that causes extra or missing chromosomes.', 'Non-disjunction'),
      W('Explain how non-disjunction can lead to a baby with Down syndrome.', ['Chromosome 21 pair fails to separate during meiosis', 'The gamete has 24 chromosomes (two of chromosome 21)', 'After fertilisation by a normal gamete the zygote has three copies of chromosome 21'], 3),
      MC('The chance of non-disjunction increases with:', ['the mother’s age', 'the baby’s sex', 'the father’s height', 'the number of siblings'], 0, 'Older mothers have a higher chance of babies with trisomy 21.')] },
  ];
  // number the parts
  for (const q of window.GL_NSC) q.parts.forEach((p, i) => { p.n = (window.GL_NSC.indexOf(q) + 1) + '.' + (i + 1); p.m = p.m || 1; });
})();
