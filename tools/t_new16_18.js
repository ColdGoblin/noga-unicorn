// Keeper 1 Dec: solves stages 16-18 by tapping stations at their world coordinates; each must end in MODE end with no ERRS. (LVL line is put in front by the runner)
const g = __g; g.reset(); g.start(LVL); const L = g.LV(), out = [L.name]; const G = 560;
const step = n => g.step(n); const st = g.sts()[0]; const k = st.kind;
const WV = [[-260, -200], [-160, -330], [240, -330]], GN = { S: [-430, -200], A: [-170, -200], B: [-170, -90], PT: [260, -200] }, MM = [[-170, -380], [-170, -170], [260, -170]];
g.P().x = st.x - 300; g.P().y = G; step(2);
const tapAt = (o) => { g.tap(st.x + o[0], G + o[1]); step(2); };
if (k === 'wind') { for (let i = 0; i < 3; i++) { let n = 0; while (st.leg <= i && n++ < 4) { tapAt(WV[i]); step(1); let m = 0; while (st.leg <= i && m++ < 400) step(1); } } }
else if (k === 'gates') { const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; tapAt(mid(GN.S, GN.A)); tapAt(mid(GN.A, GN.PT)); let m = 0; while (!st.done && m++ < 1200) step(1); }
else if (k === 'mirror') { const need = [2, 1, 3]; for (let i = 0; i < 3; i++) for (let j = 0; j < need[i]; j++) tapAt(MM[i]); let m = 0; while (!st.done && m++ < 1200) step(1); }
out.push(k + ' done ' + st.done); let t = 0; 
 g.P().x = L.friend.x - 60; g.P().y = G; step(150); g.dance(); step(3); out.push('fin ' + g.s.fin); step(1400); out.push('MODE ' + g.s.mode); return out;
