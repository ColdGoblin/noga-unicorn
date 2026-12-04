// Round 14: every stretch of more than 1200 px with nothing to do, per stage (stations, things to tap, winds, obstacles, holes, platforms, items, friends on the way, trampolines, the flag, magic zones)
__g.reset(); const out = [];
for (let i = 0; i < 18; i++) { __g.start(i); const L = __g.LV(), xs = [0, L.friend.x];
  ['stations', 'pops', 'gusts', 'haz', 'plats', 'items', 'meets', 'pads'].forEach(k => (L[k] || []).forEach(o => xs.push(o.x)));
  (L.gaps || []).forEach(o => xs.push(o.x)); if (L.rest) xs.push(L.rest.x); if (L.flyAt) for (let x = L.flyAt; x < L.flyAt + 1800; x += 600) xs.push(x);
  ['swim', 'dark'].forEach(k => { if (L[k]) for (let x = L[k].a; x <= L[k].b; x += 600) xs.push(x); });
  xs.sort((a, b) => a - b); const bad = []; for (let j = 1; j < xs.length; j++) if (xs[j] - xs[j - 1] > 1200) bad.push(Math.round(xs[j - 1]) + '-' + Math.round(xs[j]));
  out.push((i + 1) + ':' + L.len + (bad.length ? ' [' + bad.join(' ') + ']' : ' ok')); }
return out;
