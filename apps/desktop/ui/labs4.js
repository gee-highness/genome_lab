// L1 cell model, L2 where genes work in the body, L3 environment. Teaching models only: no medical advice, no dosing.
(function () {
  const { h, field, canvas, lineChart, table, note, out, button, $ } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const SAY = { ok: 'in the healthy range', raised: 'raised or reduced, a mild or carrier-level effect', high: 'strongly affected' };
  const STORY = {
    pah: ['PAH (phenylalanine hydroxylase) is an enzyme in the liver. It turns the amino acid phenylalanine (Phe) from food into tyrosine. When the gene is changed (for example R408W) the enzyme works much less, Phe piles up in the blood and is pushed down a side route. Untreated, high Phe harms the developing brain, which is why babies are screened at birth and managed with a low-Phe diet. Move the diet slider to see why diet matters only when the enzyme is weak.', 'Concept only. Real management is set by a metabolic clinic.'],
    lct: ['LCT makes lactase, the enzyme in the small intestine that splits milk sugar (lactose). In most mammals, and most adults worldwide, the gene is switched down after weaning. A change near the gene (for example −13910 C>T in people of European descent, and other changes in other populations) keeps it on, called lactase persistence. Undigested lactose reaches gut bacteria, which ferment it to gas and acids.', 'Being unable to digest lactose is common and normal, not a disease.'],
    hbb: ['HBB makes the beta chain of haemoglobin. The sickle change (E6V, one letter in the DNA) swaps one amino acid, so deoxygenated HbS sticks into rigid fibres and bends the red cell. Low oxygen makes it much worse. One copy (trait) usually gives few problems, and in places with malaria it protects against severe malaria. That is why the gene stays common: switch malaria on below and watch which genotype survives best.', 'Fitness numbers are teaching values, not measurements.'],
    cftr: ['CFTR is a channel that lets chloride out of cells lining the airway, so water follows and keeps the surface liquid thin enough for cilia to clear mucus. The common F508del change makes the protein fold wrongly, so very few channels reach the surface. Thin liquid means thick mucus and infections. The slider is an idea of how some modern treatments help misfolded channels reach the surface. It is a concept, not a dosing tool.', 'Concept only. Treatment is decided by a specialist team.']
  };
  lab('cellmodel', 'Cell model: a gene change alters a pathway', 'IB D1.2/D2.5; AP 4 and 6; CAPS Gr 12 gene expression and enzymes; A-level biology; university biochemistry', body => {
    body.append(h('p', {}, 'Follow one gene change up from DNA to protein to pathway to body. Choose a gene, choose which version of it a person has, then change the environment and watch the amount of the chemical that matters. The models are small and honest: they show the direction and shape of the effect, not exact patient numbers.'));
    const ids = ['pah', 'lct', 'hbb', 'cftr'], sel = h('select', { id: 'cm-gene', 'aria-label': 'Gene' }); ids.forEach(i => sel.append(new Option(GL_CELL[i].gene + ': ' + GL_CELL[i].title, i)));
    const gsel = h('select', { id: 'cm-geno', 'aria-label': 'Genotype' }), env = h('input', { id: 'cm-env', type: 'range' }), envl = h('label', { for: 'cm-env' }), envv = h('output', { for: 'cm-env' });
    const mal = h('input', { id: 'cm-mal', type: 'checkbox' }), malw = h('label', { class: 'hide' }, mal, ' Malaria is common where these people live (environment factor)');
    const cv = canvas('cm-cv', 700, 240, 'Chart of the chemical level over time'), o = out(), story = h('div'), mc = canvas('cm-mal-cv', 700, 200, 'Fitness of each genotype');
    body.append(h('label', {}, 'Gene ', sel), ' ', h('label', {}, 'Genotype ', gsel), h('div', {}, envl, ' ', env, ' ', envv), malw, cv, o, mc, story);
    const set = () => { const m = GL_CELL[sel.value]; gsel.replaceChildren(...m.geno.map(g => new Option(g[1], g[0]))); env.min = m.env.min; env.max = m.env.max; env.step = m.env.step || 1; env.value = m.env.val; envl.textContent = m.env.label;
      malw.className = m.id === 'hbb' ? '' : 'hide'; mc.style.display = m.id === 'hbb' ? '' : 'none'; story.replaceChildren(h('p', {}, STORY[m.id][0]), note(STORY[m.id][1])); draw(); };
    function draw() {
      const m = GL_CELL[sel.value], e = +env.value; envv.textContent = e; o.replaceChildren();
      const series = m.geno.map((g, i) => ({ name: g[1], color: [GLH.C.green, GLH.C.orange, GLH.C.red][i], ys: m.sim(g[2], e).ys, xs: m.sim(g[2], e).xs, width: g[0] === gsel.value ? 3 : 1, dash: g[0] === gsel.value ? [] : [5, 4] }));
      lineChart(cv, series, { xlabel: 'time (hours)', ymin: 0 });
      const g = m.geno.find(x => x[0] === gsel.value), r = m.sim(g[2], e);
      o.append(h('div', { text: g[1] + ': ' + r.final.toFixed(1) + ' ' + r.unit + ', ' + SAY[r.level] + '.' }));
      if (m.id === 'pah') o.append(h('div', { text: 'Side route (phenylpyruvate) flow: ' + r.side.toFixed(1) + ' units. Enzyme activity here is ' + Math.round(g[2] * 100) + '% of normal.' }));
      if (m.id === 'cftr') o.append(h('div', { text: 'Channels at the surface: ' + Math.round(r.channels * 100) + '% of normal.' }));
      if (m.id === 'hbb') { const w = m.fitness(mal.checked), q = m.equilibrium(w); GLH.bars(mc, ['No sickle gene (AA)', 'Carrier (AS)', 'Sickle disease (SS)'], [{ name: 'chance of surviving to have children', color: GLH.C.teal, values: [w.aa, w.as, w.ss] }], { ymax: 1.1, label: 'Fitness by genotype' });
        o.append(h('div', { text: mal.checked ? 'With malaria, carriers do best, so selection keeps the sickle allele in the population at about ' + (q * 100).toFixed(0) + '% (a balance, called heterozygote advantage).' : 'Without malaria the sickle allele is slowly lost from the population, because carriers have no advantage.' })); }
      o.append(note('Teaching model: shape and direction are real, numbers are illustrative. Not for diagnosis or treatment.'));
    }
    sel.onchange = set; gsel.onchange = draw; env.oninput = draw; mal.onchange = draw; set();
  });

  // L2: where a gene is switched on. Textbook-level, not measured expression values.
  const WHERE = [
    ['HBB', ['Red blood cell precursors in bone marrow'], 'Without working beta globin the red cells carry oxygen badly (sickle cell disease, thalassaemia).', 'hbb'],
    ['PAH', ['Liver'], 'The liver clears phenylalanine from the blood; low activity gives PKU.', 'pah'],
    ['LCT', ['Lining of the small intestine'], 'Lactase sits on the gut surface where milk sugar is digested.', 'lct'],
    ['CFTR', ['Airway lining', 'Pancreatic ducts', 'Intestine', 'Sweat glands'], 'Salt and water balance in several organs, so cystic fibrosis affects lungs, digestion and sweat.', 'cftr'],
    ['INS', ['Beta cells of the pancreas'], 'Insulin is made only here, then released into the blood.'],
    ['TYR', ['Melanocytes in skin, hair and eye'], 'Tyrosinase makes melanin pigment; loss gives albinism.'],
    ['OPN1LW', ['Cone cells of the retina'], 'Opsin for long-wavelength (red) light; changes cause red-green colour vision differences.'],
    ['F8', ['Liver and other blood-vessel lining cells'], 'Clotting factor VIII; loss gives haemophilia A (X-linked).'],
    ['MYH7', ['Heart muscle'], 'A heart muscle myosin; some changes cause cardiomyopathy.'],
    ['DMD', ['Skeletal and heart muscle'], 'Dystrophin protects muscle fibres; loss gives Duchenne muscular dystrophy (X-linked).']
  ];
  lab('whereexpressed', 'Where a gene works in the body', 'IB D2.1/D3.1; AP 4; CAPS Gr 12; A-level cell specialisation', body => {
    body.append(h('p', {}, 'Every cell carries the same DNA, but each cell type switches on only the genes it needs. That is why one gene change can harm one organ and not another. Choose a gene to see where it works and what goes wrong. These are textbook-level facts, not measured expression values.'));
    const sel = h('select', { 'aria-label': 'Gene' }); WHERE.forEach((w, i) => sel.append(new Option(w[0], i))); const o = out(); body.append(h('label', {}, 'Gene ', sel), o);
    const show = () => { const w = WHERE[+sel.value]; o.replaceChildren(h('h3', { text: w[0] }), h('p', {}, h('b', { text: 'Switched on in: ' }), w[1].join('; ')), h('p', { text: w[2] }), w[3] ? button('Open its cell model', () => { window.openLab('cellmodel'); const s = $('cm-gene'); s.value = w[3]; s.onchange(); }) : h('span'), note('Reference-level summary. For measured tissue expression see GTEx (gtexportal.org).')); };
    sel.onchange = show; show();
  });
})();
