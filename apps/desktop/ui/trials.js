// Medicine tab: clinical trials snapshot (ClinicalTrials.gov) from the offline Evidence pack. Information only.
(function () {
  const { h, $ } = window.GLH;
  const STATUS = { RECRUITING: 'Recruiting', ACTIVE_NOT_RECRUITING: 'Active, not recruiting', COMPLETED: 'Completed', NOT_YET_RECRUITING: 'Not yet recruiting', TERMINATED: 'Terminated' };
  const PHASE = { PHASE1: 'Phase 1', PHASE2: 'Phase 2', PHASE3: 'Phase 3', PHASE4: 'Phase 4', EARLY_PHASE1: 'Early phase 1', NA: 'n/a' };
  window.setupTrials = async function () {
    const host = $('trials-body'); if (!host) return;
    let d; try { d = JSON.parse(await window.__TAURI__.core.invoke('evidence_section', { name: 'trials' })); } catch (e) { host.textContent = 'Trials data is not in this evidence pack.'; return; }
    const sel = h('select', { id: 'tr-pick', 'aria-label': 'Condition' }); for (const c of d.conditions) sel.append(new Option(c.label, c.id));
    const out = h('div');
    const show = () => {
      const c = d.conditions.find(x => x.id === sel.value); out.replaceChildren();
      out.append(h('p', {}, h('b', { text: c.recruiting_total + ' interventional trials are recruiting worldwide.' }), ' In South Africa: ' + c.recruiting_south_africa + ' recruiting (' + c.ever_south_africa + ' registered ever). In Eswatini: ' + c.recruiting_eswatini + ' recruiting (' + c.ever_eswatini + ' registered ever).'));
      const t = h('table'); t.append(h('tr', {}, ...['Trial', 'Phase', 'Status', 'Sponsor', 'Enrolment', 'Tests'].map(x => h('th', { text: x }))));
      for (const s of c.studies) t.append(h('tr', {}, h('td', {}, h('a', { href: 'https://clinicaltrials.gov/study/' + s.nct, target: '_blank', rel: 'noopener', text: s.nct }), ' ' + s.title), h('td', { text: s.phase.map(p => PHASE[p] || p).join(' / ') || 'n/a' }), h('td', { text: STATUS[s.status] || s.status }), h('td', { text: s.sponsor }), h('td', { text: s.enrollment == null ? '' : String(s.enrollment) }), h('td', { text: s.interventions.join(', ') })));
      out.append(t, h('p', { class: 'hint', text: 'Showing the 12 most recently started. Source: ' + d.source + ', fetched ' + d.fetched + '. ' + d.note }));
    };
    sel.onchange = show;
    host.replaceChildren(h('label', {}, h('span', { text: 'Condition' }), h('br'), sel), out); show();
  };
})();
