/* Keeper 14 Dec: logs to jump over in the stages that had none, and longer hide-and-seek rounds. Nothing here touches the save. */
(() => {
  if (LEVELS[0] && !(LEVELS[0].logs || []).length) LEVELS[0].logs = [{ x: 5920 }];      // first stage: one log on flat ground, past the spot where she resumes from the flag (5800) and before the count station
  [18, 20].forEach(n => { const lv = LEVELS[n]; if (!lv || (lv.logs && lv.logs.length)) return;
    const near = (x, list, d) => (list || []).some(q => Math.abs((q.x !== undefined ? q.x : q) - x) < d);
    const free = x => x > 700 && x < lv.friend.x - 500 && lv.terrain.some(t => t.top1 === undefined && t.top === G && t.x0 <= x - 220 && t.x1 >= x + 220)
      && !near(x, lv.stations, n ? 700 : 450) && !['pops', 'haz', 'gusts', 'pads', 'meets', 'items'].some(k => near(x, lv[k], 220)) && !(lv.plats || []).some(q => x > q.x - 160 && x < q.x + q.w + 160);
    lv.logs = [];
    [0.3, 0.65].forEach(f => { for (let d = 0; d < 3000; d += 40) { const x = [Math.round(lv.len * f) + d, Math.round(lv.len * f) - d].find(v => free(v) && !near(v, lv.logs, 600)); if (x !== undefined) { lv.logs.push({ x }); break; } } }); });
  // stage 14: the three hide-and-seek rounds grow 3 -> 4 -> 5 hiding places (need = pts.length, seek progress is not saved)
  [['hideB', [4300, 4550, 4800, 5050]], ['hideC', [5500, 5700, 5900, 6100, 6300]]].forEach(([id, pts]) => { const st = LEVELS[13] && LEVELS[13].stations.find(s => s.id === id); if (st) st.pts = pts; });
})();
