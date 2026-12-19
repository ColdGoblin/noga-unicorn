/* Stage 20: one storybook object at a time. Checkpoints use the original save key. */
(function () {
  'use strict';
  if (LEVELS.length !== 19 || LEVELS[18].name !== 'flowers') throw Error('Fairy Queen requires Flowers at level 19');

  const index = LEVELS.length, key = 'nogaFairyQueenV1';
  const queen = { x: 6100, y: G - 255 };
  const steps = [
    { id: 'shrink', art: 'butterfly', x: 700, y: G - 150, size: 146 },
    { id: 'roots', art: 'roots', x: 1250, y: G - 85, size: 180 },
    { id: 'grow', art: 'butterfly', x: 1650, y: G - 150, size: 146 },
    { id: 'free', art: 'leaf', x: 1950, y: G - 115, size: 185 },
    { id: 'purple', art: 'moonFairy', x: 2500, y: G - 150, size: 150, bank: 2700, far: 3050, bridge: 'flowerBridge' },
    { id: 'green', art: 'leafFairy', x: 3510, y: G - 150, size: 150, bank: 3700, far: 4050, bridge: 'leafBridge' },
    { id: 'thread', art: 'spool', x: 4590, y: G - 95, size: 150, bank: 4790, far: 5090, bridge: 'threadBridge' },
    { id: 'star', art: 'star', x: 5570, y: G - 95, size: 130 },
    { id: 'star', art: 'star', x: 5750, y: G - 164, size: 130 },
    { id: 'star', art: 'star', x: 5930, y: G - 95, size: 130 }
  ];
  function loadCheckpoint() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      if (saved.version === 3 && Number.isInteger(saved.step)) {
        return { step: clamp(saved.step, 0, steps.length), completed: saved.step >= steps.length && saved.completed === true };
      }
      // The old leaf flag was an arrival checkpoint. A woven bridge proves that the
      // player already passed both fairies, even if she recalled either one later.
      if (saved.first && saved.leaf && saved.woven) {
        const stars = new Set((Array.isArray(saved.crown) ? saved.crown : []).filter(k => ['sun', 'moon', 'leaf'].includes(k))).size;
        return { step: stars === 3 && !saved.crowned ? 9 : 7 + stars, completed: stars === 3 && saved.crowned && saved.completed === true };
      }
      if (saved.first && saved.leaf) return { step: saved.assignments?.leaf === 'leaf' ? 6 : 5, completed: false };
      if (saved.first) return { step: 4, completed: false };
    } catch (err) {}
    return { step: 0, completed: false };
  }

  let checkpoint = loadCheckpoint(), intro = 0, motion = null, movingTo = null, hintTime = 0, hint = 0;
  let lastPrompt = null;
  FH.fqQueen = 170;
  lazyArt(index, () => load('fqQueen', 'art/ui/sticker_20.png'));
  LEVELS.push(NWL('fairyqueen', 20, 'fqQueen', {
    lv: {
      stations: [{ id: 'fq_crown', kind: 'fqgoal', x: queen.x, done: false }],
      pops: [], haz: [], cues: [], finSay: ['fq_crown'], hintStations: false, rest: null,
      len: 6620, friend: { kind: 'fqQueen', x: queen.x }, auto: true
    }
  }));
  if (checkpoint.completed) save.done[index] = true;
  MAP_PAGE2.push(index);
  MAP2_POS.push([38.8, 83]);

  const here = () => mode === 'play' && li === index;
  const visible = q => !!q && q.x >= camX + 40 && q.x <= camX + VW - 40 && q.y >= camY + 30 && q.y <= camY + VH - 30;
  const active = () => !intro && !motion && movingTo === null && steps[checkpoint.step];
  function keep() {
    try { localStorage.setItem(key, JSON.stringify({ version: 3, ...checkpoint })); } catch (err) {}
    persist();
  }
  function resetHint() {
    lastPrompt = null;
    hintTime = 0;
    hint = 0;
  }
  function say(id) {
    if (LANG !== 'he' || !soundOn) return;
    Voice.hush();
    Voice.say('fq_' + id);
  }
  function advance() {
    checkpoint.step++;
    resetHint();
    keep();
  }
  function stopAt(x) {
    p.x = x;
    p.y = G;
    p.vx = p.vy = 0;
    p.on = true;
  }

  const begin = startLevel;
  startLevel = function (i) {
    const result = begin.apply(this, arguments);
    if (i !== index) return result;
    checkpoint = loadCheckpoint();
    if (checkpoint.completed) checkpoint = { step: 0, completed: false };
    motion = null;
    movingTo = null;
    resetHint();
    intro = checkpoint.step === 0 ? 222 : 0;
    const q = steps[checkpoint.step];
    if (checkpoint.step > 0) {
      stopAt(q ? q.x - 200 : queen.x - 100);
      camX = clamp(p.x - VW * .36, 0, L.len - VW);
    }
    followers = [];
    if (intro) say('intro');
    return result;
  };

  const finishStage = finishLevel;
  finishLevel = function () {
    if (here()) {
      if (checkpoint.step !== steps.length) return;
      checkpoint.completed = true;
      keep();
    }
    return finishStage.apply(this, arguments);
  };

  const hero = drawHero;
  drawHero = function () {
    if (!here() || checkpoint.step < 1 || checkpoint.step > 2) return hero.apply(this, arguments);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(.42, .42);
    ctx.translate(-p.x, -p.y);
    hero.apply(this, arguments);
    ctx.restore();
  };

  const tap = worldTap;
  worldTap = function (w) {
    if (!here()) return tap.apply(this, arguments);
    if (intro || motion || movingTo !== null || fin) return true;
    const q = active();
    if (q && visible(q) && Math.abs(w.x - q.x) < q.size * .62 && Math.abs(w.y - q.y) < q.size * .62) {
      if (q.id === 'roots') {
        movingTo = 1540;
        hint = 0;
      } else {
        sfx.sup();
        if (q.bridge || q.id === 'star' || q.id === 'free') motion = { q, elapsed: 0, duration: q.id === 'star' ? 31 : 53 };
        else advance();
      }
      return true;
    }
    // A finger on the path can still steer. Tapping scenery above it is harmless.
    return w.y < G - 70;
  };

  const tick = update;
  update = function (dt) {
    tick.apply(this, arguments);
    if (!here()) return;
    trail = false;
    if (intro > 0) {
      stopAt(140);
      intro = Math.max(0, intro - dt);
      return;
    }
    if (fin) return;

    const blocked = steps[checkpoint.step];
    if (movingTo !== null) stopAt(Math.min(movingTo, p.x + 7.5 * dt));
    if (blocked) {
      const limit = blocked.bank ?? (blocked.id === 'shrink' ? 1010 : blocked.id === 'roots' ? 1550 : blocked.x + 120);
      if (p.x > limit) stopAt(limit);
      if (blocked.id === 'roots' && p.x >= 1530) {
        movingTo = null;
        advance();
      }
      if (blocked.id === 'grow' && p.x < 1510) stopAt(1510);
    }
    if (motion) {
      motion.elapsed += dt;
      if (motion.elapsed < motion.duration) return;
      motion = null;
      advance();
    }
    if (checkpoint.step === steps.length) {
      sts[0].done = true;
      finish();
      return;
    }
    const q = active();
    // No walk buttons here: take Noga to the next object until it is well inside the screen.
    if (q && p.x < q.x - 300 && (!visible(q) || q.x > camX + VW - 160)) stopAt(Math.min(q.x - 300, p.x + 7.5 * dt));
    if (!q || !visible(q) || movingTo !== null) return;
    const number = Math.min(8, checkpoint.step + 1);
    if (lastPrompt !== q) {
      lastPrompt = q;
      say('q' + number);
      return;
    }
    // The update clock runs in 60 Hz units. Only count time when the clue is visible.
    hintTime += dt;
    if (hint === 0 && hintTime >= 20 * 60) {
      hint = 1;
      say('q' + number);
    }
    if (hint === 1 && hintTime >= 40 * 60) {
      hint = 2;
      say('h' + number);
    }
  };

  window.FAIRYQUEEN = {
    index, steps, queen, here, active, visible,
    state: () => ({ ...checkpoint, intro, motion, glow: hint >= 1, hand: hint >= 2 }),
    repeat() {
      const q = active();
      if (q && visible(q)) say((hint >= 2 ? 'h' : 'q') + Math.min(8, checkpoint.step + 1));
    }
  };
})();
