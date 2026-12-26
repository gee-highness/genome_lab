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
    body.append(button('Work it out', run), o, h('h4', { text: 'Now you try' }), q, h('div', { class: 'row' }, field('mg-a', 'Your answer (mm)', 'number', '', { min: 0, max: 1000, step: 0.1 })));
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
})();
