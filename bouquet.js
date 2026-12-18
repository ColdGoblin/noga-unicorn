/* The Land of Flowers (level 19) - SLICE 5 of 6: her bouquet, the Queen Bloom, three baby bees.
   Load AFTER flowers.js, sunmoon.js and mix.js. No other add-on and no engine file is changed.
   Three times she picks one flower out of three (nothing is "correct"). The bouquet shows on the level sticker.
   Queen Bloom: plant the sunflower, switch to day, mix purple. Three picture goals get a tick. Wrong tries are funny, never fail.
   Secrets: two baby bees wake when a "wrong" seed is planted (stream and gap), the third sleeps under a leaf she can tap.
   Saved in its own optional key; old saves are untouched.
   Art: optional PNGs in art/flowers/<name>.png; every picture has a drawn stand-in. */
(function () {
  'use strict';
  const IDX = FLOWERS.index;
  const KEY = 'nogaFlowersBouquet';
  let store = { bouquet: [], draft: [], bees: [] };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

  const COLOURS = ['#ff5fa8', '#ffc414', '#9a6bff', '#4fb4ff', '#ff6a3a', '#ffffff'];   // bouquet_1 .. bouquet_6
  const PICKS = [{ x: 7000, opts: [0, 1, 2] }, { x: 10930, opts: [3, 4, 5] }, { x: 11640, opts: [0, 3, 4] }];
  const QUEEN = 12060, GATE = 11900, NEAR_FROM = 11760;
  const BTN = { y: 235, gap: 170, r: 66 };
  const btnX = i => VW / 2 + (i - 1) * BTN.gap;
  const SEEDS = [['sunflower', 'seed_sunflower', 'חמנית'], ['lily', 'seed_lily', 'נופר'], ['puff', 'seed_puff', 'סביון']];
  const MIXERS = [['red', '#ff4048', 'אדום'], ['yellow', '#ffd820', 'צהוב'], ['blue', '#3a78f0', 'כחול']];
  const PURPLE = '#9a4ce0';
  /* bee 0 and 1: wrong seed in patch 1 (stream) and patch 3 (gap). bee 2: under a leaf. */
  const BEES = [{ x: 3330, patch: 1 }, { x: 6130, patch: 3 }, { x: 8500, patch: -1 }];

  let picks = [], step = 0, held = null, open = 0, idle = 0, help = 0, met = false, noteT = 0, lastX = 0, waitPick = 0;
  const tell = t => { noteT = 360; FLOWERS.say(t); };
  const wantPick = () => PICKS.findIndex((d, i) => picks[i] === undefined && p.x > d.x - 200 && p.x < d.x + 60 && (i < 2 || MIX.woken() >= 3));
  const queenNear = () => step < 3 && p.x > NEAR_FROM && p.x < QUEEN + 300 && wantPick() < 0;

  function choose(i, n) {
    waitPick = 0;
    picks[i] = PICKS[i].opts[n]; store.draft = picks.slice(); keep(); progress();
    sfx.sup(); burst(p.x, p.y - 120, 24, RB, 'star'); tell('איזה פרח יפה! הוא נכנס לזר');
  }
  function advance(t) { step++; idle = 0; help = 0; held = null; progress(); sfx.sup(); burst(QUEEN, G - 300, 24, RB, 'star'); tell(t); }
  function tapQueen(n) {
    idle = 0;
    if (step === 0 || step === 2) window.levelSay && levelSay((step === 0 ? SEEDS : MIXERS)[n][2]);      // says the seed or colour name
    if (step === 0) {
      if (n === 0) advance('החמנית גדלה עד למעלה! עכשיו צריך יום');
      else tell(n === 1 ? 'הנופר מנסה לטפס ומחליק. ננסה אחר?' : 'אפצ׳י! הסביון עף לבד. ננסה אחר?');
    } else if (step === 2) {
      const k = MIXERS[n][0]; sfx.sup();
      if (!held) { held = k; tell('זמזום לקח טיפה. עוד פרח!'); return; }
      if (held === k) { tell('אותו צבע! זמזום רוצה פרח אחר'); return; }
      if (held !== 'yellow' && k !== 'yellow') { advance('איזה גן יפה גידלת!'); celebrate(); }
      else { held = null; tell('צבע מצחיק! הניצן עושה פרצוף. ננסה שוב'); }
    }
  }
  function celebrate() {
    if (picks.filter(v => v !== undefined).length) { store.bouquet = picks.filter(v => v !== undefined); save.bouquet = store.bouquet.slice(); keep(); persist(); }
    [-500, -250, 0, 200].forEach(d => burst(QUEEN + d, G - 220, 40, RB, 'star'));
  }

  function tick(dt) {
    if (noteT > 0) noteT -= dt;
    /* soft gate at each pick: only when she walks into it */
    PICKS.forEach((d, i) => {
      if (picks[i] === undefined && lastX <= d.x && p.x > d.x && p.x < d.x + 120) { p.x = d.x; p.vx = 0; }
    });
    if (wantPick() >= 0) { waitPick += dt; if (waitPick > 1500) choose(wantPick(), 1); }
    if (wantPick() >= 0 && noteT <= 0) tell('בחרי פרח לזר שלך');
    if (step < 3 && p.x > GATE) { p.x = GATE; p.vx = 0; }              // waits for the Queen Bloom
    if (step === 3) open = Math.min(1, open + dt / 150);
    if (step === 3 && p.x > L.friend.x + 100) { p.x = L.friend.x + 100; p.vx = 0; }      // she cannot walk past the friend she has to dance with
    lastX = p.x;
    const q = FLOWERS.puzzles();
    BEES.forEach((b, i) => { if (b.patch >= 0 && q[b.patch] && q[b.patch].gag) findBee(i); });
    if (!queenNear()) return;
    if (!met) { met = true; tell('פרח המלכה ישן. נעיר אותו!'); }
    idle += dt;
    const hint = ['איזה זרע נשתול כדי לטפס?', 'תלחצי על השמש.', 'איזה צבע הניצן רוצה?'][step];
    if (help < 1 && idle > 450) { help = 1; tell(hint); }
    if (help < 2 && idle > 900) { help = 2; tell(hint); }
    if (idle > 1800) {      // never stuck: Zimzum does this step
      if (step === 0) tapQueen(0); else if (step === 1) advance('בוקר! עכשיו הצבע של הניצן');
      else { if (!held || held === 'yellow') held = 'red'; tapQueen(held === 'red' ? 2 : 0); }
      return;
    }
    if (help < 3 && idle > 1500 && step === 2) { help = 3; held = held === 'blue' ? 'blue' : 'red'; tell('זמזום לקח טיפה ראשונה. את הטיפה השנייה את בוחרת!'); }
  }

  const found = i => store.bees.includes(i);
  function findBee(i) {
    if (found(i)) return;
    store.bees.push(i); keep(); sfx.sup(); burst(BEES[i].x, G - 80, 20, ['#ffe14d', '#fff'], 'star');
    tell('מצאת דבורונת ישנה! ' + store.bees.length + ' מתוך 3');
  }

  const ART = {};
  ['queenbloom_closed', 'queenbloom_open', 'bouquet_1', 'bouquet_2', 'bouquet_3', 'bouquet_4', 'bouquet_5', 'bouquet_6', 'vase', 'baby_bee_sleep', 'soil', 'seed_sunflower', 'seed_lily', 'seed_puff', 'sun_button', 'moon_button', 'sunflower', 'mixflower_red', 'mixflower_blue', 'mixflower_yellow'].forEach(n => {
    const im = new Image(); im.onload = () => { ART[n] = im; }; lazyArt(IDX, () => { im.src = 'art/flowers/' + n + '.png'; });
  });
  stageSprites(IDX, {
    gardenBee: 'storybook/bee.webp',
    flowerWall: 'storybook/wall.webp',
    flowerStep: 'storybook/flower-step.webp',
    paintedButterfly: 'fairyqueen/butterfly.png'
  });
  function pic(name, x, y, w, h, fallback) { if (ART[name]) ctx.drawImage(ART[name], x - w / 2, y - h / 2, w, h); else fallback(); }
  function disc(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function oval(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
  function word(t, x, y, size) { ctx.font = 'bold ' + size + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineWidth = size / 5; ctx.strokeStyle = '#2a1a4a'; ctx.strokeText(t, x, y); ctx.fillStyle = '#fff'; ctx.fillText(t, x, y); }
  function head(x, y, r, c) { for (let i = 0; i < 6; i++) disc(x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r, r * 0.72, c); disc(x, y, r * 0.6, '#ffe98a'); }
  function stem(k, x, y, s) {
    pic('bouquet_' + (k + 1), x, y, 44 * s, 88 * s, () => { ctx.fillStyle = '#3f9a45'; ctx.fillRect(x - 3 * s, y - 14 * s, 6 * s, 54 * s); head(x, y - 22 * s, 15 * s, COLOURS[k]); });
  }
  function vase(x, y) {
    const list = picks.filter(v => v !== undefined);
    list.forEach((k, i) => stem(k, x + (i - (list.length - 1) / 2) * 34, y - 55, 1.2));
    pic('vase', x, y, 80, 100, () => { ctx.fillStyle = '#6ab8e8'; ctx.beginPath(); ctx.moveTo(x - 34, y - 28); ctx.lineTo(x + 34, y - 28); ctx.lineTo(x + 22, y + 42); ctx.lineTo(x - 22, y + 42); ctx.fill(); oval(x, y, 34, 7, '#ff5fa8'); });
  }

  function drawBees() {
    BEES.forEach((b, i) => {
      const x = b.x - camX, y = G - camY - 30;
      if (x < -80 || x > VW + 80) return;
      if (found(i)) spriteAt(ART.baby_bee_sleep, x, y - 8, 54);
      if (b.patch < 0) spriteAt(ART.soil, x, y + 13, 94, 56);
    });
  }

  function drawQueen() {
    const X = QUEEN - camX, g = G - camY, top = g - 300;
    if (X < -900 || X > VW + 900) return;
    if (IMG.flowerWall) ctx.drawImage(IMG.flowerWall, X - 55, top + 40, 150, 260);
    if (step >= 1) {
      if (IMG.flowerStep) ctx.drawImage(IMG.flowerStep, X - 121, top + 42, 64, 261);
      spriteAt(ART.sunflower, X - 91, top + 43, 94, 112);
    }
    if (open > 0.5) pic('queenbloom_open', X + 20, top - 40, 260, 230, () => { head(X + 20, top - 40, 70 * open, PURPLE); head(X + 20, top - 40, 34 * open, '#ff9fd0'); });
    else pic('queenbloom_closed', X + 20, top - 10, 130, 130, () => { oval(X + 20, top - 10, 46, 62, step >= 2 ? '#8d6aa8' : '#b8aec0'); oval(X + 20, top + 36, 56, 20, '#2f7a45'); word('z', X + 80, top - 60 - 5 * Math.sin(T * 0.07), 30); });
    if (step === 3) {
      /* butterflies spell a heart */
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, hx = 16 * Math.pow(Math.sin(a), 3), hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        const x = X - 280 + hx * 9 * open, y = g - 330 - hy * 9 * open + 5 * Math.sin(T * 0.1 + i), f = 0.5 + 0.5 * Math.abs(Math.sin(T * 0.25 + i));
        ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); spriteAt(IMG.paintedButterfly, 0, 0, 27); ctx.restore();
      }
      vase(X - 280, g - 45);
    }
  }

  function drawChoices() {
    const w = wantPick();
    if (w >= 0) {
      PICKS[w].opts.forEach((k, n) => { disc(btnX(n), BTN.y, BTN.r, '#fff6dc'); stem(k, btnX(n), BTN.y + 4, 1.15); });
      if (waitPick > 900) spriteAt(IMG.icon_tap, btnX(1) + 30, BTN.y + 68 + 8 * Math.sin(T * 0.15), 80);
      return;
    }
    if (!queenNear()) return;
    /* three picture goals beside the bud, each ticked when done */
    ['seed_sunflower', 'sun_button', 'queenbloom_closed'].forEach((icon, i) => {
      const x = VW - 70, y = 230 + i * 74;
      ctx.globalAlpha = i === step || i < step ? 1 : .48;
      spriteAt(ART[icon], x, y, i === step ? 62 : 51);
      ctx.globalAlpha = 1;
      if (i < step) spriteAt(IMG.ui_check, x + 24, y + 18, 32);
    });
    const glow = help >= 2, ring = (x, y, r) => disc(x, y, r + 14 + 6 * Math.sin(T * 0.12), 'rgba(255,230,90,0.75)');
    if (step === 1) {
      if (glow) ring(VW / 2, BTN.y, BTN.r);
      spriteAt(ART.sun_button, VW / 2, BTN.y, BTN.r * 2);
    } else (step === 0 ? SEEDS : MIXERS).forEach((s, n) => {
      const x = btnX(n);
      if (glow && (step === 0 ? n === 0 : s[0] !== 'yellow' && s[0] !== held)) ring(x, BTN.y, BTN.r);
      spriteAt(ART[step === 0 ? s[1] : 'mixflower_' + s[0]], x, BTN.y - 12, 110);
      word(s[2], x, BTN.y + 44, 22);
    });
    if (glow) {
      const n = step === 0 ? 0 : step === 1 ? 1 : held === 'red' ? 2 : 0;
      spriteAt(IMG.icon_tap, btnX(n) + 30, BTN.y + 68 + 8 * Math.sin(T * 0.15), 80);
    }
    if (step === 2) {
      const i = MIXERS.findIndex(m => m[0] === held), bx = (i < 0 ? btnX(0) - 120 : btnX(i) + 40) + 8 * Math.sin(T * 0.2);
      spriteAt(IMG.gardenBee, bx, BTN.y - 52, 62);
      if (held) disc(bx + 22, BTN.y - 28, 14, MIXERS[i][1]);
    }
  }

  /* the bouquet on the level sticker (end screen and map stop) */
  function badge() {
    const list = store.bouquet.slice(0, 3);
    const f = list.map((k, i) => { const x = 30 + (i - (list.length - 1) / 2) * 17, y = i === 1 ? 12 : 17; return '<path d="M30 46L' + x + ' ' + y + '" stroke="#2f7a45" stroke-width="3"/><circle cx="' + x + '" cy="' + y + '" r="9" fill="' + COLOURS[k] + '" stroke="#2a1a4a" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="3" fill="#ffe98a"/>'; }).join('');
    return '<svg class="bq" viewBox="0 0 60 60" style="position:absolute;right:-4%;bottom:-4%;width:55%;height:55%;pointer-events:none">' + f + '<path d="M20 38h20l-4 19H24z" fill="#6ab8e8" stroke="#2a1a4a" stroke-width="2"/></svg>';
  }
  function decorate() {
    if (!store.bouquet.length) return;
    const b = document.querySelector('button.stop[data-i="' + IDX + '"]');
    if (b && !b.querySelector('.bq')) { if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.insertAdjacentHTML('beforeend', badge()); }
  }
  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  if (store.bouquet.length) save.bouquet = store.bouquet.slice();

  const here = () => mode === 'play' && li === IDX;
  const _finishLevel = finishLevel;
  finishLevel = function () {
    const r = _finishLevel.apply(this, arguments);
    const s = document.getElementById('sticker');
    if (li === IDX && store.bouquet.length) { if (getComputedStyle(s).position === 'static') s.style.position = 'relative'; s.insertAdjacentHTML('beforeend', badge()); }
    return r;
  };
  const _start = startLevel;
  startLevel = function (i, party, resume) {
    const r = _start.apply(this, arguments);
    if (i === IDX) {
      waitPick = 0; picks = []; step = 0; held = null; open = 0; idle = 0; help = 0; met = false; noteT = 0; lastX = p.x;
      L.logs = (L.logs || []).filter(l => !PICKS.some(d => l.x > d.x - 200 && l.x < d.x + 150) && !(l.x > NEAR_FROM - 200 && l.x < QUEEN + 300));
      if (resume) { PICKS.forEach((d, n) => { if (d.x < p.x - 20) picks[n] = (store.draft || [])[n] ?? d.opts[0]; }); if (p.x > GATE + 20) { step = 3; open = 1; } }
      else { store.draft = []; keep(); }
    }
    return r;
  };
  const _tap = worldTap;
  worldTap = function (w) {
    if (here()) {
      const sx = w.x - camX, sy = w.y - camY;
      const hit = [0, 1, 2].find(n => Math.hypot(sx - btnX(n), sy - BTN.y) < BTN.r + 8);
      const pk = wantPick();
      if (pk >= 0 && hit !== undefined) { choose(pk, hit); return true; }
      if (queenNear() && hit !== undefined) {
        if (step === 1) { if (hit === 1) { advance('בוקר! עכשיו הצבע של הניצן'); return true; } }
        else { tapQueen(hit); return true; }
      }
      const b = BEES.findIndex((o, n) => o.patch < 0 && !found(n) && Math.hypot(w.x - o.x, w.y - (G - 30)) < 70);
      if (b >= 0) { findBee(b); return true; }
    }
    return _tap.apply(this, arguments);
  };
  const _update = update;
  update = function (dt) {
    const r = _update.apply(this, arguments);
    if (here()) tick(dt || 1);
    return r;
  };
  const _draw = draw;
  draw = function () {
    _draw.apply(this, arguments);
    if (!here()) return;
    ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
    if (queenNear() && step < 2) { ctx.fillStyle = 'rgba(14,16,60,0.45)'; ctx.fillRect(0, 0, VW, 2000); }
    drawQueen(); drawBees(); drawChoices();
    FLOWERS.paintMessage();
    ctx.restore();
  };

  const at = n => ({ x: camX + btnX(n), y: camY + BTN.y });
  window.BOUQUET = {
    picks: () => picks, step: () => step, open: () => open, saved: () => store.bouquet, bees: () => store.bees,
    PICKS, QUEEN, GATE, button: at, leaf: () => ({ x: BEES[2].x, y: G - 30 })
  };
})();
