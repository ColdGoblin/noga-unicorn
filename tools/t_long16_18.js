// Round 14: plays the long stages 16-18 the way a child would: holds right, jumps holes and obstacles, taps things and solves the puzzles. (LVL line is put in front by the runner)
const g = __g; g.reset(); g.start(LVL); const L = g.LV(), P = g.P(), G = 560, out = [L.name];
let frames = 0, bumps = 0, wasInv = false, gatesSeen = 0;
const step = n => { g.step(n); frames += n; };
const GO = g.go, go = st => { if (!st.run && !(st.lock > 0)) { g.tap(st.x + GO[0], G + GO[1]); step(2); } };
const simon = st => { let n = 0; while (st.phase !== 'input' && n++ < 900) step(1); for (const c of st.seq) { g.tap(st.x + (c - 1.5) * 150, G - 100); step(20); } step(10); out.push(st.id + ' ' + st.done); };
const solve = st => { if (st.kind === 'simon') return simon(st); const y = g.lay(st), tap = q => { g.tap(st.x + q[0], G + q[1]); step(3); }; let n = 0;
  if (st.kind === 'wind') while (!st.done && n++ < 3000) { const i = st.leg; if (i < y.vanes.length) { if (y.storm === i) { go(st); if (st.run && !st.held && st.vane[i] === y.correct[i]) tap(y.vanes[i]); } else if (!st.run && y.vanes.some((v, j) => j !== y.storm && st.vane[j] !== y.correct[j])) tap(y.vanes[y.vanes.findIndex((v, j) => j !== y.storm && st.vane[j] !== y.correct[j])]); else if (y.vanes.every((v, j) => j === y.storm || st.vane[j] === y.correct[j])) go(st); } step(4); }
  else if (st.kind === 'gates') while (!st.done && n++ < 1500) { const mid = i => { const a = y.nodes[y.segs[i][0]], b = y.nodes[y.segs[i][1]]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
      const want = y.pools.length > 1 ? [0, 1, 2, 3] : [0, 1]; for (const i of want) if (!st.run && !st.open[i] && !(y.fountain === i && g.fountUp(st))) tap(mid(i)); if (y.leak !== undefined && st.open[y.leak] && !st.run) tap(mid(y.leak)); if (want.every(i => st.open[i]) && !st.open[y.leak]) go(st); step(4); }
  else { if (y.empty !== undefined && !st.placed) tap(y.mirrors[y.empty]); for (let i = 0; i < y.mirrors.length; i++) { let k = 0; while (!st.done && st.ang[i] !== y.correct[i] && k++ < 5) tap(y.mirrors[i]); } go(st); while (!st.done && n++ < 600) step(1); }
  out.push(st.id + ' ' + st.done); };
g.keys.right = true;
while (!g.s.fin && frames < 16000) {
  if (P.x >= L.friend.x - 60 && g.sts().every(s => s.done)) { g.keys.right = false; step(150); g.dance(); step(4); break; }
  const w = g.world(), st = g.sts().find(s => !s.done && s.gate && Math.abs(P.x - s.x) < 300);
  if (st) { g.keys.right = false; step(20); solve(st); g.keys.right = true; if (!st.done) break; continue; }
  w.pops.forEach(o => { if (!o.used && Math.abs(P.x - o.x) < 300) g.tap(o.x, G - (o.kind === 'bud' || o.kind === 'lever' ? 90 : 110)); });
  w.gusts.forEach(q => { if (q.dir < 0 && Math.abs(P.x - q.x) < 300) g.tap(q.x - 20, G - 200); });
  const hz = w.haz.find(h => !h.off && h.hx - P.x > 20 && h.hx - P.x < 130), hole = (L.gaps || []).find(q => q.x - P.x > 0 && q.x - P.x < 55);
  if ((hz || hole || w.logs.some(l => l.x - P.x > 40 && l.x - P.x < 130)) && P.on) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', key: 'ArrowUp' }));
  step(4);
  if (P.inv > 0 && !wasInv) bumps++; wasInv = P.inv > 0;
}
g.keys.right = false;
out.push('x ' + Math.round(P.x), 'frames ' + frames, 'bumps ' + bumps, 'bag ' + (g.s.save.bag || []).join(','), 'half ' + !!g.s.save.half[LVL]);
step(1500); out.push('MODE ' + g.s.mode);
return out;
