// Closes the last life sciences gaps: history of life, gas exchange in animals, and Grade 5 and 6 activities in simple words.
(function () {
  const { h, field, num, val, canvas, prep, lineChart, table, note, out, button, C } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const f = (v, d) => (+v.toFixed(d)).toLocaleString('en');
  const list = (items, tag) => h(tag || 'ul', {}, items.map(t => h('li', { text: t })));
  const head = t => h('h4', { text: t }), p = t => h('p', { text: t });
  const pick = (body, id, label, keys, show) => { const s = field(id, label, 'select', keys[0], { options: keys.map(k => [k, k]) }), o = out(); body.append(s, o); const el = s.querySelector('select'), run = () => o.replaceChildren(...[].concat(show(el.value))); el.onchange = run; run(); };

  lab('lifehistory', 'History of life on Earth', 'CAPS Gr 10 and 12', body => {
    body.append(p('Earth is about 4600 million years old. Choose an event to see when it happened.'));
    const E = { 'First life (bacteria)': [3500, 'Traces in very old rocks, such as those near Barberton.'], 'Oxygen builds up in the air': [2400, 'Made by photosynthesising bacteria.'], 'First cells with a nucleus': [1800, 'Larger, complex cells.'], 'First animals': [600, 'Soft-bodied sea life.'], 'Cambrian explosion': [539, 'Many animal groups appear.'], 'Plants on land': [470, 'Small moss-like plants.'], 'Four-legged animals': [375, 'Vertebrates move onto land.'], 'Dinosaurs': [230, 'Ruled the land for over 160 million years.'], 'Mammals': [200, 'Small at first.'], 'Dinosaur extinction': [66, 'Birds survived; mammals then spread.'], 'Our species': [0.3, 'Homo sapiens, in Africa.'] };
    const cv = canvas('lh-cv', 700, 90, 'Time line of Earth with the chosen event marked');
    body.append(cv);
    pick(body, 'lh-e', 'Event', Object.keys(E), k => { const [ma, why] = E[k], x = prep(cv), W = cv.width - 40, at = 20 + (1 - ma / 4600) * W; x.fillStyle = '#999'; x.fillRect(20, 42, W, 6); x.fillStyle = C.red; x.beginPath(); x.arc(at, 45, 9, 0, 7); x.fill(); x.fillStyle = '#222'; x.textAlign = 'left'; x.fillText('Earth forms', 20, 72); x.textAlign = 'right'; x.fillText('today', 20 + W, 72); x.textAlign = 'left';
      return p('About ' + (ma < 1 ? f(ma * 1000000, 0) + ' years' : f(ma, 0) + ' million years') + ' ago. ' + why); });
    body.append(head('Five mass extinctions'), list(['445 million years ago (end Ordovician)', 'about 372 (late Devonian)', '252 (end Permian, the largest)', '201 (end Triassic)', '66 (end Cretaceous)']),
      head('Dating with carbon-14'), field('lh-c', 'Percent of carbon-14 left', 'number', 25, { min: 0.2, max: 100, step: 0.1 }));
    const o = out(), run = () => { const c = num('lh-c'); o.textContent = 'Age about ' + f(5730 * Math.log(100 / c) / Math.LN2, 0) + ' years (half-life 5730 years). Carbon-14 only works up to about 50 000 years; older rocks need other elements.'; };
    body.append(button('Work out the age', run), o, head('Evidence'), list(['Fossils in layers: deeper layers are usually older', 'Mesosaurus fossils in both Africa and South America: the land was once joined', 'Living “old” forms such as the coelacanth'])); run();
  });

  lab('gasexchange', 'Gas exchange in animals', 'CAPS Gr 11', body => {
    body.append(p('Every gas exchange surface is thin, moist and large. Choose an animal.'));
    const G = { 'Earthworm': ['moist skin with blood capillaries', 'must stay damp'], 'Insect': ['tracheae: air tubes right to the cells', 'spiracles open and close to save water'], 'Fish': ['gills', 'blood flows against the water (countercurrent)'], 'Frog': ['moist skin and simple lungs', 'skin does much of the work in water'], 'Bird': ['lungs with air sacs', 'air flows one way through the lungs'], 'Human': ['lungs with alveoli', 'breathed in and out by the diaphragm and ribs'] };
    pick(body, 'ge-a', 'Animal', Object.keys(G), k => table(['Surface', 'Special point'], [G[k]]));
    body.append(head('Why fish blood flows the other way'), p('Compare the oxygen along a gill when blood and water flow the same way or in opposite ways.'), field('ge-f', 'Flow of blood', 'select', 'counter', { options: [['counter', 'against the water'], ['same', 'with the water']] }));
    const o = out(), cv = canvas('ge-cv', 700, 220, 'Oxygen in water and in blood along the gill'), s = body.querySelector('#ge-f');
    const run = () => { const c = val('ge-f') === 'counter', xs = Array.from({ length: 101 }, (_, i) => i), water = xs.map(x => c ? 100 - 0.8 * x : 50 + 50 * Math.exp(-x / 20)), blood = xs.map(x => c ? 80 - 0.8 * x : 50 - 50 * Math.exp(-x / 20));
      lineChart(cv, [{ name: 'water', color: C.blue, xs, ys: water, width: 2 }, { name: 'blood', color: C.red, xs, ys: blood, width: 2 }], { ymin: 0, ymax: 100, xmax: 100, xlabel: 'along the gill, from where water enters' });
      o.textContent = c ? 'Water always has more oxygen than the blood beside it, so the blood keeps taking it in: it can leave with about 80 %.' : 'The two soon reach the same level, about 50 %, and exchange stops.'; };
    s.onchange = run; body.append(o, cv, note('A simplified model of the idea.')); run();
  });

  // ---------- Grades 5 and 6 ----------
  function quiz(body, items) {
    const o = out(); let i = 0, right = 0;
    const show = () => { if (i === items.length) { o.replaceChildren(p('You got ' + right + ' of ' + items.length + '.'), button('Play again', () => { i = right = 0; show(); })); return; }
      const [q, opts, why] = items[i];
      o.replaceChildren(h('p', {}, h('b', { text: (i + 1) + ' of ' + items.length + ': ' + q })), h('div', { class: 'row' }, ...opts.map((x, n) => ({ x, n, k: Math.random() })).sort((a, b) => a.k - b.k).map(({ x, n }) => button(x, () => { if (!n) right++; i++; o.replaceChildren(p((n ? 'Not quite: it is “' + opts[0] + '”. ' : 'Yes. ') + why), button('Next', show)); })))); };
    body.append(o); show();
  }

  lab('bones', 'My skeleton', 'CAPS Gr 5', body => {
    body.append(p('Your skeleton holds you up, protects soft parts and, with muscles, lets you move. Feel the bones as you answer.'));
    quiz(body, [['Which bones protect your brain?', ['Skull', 'Ribs', 'Hips'], 'The skull is like a helmet.'], ['Which bones protect your heart and lungs?', ['Ribs', 'Skull', 'Fingers'], 'They make a cage.'], ['What holds your back up?', ['Spine', 'Kneecap', 'Jaw'], 'It is made of many small bones.'], ['Where two bones meet and move is a…', ['joint', 'muscle', 'nerve'], 'Your elbow is one.'], ['What pulls bones so they move?', ['Muscles', 'Skin', 'Hair'], 'Muscles work in pairs.']]);
    body.append(head('Other animals'), list(['Vertebrates have a skeleton inside: fish, frogs, birds, people.', 'Insects and crabs have a hard skeleton outside.', 'Worms and jellyfish have no hard skeleton.']));
  });

  lab('foodchain', 'Build a food chain', 'CAPS Gr 5', body => {
    body.append(p('A food chain shows who eats whom. It starts with a plant, which gets its energy from the Sun.'));
    quiz(body, [['Grass is eaten by the…', ['grasshopper', 'eagle', 'snake'], 'It eats plants.'], ['The grasshopper is eaten by the…', ['frog', 'grass', 'Sun'], 'The frog eats insects.'], ['The frog is eaten by the…', ['snake', 'grass', 'grasshopper'], 'The snake hunts frogs.'], ['The snake is eaten by the…', ['eagle', 'frog', 'grass'], 'The eagle is at the top.'], ['Which one makes its own food?', ['grass', 'eagle', 'frog'], 'Plants are producers.']]);
    body.append(head('The whole chain'), p('Sun → grass → grasshopper → frog → snake → eagle. The arrow means “gives energy to”.'));
  });

  lab('plantfood', 'How plants make food', 'CAPS Gr 6', body => {
    body.append(p('Leaves use light, water and a gas from the air (carbon dioxide) to make sugar. They give out oxygen. This is photosynthesis.'), h('div', { class: 'row' }, ...[['pf-l', 'Sunlight'], ['pf-w', 'Water'], ['pf-c', 'Carbon dioxide']].map(([i, t]) => field(i, t, 'check', true))));
    const o = out(), run = () => { const no = [['pf-l', 'sunlight'], ['pf-w', 'water'], ['pf-c', 'carbon dioxide']].filter(x => !val(x[0])).map(x => x[1]); o.textContent = no.length ? 'No food is made: the leaf is missing ' + no.join(' and ') + '.' : 'The leaf makes sugar and gives out oxygen. Extra sugar is stored as starch.'; };
    body.append(button('Make food', run), o, head('Where the food goes'), list(['Roots: carrot, sweet potato', 'Stems: sugar cane', 'Seeds: maize, beans', 'Fruit: orange, banana'])); run();
  });

  lab('healthyfood', 'Food groups and my plate', 'CAPS Gr 6', body => {
    body.append(p('We need different foods for different jobs.'), table(['Food group', 'What it does', 'Examples'], [['Carbohydrates', 'energy', 'maize, bread, rice'], ['Proteins', 'growth and repair', 'beans, eggs, meat, fish'], ['Fats', 'stored energy', 'oil, nuts, butter'], ['Vitamins and minerals', 'health', 'fruit and vegetables'], ['Water', 'everything in the body', 'clean water']]));
    quiz(body, [['Which food is mostly for energy?', ['maize porridge', 'spinach', 'water'], 'It is full of starch.'], ['Which helps you grow and repair?', ['beans', 'sweets', 'cooking oil'], 'Beans have protein.'], ['Which gives vitamin C?', ['orange', 'bread', 'butter'], 'Fruit has vitamins.'], ['Which should you eat only a little of?', ['sweets', 'vegetables', 'water'], 'Lots of sugar harms teeth and health.']]);
  });

  lab('ecosystem', 'Ecosystems: everything is connected', 'CAPS Gr 6', body => {
    body.append(p('An ecosystem is the living things in a place and the non-living things around them. See what happens in a pond when one thing changes.'));
    const W = { 'Nothing changes': 'Plants, insects, frogs and birds stay in balance.', 'Frogs disappear': 'Insects increase and eat more plants; birds that eat frogs go hungry.', 'The plants die': 'Insects starve, then the frogs and birds. There is also less oxygen in the water.', 'The pond dries up': 'Fish and tadpoles die; animals that can, move away.', 'Rubbish and poison get in': 'Small water animals die first, so everything that eats them suffers.' };
    pick(body, 'ec-c', 'What changes?', Object.keys(W), k => p(W[k]));
    body.append(head('Parts of an ecosystem'), table(['Living', 'Non-living'], [['plants, animals, germs, fungi', 'sunlight, water, air, soil, temperature']]));
  });
})();
