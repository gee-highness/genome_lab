// Stage 1 (EGCSE 6884), the rest of biology: cells, classification, circulation, excretion, control, plant responses, reproduction, ecology.
(function () {
  const { h, field, num, val, canvas, prep, lineChart, bars, table, note, out, button, $, C } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const f = (v, d) => (+v.toFixed(d)).toLocaleString('en');
  const list = (items, tag) => h(tag || 'ul', {}, items.map(t => h('li', { text: t })));
  // the question stays on screen, the right choice is marked, then Next
  const answer = (o, question, choices, right, why, next) => { const msg = h('p', { role: 'status' }), row = h('div', { class: 'row' });
    for (const c of choices) row.append(h('button', { class: 'opt', text: c, onclick: e => { if (row.dataset.done) return; row.dataset.done = '1'; const good = c === right; e.currentTarget.classList.add(good ? 'ok' : 'bad'); [...row.children].find(x => x.textContent === right).classList.add('ok'); msg.textContent = (good ? 'Yes. ' : 'Not quite: it is “' + right + '”. ') + why; const b = button('Next', () => next(good)); o.append(b); b.focus(); } }));
    o.replaceChildren(h('p', {}, h('b', { text: question })), row, msg); };
  window.GL_ANSWER = answer;
  const pick = (id, label, opts) => field(id, label, 'select', opts[0][0], { options: opts });

  lab('cellbasics', 'Cells and living things', 'EGCSE 1 and 2; IGCSE 1 and 2; CAPS Gr 10', body => {
    const PARTS = [['Cell membrane', 'controls what goes in and out', 1, 1, 1], ['Cytoplasm', 'where many reactions happen', 1, 1, 1], ['Nucleus', 'holds the DNA and controls the cell', 1, 1, 0], ['Loop of DNA', 'the genetic material, with no nucleus around it', 0, 0, 1], ['Mitochondria', 'aerobic respiration', 1, 1, 0], ['Ribosomes', 'make proteins', 1, 1, 1], ['Cell wall', 'supports and protects (cellulose in plants)', 0, 1, 1], ['Chloroplasts', 'photosynthesis', 0, 1, 0], ['Large vacuole', 'cell sap that keeps the cell firm', 0, 1, 0]];
    body.append(h('p', {}, 'Choose a cell to see which parts it has.'), pick('cb-t', 'Cell', [['2', 'Animal cell'], ['3', 'Plant cell'], ['4', 'Bacterium']]));
    const o = out(), run = () => { const i = +val('cb-t'); o.replaceChildren(table(['Part', 'What it does'], PARTS.filter(p => p[i]).map(p => [p[0], p[1]]))); };
    $('cb-t') || 0; body.append(o, h('h4', { text: 'Seven signs of life (MRS GREN)' }), list(['Movement', 'Respiration', 'Sensitivity', 'Growth', 'Reproduction', 'Excretion', 'Nutrition']),
      h('h4', { text: 'Levels of organisation' }), list(['Cell: a muscle cell', 'Tissue: muscle tissue, similar cells working together', 'Organ: the heart, several tissues', 'Organ system: the circulatory system', 'Organism: the whole person'], 'ol'));
    body.querySelector('#cb-t').onchange = run; run();
  });

  const KINDS = { 'Lion': 'Mammal', 'Frog': 'Amphibian', 'Crocodile': 'Reptile', 'Ostrich': 'Bird', 'Tilapia': 'Fish', 'Grasshopper': 'Insect', 'Spider': 'Arachnid', 'Crab': 'Crustacean', 'Millipede': 'Myriapod' };
  const KEY = [['Does it have a backbone?', 1, 2], ['Does it have hair and feed its young on milk?', 'Mammal', 3], ['Does it have three pairs of legs?', 'Insect', 6], ['Does it have feathers?', 'Bird', 4], ['Does it have dry scales?', 'Reptile', 5], ['Does it have fins and gills all its life?', 'Fish', 'Amphibian'], ['Does it have four pairs of legs?', 'Arachnid', 7], ['Does it have two pairs of antennae?', 'Crustacean', 'Myriapod']];
  lab('classify', 'Classification: use a key', 'EGCSE 1.2; IGCSE 1; CAPS Gr 11', body => {
    body.append(h('p', {}, 'A dichotomous key asks yes or no questions until only one group is left. Pick an animal and answer about it.'), pick('cl-a', 'Animal', Object.keys(KINDS).map(k => [k, k])));
    const o = out(); let at;
    const step = () => { const q = KEY[at]; const go = n => { if (typeof n === 'number') { at = n; step(); } else o.replaceChildren(h('p', { text: n === KINDS[val('cl-a')] ? 'Right: a ' + val('cl-a').toLowerCase() + ' belongs to the group ' + n + '.' : 'That path ends at ' + n + ', which is not right for a ' + val('cl-a').toLowerCase() + '. Start again and look at each question.' }), button('Start the key again', start)); };
      o.replaceChildren(h('p', { text: q[0] }), h('div', { class: 'row' }, button('Yes', () => go(q[1])), button('No', () => go(q[2])))); };
    const start = () => { at = 0; step(); };
    body.append(o, h('h4', { text: 'Five kingdoms' }), list(['Animals', 'Plants', 'Fungi', 'Protoctists', 'Prokaryotes (bacteria)']), h('p', { text: 'Each species has a two-part Latin name: genus, then species. A lion is Panthera leo.' }));
    body.querySelector('#cl-a').onchange = start; start();
  });

  lab('heart', 'Heart and circulation', 'EGCSE 7.2; IGCSE 9; CAPS Gr 10', body => {
    body.append(h('p', {}, 'The heart is two pumps. The right side sends blood to the lungs; the left side sends it round the body at higher pressure. Valves keep it moving one way.'),
      h('div', { class: 'row' }, field('he-r', 'Heart rate (beats per minute)', 'number', 70, { min: 30, max: 220, step: 1 }), field('he-s', 'Blood pumped each beat (cm³)', 'number', 70, { min: 30, max: 200, step: 5 })));
    const o = out(), cv = canvas('he-cv', 700, 220, 'Blood pumped each minute against heart rate');
    const run = () => { const r = num('he-r'), s = num('he-s'); o.replaceChildren(h('p', { text: 'Each side pumps ' + f(r * s / 1000, 1) + ' litres a minute (heart rate × volume per beat). During exercise both rise, so muscles get oxygen and glucose faster.' }));
      const xs = Array.from({ length: 191 }, (_, i) => 30 + i); lineChart(cv, [{ name: 'litres per minute', color: C.red, xs, ys: xs.map(x => x * s / 1000), width: 2 }], { ymin: 0, xmax: 220, xlabel: 'beats per minute' }); };
    body.append(button('Run the heart', run), o, cv, h('h4', { text: 'One trip round' }), list(['Body → vena cava → right atrium → right ventricle', 'Pulmonary artery → lungs, where blood takes in oxygen', 'Pulmonary vein → left atrium → left ventricle', 'Aorta → body'], 'ol'),
      h('h4', { text: 'Vessels and blood' }), table(['Part', 'Job or feature'], [['Artery', 'thick muscular wall, carries blood away from the heart'], ['Vein', 'thin wall and valves, carries blood back'], ['Capillary', 'one cell thick, where substances are exchanged'], ['Red cells', 'carry oxygen using haemoglobin'], ['White cells', 'defend against germs'], ['Platelets', 'help blood clot'], ['Plasma', 'carries dissolved food, hormones and waste']]),
      note('Coronary heart disease: the arteries feeding the heart narrow. Smoking, a fatty diet, stress and little exercise raise the risk.')); run();
  });

  lab('kidney', 'Excretion: what the kidneys do', 'EGCSE 10; IGCSE 13; CAPS Gr 11', body => {
    body.append(h('p', {}, 'Kidneys filter the blood, take back what the body needs and send the rest away as urine: urea, extra water and extra salts.'),
      h('div', { class: 'row' }, field('ki-w', 'Water taken in today (litres)', 'number', 2.5, { min: 0, max: 8, step: 0.1 }), field('ki-s', 'Water lost as sweat (litres)', 'number', 0.5, { min: 0, max: 6, step: 0.1 })));
    const o = out(), run = () => { const w = num('ki-w'), s = num('ki-s'), u = w - s - 0.7, urine = Math.max(0.5, u);
      o.replaceChildren(h('p', { text: 'About ' + f(urine, 1) + ' litres of urine. ' + (u < 0.5 ? 'Water is short: the kidneys save all they can, urine is small in amount and dark, and you should feel thirsty.' : urine > 2 ? 'Plenty of water: urine is pale and dilute.' : 'Water is roughly in balance.') })); };
    body.append(button('Check the urine', run), o, note('A teaching model: about 0.7 litres is lost in breath, skin and faeces. Not health advice.'),
      h('h4', { text: 'Inside a kidney tubule' }), table(['Substance', 'Filtered out of blood?', 'Taken back?'], [['Glucose', 'yes', 'all of it in a healthy person'], ['Water', 'yes', 'most of it'], ['Salts', 'yes', 'as much as needed'], ['Urea', 'yes', 'little, most leaves in urine'], ['Proteins and blood cells', 'no, too large', 'not needed']]),
      h('p', { text: 'If kidneys fail, dialysis cleans the blood through a partially permeable membrane, or a donated kidney can be transplanted.' })); run();
  });

  lab('control', 'Nerves, hormones and keeping balance', 'EGCSE 11; IGCSE 14 and 15; CAPS Gr 12', body => {
    body.append(h('p', {}, 'Test your reaction time: press Start, wait for “Press now”, then press the same button as fast as you can.'));
    const r = out(), times = []; let timer = 0, at = 0;
    const b = button('Start reaction test', () => {
      if (at) { const t = Math.round(performance.now() - at); at = 0; times.push(t); b.textContent = 'Start reaction test'; r.textContent = t + ' ms. Average of ' + times.length + ': ' + Math.round(times.reduce((a, x) => a + x) / times.length) + ' ms.'; }
      else if (timer) { clearTimeout(timer); timer = 0; b.textContent = 'Start reaction test'; r.textContent = 'Too soon. Wait for “Press now”.'; }
      else { b.textContent = 'Wait…'; r.textContent = ''; timer = setTimeout(() => { timer = 0; at = performance.now(); b.textContent = 'Press now'; }, 1000 + Math.random() * 2500); }
    });
    body.append(b, r, h('h4', { text: 'A reflex arc' }), list(['Stimulus: a hot pan', 'Receptor in the skin', 'Sensory neurone', 'Relay neurone in the spinal cord', 'Motor neurone', 'Effector: an arm muscle pulls the hand away'], 'ol'),
      h('h4', { text: 'Blood glucose after a meal' }), field('co-g', 'Sugar and starch in the meal (grams)', 'number', 60, { min: 0, max: 200, step: 5 }));
    const o = out(), cv = canvas('co-cv', 700, 220, 'Blood glucose over three hours after a meal');
    const run = () => { const g = num('co-g'), xs = Array.from({ length: 181 }, (_, i) => i), y = t => 5 + g / 25 * (t / 35) * Math.exp(1 - t / 35);
      lineChart(cv, [{ name: 'blood glucose (mmol per litre)', color: C.purple, xs, ys: xs.map(y), width: 2 }], { ymin: 0, ymax: 15, xmax: 180, xlabel: 'minutes after eating' });
      o.textContent = 'Glucose peaks near ' + f(y(35), 1) + ' mmol per litre. The pancreas releases insulin, and the liver stores glucose as glycogen. When glucose runs low, glucagon releases it again.'; };
    body.append(button('Run the meal', run), o, cv, note('A teaching model of a person without diabetes. Not health advice.'),
      h('h4', { text: 'Nerves and hormones compared' }), table(['', 'Nerves', 'Hormones'], [['Signal', 'electrical impulse', 'chemical in the blood'], ['Speed', 'very fast', 'slower'], ['Lasts', 'a short time', 'longer']]),
      h('h4', { text: 'Temperature and drugs' }), list(['Too hot: sweating and wider blood vessels near the skin. Too cold: shivering and narrower vessels.', 'A drug changes how the body works. Alcohol slows reactions and damages the liver; tobacco harms lungs and heart; antibiotics kill bacteria, not viruses.'])); run();
  });

  lab('tropism', 'Plant responses: growing towards light', 'EGCSE 11.4; IGCSE 14; CAPS Gr 12', body => {
    body.append(h('p', {}, 'Auxin is made in the shoot tip. It gathers on the shaded side, those cells grow longer, and the shoot bends towards the light.'),
      h('div', { class: 'row' }, pick('tp-s', 'Light comes from', [['r', 'the right'], ['l', 'the left'], ['t', 'above'], ['n', 'nowhere (dark)']]), pick('tp-c', 'Shoot tip', [['on', 'left on'], ['cap', 'covered with foil'], ['off', 'cut off']]), field('tp-h', 'Hours', 'number', 24, { min: 0, max: 72, step: 1 })));
    const o = out(), cv = canvas('tp-cv', 320, 220, 'A shoot bending');
    const run = () => { const s = val('tp-s'), c = val('tp-c'), hr = num('tp-h'), dir = s === 'r' ? 1 : s === 'l' ? -1 : 0, a = c === 'on' ? dir * 60 * (1 - Math.exp(-hr / 18)) : 0;
      const x = prep(cv), len = c === 'off' ? 90 : 90 + hr * (s === 'n' ? 1.1 : 0.7), end = a * Math.PI / 180; let px = 160, py = 210; x.fillStyle = '#8a6d3b'; x.fillRect(110, 208, 100, 12); x.strokeStyle = s === 'n' ? '#c9c34a' : C.green; x.lineWidth = 8; x.beginPath(); x.moveTo(px, py); for (let i = 1; i <= 20; i++) { px += Math.sin(end * i / 20) * len / 20; py -= Math.cos(end * i / 20) * len / 20; x.lineTo(px, py); } x.stroke();
      o.textContent = c === 'off' ? 'No tip, no auxin: the shoot barely grows or bends.' : c === 'cap' ? 'The covered tip cannot detect light, so the shoot grows straight.' : s === 'n' ? 'In the dark it grows tall, thin and yellow, searching for light.' : dir ? 'The shoot has bent ' + f(Math.abs(a), 0) + '° towards the light: positive phototropism.' : 'Light from above: auxin is even, so it grows straight.'; };
    body.append(button('Test the shoot', run), o, cv, note('A teaching model: real shoots bend by different amounts.'), h('p', { text: 'Roots grow downwards with gravity (positive gravitropism); shoots grow upwards. Gardeners use plant hormones to help cuttings root and to kill weeds.' }));
    for (const id of ['tp-s', 'tp-c']) body.querySelector('#' + id).onchange = run; run();
  });

  lab('reproduction', 'Human reproduction, cycles and health', 'EGCSE 13; IGCSE 16; CAPS Gr 12', body => {
    body.append(h('p', {}, 'Choose a day of a 28-day menstrual cycle. Real cycles differ between people and from month to month.'), field('rp-d', 'Day of the cycle', 'number', 14, { min: 1, max: 28, step: 1 }));
    const o = out(), cv = canvas('rp-cv', 700, 220, 'Hormone levels over a 28 day cycle');
    const bump = (d, m, w) => Math.exp(-(((d - m) / w) ** 2));
    const run = () => { const d = num('rp-d') | 0;
      o.textContent = 'Day ' + d + ': ' + (d <= 5 ? 'menstruation, the uterus lining is shed.' : d < 13 ? 'the lining rebuilds and an egg matures (FSH, oestrogen).' : d <= 15 ? 'ovulation: a surge of LH releases the egg.' : 'progesterone keeps the lining thick in case of pregnancy. If there is none, its level falls.');
      const xs = Array.from({ length: 28 }, (_, i) => i + 1), line = (name, color, fn) => ({ name, color, xs, ys: xs.map(fn), width: 2 });
      lineChart(cv, [line('oestrogen', C.blue, x => 10 + 80 * bump(x, 12, 3) + 30 * bump(x, 21, 5)), line('LH', C.red, x => 8 + 90 * bump(x, 13.5, 1)), line('progesterone', C.orange, x => 5 + 75 * bump(x, 21, 4)), { name: 'your day', color: '#999', xs: [d, d], ys: [0, 100], dash: [4, 4] }], { ymin: 0, ymax: 100, xmax: 28, xlabel: 'day' }); };
    body.append(button('Show this day', run), o, cv, note('Simplified shapes. Do not use this to prevent or plan a pregnancy.'),
      h('h4', { text: 'From egg to baby' }), list(['Fertilisation in the oviduct', 'The embryo implants in the uterus lining', 'The placenta passes oxygen and food in, and waste out', 'Birth after about 9 months'], 'ol'),
      h('h4', { text: 'Birth control' }), table(['Method', 'Protects against STIs?'], [['Abstinence', 'yes'], ['Condom', 'yes, it lowers the risk'], ['Pill, injection, implant', 'no'], ['IUD (coil)', 'no'], ['Sterilisation', 'no']]),
      h('h4', { text: 'HIV and other STIs' }), list(['HIV passes through unprotected sex, infected blood, and from mother to baby (also in breast milk). Not through hugging, sharing cups or insect bites.', 'It attacks white blood cells. Without treatment this can lead to AIDS.', 'Antiretroviral treatment lets people live long lives and greatly lowers passing it on.', 'Testing, condoms and early treatment protect you and others. A clinic can help in private.'])); run();
  });

  lab('foodweb', 'Food chains, energy and nutrient cycles', 'EGCSE 16; IGCSE 19; CAPS Gr 10', body => {
    body.append(h('p', {}, 'Only part of the energy at one level reaches the next. The rest leaves as heat from respiration, or stays in waste and uneaten parts.'),
      h('div', { class: 'row' }, field('fw-e', 'Energy in the grass (kJ per m² a year)', 'number', 20000, { min: 100, max: 100000, step: 100 }), field('fw-p', 'Percent passed on each step', 'number', 10, { min: 1, max: 20, step: 1 })));
    const o = out(), cv = canvas('fw-cv', 700, 240, 'Energy at each level of the food chain');
    const run = () => { const e = num('fw-e'), p = num('fw-p') / 100, v = [0, 1, 2, 3].map(i => e * p ** i);
      bars(cv, ['grass', 'grasshopper', 'frog', 'snake'], [{ name: 'energy (kJ per m² a year)', color: C.green, values: v }]);
      o.textContent = 'The snake level gets ' + f(v[3], 2) + ' kJ of the ' + f(e, 0) + ' kJ that the grass stored. That is why food chains are short.'; };
    body.append(button('Run the chain', run), o, cv, h('h4', { text: 'Who is who' }), list(['Producer: makes food by photosynthesis', 'Primary consumer: eats producers', 'Secondary and tertiary consumers: eat consumers', 'Decomposers: fungi and bacteria that break down dead things']),
      h('h4', { text: 'Carbon cycle' }), list(['Photosynthesis takes carbon dioxide from the air.', 'Respiration and burning put it back.', 'Feeding passes carbon on; decomposers return it from dead things.']),
      h('h4', { text: 'Nitrogen cycle' }), list(['Nitrogen-fixing bacteria (in the roots of beans) and lightning make nitrogen usable.', 'Nitrifying bacteria turn ammonium into nitrates, which plants take up.', 'Decomposers release ammonium; denitrifying bacteria return nitrogen to the air.'])); run();
  });

  lab('pollution', 'Biodiversity, pollution and conservation', 'EGCSE 17 and 18; IGCSE 20 and 21; CAPS Gr 11', body => {
    body.append(h('p', {}, 'Fertiliser washed into water feeds algae. They block light, plants die, bacteria rot them and use up oxygen, and fish die. This is eutrophication.'), field('po-f', 'Fertiliser reaching the pond (0 none to 10 a lot)', 'number', 4, { min: 0, max: 10, step: 1 }));
    const o = out(), cv = canvas('po-cv', 700, 220, 'Algae and oxygen against fertiliser'), algae = x => 100 / (1 + Math.exp((5 - x) / 1.2)), oxy = x => 9 - 8 * algae(x) / 100;
    const run = () => { const v = num('po-f'), xs = Array.from({ length: 101 }, (_, i) => i / 10);
      lineChart(cv, [{ name: 'oxygen (mg per litre)', color: C.blue, xs, ys: xs.map(oxy), width: 2 }, { name: 'algae (0 to 10)', color: C.green, xs, ys: xs.map(x => algae(x) / 10), width: 2 }, { name: 'your pond', color: '#999', xs: [v, v], ys: [0, 10], dash: [4, 4] }], { ymin: 0, ymax: 10, xmax: 10, xlabel: 'fertiliser' });
      o.textContent = 'Oxygen is about ' + f(oxy(v), 1) + ' mg per litre. ' + (oxy(v) < 4 ? 'Most fish cannot live here.' : 'Fish can live here.'); };
    body.append(button('Test the pond', run), o, cv, note('A teaching model: real ponds also depend on depth, flow and weather.'), h('h4', { text: 'Count with quadrats' }), h('div', { class: 'row' }, field('po-n', 'Plants counted in all quadrats', 'number', 36, { min: 0, max: 10000, step: 1 }), field('po-q', 'Number of 1 m² quadrats', 'number', 12, { min: 1, max: 100, step: 1 }), field('po-a', 'Field area (m²)', 'number', 500, { min: 1, max: 100000, step: 1 })));
    const s = out(), est = () => { s.textContent = 'Estimate: ' + f(num('po-n') / num('po-q') * num('po-a'), 0) + ' plants in the field. Place quadrats at random so the sample is fair.'; };
    body.append(button('Estimate the number', est), s, h('h4', { text: 'Other harm, and what helps' }), list(['Carbon dioxide and methane add to global warming.', 'Sulfur dioxide causes acid rain.', 'Deforestation loses habitats and soil; plastic waste harms wildlife.', 'Helping: protected areas, replanting, seed banks, breeding programmes, recycling and fishing limits.'])); run(); est();
  });
})();
