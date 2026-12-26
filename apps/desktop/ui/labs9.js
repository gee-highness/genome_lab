// Stage 2 (CAPS and IEB Grades 10 to 12): the life sciences topics EGCSE does not need.
(function () {
  const { h, field, num, val, canvas, prep, lineChart, bars, table, note, out, button, C } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const f = (v, d) => (+v.toFixed(d)).toLocaleString('en');
  const list = (items, tag) => h(tag || 'ul', {}, items.map(t => h('li', { text: t })));
  const head = t => h('h4', { text: t });
  // a drop-down whose choice rewrites the text below it
  const chooser = (body, id, label, data, show) => { const o = out(), sel = field(id, label, 'select', Object.keys(data)[0], { options: Object.keys(data).map(k => [k, k]) }); body.append(sel, o); const s = sel.querySelector('select'), run = () => o.replaceChildren(...[].concat(show(data[s.value], s.value))); s.onchange = run; run(); };
  const p = text => h('p', { text });

  lab('chemlife', 'Chemistry of life: what food is made of', 'CAPS Gr 10', body => {
    body.append(p('Pick a sample and see what each food test would show.'));
    const T = { 'Bread': [1, 0, 0, 0], 'Glucose drink': [0, 1, 0, 0], 'Egg white': [0, 0, 1, 0], 'Cooking oil': [0, 0, 0, 1], 'Milk': [0, 1, 1, 1], 'Pure water': [0, 0, 0, 0] };
    chooser(body, 'cm-s', 'Sample', T, v => table(['Test for', 'Result'], [['Starch (iodine)', v[0] ? 'blue-black' : 'stays brown'], ['Reducing sugar (Benedict’s, heated)', v[1] ? 'brick red or orange' : 'stays blue'], ['Protein (biuret)', v[2] ? 'purple' : 'stays blue'], ['Fat (ethanol, then water)', v[3] ? 'cloudy white' : 'stays clear']]));
    body.append(head('The molecules'), table(['Group', 'Built from', 'Main job'], [['Carbohydrates', 'simple sugars', 'energy and cell walls'], ['Lipids', 'glycerol and fatty acids', 'energy store and membranes'], ['Proteins', 'amino acids', 'growth, repair, enzymes'], ['Nucleic acids', 'nucleotides', 'genetic information']]),
      p('Water is the solvent for reactions. Mineral salts and vitamins are needed in small amounts.'));
  });

  lab('mitosis', 'Mitosis and the cell cycle', 'CAPS Gr 10', body => {
    body.append(p('Mitosis gives two cells with the same chromosomes as the parent, for growth and repair. This cell has two pairs.'));
    const cv = canvas('mi-cv', 320, 200, 'Chromosomes at this stage');
    const S = { 'Interphase': 'The cell grows and copies its DNA. Chromosomes are long, thin threads.', 'Prophase': 'Chromosomes shorten and can be seen as two joined chromatids. The nuclear membrane breaks down.', 'Metaphase': 'Chromosomes line up across the middle, attached to spindle fibres.', 'Anaphase': 'Chromatids are pulled apart to opposite ends.', 'Telophase': 'Two nuclei form, then the cytoplasm divides.' };
    const draw = k => { const x = prep(cv), blob = (cx, cy, r) => { x.strokeStyle = '#888'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); };
      const chr = (cx, cy, len, col, both) => { x.strokeStyle = col; x.lineWidth = 5; for (const d of both ? [-4, 4] : [0]) { x.beginPath(); x.moveTo(cx + d, cy - len / 2); x.lineTo(cx - d, cy + len / 2); x.stroke(); } };
      const four = (pts, both) => [[40, C.blue], [40, C.red], [24, C.blue], [24, C.red]].forEach(([len, col], i) => chr(pts[i][0], pts[i][1], len, col, both));
      if (k === 'Telophase') { blob(90, 100, 70); blob(230, 100, 70); four([[75, 80], [105, 85], [80, 130], [105, 125]]); four([[215, 80], [245, 85], [220, 130], [245, 125]]); return; }
      blob(160, 100, 90);
      if (k === 'Interphase') { blob(160, 100, 45); x.strokeStyle = C.purple; x.lineWidth = 2; for (const [a, b, c] of [[-28, -12, 14], [-22, 14, -16], [-6, -26, 12], [2, 20, -14]]) { x.beginPath(); x.moveTo(160 + a, 100 + b); x.bezierCurveTo(160 + a + 10, 100 + b + c, 160 + a + 20, 100 + b - c, 160 + a + 30, 100 + b); x.stroke(); } }
      else if (k === 'Prophase') four([[130, 80], [190, 75], [135, 135], [185, 130]], true);
      else if (k === 'Metaphase') four([[115, 100], [150, 100], [180, 100], [210, 100]], true);
      else { four([[105, 70], [140, 65], [175, 68], [210, 70]]); four([[105, 135], [140, 140], [175, 137], [210, 135]]); } };
    chooser(body, 'mi-s', 'Stage', S, (t, k) => { draw(k); return p(t); }); body.querySelector('#mi-s').parentNode.after(cv);
    body.append(head('Mitotic index'), h('div', { class: 'row' }, field('mi-d', 'Cells seen dividing', 'number', 12, { min: 0, max: 10000, step: 1 }), field('mi-n', 'All cells counted', 'number', 100, { min: 1, max: 10000, step: 1 })));
    const o = out(), run = () => { const d = num('mi-d'), n = num('mi-n'); o.textContent = d > n ? 'Dividing cells cannot be more than all the cells counted.' : 'Mitotic index: ' + f(d / n * 100, 1) + ' %. A high value means fast growth, as at a root tip or in a tumour.'; };
    body.append(button('Check the index', run), o); run();
  });

  lab('tissues', 'Tissues of plants and animals, and the leaf', 'CAPS Gr 10', body => {
    body.append(p('A tissue is a group of similar cells doing one job. Choose one.'));
    chooser(body, 'ti-s', 'Tissue', { 'Xylem': ['plant', 'dead hollow tubes with strong walls', 'carries water and gives support'], 'Phloem': ['plant', 'living sieve tubes with companion cells', 'carries sugar'], 'Meristem': ['plant', 'small cells that keep dividing', 'growth at tips'], 'Collenchyma': ['plant', 'living cells with thick corners', 'flexible support'], 'Sclerenchyma': ['plant', 'dead cells with thick woody walls', 'strong support'], 'Epithelium': ['animal', 'closely packed sheets of cells', 'covers and lines'], 'Muscle': ['animal', 'long cells that shorten', 'movement'], 'Nervous': ['animal', 'neurones with long fibres', 'carries impulses'], 'Connective': ['animal', 'cells spread in a matrix (bone, cartilage, blood)', 'supports and joins'] },
      v => [p('Found in: ' + v[0] + 's. Structure: ' + v[1] + '. Job: ' + v[2] + '.')]);
    body.append(head('A leaf, top to bottom'), list(['Cuticle: waxy, stops water loss', 'Upper epidermis: clear, lets light through', 'Palisade mesophyll: many chloroplasts, most photosynthesis', 'Spongy mesophyll: air spaces for gas exchange', 'Vascular bundle: xylem and phloem', 'Lower epidermis with stomata and guard cells'], 'ol'),
      head('Root and stem'), table(['', 'Young dicot root', 'Young dicot stem'], [['Xylem', 'star shape in the centre', 'inner side of each bundle'], ['Phloem', 'between the arms of the star', 'outer side of each bundle'], ['Extra', 'root hairs absorb water', 'bundles in a ring around pith']]));
  });

  lab('skeleton', 'Skeleton and muscles: your arm as a lever', 'CAPS Gr 10', body => {
    body.append(p('Muscles can only pull, so they work in pairs. To bend the elbow the biceps contracts and the triceps relaxes. The biceps pulls very close to the joint.'),
      h('div', { class: 'row' }, field('sk-m', 'Mass in your hand (kg)', 'number', 5, { min: 0, max: 100, step: 0.5 }), field('sk-l', 'Elbow to hand (cm)', 'number', 35, { min: 15, max: 60, step: 1 }), field('sk-d', 'Elbow to biceps (cm)', 'number', 4, { min: 2, max: 10, step: 0.5 })));
    const o = out(), run = () => { const m = num('sk-m'), l = num('sk-l'), d = num('sk-d'), w = m * 9.8; o.textContent = 'The load weighs ' + f(w, 0) + ' N. The biceps must pull with about ' + f(w * l / d, 0) + ' N, ' + f(l / d, 1) + ' times as much. In return, the hand moves far and fast.'; };
    body.append(button('Test the pull', run), o, note('Forearm held level; the arm’s own weight is left out.'), head('Parts'), table(['Part', 'Job'], [['Axial skeleton', 'skull, spine, ribs: protect'], ['Appendicular skeleton', 'limbs and girdles: move'], ['Ligament', 'joins bone to bone'], ['Tendon', 'joins muscle to bone'], ['Cartilage', 'cushions the ends of bones'], ['Synovial fluid', 'lubricates a joint']]),
      p('Animals support themselves with water pressure (worms), an outer skeleton (insects) or an inner skeleton (vertebrates).')); run();
  });

  lab('immunity', 'Micro-organisms, disease and immunity', 'CAPS Gr 11', body => {
    body.append(p('White blood cells make antibodies against germs. Memory cells make the second response faster and stronger. A vaccine gives the first meeting without the illness.'), field('im-v', 'Days between the first and second meeting', 'number', 30, { min: 14, max: 60, step: 1 }));
    const o = out(), cv = canvas('im-cv', 700, 220, 'Antibody level over 90 days');
    const hump = (t, rise, size) => t <= 0 ? 0 : size * (t / rise) * Math.exp(1 - t / rise);
    const run = () => { const d = num('im-v'), xs = Array.from({ length: 91 }, (_, i) => i);
      lineChart(cv, [{ name: 'antibody level', color: C.blue, xs, ys: xs.map(t => hump(t, 12, 20) + hump(t - d, 6, 90)), width: 2 }], { ymin: 0, ymax: 110, xmax: 90, xlabel: 'days' });
      o.textContent = 'The first response peaks about day 12 and is small. After day ' + d + ' the second rises in days and is several times larger.'; };
    body.append(button('Show the response', run), o, cv, note('A teaching model; real vaccine schedules come from health services.'), head('Germs'), table(['Group', 'Example disease', 'Antibiotics work?'], [['Virus', 'HIV, influenza, measles', 'no'], ['Bacterium', 'tuberculosis, cholera', 'yes, though some resist'], ['Protist', 'malaria', 'no, antimalarial drugs'], ['Fungus', 'ringworm, thrush', 'no, antifungal drugs']]),
      p('Useful micro-organisms make bread, yoghurt and medicines, and recycle nutrients.')); run();
  });

  lab('plantrepro', 'Plant groups and reproduction', 'CAPS Gr 11', body => {
    chooser(body, 'pr-g', 'Plant group', { 'Mosses': ['none', 'spores', 'needs water for sperm to swim'], 'Ferns': ['yes', 'spores', 'needs water for sperm to swim'], 'Conifers': ['yes', 'seeds in cones', 'wind carries pollen'], 'Flowering plants': ['yes', 'seeds inside fruit', 'wind or animals carry pollen'] },
      v => table(['Vascular tissue', 'Spreads by', 'Fertilisation'], [v]));
    body.append(head('The flower'), list(['Anther: makes pollen', 'Stigma: receives pollen', 'Style: the pollen tube grows down it', 'Ovary with ovules: becomes the fruit with seeds', 'Petals: attract pollinators'], 'ul'),
      head('Germination test'), h('div', { class: 'row' }, ...[['pr-w', 'Water'], ['pr-o', 'Oxygen'], ['pr-t', 'Warmth']].map(([i, l]) => field(i, l, 'check', true))));
    const o = out(), run = () => { const no = ['water', 'oxygen', 'warmth'].filter((_, i) => !val(['pr-w', 'pr-o', 'pr-t'][i])); o.textContent = no.length ? 'The seed does not germinate without ' + no.join(' and ') + '.' : 'The seed germinates: the root comes first, then the shoot.'; };
    body.append(button('Test the seed', run), o); run();
  });

  lab('animals', 'Animal diversity: body plans', 'CAPS Gr 11', body => {
    body.append(p('Compare the body plans of six animal groups (phyla).'));
    chooser(body, 'an-p', 'Phylum', { 'Porifera (sponges)': ['none', 'no true tissue layers', 'no gut'], 'Cnidaria (jellyfish)': ['radial', 'two layers', 'one opening'], 'Platyhelminthes (flatworms)': ['bilateral', 'three layers, no body cavity', 'one opening'], 'Annelida (earthworms)': ['bilateral', 'three layers, with a coelom', 'mouth and anus'], 'Arthropoda (insects, crabs)': ['bilateral', 'three layers, with a coelom', 'mouth and anus'], 'Chordata (fish to humans)': ['bilateral', 'three layers, with a coelom', 'mouth and anus'] },
      v => table(['Symmetry', 'Tissue layers', 'Gut'], [v]));
    body.append(p('Bilateral symmetry goes with a head end. A gut with two openings lets food move one way. A coelom is a fluid-filled space that lets organs move and grow.'));
  });

  lab('population', 'Population ecology and the biosphere', 'CAPS Gr 10 and 11', body => {
    body.append(p('A population grows fast at first, then levels off at the carrying capacity: the most the habitat can support.'), h('div', { class: 'row' }, field('pe-n', 'Starting number', 'number', 20, { min: 1, max: 10000, step: 1 }), field('pe-r', 'Growth rate each year', 'number', 0.5, { min: 0, max: 2, step: 0.05 }), field('pe-k', 'Carrying capacity', 'number', 500, { min: 10, max: 100000, step: 10 })));
    const o = out(), cv = canvas('pe-cv', 700, 220, 'Population size over 30 years');
    const run = () => { const n = num('pe-n'), r = num('pe-r'), k = num('pe-k'), xs = Array.from({ length: 31 }, (_, i) => i), ys = xs.map(t => k / (1 + (k - n) / n * Math.exp(-r * t)));
      lineChart(cv, [{ name: 'population', color: C.green, xs, ys, width: 2 }, { name: 'carrying capacity', color: '#999', xs, ys: xs.map(() => k), dash: [4, 4] }], { ymin: 0, ymax: Math.max(k, n) * 1.1, xmax: 30, xlabel: 'years' }); o.textContent = 'After 30 years: about ' + f(ys[30], 0) + '.'; };
    body.append(button('Run 30 years', run), o, cv, head('Mark and recapture'), h('div', { class: 'row' }, field('pe-m', 'Caught, marked and released', 'number', 40, { min: 1, max: 10000, step: 1 }), field('pe-c', 'Caught the second time', 'number', 50, { min: 1, max: 10000, step: 1 }), field('pe-x', 'Of those, already marked', 'number', 8, { min: 0, max: 10000, step: 1 })));
    const s = out(), est = () => { const m = num('pe-m'), c = num('pe-c'), x = num('pe-x'); s.textContent = x > Math.min(m, c) ? 'Marked recaptures cannot be more than either catch.' : x === 0 ? 'No marked animals came back, so no estimate is possible. Catch more.' : 'Estimate: ' + f(m * c / x, 0) + ' animals (marked × second catch ÷ marked recaptures).'; };
    body.append(button('Estimate the population', est), s, head('From biosphere to ecosystem'), list(['Biosphere: all places with life', 'Biomes: large regions such as savanna, grassland, fynbos, forest and desert', 'Ecosystem: living things and their non-living surroundings', 'Community, population, individual'], 'ol')); run(); est();
  });

  lab('vertrepro', 'Reproduction in vertebrates', 'CAPS Gr 12', body => {
    body.append(p('Animals trade number of young against care for each one. Pick an animal.'));
    chooser(body, 'vr-a', 'Animal', { 'Frog': ['external', 'eggs laid in water', 'little'], 'Tilapia': ['external', 'eggs, held in the mouth', 'protects eggs and young'], 'Crocodile': ['internal', 'shelled eggs (oviparous)', 'guards nest and young'], 'Chicken': ['internal', 'shelled eggs (oviparous)', 'precocial chicks, brooded'], 'Puff adder': ['internal', 'eggs hatch inside (ovoviviparous)', 'none after birth'], 'Elephant': ['internal', 'live young fed by a placenta (viviparous)', 'many years'] },
      v => table(['Fertilisation', 'Development', 'Parental care'], [v]));
    body.append(p('The amniotic egg, with its shell and membranes, freed reptiles and birds from laying in water. Precocial young can move and feed soon after birth; altricial young are helpless.'), head('Two strategies'), h('div', { class: 'row' }, field('vr-n', 'Young produced', 'number', 2000, { min: 1, max: 1000000, step: 1 }), field('vr-s', 'Percent that become adults', 'number', 0.5, { min: 0, max: 100, step: 0.1 })));
    const o = out(), run = () => { o.textContent = 'About ' + f(num('vr-n') * num('vr-s') / 100, 1) + ' reach adulthood.'; };
    body.append(button('Compare the survivors', run), o); run();
  });

  lab('humanevo', 'Human evolution', 'CAPS Gr 12', body => {
    body.append(p('Humans and other apes share a common ancestor: we did not evolve from today’s apes. Compare brain size in some relatives.'));
    const cv = canvas('he2-cv', 700, 260, 'Average brain volume of five hominins');
    bars(cv, ['A. afarensis', 'H. habilis', 'H. erectus', 'Neanderthal', 'H. sapiens'], [{ name: 'brain volume (cm³, approximate)', color: C.teal, values: [450, 610, 900, 1450, 1350] }]);
    body.append(cv, table(['Species', 'Lived about'], [['Australopithecus afarensis', '3.9 to 2.9 million years ago'], ['Homo habilis', '2.4 to 1.4 million'], ['Homo erectus', '1.9 million to 110 000'], ['Neanderthals', '400 000 to 40 000'], ['Homo naledi (South Africa)', '335 000 to 236 000'], ['Homo sapiens', '300 000 to now']]),
      p('This is not one straight line: several species lived at the same time.'), head('Trends'), list(['Upright walking: foramen magnum under the skull, bowl-shaped pelvis', 'Bigger brain, flatter face, smaller teeth and jaws', 'Tools, fire and language']), head('Evidence'), list(['Fossils: Taung child, Mrs Ples and Little Foot from South Africa', 'DNA: we are very close to chimpanzees; mitochondrial DNA points to an African origin (Out of Africa)']));
  });

  lab('senses', 'Senses, brain and hormone glands', 'CAPS Gr 12', body => {
    body.append(p('See how the eye adjusts.'), h('div', { class: 'row' }, field('se-d', 'Distance to the object (metres)', 'number', 0.3, { min: 0.1, max: 100, step: 0.1 }), field('se-l', 'Brightness (0 dark to 10 glare)', 'number', 8, { min: 0, max: 10, step: 1 })));
    const o = out(), run = () => { const near = num('se-d') < 6, br = num('se-l'); o.textContent = (near ? 'Near object: ciliary muscles contract, suspensory ligaments slacken, the lens becomes rounder. ' : 'Distant object: ciliary muscles relax, ligaments pull tight, the lens is flatter. ') + (br > 6 ? 'Bright light: the pupil narrows.' : br < 4 ? 'Dim light: the pupil widens.' : 'The pupil is in between.'); };
    body.append(button('Test the eye', run), o, head('Hearing'), list(['Ear canal → eardrum vibrates', 'Three small bones pass it on', 'Cochlea hair cells make impulses', 'Auditory nerve → brain'], 'ol'),
      head('Brain'), table(['Part', 'Job'], [['Cerebrum', 'thinking, memory, voluntary movement'], ['Cerebellum', 'balance and smooth movement'], ['Medulla oblongata', 'breathing and heart rate'], ['Hypothalamus', 'temperature and water balance']]),
      head('Glands'), table(['Gland', 'Hormone', 'Effect'], [['Pituitary', 'growth hormone, TSH, ADH (released)', 'growth, controls glands, saves water'], ['Thyroid', 'thyroxine', 'metabolic rate'], ['Adrenal', 'adrenaline, aldosterone', 'fight or flight, salt balance'], ['Pancreas', 'insulin, glucagon', 'blood glucose'], ['Ovaries and testes', 'oestrogen, progesterone, testosterone', 'sexual development']])); run();
  });
})();
