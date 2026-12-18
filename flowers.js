/* The Land of Flowers (level 19) - add-on level for Noga and the Unicorn. SLICE 2 of 6: seed planting.
   Load AFTER game.js and BEFORE any other add-on level (so it gets number 19). game.js and lines.js are not changed.
   Four soil patches: pick one of three seeds, each grows a different road. A wrong seed is funny, returns to the pouch, never fails.
   The seed pouch is a bag item: in every other level, tapping it plants a flower where Noga stands.
   Art: optional PNGs in art/flowers/<name>.png; every picture has a drawn stand-in. */
(function () {
  'use strict';
  const IDX = LEVELS.length;
  const KEY = 'nogaFlowers';
  let store = { done: false, bag: [] };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

  LEVELS.push(NWL('flowers', 19, 'bunicorn_pink', {
    stars: [[450, 90, 4], [1500, 150, 5], [4300, 170, 6], [6900, 120, 5], [9300, 180, 6], [11500, 120, 6]],
    lv: { stations: [], pops: [{ x: 900, kind: 'bud' }, { x: 7200, kind: 'bud' }, { x: 9800, kind: 'bud' }], haz: [], cues: [] }
  }));
  /* game.js loads only indexes 0..17 from its save, so level 19 is restored from our own key */
  if (store.done) save.done[IDX] = true;

  /* map stop: second map page, after the Mirror Garden */
  MAP_PAGE2.push(IDX);
  MAP2_POS.push([9.5, 61]);

  /* the bag: shared list save.bag, so later levels can use the same items */
  const bag = () => (save.bag = save.bag || []);
  const has = k => bag().includes(k);
  function keep() {
    bag().forEach(k => { if (k === 'seedpouch' && !store.bag.includes(k)) store.bag.push(k); });
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
    persist();
  }
  function give(k) { if (!has(k)) bag().push(k); keep(); }
  store.bag.forEach(k => { if (!has(k)) bag().push(k); });

  const ART = {};
  ['soil', 'sunflower', 'seed_pouch', 'seed_sunflower', 'seed_lily', 'seed_puff', 'lily_bridge', 'puff_float'].forEach(n => {
    const im = new Image(); im.onload = () => { ART[n] = im; }; const go = () => { im.src = 'art/flowers/' + n + '.png'; }; if (n === 'seed_pouch') go(); else lazyArt(IDX, go);
  });

  stageSprites(IDX, {
    flowerWall: 'storybook/wall.webp',
    flowerRavine: 'storybook/ravine.webp',
    flowerStream: 'fairyqueen/stream.png',
    flowerStep: 'storybook/flower-step.webp'
  });
  const SEEDS = [
    { k: 'sunflower', name: 'חמנית', art: 'seed_sunflower' },
    { k: 'lily', name: 'נופר', art: 'seed_lily' },
    { k: 'puff', name: 'סביון', art: 'seed_puff' }
  ];
  /* obstacle: which seeds work, how high the road must go, and what each wrong seed does */
  const PATCHES = [
    { x: 2200, ob: 'wall', fits: ['sunflower', 'lily', 'puff'], peak: 150, say: 'איזה זרע נשתול?', funny: {} },
    { x: 3600, ob: 'stream', fits: ['lily'], peak: 14, say: 'יש כאן נחל. מה יעזור לעבור?',
      funny: { sunflower: 'החמנית עושה אמבטיה במים!', puff: 'אפצ׳י! הסביון נרטב ומתעטש' } },
    { x: 5000, ob: 'ledge', fits: ['sunflower'], peak: 230, say: 'קיר גבוה! איך נטפס?',
      funny: { lily: 'הנופר נדבק לקיר ומנופף לשלום', puff: 'הסביון מדגדג את הקיר והקיר צוחק' } },
    { x: 6400, ob: 'gap', fits: ['puff'], peak: 200, say: 'בור רחב. מי יודע לעוף?',
      funny: { sunflower: 'החמנית מציצה מהבור: קוקו!', lily: 'הנופר מחפש מים ולא מוצא' } }
  ];
  const SOIL = [-200, 40, 80];          // [dx from the gate, height above ground, tap radius]
  const FROM = -60, TO = 460;           // road span, relative to the gate
  const BTN = { y: 230, gap: 170, r: 70 };
  const btnX = i => VW / 2 + (i - 1) * BTN.gap;

  let Q = [], note = '', noteT = 0, idle = 0;
  const tell = t => { note = t; noteT = 360; window.levelSay && levelSay(t); };
  function reset() { Q = PATCHES.map(d => Object.assign({ k: 'seed', grow: 0, done: false, seed: null, gag: null, fails: 0, met: false }, d)); note = ''; noteT = 0; idle = 0; }
  const current = () => Q.find(q => !q.done);
  const choosing = q => q && !q.gag && Math.abs(p.x - q.x) < 450;

  function plant(q, k) {
    idle = 0;
    if (q.fits.includes(k)) {
      q.done = true; q.seed = k; give('seedpouch'); sfx.sup(); burst(q.x + SOIL[0], G - 170, 30, RB, 'star');
      tell(k === 'sunflower' ? 'עלים כמו מדרגות! עולים' : k === 'lily' ? 'גשר של נופר! עוברים' : 'מחזיקים חזק ומרחפים!');
      progress();
    } else {
      q.gag = { k: k, t: 0 }; q.fails++; give('seedpouch'); tell(q.funny[k]);
    }
  }

  function tapPuzzle(w) {
    const q = current();
    if (!choosing(q)) return false;
    const i = SEEDS.findIndex((s, n) => Math.hypot(w.x - camX - btnX(n), w.y - camY - BTN.y) < BTN.r);
    if (i < 0) return false;
    window.levelSay && levelSay(SEEDS[i].name);      // says the seed's name (w_chamanit, w_nufar, w_savyon)
    plant(q, SEEDS[i].k);
    return true;
  }

  /* height of the grown road at world x, 0 outside it */
  function roadHeight(q, x) {
    const f = (x - q.x - FROM) / (TO - FROM);
    if (f <= 0 || f >= 1) return 0;
    const slope = Math.min(1, f / 0.3, (1 - f) / 0.3);
    if (q.seed === 'puff') return Math.max(q.peak, 150) * Math.sin(Math.PI * f);
    if (q.seed === 'sunflower') return q.peak * Math.ceil(slope * 4) / 4;
    return q.peak * slope;
  }

  function step(dt) {
    const q = current();
    if (noteT > 0) noteT -= dt;
    Q.forEach(o => {
      if (o.done && o.grow < 1) o.grow = Math.min(1, o.grow + dt / 60);
      if (o.gag && (o.gag.t += dt) > 170) { o.gag = null; tell('הזרע חזר לשק. ננסה זרע אחר!'); }
      if (!o.done || !o.seed) return;
      const h = roadHeight(o, p.x), y = G - h;
      /* ride the road unless she is in the middle of a jump above it */
      if (h > 0 && p.vy >= 0 && p.y > y - 45) { p.y = y; p.vy = 0; p.on = true; }
    });
    if (!q) return;
    if (p.x > q.x + FROM) { p.x = q.x + FROM; p.vx = 0; }              // soft gate: waits for the puzzle, never sends her back
    if (Math.abs(p.x - q.x) < 450) { if (!q.met) { q.met = true; tell(q.say); } idle += dt; }
    if (!q.gag && choosing(q) && (idle > 1800 || q.fails >= 4)) plant(q, q.fits[0]);      // never stuck: Zimzum plants it
  }

  function pic(name, x, y, w, h, fallback) { if (ART[name]) ctx.drawImage(ART[name], x - w / 2, y - h / 2, w, h); else fallback(); }
  function disc(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function oval(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
  function word(t, x, y, size) { ctx.font = 'bold ' + size + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineWidth = size / 5; ctx.strokeStyle = '#2a1a4a'; ctx.strokeText(t, x, y); ctx.fillStyle = '#fff'; ctx.fillText(t, x, y); }
  function flower(x, y, h, c) {
    ctx.fillStyle = '#3f9a45'; ctx.fillRect(x - 4, y - h, 8, h);
    for (let i = 0; i < 6; i++) disc(x + Math.cos(i * 1.047) * h * 0.2, y - h + Math.sin(i * 1.047) * h * 0.2, h * 0.15, c);
    disc(x, y - h, h * 0.13, '#ffd028');
  }

  function obstacle(q, X, g) {
    if (q.ob === 'wall' || q.ob === 'ledge') {
      const h = q.peak - 12;
      if (IMG.flowerWall) ctx.drawImage(IMG.flowerWall, X + 130, g - h, 140, h);
    } else {
      const image = q.ob === 'stream' ? IMG.flowerStream : IMG.flowerRavine;
      if (image) ctx.drawImage(image, X + 10, g - 19, 380, 126);
    }
  }

  function road(q, X, g) {
    const grow = q.grow;
    if (q.seed === 'puff') {
      /* the dandelion goes with Noga while she is over the road, then waits at the far side */
      const wx = Math.max(q.x + FROM, Math.min(p.x, q.x + TO)), x = wx - camX, y = g - roadHeight(q, wx) - 190 * grow;
      pic('puff_float', x, y + 40, 120, 150, () => {
        ctx.strokeStyle = '#3f9a45'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 100); ctx.stroke();
        for (let i = 0; i < 14; i++) disc(x + Math.cos(i * 0.449) * 46 * grow, y + Math.sin(i * 0.449) * 46 * grow, 11 * grow, 'rgba(255,255,255,0.92)');
        disc(x, y, 14 * grow, '#fff3b0');
      });
      return;
    }
    for (let d = FROM + 30; d < FROM + (TO - FROM) * grow; d += 52) {
      const h = roadHeight(q, q.x + d), x = X + d, y = g - h + 8;
      if (q.seed === 'sunflower') {
        if (IMG.flowerStep) ctx.drawImage(IMG.flowerStep, x - 38, y, 76, Math.max(17, g - y));
      } else {
        pic('lily_bridge', x, y + 6, 80, 30, () => { oval(x, y + 6, 40, 13, '#2f9e6a'); if ((d / 52 | 0) % 3 === 0) disc(x, y - 2, 9, '#ff9fd0'); });
      }
    }
    if (q.seed === 'sunflower') { const h = (q.peak + 60) * grow; pic('sunflower', X + TO + 20, g - h * 0.675, h * 0.54, h * 1.35, () => flower(X + TO + 20, g, h, '#ffc414')); }
  }

  /* the wrong seed: grows into something silly, then hops back into the pouch */
  function gag(q, X, g) {
    const t = q.gag.t, k = q.gag.k, back = Math.max(0, (t - 130) / 40), wave = Math.sin(t * 0.3) * 0.35;
    const sx = X + (q.ob === 'wall' || q.ob === 'ledge' ? 120 : 170), sy = q.ob === 'ledge' ? g - 130 : g + (q.ob === 'gap' ? 20 : 0);
    const size = Math.min(1, t / 30) * (1 - back);
    ctx.save();
    ctx.translate(sx + (VW - 60 - sx) * back, sy + (150 - sy) * back); ctx.rotate(wave); ctx.scale(size + 0.15, size + 0.15);
    if (k === 'sunflower') spriteAt(ART.sunflower, 0, -68, 123, 144);
    else if (k === 'lily') {
      spriteAt(ART.lily_bridge, 0, -32, 142, 65);
      spriteAt(IMG.icon_tap, 60, -62, 63);
    } else spriteAt(ART.puff_float, 0, -65, 125, 146);
    ctx.restore();
    if (t < 130) word(k === 'puff' ? 'אפצ׳י!' : 'אופס!', sx, sy - 190 - 6 * Math.sin(t * 0.2), 36);
  }

  function buttons(q) {
    SEEDS.forEach((s, i) => {
      const x = btnX(i), y = BTN.y;
      /* after two silly tries, or a long wait, the seed that fits glows */
      if ((q.fails >= 2 || idle > 900) && q.fits.includes(s.k)) disc(x, y, BTN.r + 14 + 6 * Math.sin(T * 0.12), 'rgba(255,230,90,0.75)');
      spriteAt(ART[s.art], x, y - 9, 117);
      word(s.name, x, y + 43, 24);
    });
    if (q.fails >= 2 || idle > 900) spriteAt(IMG.icon_tap, btnX(SEEDS.findIndex(s => s.k === q.fits[0])) + 30, BTN.y + 68 + 8 * Math.sin(T * 0.15), 80);
  }

  function drawWorld() {
    const g = G - camY;
    Q.forEach(q => {
      const X = q.x - camX, x = X + SOIL[0], y = G - SOIL[1] - camY;
      if (X < -600 || X > VW + 600) return;
      obstacle(q, X, g);
      pic('soil', x, y + 25, 160, 50, () => oval(x, y + 28, 75, 22, '#7a4a24'));
      if (q.done && q.seed) road(q, X, g);
      else if (q.gag) gag(q, X, g);
      else spriteAt(IMG.prop_sprout_1, x, y - 14, 68);
    });
  }

  const here = () => mode === 'play' && li === IDX;

  /* the pouch in other levels: tap it and a flower grows where Noga stands. Decoration only, changes no puzzle. */
  let planted = [], pick = 0;
  const away = () => mode === 'play' && li !== IDX && has('seedpouch');
  function tapPouch(w) {
    if (Math.hypot(w.x - camX - (VW - 60), w.y - camY - 150) >= 45) return false;
    planted.push({ x: p.x + 60 * p.face, y: p.y, c: ['#ffc414', '#ff9fd0', '#ffffff'][pick++ % 3], grow: 0 });
    if (planted.length > 12) planted.shift();
    sfx.sup(); burst(p.x + 60 * p.face, p.y - 90, 12, RB, 'star');
    return true;
  }

  const _start = startLevel;
  startLevel = function (i, party, resume) {
    const r = _start.apply(this, arguments);
    planted = [];
    if (i === IDX) {
      reset();
      L.logs = (L.logs || []).filter(l => !PATCHES.some(d => l.x > d.x - 320 && l.x < d.x + 520));   // no log inside a puzzle
      if (resume) Q.forEach(q => { if (q.x < p.x - 20) { q.done = true; q.grow = 1; q.seed = q.fits[0]; } });
    }
    return r;
  };
  const _tap = worldTap;
  worldTap = function (w) {
    if (here() && tapPuzzle(w)) return true;
    if (away() && tapPouch(w)) return true;
    return _tap.apply(this, arguments);
  };
  const _update = update;
  update = function (dt) {
    const r = _update.apply(this, arguments);
    if (here()) step(dt || 1);
    planted.forEach(f => { if (f.grow < 1) f.grow = Math.min(1, f.grow + (dt || 1) / 45); });
    if (save.done[IDX] && !store.done) { store.done = true; keep(); }
    return r;
  };
  const _draw = draw;
  draw = function () {
    _draw.apply(this, arguments);
    if (!here() && !away()) return;
    ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
    if (here()) {
      drawWorld();
      const q = current();
      if (choosing(q)) buttons(q);

    } else planted.forEach(f => flower(f.x - camX, f.y - camY, 90 * f.grow, f.c));
    if (has('seedpouch')) spriteAt(ART.seed_pouch, VW - 60, 150, 66);
    ctx.restore();
  };

  window.FLOWERS = {
    index: IDX, puzzles: () => Q, SOIL, planted: () => planted,
    say: tell,
    paintMessage() { if (noteT > 0 && note) word(note, VW / 2, 85, 32); },
    button: k => ({ x: camX + btnX(SEEDS.findIndex(s => s.k === k)), y: camY + BTN.y }),
    pouch: () => ({ x: camX + VW - 60, y: camY + 150 })
  };
})();
