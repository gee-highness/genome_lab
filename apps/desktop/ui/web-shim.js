// Web/PWA shim: lets the desktop UI run in a browser. Offline teaching models run in WebAssembly
// (crates/genome-wasm); genes and the Evidence pack are plain files cached by the service worker.
// Online-only data (structures, cancer, drugs, ClinVar, live species) needs the desktop app.
(function () {
  if (window.__TAURI__) return;
  let wasm = null, genes = null, pack = null, offline = false;
  try { offline = localStorage.getItem('gl-offline') === '1'; } catch (e) {}
  const ready = (async () => {
    const m = await import('./genome-wasm.js');
    wasm = await m.loadGenome('genome.wasm');
  })();
  const api = async req => {
    await ready;
    const r = wasm.call(req);
    if (r.error !== undefined) throw r.error;
    return r.ok;
  };
  const getGenes = async () => genes || (genes = (await (await fetch('genes.json')).json()).genes);
  const getPack = async () => pack || (pack = await (await fetch('evidence-pack.json')).json());
  const info = () => ({ offline, files: 0, bytes: 0, bundled: 0 });
  const desk = () => Promise.reject('This data comes from the desktop app (it has an offline snapshot). The web app runs the teaching models, lessons and the evidence pack offline.');
  const H = {
    list_factors: () => api({ op: 'factors' }),
    mutate_one: a => api({ op: 'mutate_one', cds: a.cds, pos: a.pos, base: a.base }),
    run_factor: a => api({ op: 'run_factor', cds: a.cds, factor: a.factor, rate: a.rate, seed: a.seed }),
    evolve: a => api(Object.assign({ op: 'evolve' }, a.req)),
    population: a => api(Object.assign({ op: 'population' }, a.p)),
    experiment: a => api(Object.assign({ op: 'experiment' }, a.req)),
    traits: () => api({ op: 'traits' }),
    cross: a => api({ op: 'cross', trait_id: a.traitId, mother: a.mother, father: a.father, offspring: a.offspring, seed: a.seed }),
    api: async a => JSON.stringify(await (await ready, wasm.call(JSON.parse(a.request)))),
    list_genes: getGenes,
    list_hotspots: () => Promise.resolve([]),
    compare_structures: () => Promise.resolve(null),
    list_species: () => Promise.resolve([['homo_sapiens', 'Human']]),
    offline_status: async () => info(),
    offline_info: async () => info(),
    set_offline: async a => { offline = !!a.offline; return info(); },
    clear_cache: async () => info(),
    evidence_status: async () => { const p = await getPack(); return { version: p.version, date: p.date, sections: p.sections.map(s => s.name), bytes: JSON.stringify(p).length, origin: 'bundled' }; },
    evidence_section: async a => { const s = (await getPack()).sections.find(x => x.name === a.name); return s ? s.text : null; },
    evidence_import: () => Promise.reject('Importing a pack needs the desktop app; the web app updates when the site updates.'),
    gl_log: async () => null,
    fetch_gene: desk, structure: desk, fold: desk, species_tree: desk, cancer_studies: desk, gene_mutations: desk, known_drugs: desk, clinvar: desk,
  };
  window.__TAURI__ = { core: { invoke: (c, a) => H[c] ? Promise.resolve().then(() => H[c](a || {})) : Promise.reject('unknown command ' + c) } };
  window.GL_WEB = true;
})();
