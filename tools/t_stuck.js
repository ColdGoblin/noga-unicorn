// Stuck help (she is 5): a child who does nothing at all at a blocker must still get through in the end, and not at once. (No LVL line needed.)
const g = __g, G = 560, out = []; g.reset();
const wait = (done, max) => { let n = 0; while (!done() && n < max) { g.step(10); n += 10; } return done() ? Math.round(n / 60) + 's' : 'STILL STUCK'; };
const put = x => { const p = g.P(); p.x = x; p.y = G; p.vy = 0; };
// open the pop fences before x (in the puzzle stages a closed fence behind her would pull her back, which a real child can never be past)
const clear = x => { for (const q of g.world().pops) { if (q.used || q.x >= x) continue; put(q.x - 100); g.step(2); g.tap(q.x, G - (['magic', 'bud', 'lever'].includes(q.kind) ? 90 : 110)); g.step(2); } };
for (const i of [0, 5, 7, 13, 14, 15, 16, 17]) { g.start(i); const r = [i + 1];
  const o = g.world().pops.find(q => q.gate); if (o) { put(o.x - 100); r.push('fence ' + o.kind + ' ' + wait(() => g.world().pops.find(q => q.x === o.x && q.kind === o.kind).used, 4000)); }
  const l = g.world().logs[0]; if (l) { g.start(i); g.sts().forEach(s => s.done = true); clear(l.x - 100); put(l.x - 80); g.keys.right = true; r.push('log ' + wait(() => l.off, 3000)); g.keys.right = false; }
  g.start(i);
  for (const st of g.sts()) { if (!st.gate || !['wind', 'gates', 'mirror', 'simon'].includes(st.kind)) continue; clear(st.x - 200); put(st.x - 200); r.push(st.id + ' ' + wait(() => st.done, 16000)); }
  out.push(r.join(' ')); }
return out;
