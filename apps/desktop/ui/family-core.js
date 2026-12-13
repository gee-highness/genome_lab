// Family mode maths: no DOM, so scripts/test_family.mjs can check it. Times are ACTIVE seconds only.
(function (root) {
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
  const MIN_DAY = 60, DONE_SEC = 300; // a day counts with 1 active minute; 5 minutes is real practice

  function track(act, ctx, sec, now) {
    act.days = act.days || {}; act.labs = act.labs || {};
    const k = dayKey(now), d = act.days[k] = act.days[k] || { t: 0, by: {} };
    d.t += sec; d.by[ctx] = (d.by[ctx] || 0) + sec;
    if (ctx.startsWith('lab:')) { const l = lab(act, ctx.slice(4)); l.sec += sec; l.last = k; }
    const keys = Object.keys(act.days).sort(); while (keys.length > 120) delete act.days[keys.shift()];
    return act;
  }
  const lab = (act, id) => (act.labs[id] = act.labs[id] || { opens: 0, sec: 0, acts: 0, last: null });
  const opened = (act, id, now) => { act.labs = act.labs || {}; const l = lab(act, id); l.opens++; l.last = dayKey(now); return act; };
  const acted = (act, id) => { act.labs = act.labs || {}; lab(act, id).acts++; return act; };

  const pctOf = (a, b) => (b ? Math.round(100 * a / b) : null);
  function marks(progress, checkpoints, games) {
    const les = { right: 0, of: 0, n: 0 }, ex = { right: 0, of: 0, n: 0 }, cp = { right: 0, of: 0, n: 0 }, gm = { right: 0, of: 0, n: 0 };
    for (const [id, r] of Object.entries(progress || {})) { const t = id.startsWith('nsc:') ? ex : les; t.right += r.right; t.of += r.of; t.n++; }
    for (const r of Object.values(checkpoints || {})) if (r.attempts) { cp.right += r.best; cp.of += r.of; cp.n++; }
    for (const v of Object.values(games || {})) { gm.right += v; gm.of += 10; gm.n++; }
    const cat = t => ({ n: t.n, right: t.right, of: t.of, pct: pctOf(t.right, t.of) });
    const c = { lessons: cat(les), exams: cat(ex), checkpoints: cat(cp), games: cat(gm) };
    const ps = Object.values(c).map(x => x.pct).filter(x => x != null);
    c.overall = ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : null;
    return c;
  }

  function report(data, now) {
    const act = data.activity || { days: {}, labs: {} }, today = dayKey(now || Date.now()), goal = data.goal || 60, name = data.name || 'The learner';
    const secOn = k => (act.days[k] ? act.days[k].t : 0);
    const days = []; for (let i = 6; i >= 0; i--) { const k = addDays(today, -i); days.push({ date: k, min: Math.round(secOn(k) / 60), active: secOn(k) >= MIN_DAY }); }
    const fortnight = []; for (let i = 13; i >= 0; i--) { const k = addDays(today, -i); fortnight.push({ date: k, min: Math.round(secOn(k) / 60) }); }
    let prev = 0; for (let i = 7; i <= 13; i++) prev += secOn(addDays(today, -i));
    const minutes = days.reduce((a, d) => a + d.min, 0), activeDays = days.filter(d => d.active).length;
    let streak = 0; { let k = secOn(today) >= MIN_DAY ? today : addDays(today, -1); while (secOn(k) >= MIN_DAY && streak < 400) { streak++; k = addDays(k, -1); } }
    const m = marks(data.progress, data.checkpoints, data.games);
    const labs = (data.labs || []).map(l => {
      const a = act.labs[l.id] || { opens: 0, sec: 0, acts: 0, last: null }, c = (data.checkpoints || {})[l.id] || { best: 0, of: 2, attempts: 0 };
      let weekSec = 0; for (const d of days) weekSec += (act.days[d.date] && act.days[d.date].by['lab:' + l.id]) || 0;
      const status = a.sec >= DONE_SEC && c.attempts && c.best === c.of ? 'mastered' : a.sec >= DONE_SEC || c.attempts ? 'practised' : a.opens || a.sec ? 'started' : 'not started';
      return { id: l.id, title: l.title, min: Math.round(a.sec / 60), weekMin: Math.round(weekSec / 60), opens: a.opens, acts: a.acts, last: a.last, status, cp: { best: c.best, of: c.of, attempts: c.attempts } };
    });
    const top = labs.filter(l => l.weekMin > 0).sort((a, b) => b.weekMin - a.weekMin)[0] || null;
    const touched = labs.filter(l => l.status !== 'not started').length;
    let level, message;
    if (minutes === 0 && activeDays === 0) { level = 'none'; message = name + ' has not used the app in the last 7 days. A short 10-minute lab together is an easy way to begin.'; }
    else if (minutes >= goal * 0.8 || activeDays >= 4) { level = 'on'; message = name + ' worked on ' + activeDays + ' of the last 7 days for ' + minutes + ' minutes. That is on track.'; }
    else { level = 'quiet'; message = name + ' worked on ' + activeDays + ' day' + (activeDays === 1 ? '' : 's') + ' for ' + minutes + ' minutes this week (goal ' + goal + '). A quiet week; one more session would help.'; }
    const strengths = [], needsHelp = [];
    for (const l of labs) { if (l.cp.attempts && l.cp.best === l.cp.of) strengths.push(l.title); else if (l.cp.attempts && l.cp.best < l.cp.of) needsHelp.push(l.title); }
    for (const [id, r] of Object.entries(data.progress || {})) if (r.of && r.right / r.of < 0.5) needsHelp.push((data.titles && data.titles[id]) || id);
    const badges = [];
    if (touched >= 1) badges.push('First lab'); if (streak >= 3) badges.push('3-day streak'); if (streak >= 7) badges.push('7-day streak'); if (touched >= 10) badges.push('Explorer (10 labs)'); if (labs.filter(l => l.cp.attempts && l.cp.best === l.cp.of).length >= 5) badges.push('Sharp (5 perfect checkpoints)');
    return { name, asOf: today, goal, week: { days, minutes, activeDays, prevMinutes: Math.round(prev / 60), goalPct: Math.min(100, Math.round(100 * minutes / goal)) }, fortnight, streak, status: { level, message }, labs, touched, topLab: top && top.id, marks: m, strengths, needsHelp, badges };
  }
  const api = { dayKey, addDays, track, opened, acted, marks, report, MIN_DAY, DONE_SEC };
  root.GL_FAMILY = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
