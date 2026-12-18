/* The Land of Flowers (level 19) - SLICE 4 of 6: the bee mixes colours. Load AFTER flowers.js and sunmoon.js. No other file is changed.
   Tap a flower: Zimzum takes a drop of its colour. Tap a second flower: the bee mixes them.
   Three sleeping butterflies each dream of a colour (orange, green, purple). The right colour wakes one. A wrong mix is funny, never fails.
   When all three are awake they lift the fallen branch out of the road.
   Help when she is slow: 1 Zimzum says it again, 2 the right flowers glow, 3 Zimzum takes the first drop and leaves the last tap to Noga.
   Art: optional PNGs in art/flowers/<name>.png; every picture has a drawn stand-in. */
(function () {
  'use strict';
  const IDX = FLOWERS.index;
  const MEADOW = 11500;                 // world x of the fallen branch
  const NEAR = 500;
  const FLOWER = [
    { k: 'red', c: '#ff4048', name: 'אדום' },
    { k: 'yellow', c: '#ffd820', name: 'צהוב' },
    { k: 'blue', c: '#3a78f0', name: 'כחול' }
  ];
  const WANTS = [
    { mix: ['red', 'yellow'], c: '#ff9020', name: 'כתום' },
    { mix: ['yellow', 'blue'], c: '#3cbc4c', name: 'ירוק' },
    { mix: ['red', 'blue'], c: '#9a4ce0', name: 'סגול' }
  ];
  const BTN = { y: 235, gap: 170, r: 62 };
  const btnX = i => VW / 2 + (i - 1) * BTN.gap;
  const colourOf = k => FLOWER.find(f => f.k === k).c;

  let woken = 0, held = null, lift = 0, oops = 0, oopsC = '', idle = 0, help = 0, met = false;
  const tell = FLOWERS.say;
  const done = () => woken >= WANTS.length;
  const near = () => !done() && Math.abs(p.x - MEADOW) < NEAR;

  function tapFlower(k) {
    if (oops > 0) return;
    idle = 0; help = 0; sfx.sup();
    window.levelSay && levelSay(FLOWER.find(f => f.k === k).name);      // says the flower's colour (w_adom, w_tzahov, w_kachol)
    if (!held) { held = k; tell('זמזום לקח טיפה. עוד פרח!'); return; }
    if (held === k) { tell('אותו צבע! זמזום רוצה פרח אחר'); return; }
    const made = WANTS.find(w => w.mix.includes(held) && w.mix.includes(k));
    held = null;
    if (made === WANTS[woken]) {
      woken++; burst(MEADOW - 200, G - 190, 30, RB, 'star');
      if (done()) { tell('כולם ערים! הפרפרים מרימים את הענף'); progress(); }
      else tell(made.name + '! הפרפר התעורר');
    } else { oops = 150; oopsC = made.c; tell('יצא ' + made.name + '... הפרפר מתהפך וממשיך לישון'); }
  }

  function step(dt) {
    if (oops > 0) oops -= dt;
    if (done()) { lift = Math.min(1, lift + dt / 120); }
    if (lift < 1 && p.x > MEADOW - 60) { p.x = MEADOW - 60; p.vx = 0; }   // soft gate: Noga waits, never sent back
    if (!near()) return;
    if (!met) { met = true; tell('איזה צבע הפרפר רוצה?'); }
    idle += dt;
    if (help < 1 && idle > 450) { help = 1; tell('איזה צבע הפרפר רוצה?'); }
    if (help < 2 && idle > 900) { help = 2; tell('הפרחים הזוהרים יעזרו'); }
    if (help < 3 && idle > 1500) {
      help = 3;
      if (!held || !WANTS[woken].mix.includes(held)) held = WANTS[woken].mix[0];
      tell('זמזום לקח טיפה ראשונה. את הטיפה השנייה את בוחרת!');
    }
    if (idle > 2100 && oops <= 0) {      // never stuck: the second drop too
      if (!held || !WANTS[woken].mix.includes(held)) held = WANTS[woken].mix[0];
      tapFlower(WANTS[woken].mix.find(c => c !== held));
    }
  }

  const ART = {};
  ['mixflower_red', 'mixflower_yellow', 'mixflower_blue', 'butterfly_sleep'].forEach(n => {
    const im = new Image(); im.onload = () => { ART[n] = im; }; lazyArt(IDX, () => { im.src = 'art/flowers/' + n + '.png'; });
  });
  function disc(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function oval(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
  function word(t, x, y, size) { ctx.font = 'bold ' + size + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineWidth = size / 5; ctx.strokeStyle = '#2a1a4a'; ctx.strokeText(t, x, y); ctx.fillStyle = '#fff'; ctx.fillText(t, x, y); }

  stageSprites(IDX, {
    gardenBee: 'storybook/bee.webp',
    flowerBranch: 'storybook/branch.webp',
    paintedButterfly: 'fairyqueen/butterfly.png'
  });
  const butterflyColours = new Map();
  function butterfly(x, y, c, awake) {
    let im = awake ? IMG.paintedButterfly : ART.butterfly_sleep;
    if (awake && im) {
      if (!butterflyColours.has(c)) {
        const wings = document.createElement('canvas');
        wings.width = im.width; wings.height = im.height;
        const brush = wings.getContext('2d');
        brush.drawImage(im, 0, 0);
        brush.globalCompositeOperation = 'source-atop';
        brush.globalAlpha = .58; brush.fillStyle = c;
        brush.fillRect(0, 0, wings.width, wings.height);
        butterflyColours.set(c, wings);
      }
      im = butterflyColours.get(c);
    }
    const flap = awake ? .56 + .44 * Math.abs(Math.sin(T * .25 + x)) : 1;
    if (awake) {
      ctx.save(); ctx.translate(x, y); ctx.scale(flap, 1);
      spriteAt(im, 0, 0, 86); ctx.restore();
    } else spriteAt(im, x, y, 80);
  }

  function drawMeadow() {
    const X = MEADOW - camX, g = G - camY;
    if (X < -900 || X > VW + 900) return;
    /* the fallen branch: rises with the three butterflies */
    const by = g - 45 - 330 * lift;
    if (lift < 1) spriteAt(IMG.flowerBranch, X + 48, by - 12, 235, 115);
    WANTS.forEach((w, i) => {
      if (i < woken) {
        /* awake: lifting the branch, then flying along with Noga */
        const bx = lift < 1 ? X - 20 + i * 65 : p.x - camX - 80 - i * 60;
        const y = lift < 1 ? by - 80 - 10 * Math.sin(T * 0.1 + i) : p.y - camY - 170 - 18 * Math.sin(T * 0.08 + i * 2);
        butterfly(bx, y, w.c, true);
        return;
      }
      const bx = X - 200 + (i - woken) * 110, turning = i === woken && oops > 0;
      ctx.save(); ctx.translate(bx, g - 55); if (turning) ctx.rotate((150 - oops) / 150 * Math.PI * 2);
      if (turning) disc(0, 0, 42, oopsC);
      butterfly(0, 0, '#f4f0f6', false);
      ctx.restore();
    });
    if (!near()) return;
    /* thought bubble: the colour the next butterfly wants, no reading needed */
    const tx = X - 200, ty = g - 190;
    disc(tx + 12, g - 105, 8, '#fff'); disc(tx + 4, g - 128, 13, '#fff'); disc(tx, ty, 46, '#fff'); disc(tx, ty, 30, WANTS[woken].c);
  }

  function drawButtons() {
    FLOWER.forEach((f, i) => {
      const x = btnX(i), y = BTN.y;
      if (help >= 2 && WANTS[woken].mix.includes(f.k) && held !== f.k) disc(x, y, BTN.r + 14 + 6 * Math.sin(T * 0.12), 'rgba(255,255,255,0.8)');
      disc(x, y, BTN.r, '#fff6dc');
      const im = ART['mixflower_' + f.k];
      if (im) ctx.drawImage(im, x - 40, y - 55, 80, 106);
      else {
        for (let n = 0; n < 6; n++) disc(x + Math.cos(n * 1.047) * 26, y - 8 + Math.sin(n * 1.047) * 26, 19, f.c);
        disc(x, y - 8, 15, '#fff3b0');
      }
      word(f.name, x, y + 48, 22);
    });
    if (help >= 2) {
      const n = FLOWER.findIndex(f => WANTS[woken].mix.includes(f.k) && f.k !== held);
      spriteAt(IMG.icon_tap, btnX(n) + 30, BTN.y + 66 + 8 * Math.sin(T * 0.15), 80);
    }
    /* Zimzum waits beside the flowers, or sits on the one it took a drop from */
    const i = FLOWER.findIndex(f => f.k === held);
    const bx = (i < 0 ? btnX(0) - 120 : btnX(i) + 38) + 8 * Math.sin(T * 0.2), by = BTN.y - 50 + 7 * Math.cos(T * 0.27);
    spriteAt(IMG.gardenBee, bx, by, 62);
    if (held) disc(bx + 22, by + 24, 14, colourOf(held));
  }

  const here = () => mode === 'play' && li === IDX;
  const _start = startLevel;
  startLevel = function (i, party, resume) {
    const r = _start.apply(this, arguments);
    if (i === IDX) {
      woken = 0; held = null; lift = 0; oops = 0; idle = 0; help = 0; met = false;
      L.logs = (L.logs || []).filter(l => !(l.x > MEADOW - 450 && l.x < MEADOW + 300));
      if (resume && p.x > MEADOW - 40) { woken = WANTS.length; lift = 1; met = true; }
    }
    return r;
  };
  const _tap = worldTap;
  worldTap = function (w) {
    if (here() && near()) {
      const i = FLOWER.findIndex((f, n) => Math.hypot(w.x - camX - btnX(n), w.y - camY - BTN.y) < BTN.r + 10);
      if (i >= 0) { tapFlower(FLOWER[i].k); return true; }
    }
    return _tap.apply(this, arguments);
  };
  const _update = update;
  update = function (dt) {
    const r = _update.apply(this, arguments);
    if (here()) step(dt || 1);
    return r;
  };
  const _draw = draw;
  draw = function () {
    _draw.apply(this, arguments);
    if (!here()) return;
    ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
    drawMeadow();
    if (near()) drawButtons();

    ctx.restore();
  };

  window.MIX = {
    x: MEADOW, woken: () => woken, held: () => held, lift: () => lift, help: () => help,
    flower: k => ({ x: camX + btnX(FLOWER.findIndex(f => f.k === k)), y: camY + BTN.y })
  };
})();
