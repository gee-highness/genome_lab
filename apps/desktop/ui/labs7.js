// Stage 1 (EGCSE 6884): magnification, movement in and out of cells, photosynthesis.
(function () {
  const { h, field, num, canvas, lineChart, note, out, button, $, C } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const f = (v, d) => (+v.toFixed(d)).toLocaleString('en');

  lab('magnify', 'Magnification: how big is it really?', 'EGCSE 3.0; IGCSE 2; CAPS Gr 10', body => {
    body.append(h('p', {}, 'Measure the drawing or photograph in millimetres, then divide by the magnification: actual size = image size ÷ magnification. One millimetre is 1000 micrometres (µm).'),
      h('div', { class: 'row' }, field('mg-i', 'Image size (mm)', 'number', 40, { min: 0.1, max: 1000, step: 0.1 }), field('mg-m', 'Magnification (times)', 'number', 400, { min: 1, max: 1000000, step: 1 })));
    const o = out(), run = () => { const i = num('mg-i'), m = num('mg-m'), a = i / m;
      o.replaceChildren(h('p', { text: 'Actual size = ' + f(i, 1) + ' mm ÷ ' + f(m, 0) + ' = ' + f(a, 6) + ' mm = ' + f(a * 1000, 3) + ' µm.' })); };
    const q = out(); let ask;
    const next = () => { const um = [7, 10, 20, 50, 80, 100][Math.random() * 6 | 0], m = [100, 200, 400, 1000][Math.random() * 4 | 0]; ask = um * m / 1000; q.replaceChildren(h('p', { text: 'A cell is ' + um + ' µm across. How wide, in mm, is its drawing at ' + m + ' times magnification?' })); };
    body.append(button('Check the size', run), o, h('h4', { text: 'Now you try' }), q, h('div', { class: 'row' }, field('mg-a', 'Your answer (mm)', 'number', '', { min: 0, max: 1000, step: 0.1 })));
    const r = out();
    body.append(button('Check my answer', () => { const t = $('mg-a').value; r.textContent = t === '' ? 'Type a number first.' : Math.abs(+t - ask) < 0.051 ? 'Right: image size = actual size × magnification.' : 'Not yet. Multiply the actual size by the magnification, then divide micrometres by 1000.'; }), button('New question', () => { next(); r.textContent = ''; $('mg-a').value = ''; }), r);
    run(); next();
  });

  // Teaching model: potato cells balance about 0.30 mol/dm³ sucrose; mass change flattens as cells become turgid or plasmolysed.
  const change = c => c < 0.3 ? 18 * (0.3 - c) / 0.3 : -25 * Math.min(1, (c - 0.3) / 0.55);
  lab('osmosis', 'Diffusion and osmosis: what moves in and out of cells', 'EGCSE 4.0; IGCSE 3; CAPS Gr 10', body => {
    body.append(h('p', {}, 'Osmosis is the net movement of water through a partially permeable membrane, from higher water potential (dilute) to lower (concentrated). Put potato cylinders into sugar solutions and see the mass change.'),
      h('div', { class: 'row' }, field('os-c', 'Sucrose solution (mol per dm³)', 'number', 0.1, { min: 0, max: 1, step: 0.05 }), field('os-m', 'Starting mass (g)', 'number', 5, { min: 0.5, max: 50, step: 0.1 })));
    const o = out(), cv = canvas('os-cv', 700, 240, 'Percentage change in mass against sucrose concentration');
    const run = () => { const c = num('os-c'), m = num('os-m'), p = change(c), now = Math.abs(p) < 1 ? 'about the same: the solution is isotonic with the cells' : p > 0 ? 'gains water: the outside is hypotonic and the plant cells become turgid' : 'loses water: the outside is hypertonic, the cells become flaccid and then plasmolysed';
      o.replaceChildren(h('p', { text: 'Mass goes from ' + f(m, 2) + ' g to ' + f(m * (1 + p / 100), 2) + ' g (' + (p > 0 ? '+' : '') + f(p, 1) + ' %). The potato ' + now + '.' }));
      const xs = Array.from({ length: 101 }, (_, i) => i / 100);
      lineChart(cv, [{ name: 'change in mass (%)', color: C.blue, xs, ys: xs.map(change), width: 2 }, { name: 'no change', color: '#999', xs, ys: xs.map(() => 0), dash: [4, 4] }], { ymin: -30, ymax: 25, xmax: 1, xlabel: 'sucrose (mol per dm³)' }); };
    body.append(button('Run the experiment', run), o, cv, note('A teaching model with typical values. Real potatoes differ: repeat each solution and take an average.'),
      h('h4', { text: 'Three ways in and out' }), h('ul', {}, ['Diffusion: particles spread from higher to lower concentration. No energy needed.', 'Osmosis: water only, through a partially permeable membrane. No energy needed.', 'Active transport: from lower to higher concentration, using energy from respiration (root hair cells taking up mineral ions).'].map(t => h('li', { text: t }))),
      h('h4', { text: 'Why size matters' }), h('div', { class: 'row' }, field('os-s', 'Side of a cube-shaped cell or block (mm)', 'number', 2, { min: 0.1, max: 100, step: 0.1 })));
    const s = out(), sa = () => { const a = num('os-s'); s.replaceChildren(h('p', { text: 'Surface area ' + f(6 * a * a, 2) + ' mm², volume ' + f(a * a * a, 3) + ' mm³, so ' + f(6 / a, 2) + ' mm² of surface for each mm³. Bigger blocks have less surface for their volume, so diffusion supplies them more slowly.' })); };
    body.append(button('Compare surface and volume', sa), s); run(); sa();
  });

  // Teaching model of limiting factors: the slower of light and carbon dioxide sets the rate, scaled by temperature (enzymes).
  const temp = t => t <= 0 || t >= 45 ? 0 : t <= 30 ? Math.pow(2, (t - 30) / 10) : (45 - t) / 15;
  const rate = (l, c, t) => 100 * temp(t) * Math.min(l / (l + 25) * 1.25, c / (c + 0.04) * 1.375);
  lab('photosynthesis', 'Photosynthesis: find the limiting factor', 'EGCSE 6.2; IGCSE 6; CAPS Gr 10', body => {
    body.append(h('p', {}, 'Plants make glucose from carbon dioxide and water using light energy caught by chlorophyll: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Whatever is in shortest supply limits the rate.'),
      h('div', { class: 'row' }, field('ph-l', 'Light (% of full sunlight)', 'number', 30, { min: 0, max: 100, step: 5 }), field('ph-c', 'Carbon dioxide (%)', 'number', 0.04, { min: 0, max: 0.2, step: 0.01 }), field('ph-t', 'Temperature (°C)', 'number', 25, { min: 0, max: 50, step: 1 })));
    const o = out(), cv = canvas('ph-cv', 700, 240, 'Rate of photosynthesis against light');
    const run = () => { const l = num('ph-l'), c = num('ph-c'), t = num('ph-t'), r = rate(l, c, t), up = [['light', rate(Math.min(100, l + 20), c, t)], ['carbon dioxide', rate(l, c + 0.04, t)], ['temperature', rate(l, c, t + 5)]].sort((a, b) => b[1] - a[1])[0];
      o.replaceChildren(h('p', { text: 'Rate: ' + f(r, 0) + ' (relative units). ' + (up[1] - r > 2 ? 'The limiting factor to raise here is ' + up[0] + '.' : 'Raising any one factor a little changes almost nothing: the plant is close to its best here.') }));
      const xs = Array.from({ length: 101 }, (_, i) => i);
      lineChart(cv, [{ name: 'your carbon dioxide', color: C.green, xs, ys: xs.map(x => rate(x, c, t)), width: 2 }, { name: 'greenhouse, 0.1 % CO₂', color: C.orange, xs, ys: xs.map(x => rate(x, 0.1, t)), dash: [6, 4] }], { ymin: 0, ymax: 105, xmax: 100, xlabel: 'light (% of full sunlight)' }); };
    body.append(button('Run the plant', run), o, cv, note('A teaching model: real plants also depend on water, leaf age and species.')); run();
  });

  // Teaching model of a potometer: each condition multiplies the rate of water uptake.
  const water = (t, hum, wind, light) => 4 * Math.pow(1.6, (t - 20) / 10) * (100 - hum) / 50 * (1 + 0.6 * wind / (wind + 2)) / 1.3 * (0.2 + 0.8 * light / 100);
  lab('transpiration', 'Transpiration: how fast does a plant lose water?', 'EGCSE 7.1; IGCSE 8; CAPS Gr 10', body => {
    body.append(h('p', {}, 'Water evaporates from leaf cells and leaves through the stomata. This pulls more water up the xylem. A potometer measures the uptake as a bubble moving along a tube.'),
      h('div', { class: 'row' }, field('tr-t', 'Temperature (°C)', 'number', 25, { min: 5, max: 40, step: 1 }), field('tr-h', 'Humidity (%)', 'number', 50, { min: 0, max: 100, step: 5 }), field('tr-w', 'Wind (metres per second)', 'number', 1, { min: 0, max: 10, step: 0.5 }), field('tr-l', 'Light (%)', 'number', 80, { min: 0, max: 100, step: 5 })));
    const o = out(), cv = canvas('tr-cv', 700, 220, 'Water uptake against humidity');
    const run = () => { const t = num('tr-t'), hu = num('tr-h'), w = num('tr-w'), l = num('tr-l'), r = water(t, hu, w, l);
      o.replaceChildren(h('p', { text: 'The bubble moves ' + f(r, 1) + ' mm each minute, ' + f(r * 10, 0) + ' mm in 10 minutes. ' + (hu >= 95 ? 'The air is almost full of water vapour, so little can evaporate.' : l < 20 ? 'In the dark most stomata close.' : 'Warm, dry, moving air and light all speed it up.') }));
      const xs = Array.from({ length: 101 }, (_, i) => i);
      lineChart(cv, [{ name: 'your conditions', color: C.blue, xs, ys: xs.map(x => water(t, x, w, l)), width: 2 }, { name: 'no wind', color: C.orange, xs, ys: xs.map(x => water(t, x, 0, l)), dash: [6, 4] }], { ymin: 0, xmax: 100, xlabel: 'humidity (%)' }); };
    body.append(button('Run the potometer', run), o, cv, note('A teaching model. Change one condition at a time to make a fair test.'),
      h('h4', { text: 'Two tubes, two jobs' }), h('ul', {}, ['Xylem carries water and mineral ions up from the roots.', 'Phloem carries sucrose and amino acids to wherever they are used or stored (translocation).'].map(x => h('li', { text: x })))); run();
  });

  // Energy and nutrients per 100 g, rounded typical values
  const FOOD = { maize: ['Maize porridge (cooked)', 70, 1.7, 0.4, 15], beans: ['Beans (cooked)', 127, 8.7, 0.5, 23], spinach: ['Leafy greens (cooked)', 25, 3, 0.4, 4], chicken: ['Chicken (cooked)', 190, 27, 8, 0], milk: ['Full cream milk', 62, 3.3, 3.3, 4.8], orange: ['Orange', 47, 0.9, 0.1, 12], oil: ['Cooking oil', 884, 0, 100, 0] };
  lab('diet', 'Balanced diet and digestion', 'EGCSE 6.1 and 6.3; IGCSE 7; CAPS Gr 9', body => {
    body.append(h('p', {}, 'Build a day of food and see the energy and the main nutrients. A balanced diet has all the nutrients in the right amounts for your age and activity.'),
      h('div', { class: 'row' }, ...Object.entries(FOOD).map(([k, v]) => field('di-' + k, v[0] + ' (grams)', 'number', { maize: 600, beans: 200, spinach: 100, chicken: 100, milk: 250, orange: 150, oil: 20 }[k], { min: 0, max: 3000, step: 10 }))));
    const o = out(), run = () => { const sum = [1, 2, 3, 4].map(i => Object.entries(FOOD).reduce((a, [k, v]) => a + v[i] * num('di-' + k) / 100, 0));
      o.replaceChildren(h('p', { text: 'Energy ' + f(sum[0] * 4.184, 0) + ' kJ (' + f(sum[0], 0) + ' kcal). Protein ' + f(sum[1], 0) + ' g, fat ' + f(sum[2], 0) + ' g, carbohydrate ' + f(sum[3], 0) + ' g.' }), h('p', { text: num('di-orange') < 50 && num('di-spinach') < 50 ? 'Very little fruit or greens: watch vitamin C, iron and fibre.' : 'Fruit or greens are there for vitamins, minerals and fibre.' })); };
    body.append(button('Check this day', run), o, note('Rounded typical values, for learning only. It is not advice about your own diet.'),
      h('h4', { text: 'Where food is broken down' }), h('ol', {}, ['Mouth: teeth break food up; amylase starts on starch.', 'Stomach: acid kills germs; protease starts on protein.', 'Small intestine: bile spreads fat into droplets; amylase, protease and lipase finish the job; villi absorb the products.', 'Large intestine: water is absorbed. What is left leaves the body.'].map(x => h('li', { text: x }))),
      h('h4', { text: 'Food tests' }), h('ul', {}, ['Starch: iodine solution turns blue-black.', 'Reducing sugar: heat with Benedict’s solution; blue turns green, orange or brick red.', 'Protein: biuret test turns purple.', 'Fat: ethanol then water gives a cloudy white layer.'].map(x => h('li', { text: x })))); run();
  });

  lab('respiration', 'Respiration and breathing: the oxygen debt', 'EGCSE 9.0; IGCSE 11 and 12; CAPS Gr 9', body => {
    body.append(h('p', {}, 'Cells release energy from glucose. With oxygen (aerobic): glucose + oxygen → carbon dioxide + water, much energy. Without enough oxygen, muscles also respire anaerobically: glucose → lactic acid, little energy.'),
      h('div', { class: 'row' }, field('re-e', 'Exercise effort (0 rest to 10 flat out)', 'number', 7, { min: 0, max: 10, step: 1 }), field('re-m', 'Minutes of exercise', 'number', 4, { min: 1, max: 10, step: 1 })));
    const o = out(), cv = canvas('re-cv', 700, 220, 'Breathing rate during exercise and recovery');
    const run = () => { const e = num('re-e'), m = num('re-m') | 0, debt = Math.max(0, e - 5) * m, rest = 14, peak = rest + e * 3, back = 2 + debt / 5;
      const xs = Array.from({ length: 201 }, (_, i) => i / 10), y = t => t <= m ? rest + (peak - rest) * (1 - Math.exp(-t * 1.8)) : rest + (peak - rest) * (1 - Math.exp(-m * 1.8)) * Math.exp(-(t - m) * 3 / back);
      lineChart(cv, [{ name: 'breaths per minute', color: C.red, xs, ys: xs.map(y), width: 2 }], { ymin: 0, ymax: 50, xmax: 20, xlabel: 'minutes' });
      o.replaceChildren(h('p', { text: 'Breathing rises from about ' + rest + ' to ' + peak + ' breaths a minute. ' + (debt ? 'Lactic acid built up, so you keep breathing fast after stopping to pay back the oxygen debt.' : 'The effort is mostly aerobic, so breathing settles soon after stopping.') })); };
    body.append(button('Run the exercise', run), o, cv, note('A teaching model of a typical teenager. Real values differ from person to person.'),
      h('h4', { text: 'Gas exchange in the alveoli' }), h('p', { text: 'Alveoli have a very large surface, thin moist walls and many capillaries. Oxygen diffuses into the blood; carbon dioxide diffuses out.' })); run();
  });
})();
