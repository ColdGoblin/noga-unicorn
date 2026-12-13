/* The Land of Flowers (level 19) - SLICE 3 of 6: sun and moon. Load AFTER flowers.js. game.js, lines.js and flowers.js are not changed.
   Tap the sun to switch day and night. Day flowers open in the sun, night flowers open (and glow) under the moon.
   A closed flower ahead is a soft gate: Noga waits, never falls. The flower she stands on keeps holding her when it closes.
   Help when she is slow: 1 the bee buzzes by the sun, 2 the sun glows, 3 (switching crossing only) Zimzum does the first tap.
   Art: optional PNGs in art/flowers/<name>.png; every picture has a drawn stand-in. */
(function () {
  'use strict';
  const IDX = FLOWERS.index;
  /* spans are [from, to, kind] relative to the crossing x; night0 = the time of day when she arrives */
  const CROSSINGS = [
    { x: 7600, night0: true, say: 'ירד ערב והפרחים נסגרו. תלחצי על השמש.', spans: [[0, 140, 'day'], [140, 280, 'day'], [280, 420, 'day']] },
    { x: 9000, night0: false, say: 'פנסי לילה! מתי הם נדלקים?', spans: [[0, 140, 'night'], [140, 280, 'night'], [280, 420, 'night']] },
    { x: 10400, night0: true, say: 'פרח של יום ופרח של לילה. מחליפים באמצע!', spans: [[0, 210, 'day'], [210, 420, 'night']] }
  ];
  const SUN = { y: 190, r: 62 };
  const HIGH = 60, NEAR = 450;

  let Q = [], night = false, dark = 0, note = '', noteT = 0, idle = 0, help = 0, lastX = 0;
  const tell = t => { note = t; noteT = 360; window.levelSay && levelSay(t); };
  const current = () => Q.find(q => !q.done);
  const near = q => q && p.x > q.x - NEAR && p.x < q.x + 420 + 60;
  const open = s => (s[2] === 'night') === night;
  /* the first closed flower she has not stepped on yet */
  const blocker = q => q.spans.find(s => lastX < q.x + s[0] && !open(s));

  function flip() { night = !night; idle = 0; help = 0; sfx.sup(); burst(camX + VW / 2, camY + SUN.y, 16, RB, 'star'); }

  function step(dt) {
    if (noteT > 0) noteT -= dt;
    dark += ((night ? 1 : 0) - dark) * Math.min(1, 0.08 * dt);
    const q = current();
    if (!near(q)) {
      if (night && !Q.some(near)) night = false;
    } else {
      if (!q.met) { q.met = true; night = q.night0; idle = 0; help = 0; tell(q.say); }
      const s = blocker(q);
      if (s && p.x >= q.x + s[0]) { p.x = q.x + s[0] - 1; p.vx = 0; }
      if (s) idle += dt; else idle = 0;
      if (help < 1 && idle > 450) { help = 1; tell(q.say); }
      if (help < 2 && idle > 900) { help = 2; tell('תלחצי על השמש.'); }
      if (idle > 1500 && q === Q[2] && night && lastX < q.x) { flip(); tell('זמזום עשה יום. את ההחלפה הבאה את עושה!'); }
      if (p.x >= q.x + 420) { q.done = true; progress(); }
    }
    lastX = p.x;
    /* flowers hold her up while she is over them */
    Q.forEach(o => {
      const d = p.x - o.x;
      if (d <= 0 || d >= 420) return;
      const y = G - HIGH * Math.min(1, d / 60, (420 - d) / 60);
      if (p.vy >= 0 && p.y > y - 45) { p.y = y; p.vy = 0; p.on = true; }
    });
  }

  const ART = {};
  ['sun_button', 'moon_button', 'dayflower_open', 'dayflower_closed', 'nightflower_open', 'nightflower_closed'].forEach(n => {
    const im = new Image(); im.onload = () => { ART[n] = im; }; lazyArt(IDX, () => { im.src = 'art/flowers/' + n + '.png'; });
  });
  function pic(name, x, y, w, h, fallback) { if (ART[name]) ctx.drawImage(ART[name], x - w / 2, y - h / 2, w, h); else fallback(); }
  function disc(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function oval(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
  function word(t, x, y, size) { ctx.font = 'bold ' + size + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineWidth = size / 5; ctx.strokeStyle = '#2a1a4a'; ctx.strokeText(t, x, y); ctx.fillStyle = '#fff'; ctx.fillText(t, x, y); }

  function bloom(s, q, g) {
    const w = s[1] - s[0], x = q.x + s[0] + w / 2 - camX, y = g - HIGH + 10, on = open(s), moon = s[2] === 'night';
    ctx.fillStyle = '#3f9a45'; ctx.fillRect(x - 5, y, 10, g - y + 40);
    if (on && moon) disc(x, y, w * 0.62, 'rgba(150,230,255,' + (0.3 + 0.08 * Math.sin(T * 0.1)) + ')');
    pic((moon ? 'night' : 'day') + 'flower_' + (on ? 'open' : 'closed'), x, y, w, on ? 70 : 90, () => {
      if (on) {
        oval(x, y + 6, w / 2, 17, moon ? '#8fe8ff' : '#ff8fc4');
        oval(x, y + 3, w / 4, 8, moon ? '#e8fdff' : '#ffd028');
      } else {
        oval(x, y - 8, 20, 36, moon ? '#4a5f8a' : '#a9647f');
        oval(x, y + 18, 28, 12, '#2f7a45');
      }
    });
    word(moon ? '🌙' : '☀️', x, y + 44, 22);
  }

  function drawAll() {
    const g = G - camY;
    if (dark > 0.02) { ctx.fillStyle = 'rgba(14,16,60,' + 0.55 * dark + ')'; ctx.fillRect(0, 0, VW, 2000); }
    Q.forEach(q => {
      const X = q.x - camX;
      if (X < -600 || X > VW + 600) return;
      ctx.fillStyle = '#1d3f6e'; ctx.fillRect(X + 10, g, 400, 90);
      q.spans.forEach(s => bloom(s, q, g));
    });
    const q = current();
    if (!near(q)) return;
    const x = VW / 2, y = SUN.y;
    if (help >= 2 && blocker(q)) disc(x, y, SUN.r + 16 + 6 * Math.sin(T * 0.12), 'rgba(255,230,90,0.75)');
    pic(night ? 'moon_button' : 'sun_button', x, y, SUN.r * 2, SUN.r * 2, () => {
      disc(x, y, SUN.r, night ? '#38407e' : '#ffe58a');
      word(night ? '🌙' : '☀️', x, y, 70);
    });
    if (help >= 1) word('🐝', x + 100 + 14 * Math.sin(T * 0.2), y + 10 * Math.cos(T * 0.27), 42);
    if (noteT > 0 && note) word(note, VW / 2, 90, 32);
  }

  const here = () => mode === 'play' && li === IDX;
  const _start = startLevel;
  startLevel = function (i, party, resume) {
    const r = _start.apply(this, arguments);
    if (i === IDX) {
      Q = CROSSINGS.map(d => Object.assign({ done: false, met: false }, d));
      night = false; dark = 0; note = ''; noteT = 0; idle = 0; help = 0; lastX = p.x;
      L.logs = (L.logs || []).filter(l => !CROSSINGS.some(d => l.x > d.x - 200 && l.x < d.x + 620));
      if (resume) Q.forEach(q => { if (q.x < p.x - 20) { q.done = true; q.met = true; } });
    }
    return r;
  };
  const _tap = worldTap;
  worldTap = function (w) {
    if (here() && near(current()) && Math.hypot(w.x - camX - VW / 2, w.y - camY - SUN.y) < SUN.r + 15) { flip(); return true; }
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
    ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0); drawAll(); ctx.restore();
  };

  window.SUNMOON = {
    crossings: () => Q, night: () => night, help: () => help,
    sun: () => ({ x: camX + VW / 2, y: camY + SUN.y })
  };
})();
