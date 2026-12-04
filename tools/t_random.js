// Round 14: taps at random on a puzzle (its pieces and the green button) for two minutes of game time; counts how many puzzles that solves.
const g = __g, G = 560, out = []; g.reset(); let seed = 7; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
for (const i of [13, 14, 15, 16, 17]) { g.start(i); const P = g.P();
  for (const st of g.sts()) { if (!['wind', 'gates', 'mirror'].includes(st.kind)) continue; const y = g.lay(st), mid = k => { const a = y.nodes[y.segs[k][0]], b = y.nodes[y.segs[k][1]]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    const spots = (st.kind === 'wind' ? y.vanes : st.kind === 'mirror' ? y.mirrors : y.segs.map((q, k) => mid(k))).concat([g.go]);
    P.x = st.x - 300; P.y = G; let t = 0; while (!st.done && t < 7200) { const q = spots[rnd(spots.length)]; g.tap(st.x + q[0], G + q[1]); g.step(20); t += 20; }
    out.push((i + 1) + ' ' + st.id + (st.done ? ' solved by luck after ' + Math.round(t / 60) + 's' : ' NOT solved')); } }
return out;
