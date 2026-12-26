// Stage 3 (CAPS Grades 4 to 6, Life and Living): short activities in simple words.
(function () {
  const { h, field, num, val, canvas, prep, note, out, button, C } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const list = (items, tag) => h(tag || 'ul', {}, items.map(t => h('li', { text: t })));
  const head = t => h('h4', { text: t }), p = t => h('p', { text: t });

  // sort each thing into one of the groups; every answer says why
  function sorter(body, groups, items) {
    const o = out(); let i = 0, right = 0;
    const show = () => { if (i === items.length) { o.replaceChildren(p('You sorted ' + right + ' of ' + items.length + ' correctly.'), button('Play again', () => { i = right = 0; show(); })); return; }
      const [name, g, why] = items[i];
      o.replaceChildren(h('p', {}, h('b', { text: (i + 1) + ' of ' + items.length + ': ' + name })), h('div', { class: 'row' }, ...groups.map(x => button(x, () => { if (x === g) right++; i++; o.replaceChildren(p((x === g ? 'Yes. ' : 'Not quite: it is “' + g + '”. ') + why), button('Next', show)); })))); };
    body.append(o); show();
  }

  lab('living', 'Living or not living?', 'CAPS Gr 4', body => {
    body.append(p('Living things move, breathe, sense, grow, have young, get rid of waste and need food. Sort these.'));
    sorter(body, ['Living', 'Once living', 'Never living'], [['A goat', 'Living', 'It does all seven things.'], ['A stone', 'Never living', 'It does not grow or feed.'], ['A wooden chair', 'Once living', 'Wood came from a tree.'], ['A mushroom', 'Living', 'It grows and makes spores.'], ['A car', 'Never living', 'It moves, but it does not grow or have young.'], ['A dry fallen leaf', 'Once living', 'It was part of a plant.'], ['A bean plant', 'Living', 'Plants grow, sense light and have young.']]);
  });

  lab('parts', 'Parts of plants and animals', 'CAPS Gr 4', body => {
    body.append(p('Which part does the job?'));
    sorter(body, ['Roots', 'Stem', 'Leaves', 'Flower'], [['Takes in water from the soil', 'Roots', 'Roots also hold the plant in place.'], ['Holds the plant up', 'Stem', 'It carries water up too.'], ['Makes the plant’s food', 'Leaves', 'Leaves use sunlight.'], ['Makes seeds', 'Flower', 'Seeds grow into new plants.']]);
    body.append(head('Animals'), list(['Head: eyes, ears, nose and mouth sense and feed', 'Body: holds the heart, lungs and stomach', 'Legs, wings or fins: for moving', 'Skin, fur, feathers or scales: for protection']));
  });

  lab('plantneeds', 'What does a plant need?', 'CAPS Gr 4', body => {
    body.append(p('Choose what the plant gets, then wait two weeks.'), h('div', { class: 'row' }, ...[['pn-w', 'Water'], ['pn-l', 'Light'], ['pn-a', 'Air'], ['pn-t', 'Warmth']].map(([i, l]) => field(i, l, 'check', true))));
    const o = out(), cv = canvas('pn-cv', 320, 200, 'The plant after two weeks');
    const run = () => { const has = k => val('pn-' + k), miss = [['w', 'water'], ['l', 'light'], ['a', 'air'], ['t', 'warmth']].filter(x => !has(x[0])).map(x => x[1]);
      const x = prep(cv), dead = !has('w') || !has('a'), pale = !has('l'), tall = dead ? 50 : !has('t') ? 60 : pale ? 150 : 110, col = dead ? '#8a6d3b' : pale ? '#c9c34a' : C.green;
      x.fillStyle = '#8a6d3b'; x.fillRect(110, 180, 100, 20); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = pale ? 3 : 7; x.beginPath(); x.moveTo(160, 180); x.lineTo(160, 180 - tall); x.stroke();
      for (const d of [-1, 1]) { x.beginPath(); x.ellipse(160 + d * 22, 180 - tall * 0.7 + (dead ? 12 : 0), 22, pale ? 5 : 10, dead ? d * 0.9 : -d * 0.4, 0, 7); x.fill(); }
      o.textContent = !miss.length ? 'With water, light, air and warmth the plant is green and strong.' : 'Without ' + miss.join(' and ') + ': ' + (dead ? 'the plant wilts and dies.' : pale ? 'the plant grows thin and yellow.' : 'the plant grows very slowly.'); };
    body.append(button('Run two weeks', run), o, cv, note('For a fair test in real life, change only one thing at a time.')); run();
  });

  lab('habitats', 'Habitats: who lives where?', 'CAPS Gr 4 and 5', body => {
    body.append(p('A habitat gives a living thing food, water, shelter and space. Put each one in its home.'));
    sorter(body, ['Pond', 'Grassland', 'Forest', 'Desert'], [['Frog', 'Pond', 'Its eggs and tadpoles need water.'], ['Zebra', 'Grassland', 'It eats grass and runs in open land.'], ['Monkey', 'Forest', 'It climbs trees for food and safety.'], ['Welwitschia plant', 'Desert', 'It can live with very little rain.'], ['Water lily', 'Pond', 'Its leaves float.'], ['Gemsbok', 'Desert', 'It saves water and stands heat.']]);
    body.append(head('Look after them'), p('Plants and animals are found all over Earth: on land, in fresh water and in the sea. When a habitat is damaged, the living things in it are in danger.'));
  });

  lab('lifecycle', 'Life cycles', 'CAPS Gr 5', body => {
    const S = { 'Butterfly': ['egg', 'caterpillar (larva)', 'pupa', 'adult butterfly'], 'Frog': ['eggs', 'tadpole', 'froglet with legs', 'adult frog'], 'Chicken': ['egg', 'chick', 'young hen or rooster', 'adult'], 'Bean plant': ['seed', 'seedling', 'adult plant with flowers', 'pods with new seeds'] };
    body.append(p('A life cycle goes round: the adult makes the start of the next one.'), field('lc-a', 'Living thing', 'select', 'Butterfly', { options: Object.keys(S).map(k => [k, k]) }));
    const o = out(), s = body.querySelector('#lc-a'); let i = 0;
    const show = () => { const c = S[s.value]; o.replaceChildren(p('Stage ' + (i + 1) + ' of 4: ' + c[i] + (i === 3 ? '. Then it starts again at ' + c[0] + '.' : '.'))); };
    s.onchange = () => { i = 0; show(); }; body.append(o, button('Next stage', () => { i = (i + 1) % 4; show(); })); show();
  });

  lab('foodprocess', 'Keeping and processing food', 'CAPS Gr 6', body => {
    body.append(p('Food goes bad when germs grow on it. Processing changes food so it lasts longer or is nicer to eat.'));
    sorter(body, ['Drying', 'Cooling', 'Heating', 'Salting or sugaring'], [['Biltong hung in moving air', 'Drying', 'Germs need water. (Salt helps too.)'], ['Milk in a fridge', 'Cooling', 'Cold slows germs down.'], ['Pasteurised milk', 'Heating', 'Heat kills most germs.'], ['Jam', 'Salting or sugaring', 'Lots of sugar draws water out of germs.'], ['Dried beans', 'Drying', 'Without water they keep for months.'], ['Tinned fish', 'Heating', 'Heated in a sealed tin.']]);
    body.append(head('From farm to plate'), list(['Grow or catch', 'Clean and sort', 'Process: cut, mill, cook or ferment', 'Pack and label', 'Transport, store, eat'], 'ol'));
  });
})();
