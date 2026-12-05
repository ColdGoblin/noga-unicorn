// Round 14 phase 3: stages 1-10. Reports what was placed, then opens every flower fence from its near side (tap or play) and lists any that stays shut.
const g = __g, G = 560, out = []; g.reset();
for (let i = 0; i < 10; i++) { g.start(i); const P = g.P(), w = g.world(), bad = [], place = x => { P.x = x; P.y = G; P.vy = 0; };
  const nPops = w.pops.length, nGates = w.gates.length;
  for (const o of w.pops) { place(o.x - 100); g.step(40); g.tap(o.x, G - (o.kind === 'magic' || o.kind === 'bud' || o.kind === 'lever' ? 90 : 110)); g.step(2); if (!o.used) bad.push('pop ' + o.kind + '@' + o.x); }
  for (const st of g.sts()) { if (!st.gate) continue;
    if (st.kind === 'count') for (const q of st.pts) { place(Math.min(q[0], st.gate - 60)); g.step(30); g.tap(q[0], q[1]); g.step(3); }
    else if (st.kind === 'seek') for (const x of st.pts) { place(x); g.step(30); g.tap(x + 20, G - 150); g.step(3); }
    else { place((st.zone[0] + st.zone[1]) / 2); let n = 0; while (!st.done && n++ < 6000) { g.step(1); if (!st.drops.some(d => d.y > G - 100)) P.x = (st.zone[0] + st.zone[1]) / 2; for (const d of st.drops) if (d.y > G - 100 && d.y < G - 30) P.x = d.x; } }
    if (!st.done) bad.push(st.id + '@' + st.x + ' n=' + st.n + '/' + st.need + ' drops=' + (st.drops || []).length); }
  out.push((i + 1) + ': tools/flower ' + nPops + ', fences ' + nGates + ', obstacles ' + w.haz.length + ', foals ' + w.secrets.length + (bad.length ? ' SHUT ' + bad.join(' ') : ' all open')); }
return out;
