// Round 14 success measure: a "player" who only holds right (no taps, no jumps) must NOT finish a stage. (LVL line is put in front)
const g = __g; g.reset(); g.start(LVL); const P = g.P(), L = g.LV();
g.keys.right = true; let n = 0; while (!g.s.fin && g.s.mode === 'play' && n < 15000) { g.step(10); n += 10; }
g.keys.right = false; return [L.name, (g.s.fin || g.s.mode !== 'play') ? 'FINISHED by walking only' : 'blocked', 'x ' + Math.round(P.x) + ' of ' + L.len];
