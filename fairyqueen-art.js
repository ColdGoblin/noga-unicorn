/* World-space layers for the Fairy Queen's painted route. */
(function () {
  'use strict';
  const level = FAIRYQUEEN;
  const sources = {
    moonFairy: 'friends/fairy_moon.png',
    leafFairy: 'friends/fairy_leaf.png',
    roots: 'props/fq_root_tunnel.png',
    leaf: 'fairyqueen/hiding_leaf.webp',
    star: 'items/item_star.png',
    hand: 'ui/icon_tap.png',
    butterfly: 'fairyqueen/butterfly.png',
    stream: 'fairyqueen/stream.png',
    flowerBridge: 'fairyqueen/flower_bridge.png',
    leafBridge: 'fairyqueen/leaf_bridge.png',
    threadBridge: 'fairyqueen/thread_bridge.png',
    spool: 'fairyqueen/spool.png',
    crown: 'fairyqueen/crown.png',
    shell: 'fairyqueen/shell.png'
  };
  const keys = ['roots', 'boughs', 'crown'];
  // Only the painting for the current part of the route is held in memory.
  let backdrop = null, requested = null, wanted = null;
  function background(key) {
    wanted = key;
    if (backdrop?.key === key || requested === key) return;
    requested = key;
    const image = new Image();
    image.onload = () => {
      if (requested === key) requested = null;
      if (wanted === key && level.here()) backdrop = { key, image };
    };
    image.onerror = () => { if (requested === key) requested = null; };
    image.src = 'art/bg/bg_fairyqueen_' + key + '.jpg';
  }
  lazyArt(level.index, () => {
    Object.entries(sources).forEach(([key, path]) => load('fq_' + key, 'art/' + path));
  });

  function sprite(key, x, y, width, height, lit) {
    const image = IMG['fq_' + key];
    if (!image) return;
    const h = height || width * image.height / image.width;
    if (lit) {
      const radius = width * (.72 + Math.sin(T / 13) * .07);
      const glow = ctx.createRadialGradient(x, y, width * .23, x, y, radius);
      glow.addColorStop(0, 'rgba(255,239,131,.86)');
      glow.addColorStop(1, 'rgba(255,244,156,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, radius * .72, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#c04fa8'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.drawImage(image, x - width / 2, y - h / 2, width, h);
  }

  const style = document.createElement('style');
  style.textContent = `
    body.fairy-stage :is(#bl,#br,#bj,#bd,#bs,#snd,#mus) { display:none !important }
    body.fairy-stage #home { border:0 !important; border-radius:0 !important; background:transparent url(art/fairyqueen/door.png) center/contain no-repeat !important }
    #fq-repeat { display:none; position:fixed; z-index:12; top:2vh; left:2vh;
      width:max(11vh,44px); height:max(11vh,44px); padding:0; background:none; border:0;
      cursor:pointer; touch-action:manipulation }
    #fq-repeat img { display:block; width:100%; height:100%; object-fit:contain }
    body.fairy-stage #fq-repeat:not(:disabled) { display:block }
  `;
  document.head.appendChild(style);
  const repeat = document.createElement('button');
  repeat.id = 'fq-repeat';
  repeat.setAttribute('aria-label', 'לשמוע שוב');
  repeat.innerHTML = '<img alt="" src="art/fairyqueen/shell.png">';
  repeat.disabled = true;
  repeat.addEventListener('click', () => { ac(); level.repeat(); });
  document.body.appendChild(repeat);
  const buttons = showButtons;
  showButtons = function () {
    buttons.apply(this, arguments);
    document.body.classList.toggle('fairy-stage', level.here());
    if (!level.here()) repeat.disabled = true;
    if (!level.here() && !ended()) {
      wanted = null;
      backdrop = null;
    }
  };

  const world = drawWorld;
  const ended = () => mode === 'end' && li === level.index;
  drawWorld = function () {
    if (!level.here() && !ended()) return world.apply(this, arguments);
    const key = keys[p.x < 2200 ? 0 : p.x < 5220 ? 1 : 2];
    background(key);
    if (backdrop) ctx.drawImage(backdrop.image, 0, 0, VW, VH);
    else {
      ctx.fillStyle = '#e9f3cf';
      ctx.fillRect(0, 0, VW, VH);
    }
    const state = level.state();
    ctx.save();
    ctx.translate(-camX, -camY);
    const tunnel = level.steps[1];
    sprite('roots', tunnel.x, G - 150, 480, 300, state.step === 1 && state.glow && !state.motion);
    level.steps.forEach((q, i) => {
      if (!q.bridge || q.far < camX - 150 || q.bank > camX + VW + 150) return;
      const middle = (q.bank + q.far) / 2, width = q.far - q.bank;
      sprite('stream', middle, G + 34, width + 152, 162);
      if (state.step > i) sprite(q.bridge, middle, G - 12, width + 60, 134);
      if (state.motion?.q === q) {
        const k = state.motion.elapsed / state.motion.duration;
        ctx.save();
        ctx.beginPath();
        ctx.rect(q.bank - 34, G - 110, (width + 68) * k, 200);
        ctx.clip();
        sprite(q.bridge, middle, G - 12, width + 60, 134);
        ctx.restore();
        if (q.art !== 'spool') sprite(q.art, q.x + (q.far + 30 - q.x) * k, q.y - Math.sin(k * Math.PI) * 160, q.size);
      }
    });
    if (state.motion?.q.id === 'free') {
      const k = state.motion.elapsed / state.motion.duration;
      const q = state.motion.q;
      sprite('moonFairy', q.x + 60 + k * 155, G - 218 - Math.sin(k * Math.PI / 2) * 108, 160);
      sprite('leaf', q.x - 65 * k, q.y + 110 * k, q.size * (1 - k * .5));
    }
    ctx.restore();
  };

  const paint = draw;
  draw = function () {
    paint.apply(this, arguments);
    if (!level.here()) return;
    const { step, intro, motion, glow, hand } = level.state();
    const q = level.active();
    repeat.disabled = !q || !level.visible(q) || !soundOn;
    ctx.save();
    ctx.setTransform(S, 0, 0, S, 0, 0);
    if (intro) {
      const im = IMG.fqQueen;
      const x = VW * .56, y = 345;
      if (im) ctx.drawImage(im, x - 136, y - 133, 272, 272 * im.height / im.width);
      sprite('crown', x, 175, 265);
      ctx.restore();
      return;
    }
    ctx.translate(-camX, -camY);
    const firstStar = 7;
    const crownX = level.queen.x, crownY = level.queen.y + 88;
    sprite('crown', crownX, crownY, 180);
    const slot = i => [crownX + (i - 1) * 56, crownY + (i === 1 ? 1 : 12)];
    for (let i = 0; i < 3; ++i) {
      const star = level.steps[firstStar + i], [x, y] = slot(i);
      if (step > firstStar + i) sprite('star', x, y, 43);
      else if (motion?.q === star) {
        const k = motion.elapsed / motion.duration;
        sprite('star', star.x + (x - star.x) * k, star.y + (y - star.y) * k - Math.sin(k * Math.PI) * 105, 130 - 87 * k);
      } else if (step >= firstStar) {
        ctx.globalAlpha = q === star ? 1 : .58;
        sprite('star', star.x, star.y, star.size, 0, q === star && glow);
        ctx.globalAlpha = 1;
      }
    }
    if (q?.id === 'free') sprite('moonFairy', q.x + 60, G - 218, 160);
    if (q && q.id !== 'roots' && q.id !== 'star') sprite(q.art, q.x, q.y, q.size, 0, glow);
    if (q && hand && level.visible(q)) sprite('hand', q.x + 12, q.y + 76, 89);
    ctx.restore();
  };
})();
