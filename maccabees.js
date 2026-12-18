/* Land of the Maccabees (Hanukkah) - add-on level for Noga and the Unicorn.
   Load AFTER game.js. It appends one level to LEVELS and wraps worldTap/update/draw/mapSpot/showMap.
   game.js itself is not changed. Level number = position in LEVELS (19 today, 21 after Flowers and Fairy Queen).
   Art: optional PNGs in art/maccabees/<name>.png; every picture has a drawn stand-in. */
(function () {
  'use strict';
  const IDX = LEVELS.length;
  const KEY = 'nogaMaccabees';
  let store = { done: false, bag: [] };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

  LEVELS.push(NWL('maccabees', 21, 'bunicorn_pink', {
    stars: [[450, 90, 4], [2500, 150, 5], [4300, 170, 6], [6900, 120, 5], [9300, 180, 6], [11600, 120, 6]],
    lv: {
      stations: [],
      pops: [{ x: 900, kind: 'bud' }, { x: 4400, kind: 'lantern', bag: 'lantern' }, { x: 9200, kind: 'bud' }],
      haz: [{ x: 2600, kind: 'hog' }, { x: 6900, kind: 'puddle' }, { x: 9700, kind: 'hog', a: 90, sp: 0.022 }],
      cues: []
    }
  }));
  if (store.done) save.done[IDX] = true;

  const ART = {};
  ['chest', 'chest_open', 'oil_jar', 'shield_small', 'shield_mid', 'shield_big', 'dreidel', 'menorah', 'flame', 'hammer'].forEach(n => {
    const im = new Image(); im.onload = () => { ART[n] = im; }; lazyArt(IDX, () => { im.src = 'art/maccabees/' + n + '.png'; });
  });

  const bag = () => (save.bag = save.bag || []);
  const has = k => bag().includes(k);
  function keep() { store.bag = bag().slice(); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} persist(); }
  function give(k) { if (!has(k)) bag().push(k); keep(); }
  store.bag.forEach(k => { if (!has(k)) bag().push(k); });

  const LETTERS = ['נ', 'ג', 'ה', 'פ'];
  let Q = [], idle = 0, note = '', noteT = 0;
  const tell = t => { note = t; noteT = 360; window.levelSay && levelSay(t); };

  function reset() {
    Q = [
      { k: 'chest', x: 1700, say: 'מצאי את כד השמן! לחצי על התיבה הנכונה: זו עם הכתר', right: 1 },
      { k: 'shields', x: 3400, say: 'סדרי את מגיני המכבים: מהקטן לגדול', order: [2, 0, 1], n: 0 },
      { k: 'dreidel', x: 5600, say: 'סובבי את הסביבון עד שתצא האות שבבועה', want: 2, face: 0, spin: 0, tries: 0 },
      { k: 'menorah', x: 7900, say: 'הדליקי ארבעה נרות, מימין לשמאל', need: 4, lit: 0 },
      { k: 'great', x: 10900, say: 'מזגי את השמן מהתיק, ואז הדליקי את כל שמונת הנרות', need: 8, lit: 0, oil: false }
    ];
    idle = 0; note = ''; noteT = 0;
  }

  /* tap targets, as [dx from the puzzle, height above ground, radius] */
  const chestAt = i => [-330 + i * 130, 55, 60];
  const shieldAt = i => [-330 + i * 130, 120, 62];
  const candleAt = i => [-60 - i * 48, 190, 26];     // 0 is the rightmost candle
  const DREIDEL = [-200, 120, 75], JAR = [-500, 250, 55];

  function hit(w, q, a) { return Math.hypot(w.x - (q.x + a[0]), w.y - (G - a[1])) < a[2]; }
  function solve(q, msg) { q.done = true; idle = 0; sfx.sup(); burst(q.x - 150, G - 170, 30, RB, 'star'); tell(msg); progress(); }
  const current = () => Q.find(q => !q.done);

  function tapPuzzle(w) {
    const q = current();
    if (!q || Math.abs(p.x - q.x) > 750) return false;
    if (q.k === 'chest') {
      for (let i = 0; i < 3; i++) if (hit(w, q, chestAt(i))) {
        idle = 0;
        if (i === q.right) { give('oiljar'); sfx.star(); solve(q, 'כד השמן נכנס לתיק!'); }
        else { q['open' + i] = true; tell('בתיבה הזאת יש רק סופגנייה. ננסה אחרת?'); sfx.star(); }
        return true;
      }
    } else if (q.k === 'shields') {
      for (let i = 0; i < 3; i++) if (hit(w, q, shieldAt(i))) {
        idle = 0;
        if (q.order.indexOf(i) < q.n) return true;
        if (q.order[q.n] === i) { q.n++; sfx.star(); if (q.n === 3) { give('shield'); solve(q, 'קיבלת מגן של מכבים! הוא בתיק'); } }
        else tell('מחפשים את הקטן ביותר שעוד לא נבחר');
        return true;
      }
    } else if (q.k === 'dreidel') {
      if (hit(w, q, DREIDEL)) { if (!q.spin) { q.spin = 70; q.tries++; idle = 0; sfx.star(); } return true; }
    } else {
      if (q.k === 'great' && !q.oil && hit(w, { x: p.x + 500 }, JAR)) {
        if (has('oiljar')) { q.oil = true; idle = 0; sfx.sup(); tell('השמן בפנים! עכשיו הנרות'); }
        return true;
      }
      for (let i = 0; i < q.need; i++) if (hit(w, q, candleAt(i))) {
        idle = 0;
        if (q.k === 'great' && !q.oil) { tell('קודם שמן: לחצי על הכד שבתיק'); return true; }
        if (i === q.lit) { q.lit++; sfx.star(); if (q.lit === q.need) solve(q, q.k === 'great' ? 'נס גדול היה פה! חג חנוכה שמח!' : 'איזה אור יפה!'); }
        else if (i > q.lit) tell('מתחילים מימין, אחד אחרי השני');
        return true;
      }
    }
    return false;
  }

  function step(dt) {
    const q = current();
    if (noteT > 0) noteT -= dt;
    if (!q) return;
    if (p.x > q.x) { p.x = q.x; p.vx = 0; }              // soft gate: waits for the puzzle, never sends her back
    if (Math.abs(p.x - q.x) < 600) {
      if (!q.met) { q.met = true; tell(q.say); }
      idle += dt;
    }
    if (q.spin) {
      q.spin = Math.max(0, q.spin - dt);
      q.face = Math.floor(q.spin / 6) % 4;
      if (!q.spin) {
        q.face = q.tries >= 3 ? q.want : (q.want + q.tries) % 4;     // the third spin always lands
        if (q.face === q.want) { give('dreidel'); solve(q, 'יצאה ה! הסביבון בתיק'); }
        else tell('יצאה ' + LETTERS[q.face] + '. עוד סיבוב!');
      }
    }
    /* long wait: the friend does one step and leaves the last tap to her */
    if (idle > 1500) {
      idle = 600;
      if (q.k === 'shields' && q.n < 2) q.n++;
      else if ((q.k === 'menorah' || q.k === 'great') && q.lit < q.need - 1) { if (q.k === 'great') q.oil = true; q.lit++; }
    }
  }

  function pic(name, x, y, w, h, fallback) { if (ART[name]) ctx.drawImage(ART[name], x - w / 2, y - h / 2, w, h); else fallback(); }
  function box(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 4; ctx.strokeRect(x - w / 2, y - h / 2, w, h); }
  function disc(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 4; ctx.stroke(); }
  function word(t, x, y, size, c) { ctx.font = 'bold ' + size + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineWidth = size / 5; ctx.strokeStyle = '#2a1a4a'; ctx.strokeText(t, x, y); ctx.fillStyle = c || '#fff'; ctx.fillText(t, x, y); }
  function glowAt(x, y, r) { ctx.fillStyle = 'rgba(255,230,90,' + (0.35 + 0.2 * Math.sin(T * 0.12)) + ')'; ctx.beginPath(); ctx.arc(x, y, r + 14, 0, 7); ctx.fill(); }
  function flame(x, y) { pic('flame', x, y, 26, 40, () => { disc(x, y, 11, '#ffb020'); disc(x, y + 3, 5, '#fff3a0'); }); }

  function drawJar(x, y, s) { pic('oil_jar', x, y, 70 * s, 90 * s, () => { disc(x, y + 8 * s, 28 * s, '#c97b3a'); box(x, y - 26 * s, 22 * s, 22 * s, '#a85f28'); }); }

  stageSprites(IDX, {
    feastCrown: 'storybook/feast-crown.webp',
    feastDoughnut: 'storybook/doughnut.webp',
    feastLamp: 'storybook/lamp.webp',
    feastJug: 'storybook/oil-jug.webp',
    feastShield: 'storybook/shield.webp',
    feastDreidel: 'storybook/dreidel.webp'
  });
  function drawPuzzle(q, active) {
    const X = q.x - camX, Y = a => G - a - camY, help = active && idle > 480;
    if (X < -300 || X > 2200) return;
    if (active && !q.done) spriteAt(IMG.storybook_glow, X + 33, Y(285), 58);
    if (q.k === 'chest') for (let i = 0; i < 3; i++) {
      const a = chestAt(i), x = X + a[0], y = Y(a[1]), open = q['open' + i] || (q.done && i === q.right);
      if (help && i === q.right) glowAt(x, y, 55);
      pic(open ? 'chest_open' : 'chest', x, y, 105, 95, () => { box(x, y, 96, 70, open ? '#d9a860' : '#9a5b23'); box(x, y - (open ? 48 : 30), 104, 20, '#7a4318'); });
      spriteAt(i === q.right ? IMG.feastCrown : i ? IMG.feastDoughnut : IMG.item_star, x, y + 5, 54);
    }
    if (q.k === 'shields') for (let i = 0; i < 3; i++) {
      const a = shieldAt(i), x = X + a[0], y = Y(a[1]), rank = q.order.indexOf(i), r = 26 + rank * 15;
      if (help && rank === q.n) glowAt(x, y, r);
      pic(['shield_small', 'shield_mid', 'shield_big'][rank], x, y, r * 2, r * 2, () => { disc(x, y, r, '#3f77d8'); disc(x, y, r * 0.45, '#ffd028'); });
      if (q.done || rank < q.n) spriteAt(IMG.ui_check, x, y, 48);
    }
    if (q.k === 'dreidel') {
      const x = X + DREIDEL[0], y = Y(DREIDEL[1]), wob = q.spin ? Math.sin(q.spin) * 18 : 0;
      if (help) glowAt(x, y, 70);
      pic('dreidel', x + wob, y, 120, 140, () => { box(x + wob, y - 10, 95, 85, '#e8559a'); box(x + wob, y - 68, 18, 32, '#ffd028'); ctx.fillStyle = '#e8559a'; ctx.beginPath(); ctx.moveTo(x + wob - 48, y + 32); ctx.lineTo(x + wob + 48, y + 32); ctx.lineTo(x + wob, y + 76); ctx.fill(); });
      word(LETTERS[q.face], x + wob, y - 10, 56);
      spriteAt(IMG.feastDreidel, x + 150, y - 110, 104); word(LETTERS[q.want], x + 150, y - 110, 39, '#fff2b6');
    }
    if (q.k === 'menorah' || q.k === 'great') {
      const cx = X - 228;
      pic('menorah', cx, Y(95), 430, 190, () => { box(cx, Y(130), 400, 18, '#d9a520'); box(cx, Y(65), 24, 130, '#d9a520'); box(cx, Y(8), 160, 18, '#d9a520'); });
      for (let i = 0; i < q.need; i++) {
        const a = candleAt(i), x = X + a[0];
        if (help && i === q.lit && (q.k !== 'great' || q.oil)) glowAt(x, Y(a[1]), 20);
        spriteAt(IMG.prop_candle_unlit, x, Y(165), 36, 68);
        if (i < q.lit) flame(x, Y(212));
      }
      if (q.k === 'great' && q.oil) drawJar(X - 228, Y(270), 0.8);
    }
  }

  const here = () => mode === 'play' && li === IDX;

  const _start = startLevel;
  startLevel = function (i, party, resume) {
    const r = _start.apply(this, arguments);
    if (i === IDX) { reset(); if (resume) Q.forEach(q => { if (q.x < p.x - 20) q.done = true; }); }
    return r;
  };
  const _tap = worldTap;
  worldTap = function (w) { if (here() && tapPuzzle(w)) return true; return _tap.apply(this, arguments); };
  const _update = update;
  update = function (dt) {
    const r = _update.apply(this, arguments);
    if (here()) step(dt || 1);
    if (save.done[IDX] && !store.done) { store.done = true; keep(); }
    return r;
  };
  const _draw = draw;
  draw = function () {
    _draw.apply(this, arguments);
    if (!here()) return;
    ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
    const q = current();
    Q.forEach(o => drawPuzzle(o, o === q));
    /* the Hanukkah bag */
    const mine = [['oiljar', 'feastJug'], ['shield', 'feastShield'], ['dreidel', 'feastDreidel'], ['lantern', 'feastLamp']].filter(a => has(a[0]));
    mine.forEach((a, i) => spriteAt(IMG[a[1]], VW - 60 - i * 70, 150, 58));
    if (q && q.k === 'great' && !q.oil && has('oiljar') && Math.abs(p.x - q.x) < 750) {
      const x = p.x + 500 + JAR[0] - camX, y = G - JAR[1] - camY;
      glowAt(x, y, 45); drawJar(x, y, 1); word('מהתיק', x, y + 62, 24);
    }
    if (noteT > 0 && note) word(note, VW / 2, 90, 32);
    ctx.restore();
  };
  /* map stop: second map page, after the Fairy Queen */
  MAP_PAGE2.push(IDX);
  MAP2_POS.push([91, 55]);

  window.MACCABEES = { index: IDX, puzzles: () => Q, targets: { chestAt, shieldAt, candleAt, DREIDEL, JAR } };
})();
