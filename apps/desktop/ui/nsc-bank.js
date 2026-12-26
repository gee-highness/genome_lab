// NSC-style practice questions (Grade 12 Life Sciences style): marks, command words, marking guidelines.
// All questions are original, written for Genome Lab; they are NOT past-paper questions. Check your own teacher's guidance for the exact exam format.
// Part types: mc (one mark, auto-marked), term (one-word answer, 1 mark), w (written; one mark per marking point, "any N" via m).
(function () {
  const MC = (q, o, a, why) => ({ t: 'mc', q, o, a, m: 1, g: [why] });
  const TERM = (q, ans) => ({ t: 'term', q, g: [ans], m: 1 });
  const W = (q, g, m) => ({ t: 'w', q, g, m: m || g.length });
  window.GL_NSC = [
    { id: 'g10-1', grade: '10', topic: 'Chemistry of life', title: 'Testing a food', intro: 'A learner tests a sample of food. Iodine turns blue-black and biuret reagent turns purple.', parts: [
      W('Name the TWO nutrients shown to be present.', ['starch', 'protein'], 2),
      TERM('Name the small units that proteins are built from.', 'Amino acids'),
      W('Give TWO functions of water in living things.', ['solvent for reactions', 'transport', 'temperature control', 'a reactant'], 2)] },
    { id: 'g10-2', grade: '10', topic: 'Cells', title: 'Plant and animal cells', intro: 'A learner views onion cells and cheek cells with a microscope.', parts: [
      W('Name TWO structures the onion cell has that the cheek cell does not.', ['cell wall', 'large central vacuole'], 2),
      TERM('Name the organelle where aerobic respiration takes place.', 'Mitochondrion'),
      W('Calculate the real length, in micrometres, of a cell drawn 40 mm long at 400 times magnification. Show your working.', ['40 ÷ 400 = 0.1 mm', '= 100 µm'], 2)] },
    { id: 'g10-3', grade: '10', topic: 'Mitosis', title: 'The cell cycle', intro: 'A root tip is stained and examined.', parts: [
      TERM('Name the stage in which chromosomes line up at the equator.', 'Metaphase'),
      W('State TWO reasons why mitosis is important.', ['growth', 'repair', 'asexual reproduction', 'same number of chromosomes kept'], 2),
      W('Explain how cancer is linked to mitosis.', ['control of the cell cycle is lost', 'cells divide without stopping and form a tumour'], 2)] },
    { id: 'g10-4', grade: '10', topic: 'Plant and animal tissues', title: 'Tissues', intro: 'Tissues are groups of similar cells.', parts: [
      TERM('Name the plant tissue that carries water.', 'Xylem'),
      TERM('Name the animal tissue that carries impulses.', 'Nervous tissue'),
      W('Explain how xylem vessels are suited to their job.', ['hollow, no cell contents', 'end walls gone so a continuous tube', 'thick lignified walls for support'], 3)] },
    { id: 'g10-5', grade: '10', topic: 'Leaf', title: 'The leaf', intro: 'A cross-section of a dicot leaf is drawn.', parts: [
      TERM('Name the layer where most photosynthesis takes place.', 'Palisade mesophyll'),
      W('Give TWO functions of stomata.', ['let carbon dioxide in', 'let oxygen out', 'let water vapour out'], 2),
      W('Explain how the spongy mesophyll helps gas exchange.', ['air spaces let gases diffuse', 'large moist surface area'], 2)] },
    { id: 'g10-6', grade: '10', topic: 'Support and transport in plants', title: 'Water loss', intro: 'A potometer is used in still air and then in front of a fan.', parts: [
      W('State the independent and dependent variables.', ['independent: wind (air movement)', 'dependent: rate of water uptake'], 2),
      W('Explain the result you expect.', ['uptake is faster with the fan', 'water vapour is blown away, so the diffusion gradient stays steep'], 2),
      TERM('Name the tissue that transports sugar.', 'Phloem')] },
    { id: 'g10-7', grade: '10', topic: 'Support in animals', title: 'The elbow', intro: 'The arm bends and straightens.', parts: [
      TERM('Name the muscle that contracts to bend the elbow.', 'Biceps'),
      W('Explain what antagonistic muscles are.', ['a pair that act in opposite directions', 'muscles can only pull'], 2),
      W('Give the difference between a tendon and a ligament.', ['tendon joins muscle to bone', 'ligament joins bone to bone'], 2)] },
    { id: 'g10-8', grade: '10', topic: 'Transport in mammals', title: 'The heart', intro: 'Blood passes through the heart twice in one trip round the body.', parts: [
      TERM('Name this kind of circulation.', 'Double circulation'),
      W('Explain why the left ventricle wall is thicker than the right.', ['pumps blood to the whole body', 'needs higher pressure'], 2),
      W('Give TWO differences between arteries and veins.', ['arteries have thicker muscular walls', 'veins have valves', 'arteries carry blood away from the heart', 'veins have a wider lumen'], 2)] },
    { id: 'g10-9', grade: '10', topic: 'Biosphere to ecosystems', title: 'Ecosystems', intro: 'A pond has water plants, insects, fish and birds.', parts: [
      TERM('Name the term for all the fish of one species in the pond.', 'Population'),
      W('Name TWO abiotic factors that affect the pond.', ['temperature', 'light', 'oxygen', 'pH', 'water'], 2),
      W('Explain why energy is lost along a food chain.', ['used in respiration and lost as heat', 'not all parts are eaten or digested'], 2)] },
    { id: 'g10-10', grade: '10', topic: 'Biodiversity and classification', title: 'Classifying', intro: 'A scientist finds a small animal with six legs.', parts: [
      TERM('Name the system of giving each species two names.', 'Binomial nomenclature'),
      TERM('Name the phylum this animal belongs to.', 'Arthropoda'),
      W('Give TWO differences between prokaryotic and eukaryotic cells.', ['prokaryotes have no nucleus', 'no membrane-bound organelles', 'usually smaller'], 2)] },
    { id: 'g10-11', grade: '10', topic: 'History of life', title: 'Fossils', intro: 'Rock layers contain different fossils.', parts: [
      W('Explain how the layers show relative age.', ['lower layers were laid down first', 'so their fossils are older'], 2),
      TERM('Name the event in which many species die out in a short time.', 'Mass extinction'),
      W('Give TWO causes suggested for mass extinctions.', ['asteroid impact', 'large volcanic eruptions', 'climate change', 'changes in sea level or oxygen'], 2)] },
    { id: 'g11-1', grade: '11', topic: 'Photosynthesis', title: 'Limiting factors', intro: 'The rate of photosynthesis of a water plant is measured by counting bubbles.', parts: [
      TERM('Name the gas in the bubbles.', 'Oxygen'),
      W('State TWO factors that must be kept constant when testing light intensity.', ['temperature', 'carbon dioxide concentration', 'the same plant'], 2),
      W('Explain why the rate stops rising at high light intensity.', ['another factor is now limiting', 'for example carbon dioxide or temperature'], 2)] },
    { id: 'g11-2', grade: '11', topic: 'Animal nutrition', title: 'Digestion', intro: 'Food moves along the alimentary canal.', parts: [
      TERM('Name the enzyme that digests fats.', 'Lipase'),
      TERM('Name the organ that produces bile.', 'Liver'),
      W('Explain TWO ways villi are suited to absorption.', ['large surface area', 'thin wall (one cell thick)', 'many capillaries', 'lacteal for fats'], 2)] },
    { id: 'g11-3', grade: '11', topic: 'Respiration', title: 'Releasing energy', intro: 'Yeast is kept with sugar solution without oxygen.', parts: [
      TERM('Name this type of respiration.', 'Anaerobic respiration (alcoholic fermentation)'),
      W('Name the TWO products formed by the yeast.', ['alcohol (ethanol)', 'carbon dioxide'], 2),
      W('Compare the energy released with and without oxygen.', ['much more ATP with oxygen', 'because glucose is broken down completely'], 2)] },
    { id: 'g11-4', grade: '11', topic: 'Gas exchange', title: 'Surfaces', intro: 'Fish, insects and mammals exchange gases in different ways.', parts: [
      TERM('Name the gas exchange structures of an insect.', 'Tracheae'),
      W('Give THREE features of an efficient gas exchange surface.', ['large surface area', 'thin', 'moist', 'good transport or ventilation'], 3),
      W('Explain the advantage of countercurrent flow in gills.', ['blood always meets water with more oxygen', 'diffusion happens along the whole gill'], 2)] },
    { id: 'g11-5', grade: '11', topic: 'Excretion', title: 'The nephron', intro: 'Urine is formed in the kidney.', parts: [
      TERM('Name the process that filters blood in the glomerulus.', 'Ultrafiltration (glomerular filtration)'),
      W('Explain why there is no glucose in the urine of a healthy person.', ['glucose is filtered', 'all of it is reabsorbed in the proximal convoluted tubule'], 2),
      W('Describe the effect of ADH on a hot day.', ['more ADH is released', 'collecting ducts become more permeable', 'more water is reabsorbed', 'less, more concentrated urine'], 3)] },
    { id: 'g11-6', grade: '11', topic: 'Population ecology', title: 'Estimating', intro: 'Forty fish are caught, marked and released. Later 50 are caught and 8 are marked.', parts: [
      W('Estimate the size of the population. Show your working.', ['40 × 50 ÷ 8', '= 250'], 2),
      W('State TWO assumptions of this method.', ['marked fish mix evenly', 'no births, deaths or movement', 'marks stay on and do no harm'], 2),
      TERM('Name the largest population an environment can support.', 'Carrying capacity')] },
    { id: 'g11-7', grade: '11', topic: 'Micro-organisms', title: 'Disease', intro: 'A child is vaccinated against measles.', parts: [
      TERM('Name the type of micro-organism that causes measles.', 'Virus'),
      W('Explain why antibiotics do not treat measles.', ['antibiotics act on bacteria', 'viruses live inside host cells and lack those targets'], 2),
      W('Explain how the vaccine gives immunity.', ['weakened or dead germ (or part) is given', 'antibodies and memory cells are made', 'fast, strong response on real infection'], 3)] },
    { id: 'g11-8', grade: '11', topic: 'Plant diversity and reproduction', title: 'Plant groups', intro: 'Mosses, ferns, conifers and flowering plants are compared.', parts: [
      TERM('Name a group that has no vascular tissue.', 'Mosses (bryophytes)'),
      W('Give TWO advantages of seeds.', ['food store', 'protective coat', 'can stay dormant', 'dispersal'], 2),
      W('Explain why mosses need water to reproduce.', ['sperm swim to the egg'], 1)] },
    { id: 'g11-9', grade: '11', topic: 'Animal diversity', title: 'Body plans', intro: 'An earthworm and a jellyfish are compared.', parts: [
      TERM('Name the symmetry of the jellyfish.', 'Radial symmetry'),
      TERM('Name the fluid-filled body cavity of the earthworm.', 'Coelom'),
      W('Explain one advantage of bilateral symmetry.', ['a head end with sense organs', 'directed movement to find food'], 2)] },
    { id: 'g11-10', grade: '11', topic: 'Human impact', title: 'Water pollution', intro: 'Fertiliser washes into a dam.', parts: [
      TERM('Name the process of nutrient enrichment.', 'Eutrophication'),
      W('Explain how this leads to the death of fish.', ['algae bloom blocks light', 'plants die', 'bacteria decompose them and use up oxygen', 'fish suffocate'], 3),
      W('Suggest TWO ways to reduce it.', ['use less fertiliser', 'do not apply before heavy rain', 'plant buffer strips', 'treat sewage'], 2)] },
    { id: 'n-ner1', topic: 'Nervous system and senses', title: 'A reflex and the eye', intro: 'A learner touches a hot pot and pulls their hand away before feeling pain.', parts: [
      TERM('Name this kind of fast, automatic response.', 'Reflex action'),
      W('List, in order, the parts of the pathway from the receptor to the effector.', ['receptor', 'sensory neurone', 'interneurone in the spinal cord', 'motor neurone', 'effector (muscle)'], 5),
      MC('Which part of the brain controls balance?', ['cerebrum', 'cerebellum', 'medulla', 'hypothalamus'], 1, 'The cerebellum.'),
      W('Explain how the eye adjusts to look at a near object.', ['ciliary muscles contract', 'suspensory ligaments slacken', 'lens becomes more convex', 'light is bent more onto the retina'], 4)] },
    { id: 'n-end1', topic: 'Endocrine system and homeostasis', title: 'Blood glucose', intro: 'A person eats a meal rich in carbohydrate.', parts: [
      TERM('Name the hormone released when blood glucose rises.', 'Insulin'),
      TERM('Name the organ that releases this hormone.', 'Pancreas'),
      W('Describe how the hormone brings blood glucose back to normal.', ['cells take up more glucose', 'liver (and muscles) store glucose as glycogen', 'blood glucose falls, so less hormone is released (negative feedback)'], 3),
      W('Explain how the body loses more heat on a hot day.', ['sweat evaporates and cools the skin', 'blood vessels near the skin widen (vasodilation)', 'more heat is lost from the blood'], 3)] },
    { id: 'n-rep1', topic: 'Human reproduction', title: 'The menstrual cycle', intro: 'A cycle lasts 28 days.', parts: [
      TERM('Name the hormone whose surge causes ovulation.', 'Luteinising hormone (LH)'),
      MC('Where does fertilisation usually take place?', ['ovary', 'oviduct (fallopian tube)', 'uterus', 'vagina'], 1, 'In the oviduct.'),
      W('Describe the role of progesterone.', ['keeps the uterus lining thick', 'ready for implantation', 'inhibits FSH (and LH)'], 2),
      W('Give THREE functions of the placenta.', ['passes oxygen to the fetus', 'passes nutrients', 'removes carbon dioxide and urea', 'passes antibodies', 'makes hormones'], 3)] },
    { id: 'n-ver1', topic: 'Reproduction in vertebrates', title: 'Strategies', intro: 'A frog lays thousands of eggs in water; an elephant has one calf after a long pregnancy.', parts: [
      TERM('Name the type of fertilisation in a frog.', 'External fertilisation'),
      TERM('Name the term for giving birth to live young fed through a placenta.', 'Vivipary'),
      W('Explain why the frog produces so many eggs.', ['fertilisation is external so many gametes are lost', 'little parental care', 'few offspring survive'], 3),
      W('Give TWO advantages of the amniotic egg for life on land.', ['shell stops drying out', 'fluid protects the embryo', 'food stored in the yolk', 'gas exchange through the shell'], 2)] },
    { id: 'n-pla1', topic: 'Plant responses', title: 'Auxins', intro: 'Young shoots are lit from one side.', parts: [
      TERM('Name the growth response towards light.', 'Phototropism'),
      W('Explain how auxin causes the shoot to bend.', ['auxin is made in the tip', 'more moves to the shaded side', 'cells there elongate more', 'shoot bends towards the light'], 4),
      W('Describe the control needed in this investigation.', ['identical shoots lit evenly (or with covered tips)', 'all other conditions the same'], 2),
      MC('Which hormone helps seeds germinate?', ['gibberellin', 'insulin', 'abscisic acid', 'adrenaline'], 0, 'Gibberellins.')] },
    { id: 'n-hev1', topic: 'Human evolution', title: 'Fossils and features', intro: 'Scientists compare the skulls and pelvises of apes and early hominins.', parts: [
      W('Give THREE differences between a human skull and a chimpanzee skull.', ['larger braincase in humans', 'flatter face', 'smaller jaws and canines', 'foramen magnum further forward', 'smaller brow ridges'], 3),
      W('Explain what a forward foramen magnum shows.', ['the skull sat on top of the spine', 'the animal walked upright on two legs'], 2),
      TERM('Name the hypothesis that modern humans spread from Africa.', 'Out of Africa hypothesis'),
      W('State TWO kinds of evidence for that hypothesis.', ['fossils: the oldest are in Africa', 'mitochondrial DNA is most varied in Africa', 'Y chromosome evidence'], 2)] },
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
    { id: 'n-dna5', topic: 'DNA: the code of life', title: 'DNA and RNA compared', intro: 'DNA and RNA are both nucleic acids.', parts: [
      W('Give TWO differences between DNA and mRNA.', ['DNA is double-stranded, mRNA is single-stranded', 'DNA has thymine, mRNA has uracil', 'DNA has deoxyribose sugar, mRNA has ribose sugar'], 2),
      TERM('Name the organelle where translation takes place.', 'Ribosome'),
      MC('The sequence of three bases on tRNA that matches an mRNA codon is the:', ['anticodon', 'gene', 'exon', 'allele'], 0, 'The anticodon pairs with the codon.'),
      W('Explain why a change of one base in a gene does not always change the protein.', ['The genetic code is degenerate: several codons code for the same amino acid', 'The new codon may still code for the same amino acid (a silent mutation)'], 2)] },
    { id: 'n-gen7', topic: 'Genetics and inheritance', title: 'Dihybrid cross (seed shape and colour)', intro: 'In peas, round seeds (R) are dominant to wrinkled (r) and yellow (Y) is dominant to green (y). Two plants with genotype RrYy are crossed.', parts: [
      W('Write down the four different gametes each plant can make.', ['RY', 'Ry', 'rY', 'ry'], 4),
      TERM('What is the expected phenotype ratio of the offspring (round yellow : round green : wrinkled yellow : wrinkled green)?', '9 : 3 : 3 : 1'),
      MC('What fraction of the offspring is expected to be wrinkled and green?', ['1/16', '3/16', '1/4', '9/16'], 0, 'Only rryy is wrinkled and green: 1 in 16.')] },
    { id: 'n-gen8', topic: 'Genetics and inheritance', title: 'Incomplete dominance (four o’clocks)', intro: 'When a red-flowered plant (RR) is crossed with a white-flowered plant (WW), all offspring have pink flowers (RW).', parts: [
      W('Explain why the offspring are pink and neither red nor white.', ['Neither allele is completely dominant over the other', 'Both alleles influence the phenotype, giving an intermediate colour'], 2),
      W('Two pink plants are crossed. Give the genotype and phenotype ratio of the offspring.', ['1 RR : 2 RW : 1 WW', '1 red : 2 pink : 1 white'], 2),
      MC('Which term describes a heterozygote that shows both alleles equally, as in AB blood?', ['codominance', 'epistasis', 'linkage', 'mutation'], 0, 'Both alleles are fully expressed.')] },
    { id: 'n-evo4', topic: 'Evolution', title: 'Speciation and isolation', intro: 'Two populations of a lizard species were separated by a new river. Over many generations they stopped interbreeding.', parts: [
      TERM('Name the type of isolation caused by the river.', 'Geographical isolation'),
      W('Explain how the two populations could become separate species.', ['No gene flow between the populations', 'Different environments select for different alleles (natural selection)', 'Mutations accumulate separately until they can no longer interbreed to give fertile offspring'], 3),
      MC('A species is best defined as a group of organisms that can:', ['interbreed to produce fertile offspring', 'live in the same place', 'look alike', 'eat the same food'], 0, 'This is the biological species concept.')] },
    { id: 'n-evo5', topic: 'Evolution', title: 'Variation and selection pressure', intro: 'A population of beetles is green or brown. Birds eat the beetles that are easiest to see on the brown soil.', parts: [
      TERM('Name the process by which the better-adapted beetles survive and reproduce more.', 'Natural selection'),
      W('Predict how the proportions of colour will change over many generations. Give a reason.', ['More brown beetles over time', 'Brown beetles are better camouflaged, survive and pass on the allele'], 2),
      W('Give ONE reason why variation is important for a population when the environment changes.', ['Some individuals may have alleles that help them survive the change', 'Without variation all may be affected the same way and the population may die out'], 1)] },
    { id: 'n-mei4', topic: 'Meiosis', title: 'Reading a meiosis diagram', intro: 'A cell with 4 chromosomes (2 homologous pairs) undergoes meiosis.', parts: [
      TERM('How many chromosomes does each gamete have?', '2'),
      W('State how meiosis I differs from meiosis II.', ['Meiosis I separates homologous chromosomes (reduction division)', 'Meiosis II separates sister chromatids'], 2),
      MC('The number of gametes formed from one meiotic division of a cell is:', ['4', '2', '1', '8'], 0, 'Two divisions give four haploid cells.')] },
    { id: 'n-gen9', topic: 'Genetics and inheritance', title: 'Genetic counselling', intro: 'A woman whose brother has haemophilia (X-linked recessive) is expecting a baby. Her parents are unaffected.', parts: [
      W('What is the genotype of the woman’s mother? Explain.', ['XHXh (a carrier)', 'She has an affected son and is herself unaffected, so she carries the recessive allele'], 2),
      W('What is the chance that the woman is a carrier, as far as the family history shows?', ['1/2 (50%)'], 1),
      MC('Which of these should a genetic counsellor do?', ['Give information and support and let the family decide', 'Tell the couple what to do', 'Share the results with the employer', 'Keep the results secret from the couple'], 0, 'Counselling is non-directive and confidential.')] },
    { id: 'n-skills2', topic: 'Investigations (skills)', title: 'Planning a fair test', intro: 'A learner wants to find out how temperature affects the activity of catalase in liver (measured by the height of foam in a test tube).', parts: [
      W('Identify the independent and dependent variables.', ['Independent: temperature', 'Dependent: height of foam (activity of catalase)'], 2),
      W('Give TWO variables that must be kept constant.', ['Mass or volume of liver', 'Concentration and volume of hydrogen peroxide', 'pH', 'Time allowed'], 2),
      W('Suggest how the learner can make the results more reliable.', ['Repeat each temperature several times and calculate the mean', 'Use more temperatures'], 1)] },
  ];
  // number the parts
  for (const q of window.GL_NSC) { q.grade = q.grade || '12'; }
  // move the right answer off position A in a repeatable way, so it cannot be guessed (screen, print and marking agree)
  let mc = 0; for (const q of window.GL_NSC) for (const p of q.parts) if (p.t === 'mc') { const right = p.o[p.a], rest = p.o.filter(x => x !== right); p.a = (mc++ * 3 + 1) % p.o.length; rest.splice(p.a, 0, right); p.o = rest; }
  for (const q of window.GL_NSC) q.parts.forEach((p, i) => { p.n = (window.GL_NSC.indexOf(q) + 1) + '.' + (i + 1); p.m = p.m || 1; });
})();
