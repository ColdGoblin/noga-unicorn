/* Noga and the Unicorn - levels 1 to 3.
   Design: design/LEVEL-DESIGNS.md. Pictures and voice are stand-ins until the real ones arrive:
   any file that exists under art/ or voice/full/ is used automatically in place of its stand-in. */
'use strict';

/* ---------- screen ---------- */
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const VH = 720, G = 560;            // virtual height, ground line
let VW = 1280, S = 1;
function resize(){
  const dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, 900 / Math.max(1, innerHeight)));      // 17 Dec: large tablets painted up to 4 times more dots than they needed
  cv.width = Math.max(1, innerWidth * dpr); cv.height = Math.max(1, innerHeight * dpr);
  S = cv.height / VH; VW = cv.width / S;
  document.getElementById('rotate').classList.toggle('hide', innerWidth >= innerHeight);
}
addEventListener('resize', resize); resize();
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const RB = ['#ff5f7e', '#ffa64d', '#ffe14d', '#6fdc8c', '#5fb8ff', '#b98cff'];

/* ---------- save ---------- */
const SAVE_KEY = 'nogaUnicorn2';       // new key = everybody starts from zero (progress reset, 14 Nov)
/* third one-time reset, 15 Dec 2026 (owner request): everything starts from the beginning, including the add-on levels, the bag, the bouquet, the crown and the friends. Language and music stay.
   Each old save is copied to '<key>.before20261215' and is removed only after its copy was written. It runs before anything reads a save.
   UNDO (only if the owner asks): ship a one-time block with a new flag that copies every '<key>.before20261215' back to '<key>' at this spot. */
try { if (!localStorage.getItem('nogaReset20261215')) {
  ['nogaUnicorn2', 'nogaFlowers', 'nogaFlowersBouquet', 'nogaFairyQueenV1', 'nogaFairySpoolBonusV1', 'nogaMaccabees'].forEach(k => { const old = localStorage.getItem(k); if (old !== null) { localStorage.setItem(k + '.before20261215', old); localStorage.removeItem(k); } });
  localStorage.setItem('nogaReset20261215', '1'); } } catch (e) {}
/* fourth one-time reset, 16 Dec 2026: applies even where the 15 Dec marker is set. Preferences and all earlier backups stay.
   Order matters: copy every key to '<key>.before20261216', then set the marker, then remove. A failed write removes nothing and leaves no marker.
   UNDO (only if the owner asks): a one-time block with a new flag that copies every '<key>.before20261216' back to '<key>' at this spot. */
try { if (!localStorage.getItem('nogaReset20261216')) {
  const held = ['nogaUnicorn2', 'nogaFlowers', 'nogaFlowersBouquet', 'nogaFairyQueenV1', 'nogaFairySpoolBonusV1', 'nogaMaccabees'].filter(k => localStorage.getItem(k) !== null);
  held.forEach(k => localStorage.setItem(k + '.before20261216', localStorage.getItem(k)));
  localStorage.setItem('nogaReset20261216', '1');
  held.forEach(k => localStorage.removeItem(k)); } } catch (e) {}
/* backup for the 2 Dec one-time reset. It must stay FIRST of the older steps, before any reset step (the 21 Nov one clears progress too), so the copy holds the save as it was. */
const RESET_FLAG2 = 'nogaReset20261202';
let backedUp = false;
try { if (!localStorage.getItem(RESET_FLAG2)) { const old = localStorage.getItem(SAVE_KEY); if (old !== null) localStorage.setItem(SAVE_KEY + '.before20261202', old); backedUp = true; } } catch (e) {}
try { localStorage.removeItem('nogaUnicorn1'); } catch (e) {}
let save = { done: [false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false], dance: false, sup: false, half: {} };
try { const o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  if (o && Array.isArray(o.done)) { save.done = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(i => !!o.done[i]); save.sup = !!o.sup; if (o.half && typeof o.half === 'object') Object.keys(o.half).forEach(k => { const h = o.half[k]; if (+k >= 0 && +k < 21 && h && Array.isArray(h.it)) save.half[k] = { it: h.it.filter(Number.isInteger).slice(0, 60), bn: Math.max(0, h.bn | 0) }; }); if (o.secrets && typeof o.secrets === 'object') { save.secrets = {}; for (let i = 0; i < 18; i++) if (Array.isArray(o.secrets[i])) save.secrets[i] = o.secrets[i].filter(Number.isInteger).slice(0, 3); } if (Array.isArray(o.bag)) save.bag = o.bag.filter(k => typeof k === 'string').slice(0, 20); if (Array.isArray(o.party)) save.party = o.party.filter(k => typeof k === 'string').slice(0, 2); } } catch (e) {}
/* one-time progress reset, 21 Nov 2026 (owner request, after the stage expansion and the bigger Love Party): everyone starts the stages from the beginning ONCE. The flag below is stored in the browser, so later visits keep their progress. Friends she picked (save.party), music and language are kept. */
const RESET_FLAG = 'nogaReset20261121';
try { if (!localStorage.getItem(RESET_FLAG)) { save.done = save.done.map(() => false); save.half = {}; save.sup = false; localStorage.setItem(RESET_FLAG, '1'); localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } } catch (e) {}
save.dance = true;                    // the Dance button is there from the very first level (owner request, 14 Nov)
/* second one-time reset, 2 Dec 2026 (owner order), same mechanism as 21 Nov. The old save is copied as it was (at the top of this section) to
   localStorage 'nogaUnicorn2.before20261202'. Save format: { done: [18 x bool], party: [friend ids] | null, sup: bool, half: { stageIndex: { it: [item indexes], bn: n } } }.
   UNDO (only if the owner asks): ship a one-time block with a new flag that does localStorage.setItem(SAVE_KEY, localStorage.getItem('nogaUnicorn2.before20261202')) before the save is read. */
try { if (backedUp) { save.done = save.done.map(() => false); save.half = {}; save.sup = false; localStorage.setItem(SAVE_KEY, JSON.stringify(save)); localStorage.setItem(RESET_FLAG2, '1'); } } catch (e) {}
function persist(){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

/* ---------- pictures (Ghost's art; the canvas drawings below are only the fallback if a file is missing) ---------- */
const IMG = {};
/* pictures that only one level needs are fetched when that level is first opened (13 Dec: the phone could not take everything at start) */
const LAZY = {};
function lazyArt(i, fn){ (LAZY[i] = LAZY[i] || []).push(fn); }
function load(key, src, onload){ const im = new Image(); im.onload = () => { IMG[key] = im; if (onload) onload(); }; im.onerror = () => {}; im.src = src; }
load('body', 'art/standin/uni_body2.png'); load('legA', 'art/standin/uni_legA.png'); load('legB', 'art/standin/uni_legB.png');
/* 22 Nov 2026 (Keeper): two more stages (14 jungle hide and seek, 15 deep sea with Shoshi), ported by diff from the 21 Nov 15-stage review candidate onto the current build. Pictures are real files under art/new14-15/ (they were data URIs in the candidate). */
const NEWART = { shoshi: 'art/new14-15/shoshi.webp', parrot: 'art/new14-15/parrot.webp', tiger: 'art/new14-15/tiger.webp', frog: 'art/new14-15/frog.webp', jumbo: 'art/new14-15/jumbo.webp', bgj: 'art/new14-15/bgj.jpg', bgd: 'art/new14-15/bgd.jpg' };
/* 17 Dec 2026 (Keeper): a background is one of the biggest pictures (about 17 MB once opened) and there are twenty of them. Holding them all made phones very slow in some stages, so only the one on screen is kept. */
const BG_SRC = { jungle: NEWART.bgj, deepsea: NEWART.bgd, party: 'art/bg/bg_party.jpg', party_fallback: 'art/bg/bg_castle.jpg', finale: 'art/bg/bg_finale.jpg' };
['garden', 'rainbow', 'forest', 'sky', 'farm', 'shabbat', 'night', 'castle', 'oasis', 'moon', 'bouncy', 'candy', 'cloudboat', 'watergates', 'mirrorgarden', 'flowers', 'maccabees'].forEach(k => { BG_SRC[k] = 'art/bg/bg_' + k + '.jpg'; });
let bgWanted = [], bgLoading = {};
function useBg(...names){
  bgWanted = names;
  for (const n in BG_SRC) if (!names.includes(n)) delete IMG['bg_' + n];
  names.forEach(n => { if (!BG_SRC[n] || IMG['bg_' + n] || bgLoading[n]) return; const im = new Image(); bgLoading[n] = im;
    im.onload = () => { delete bgLoading[n]; if (bgWanted.includes(n)) IMG['bg_' + n] = im; }; im.onerror = () => { delete bgLoading[n]; }; im.src = BG_SRC[n]; });
}
lazyArt(13, () => {
  ['jumbo_happy', 'jumbo_sad'].forEach(k => load(k, NEWART.jumbo));
  ['parrot', 'tiger', 'frog'].forEach(k => load('peek_' + k, NEWART[k]));
});
lazyArt(14, () => ['shoshi_happy', 'shoshi_sad'].forEach(k => load(k, NEWART.shoshi)));
load('map10', 'art/ui/map10.jpg', refreshMapArtwork);
load('map11', 'art/ui/map11.jpg', refreshMapArtwork);
load('map12', 'art/ui/map12.jpg', refreshMapArtwork);
load('heroBody', 'art/hero/hero_body.png'); load('heroBack', 'art/hero/hero_leg_back.png'); load('heroFront', 'art/hero/hero_leg_front.png');
load('heroFull', 'art/hero/hero_full.png'); load('heroHappy', 'art/hero/hero_happy.png'); load('heroWings', 'art/hero/hero_wings.png');
load('donkeyBody', 'art/hero/donkey_body.png'); load('donkeyBack', 'art/hero/donkey_leg_back.png'); load('donkeyFront', 'art/hero/donkey_leg_front.png');
load('donkeyStand', 'art/standin/donkey_standin.png');      // stand-in: Bil'am (Ghost's picture) with Noga cut from the unicorn picture, until donkey_*.png arrive
load('donkeyFull','art/hero/donkey_full.png'); load('donkeyHappy', 'art/hero/donkey_happy.png'); load('donkeyWings', 'art/hero/donkey_wings.png');      // round 3: Noga rides Bil'am (old unicorn set stays as fallback)
['a', 'b', 'happy'].forEach(k => load('ufly_' + k, 'art/friends/unicorn_fly_' + k + '.png'));      // the unicorn is now the little flying helper above Noga
['pitzi', 'bird', 'mamabird', 'bobo', 'dad', 'shluli', 'tree', 'bilam', 'koko', 'armon', 'anana', 'rhino', 'luna', 'solomon', 'riddletree', 'princess1', 'princess2', 'grandpa', 'cloudunicorn', 'sheba', 'camel', 'moon'].forEach(k => { load(k + '_sad', 'art/friends/' + k + '_sad.png'); load(k + '_happy', 'art/friends/' + k + '_happy.png'); });
['feather', 'petal', 'star', 'bigbubble', 'bubble_red', 'bubble_blue', 'bubble_green', 'bubble_yellow', 'steam', 'plank', 'carrot', 'ribbon', 'spark', 'flower_1', 'flower_2', 'flower_3', 'flower_4', 'flower_5', 'water_drop', 'flour', 'eggs', 'honey', 'teacup', 'carrot_bunch', 'gift_plate', 'challah', 'candles', 'gem', 'moonstar', 'numbubble', 'chick', 'shootingstar', 'wheat', 'milk', 'loaf'].forEach(k => load('item_' + k, 'art/items/item_' + k + '.png'));
['stone', 'rock', 'mushroom', 'stump', 'branch', 'cloud', 'oven', 'oven_lit', 'bowl', 'bowl_dough', 'candle_unlit', 'candle_lit', 'nest', 'tree_roots', 'teapot', 'mud', 'haybale', 'gate', 'plank_bridge', 'trampoline', 'trampoline_squash', 'cotton_candy_platform', 'shadow_stage', 'party_firework', 'table', 'well', 'well_full', 'sandmound', 'palm', 'windswirl', 'lantern_red', 'lantern_blue', 'lantern_green', 'lantern_yellow', 'lantern_red_lit', 'lantern_blue_lit', 'lantern_green_lit', 'lantern_yellow_lit'].forEach(k => load('prop_' + k, 'art/props/prop_' + k + '.png'));
['apple', 'ball', 'leaf'].forEach(k => load('riddle_' + k, 'art/items/riddle_' + k + '.png'));
[
  ['vane', 'cloudboat'],
  ['watergate-open', 'watergate-closed', 'pool', 'channel-straight'],
  ['mirror', 'garden-gate-open', 'garden-gate-closed']
].forEach((keys, index) => lazyArt(15 + index, () => keys.forEach(k => load('nw_' + k.replace(/-/g, '_'), 'art/new16-18/' + k + '.png'))));
function stageSprites(index, files) {
  lazyArt(index, () => Object.entries(files).forEach(([key, path]) => load(key, 'art/' + path)));
}
['lute', 'satchel', 'bud', 'trail-leaf', 'glow'].forEach(key => load('storybook_' + key, 'art/storybook/' + key + '.webp'));
load('ui_check', 'art/ui/ui_check.png'); load('ui_goal_bar', 'art/ui/ui_goal_bar.png');
stageSprites(15, { windFlag: 'storybook/pennant.webp', windDock: 'storybook/dock.webp' });
stageSprites(16, { spring: 'storybook/spring.webp' });
[4, 13, 16].forEach(index => stageSprites(index, { hazardFrog: NEWART.frog.slice(4) }));
stageSprites(17, { paintedSun: 'flowers/sun_button.png', mirrorStand: 'storybook/flower-step.webp' });
const GROUND_ART = ['grass', 'violet', 'grass', 'violet', 'grass', 'sand',
  'night', 'grass', 'sand', 'violet', 'grass', 'frosting', 'frosting', 'grass', 'sand',
  'violet', 'grass', 'grass'];
GROUND_ART.forEach((key, index) => lazyArt(index, () => {
  if (!IMG['ground_' + key]) load('ground_' + key, 'art/storybook/ground-' + key + '.webp');
}));
function spriteAt(image, x, y, width, height = width) {
  if (!image || width <= 0 || height <= 0) return;
  const scale = Math.min(width / image.width, height / image.height);
  const w = image.width * scale, h = image.height * scale;
  ctx.drawImage(image, x - w / 2, y - h / 2, w, h);
}
['firework_pink', 'firework_gold', 'firework_blue', 'heart_pink', 'heart_red', 'heart_gold', 'confetti', 'bunting', 'dancefloor', 'discoball'].forEach(k => load('prop_' + k, 'art/props/prop_' + k + '.png'));       // stage 11 (the party) uses the castle backdrop until there is a picture of its own
['vegetable_bed', 'mill', 'farmtable', 'slide', 'slide_end', 'bush_a', 'bush_b', 'bush_c', 'thought'].forEach(k => load('prop_' + k, 'art/props/prop_' + k + '.png'));      // round 7: farm bread, rainbow slide, forest hiding bushes, wish bubble
['pitzi', 'shluli', 'luna', 'koko', 'anana', 'bilam'].forEach(k => load('peek_' + k, 'art/friends/peek_' + k + '.png'));
['pad_big', 'pad_big_squash', 'pad_candy', 'pad_candy_squash', 'bouncy_castle', 'lollipop_a', 'lollipop_b', 'candycane', 'gumdrop', 'sprout_1', 'sprout_2', 'sprout_3'].forEach(k => load('prop_' + k, 'art/props/prop_' + k + '.png'));      // round 9: Bouncy Castle Land and the vegetable bed (canvas stand-ins until the files exist)
['candy_1', 'candy_2', 'candy_3'].forEach(k => load('item_' + k, 'art/items/item_' + k + '.png'));
['bouncy_sad', 'bouncy_happy', 'bunicorn_pink', 'bunicorn_blue', 'bunicorn_mint'].forEach(k => load(k, 'art/friends/' + k + '.png'));
load('icon_tap', 'art/ui/icon_tap.png');
/* round 10: Candy Land (stage 13). Every file is optional: until it exists the canvas stand-in is drawn. Spec: design/ASSETS-V10.md */
['lollipop', 'candycane', 'chocstar', 'sugar', 'chocbar', 'strawberry'].forEach(k => load('item_' + k, 'art/items/item_' + k + '.png'));
['cotton_castle', 'choc_fall', 'candy_machine', 'candy_machine_run'].forEach(k => load('prop_' + k, 'art/props/prop_' + k + '.png'));
/* opaque box of each scenery picture: [x, y, w, h] inside its file (so only the drawing is placed, not the empty margin) */
const PB = { stone: [10, 247, 382, 128], rock: [8, 9, 383, 366], mushroom: [5, 28, 389, 346], stump: [6, 153, 388, 221], branch: [5, 14, 688, 399], cloud: [6, 67, 588, 347], bigbubble: [32, 45, 732, 746] };

/* ---------- sound ---------- */
let soundOn = true, AC = null, musicGain = null;
function ac(){ if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, vol, slide){
  if (!soundOn) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(vol || 0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
const sfx = {
  jump(){ tone(380, 0.18, 'sine', 0.1, 760); },
  sup(){ tone(300, 0.5, 'triangle', 0.14, 1400); },
  pick(){ tone(880, 0.1, 'triangle', 0.13); setTimeout(() => tone(1320, 0.16, 'triangle', 0.13), 80); },
  star(){ tone(1200, 0.09, 'sine', 0.1); setTimeout(() => tone(1600, 0.12, 'sine', 0.1), 70); },
  splash(){ tone(240, 0.22, 'sine', 0.12, 90); },
  boing(){ tone(180, 0.3, 'square', 0.07, 620); },
  dance(){ [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.1), i * 110)); },
  win(){ [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.13), i * 140)); },
  pop(){ tone(500, 0.12, 'sine', 0.1, 200); }
};
/* recorded music: music/stage1.mp3 ... stage10.mp3 and title.mp3 loop quietly under the voice (the little synth tune is gone: it was the annoying beeping) */
let musicOn = true; try { musicOn = localStorage.getItem('nogaMusic') !== '0'; } catch (e) {}
const MUSIC_ALIAS = { stage13: 'stage12', stage14: 'stage3', stage15: 'stage9', stage19: 'stage2', stage20: 'stage11', stage21: 'stage6' };      // stand-ins for stages with no track of their own (an alias must not be a prefix of its stage name, see onerror)
const Song = {
  a: null, name: '',
  play(name){ if (this.name === name) return; this.stop(); this.name = name;
    const a = new Audio('music/' + name + '.mp3'); a.loop = true; a.volume = 0; this.a = a;
    a.onerror = () => { if (MUSIC_ALIAS[name] && a.src.indexOf(MUSIC_ALIAS[name]) < 0) { a.src = 'music/' + MUSIC_ALIAS[name] + '.mp3'; this.kick(); } };
    this.kick(); },
  kick(){ const a = this.a; if (a && a.paused && soundOn && musicOn) { const p = a.play(); if (p && p.catch) p.catch(() => {}); } },
  stop(){ if (this.a) { try { this.a.pause(); } catch (e) {} this.a = null; } this.name = ''; },
  /* quiet gaps (15 Nov critique): the loop breathes, 34 s at normal level then 12 s nearly silent, so the stage is not a dense constant bed; the voice ducks it harder */
  quiet(){ const t = (Date.now() - (this.t0 || (this.t0 = Date.now()))) / 1000 % 46; return t >= 34; },
  tick(){ const a = this.a; if (!a) return; const want = (!soundOn || !musicOn) ? 0 : Voice.busy ? 0.03 : this.quiet() ? 0.04 : 0.15;
    a.volume = Math.max(0, Math.min(1, a.volume + (want - a.volume) * 0.15));
    if (want === 0 && a.volume < 0.01) { if (!a.paused) a.pause(); } else this.kick(); }
};
setInterval(() => Song.tick(), 100);
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => Song.kick(), { passive: true }));      // browsers only allow sound after a tap: try again on every tap
function startMusic(i){ Song.play('stage' + (i + 1)); }

/* ---------- voice: recorded clip if present, otherwise the browser reads the line ---------- */
let LANG = 'he';                      // spoken language: 'he' (default, the owner needs Hebrew) or 'en'
try { const q = new URLSearchParams(location.search).get('lang'); const sv = localStorage.getItem('nogaLang');
  LANG = (q === 'en' || q === 'he') ? q : (sv === 'en' || sv === 'he') ? sv : 'he'; } catch (e) {}
const lineText = id => (LANG === 'he' ? window.LINES_HE : window.LINES)[id];
const voiceDir = () => LANG === 'he' ? 'voice/he/' : 'voice/full/';
const TITLES = { he: 'נוגה והחד-קרן', en: 'Noga and the Unicorn' };
function applyLang(){ document.documentElement.lang = LANG; const h = document.querySelector('#title h1'); if (h) h.textContent = TITLES[LANG]; document.title = TITLES[LANG]; }
const VOICE_ALIAS = { pr_05: 'pr_01', pr_12: 'pr_03' };   // two Hebrew clips (pr_05, pr_12) are still pending review: play a generic praise clip meanwhile
const Voice = {
  q: [], qm: {}, cmf: null, busy: false, files: false, cur: null, timer: null, gapT: null, last: '', tok: 0,
  init(){ this.files = false; const a = new Audio(); a.oncanplaythrough = () => { Voice.files = true; }; a.onerror = () => {}; a.src = voiceDir() + 'ins_01.mp3'; },
  low: id => /^(pr_|num_|col_|ex_)/.test(id),                       // praise and number words: nice to have, never worth a queue
  say(id, m){ if (!lineText(id)) return; if (m) this.qm[id] = m; else delete this.qm[id];      // m = the mission this line belongs to: when she is on another mission by the time it would play, it is dropped (Keeper 23 Nov: one mission at a time)
    if (this.q.includes(id) || (this.busy && this.last === id)) return;
    const low = this.low(id);
    if (low && this.q.length >= 2) return;
    if (!low) this.q = this.q.filter(x => !Voice.low(x));           // a real instruction pushes out praise that has not started yet
    if (this.q.length > 3) return;
    this.q.push(id); this.pump(); },
  sayIfFree(id){ if (!this.busy && !this.q.length) this.say(id); },
  idle(){ return !this.busy && !this.q.length; },
  stopNow(){ try { if (this.cur) { this.cur.onended = this.cur.onerror = this.cur.onloadedmetadata = null; this.cur.pause(); } window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} this.cur = null; },
  pump(){
    if (this.busy || !this.q.length) return;
    let id = this.q.shift(); while (id !== undefined && this.qm[id] && this.cmf && this.qm[id] !== this.cmf()) { delete this.qm[id]; id = this.q.shift(); }
    if (id === undefined) return; delete this.qm[id]; this.last = id;
    if (!soundOn) return this.pump();
    this.busy = true; const tok = ++this.tok;                      // every clip has its own token: a late callback of an old clip can never end or start anything
    const done = () => { if (tok !== Voice.tok || !Voice.busy) return; Voice.tok++; Voice.busy = false; clearTimeout(Voice.timer); Voice.stopNow(); clearTimeout(Voice.gapT); Voice.gapT = setTimeout(() => Voice.pump(), 450); };
    const text = lineText(id);
    const tts = () => {
      if (tok !== Voice.tok) return;
      try { const sy = window.speechSynthesis; if (!sy) return done();
        sy.cancel(); clearTimeout(Voice.timer); Voice.timer = setTimeout(done, 2500 + text.length * 130);
        const u = new SpeechSynthesisUtterance(text), vs = sy.getVoices() || [];
        const he = LANG === 'he';
        const pool = vs.filter(v => (he ? /^he/i : /^en/i).test(v.lang));
        u.voice = (he ? pool.find(v => /carmit|female|google/i.test(v.name)) : pool.find(v => /zira|jenny|aria|samantha|female|google us/i.test(v.name))) || pool[0] || null;
        u.lang = he ? 'he-IL' : 'en-US'; u.rate = 0.9; u.pitch = id.startsWith('fr_') ? 1.6 : 1.2; u.onend = done; u.onerror = done; sy.speak(u);
      } catch (e) { done(); }
    };
    if (this.files) {
      this.timer = setTimeout(done, 9000);                        // only if the clip never loads
      const play = (file, retry) => { const a = new Audio(voiceDir() + file + (/^nw\d_/.test(file) ? '.wav' : '.mp3')); this.cur = a; a.onended = () => { if (tok === Voice.tok) done(); };
        a.onloadedmetadata = () => { if (tok === Voice.tok && isFinite(a.duration)) { clearTimeout(Voice.timer); Voice.timer = setTimeout(done, a.duration * 1000 + 1500); } };   // wait for the real length of the clip
        let missed = false;
        const miss = () => { if (missed || tok !== Voice.tok) return; missed = true; if (retry && VOICE_ALIAS[id] && LANG === 'he') play(VOICE_ALIAS[id], false); else tts(); };
        a.onerror = miss; const pr = a.play(); if (pr && pr.catch) pr.catch(miss); };
      play(id, true); }
    else tts();
  },
  hush(){ this.q.length = 0; this.qm = {}; this.tok++; clearTimeout(this.timer); clearTimeout(this.gapT); this.stopNow(); this.busy = false; }
};
Voice.init(); applyLang();
const PRAISE = ['pr_01', 'pr_03', 'pr_04', 'pr_06', 'pr_13', 'pr_14'];
let lastPraise = '';
function praise(){ let p; do { p = PRAISE[Math.floor(Math.random() * PRAISE.length)]; } while (p === lastPraise); lastPraise = p; Voice.sayIfFree(p); }

/* ---------- controls ---------- */
const keys = { left: false, right: false };
let wantJump = false, wantDance = false, wantSuper = false;
function hold(el, on, off){
  el.addEventListener('pointerdown', e => { e.preventDefault(); ac(); el.classList.add('down'); on(); try { el.setPointerCapture(e.pointerId); } catch (x) {} });
  const up = () => { el.classList.remove('down'); off && off(); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
  el.addEventListener('contextmenu', e => e.preventDefault());
}
hold($('bl'), () => keys.left = true, () => keys.left = false);
hold($('br'), () => keys.right = true, () => keys.right = false);
hold($('bj'), () => { wantJump = true; jumpHeld = true; }, () => jumpHeld = false);
hold($('bd'), () => wantDance = true);
hold($('bs'), () => wantSuper = true);
addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') keys.left = true; else if (e.key === 'ArrowRight') keys.right = true;
  else if (!e.repeat && (e.key === ' ' || e.key === 'ArrowUp')) { wantJump = true; jumpHeld = true; e.preventDefault(); }
  else if (!e.repeat && (e.key === 'd' || e.key === 'D')) wantDance = true;
  else if (!e.repeat && (e.key === 's' || e.key === 'S' || e.key === 'Shift')) wantSuper = true;
});
addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'ArrowUp') jumpHeld = false; if (e.key === 'ArrowLeft') keys.left = false; else if (e.key === 'ArrowRight') keys.right = false; });
/* mouse or finger on the playfield: hold to walk toward the pointer, point above her to jump, click her to dance */
const ptr = { down: false, cx: 0, cy: 0, id: null };
function ptrWorld(){ const r = cv.getBoundingClientRect(); return { x: (ptr.cx - r.left) / r.width * VW + camX, y: (ptr.cy - r.top) / r.height * VH + camY }; }
cv.addEventListener('pointerdown', e => {
  if (mode !== 'play' || !p) return; ac(); ptr.cx = e.clientX; ptr.cy = e.clientY; const w = ptrWorld();
  if (dragStart(w)) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} return; }
  { const r = cv.getBoundingClientRect(); if (tapPocket((ptr.cx - r.left) / r.width * VW, (ptr.cy - r.top) / r.height * VH)) return; }
  if (tapFly(w)) return;
  if (tapWorld(w)) return;
  if (save.dance && Math.abs(w.x - p.x) < 90 && w.y > p.y - 200 && w.y < p.y + 12) { wantDance = true; return; }
  ptr.down = true; ptr.id = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => { if (drag) { ptr.cx = e.clientX; ptr.cy = e.clientY; dragMove(ptrWorld()); } else if (ptr.down) { ptr.cx = e.clientX; ptr.cy = e.clientY; } });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => cv.addEventListener(ev, () => { ptr.down = false; dragEnd(); }));
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { if (!fx) return; ptr.cx = e.clientX; ptr.cy = e.clientY; const w = ptrWorld(); fwBurst(w.x, Math.min(w.y, G - 160)); });      // the love party: tap anywhere for a firework
/* parent corner: hold the sound button for 1.5 s to switch Hebrew / English */
let langHold = null, langDone = false;
$('snd').addEventListener('pointerdown', () => { langDone = false; clearTimeout(langHold); langHold = setTimeout(() => { langDone = true;
  LANG = LANG === 'he' ? 'en' : 'he'; try { localStorage.setItem('nogaLang', LANG); } catch (e) {} applyLang(); Voice.hush(); Voice.init(); Voice.say('ex_01'); }, 1500); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('snd').addEventListener(ev, () => clearTimeout(langHold)));
$('snd').addEventListener('click', () => { if (langDone) { langDone = false; return; } soundOn = !soundOn; $('snd').classList.toggle('off', !soundOn); $('snd').setAttribute('aria-pressed', String(soundOn)); if (!soundOn) Voice.hush(); });
function setMus(){ $('mus').classList.toggle('off', !musicOn); $('mus').setAttribute('aria-pressed', String(musicOn)); }
$('mus').addEventListener('click', () => { musicOn = !musicOn; try { localStorage.setItem('nogaMusic', musicOn ? '1' : '0'); } catch (e) {} setMus(); Song.tick(); });
setMus();
function glow(which){ ['bl', 'br', 'bj', 'bd'].forEach(b => $(b).classList.toggle('glow', b === which)); }
function showButtons(){
  const play = mode === 'play';
  ['bl', 'br', 'bj'].forEach(b => $(b).classList.toggle('hide', !play));
  $('bd').classList.toggle('hide', !((play && save.dance) || mode === 'finale'));
  $('bs').classList.toggle('hide', !(play && save.sup));
  $('snd').classList.toggle('hide', false); $('mus').classList.toggle('hide', false);
}

/* ---------- levels ---------- */
const COL = { red: ['#ff5f6e', 'col_01'], blue: ['#5fa8ff', 'col_02'], green: ['#5fd68a', 'col_03'], yellow: ['#ffd84d', 'col_04'], pink: ['#ff8fc7', 'col_05'] };
/* terrain = the ground, as segments {x0, x1, top}. Space between segments is a gap (a stream or a hole in the rainbow).
   plats = things to stand on. Resting kinds (stone, rock, mushroom, stump) stand on `base` (default ground G) and get their
   height from the picture; floating kinds (cloud, branch, bigbubble) keep the `top` given here. */
/* a row of bonus stars along an arc: x0..x1, base height y, bump h (0 = straight line), n stars */
const arcRow = (x0, x1, y, h, n) => Array.from({ length: n }, (_, i) => { const k = n > 1 ? i / (n - 1) : 0; return { x: Math.round(x0 + (x1 - x0) * k), y: Math.round(y - Math.sin(k * Math.PI) * h) }; });
const LEVELS = [
  { name: 'garden', need: 5, len: 5600, sticker: 1, collect: 'feather', ins: 'x_find_feathers', joins: ['bird', 'pitzi', 'luna'],
    finSay: ['fr_01', 'l1_c', 'pr_02'], meets: [{ kind: 'pitzi', x: 4400, do: 'dance' }],
    terrain: [{ x0: 0, x1: 700, top: G }, { x0: 700, x1: 900, top: G, top1: G - 120 }, { x0: 900, x1: 1100, top: G - 120 }, { x0: 1100, x1: 1300, top: G - 120, top1: G }, { x0: 1300, x1: 1750, top: G },
              { x0: 1910, x1: 2550, top: G }, { x0: 2550, x1: 2800, top: G - 70 }, { x0: 2800, x1: 3050, top: G - 140 }, { x0: 3050, x1: 3300, top: G - 70 }, { x0: 3300, x1: 3780, top: G },
              { x0: 4060, x1: 4950, top: G }, { x0: 4950, x1: 5150, top: G - 60 }, { x0: 5150, x1: 5420, top: G - 80 }, { x0: 5420, x1: 5600, top: G }],
    friend: { kind: 'bird', x: 5290, on: 80 },
    items: [{ x: 560, y: G - 45 }, { x: 1000, y: G - 215 }, { x: 3480, y: G - 345 }],
    bonus: [].concat(arcRow(260, 520, G - 70, 0, 3), arcRow(780, 1220, G - 120, 60, 7), arcRow(1400, 1650, G - 70, 0, 4), arcRow(1700, 1960, G - 80, 130, 5),
      arcRow(2080, 2420, G - 80, 170, 6), arcRow(2600, 3250, G - 215, 50, 8), arcRow(3560, 3760, G - 75, 0, 3), arcRow(3790, 4050, G - 90, 150, 5),
      arcRow(4150, 4650, G - 70, 90, 7), arcRow(4980, 5250, G - 135, 40, 5),
      arcRow(2900, 2960, G - 315, 0, 2), arcRow(3080, 3140, G - 425, 0, 2), arcRow(3260, 3320, G - 535, 0, 2)),
    plats: [{ x: 1795, w: 90, kind: 'stone' }, { x: 2150, w: 100, kind: 'rock' }, { x: 2330, w: 150, kind: 'mushroom' }, { x: 3830, w: 90, kind: 'stone' }, { x: 3940, w: 90, kind: 'stone' },
            { x: 4250, w: 110, kind: 'stump' }, { x: 4500, w: 100, kind: 'rock' }, { x: 4700, w: 90, kind: 'stone' },
            { x: 2860, w: 130, top: G - 250, kind: 'cloud' }, { x: 3040, w: 130, top: G - 360, kind: 'cloud' }, { x: 3220, w: 130, top: G - 470, kind: 'cloud' }],
    pads: [{ x: 3350, w: 170, top: G - 58 }], splash: { x: 1440, w: 150 },
    decos: [{ kind: 'pitzi', x: 300, happy: true }, { kind: 'shluli', x: 1515, happy: true }, { kind: 'dad', x: 470, happy: true }, { kind: 'luna', x: 600, happy: true },{ kind: 'mamabird', x: 5510, y: G - 250, happy: true }],
    cues: [{ x: 0, say: ['l1_a', 'x_find_feathers', 'ins_10', 'num_05', 'ins_01'], glow: 'br' },{ x: 1330, say: ['ins_06'], glow: 'bd' }, { x: 1560, say: ['ins_02'], glow: 'bj' }, { x: 2100, say: ['ins_05'], glow: 'bj' },
           { x: 2650, say: ['l1_b'] }, { x: 3200, say: ['ins_15'] }] },

  { name: 'rainbow', need: 7, len: 6200, sticker: 2, collect: 'bubble', ins: 'x_find_bubbles', joins: ['pitzi'], without: ['pitzi'],
    finSay: ['fr_03', 'l2_c', 'pr_02'], meets: [{ kind: 'shluli', x: 4400, do: 'jump' }],
    terrain: [{ x0: 0, x1: 1100, top: G }, { x0: 1400, x1: 2000, top: G }, { x0: 2000, x1: 2250, top: G - 60 }, { x0: 2250, x1: 2500, top: G - 120 }, { x0: 2500, x1: 2750, top: G - 60 }, { x0: 2750, x1: 3050, top: G },
              { x0: 3350, x1: 4000, top: G }, { x0: 4250, x1: 4600, top: G }, { x0: 4600, x1: 4760, top: G - 70 }, { x0: 4760, x1: 4900, top: G - 125 }, { x0: 4900, x1: 5000, top: G - 177 },
              { x0: 5000, x1: 5188, top: G - 177, top1: G - 90, slide: true }, { x0: 5188, x1: 5353, top: G - 90, top1: G - 42, slide: true }, { x0: 5353, x1: 5420, top: G - 42, top1: G, slide: true }, { x0: 5000, x1: 5420, top: G, slide: true, base: true }, { x0: 5420, x1: 6200, top: G }],
    friend: { kind: 'pitzi', x: 5900 }, slide: { a: 5000, b: 5420 }, props: [{ k: 'slide', x: 5166, w: 432 }],
    items: [{ x: 620, y: G - 130, col: 'red' }, { x: 1250, y: G - 185, col: 'blue' }, { x: 2375, y: G - 200, col: 'green' }, { x: 4975, y: G - 220, col: 'yellow' }],
    bonus: [].concat(arcRow(240, 520, G - 70, 0, 4), arcRow(780, 1000, G - 150, 40, 4), arcRow(1480, 1900, G - 70, 0, 6), arcRow(1520, 2000, G - 250, 40, 5), arcRow(2060, 2740, G - 190, 60, 8),
      arcRow(2800, 3000, G - 70, 0, 3), arcRow(3360, 3980, G - 70, 0, 6), arcRow(3500, 3900, G - 220, 40, 4), arcRow(4020, 4240, G - 150, 80, 4), arcRow(4300, 4580, G - 70, 0, 4), arcRow(4640, 5300, G - 195, 60, 7), arcRow(5420, 5800, G - 70, 0, 5),
      arcRow(2080, 2140, G - 405, 0, 2), arcRow(2260, 2320, G - 495, 0, 2), arcRow(2440, 2500, G - 585, 0, 2)),
    plats: [{ x: 690, w: 130, top: G - 75, kind: 'cloud' },
            { x: 1080, w: 170, top: G, kind: 'bigbubble', move: { a: 1080, b: 1250, sp: 0.012 } }, { x: 3030, w: 170, top: G, kind: 'bigbubble', move: { a: 3030, b: 3200, sp: 0.012, ph: 2 } },
            { x: 1540, w: 120, top: G - 90, kind: 'cloud' }, { x: 1720, w: 120, top: G - 170, kind: 'cloud' }, { x: 1880, w: 120, top: G - 250, kind: 'cloud' },
            { x: 2060, w: 120, top: G - 340, kind: 'cloud' }, { x: 2240, w: 120, top: G - 430, kind: 'cloud' }, { x: 2420, w: 120, top: G - 520, kind: 'cloud' },
            { x: 4060, w: 130, top: G - 75, kind: 'cloud' },
            { x: 3500, w: 120, top: G - 100, kind: 'cloud' }, { x: 3690, w: 120, top: G - 190, kind: 'cloud' }, { x: 3860, w: 120, top: G - 110, kind: 'cloud' },
            { x: 5420, w: 130, top: G - 90, kind: 'cloud' }, { x: 5600, w: 130, top: G - 180, kind: 'cloud' }],
    stations: [{ id: 'bubbles', kind: 'count', x: 3700, pts: [[3420, G - 100], [3540, G - 210], [3740, G - 290], [3900, G - 190], [3980, G - 110]], hint: 'x_count', near: 650, say: ['pr_13'] }],
    danceZone: { a: 1450, b: 2000 },
    cues: [{ x: 0, say: ['fr_02', 'l2_a', 'x_find_bubbles', 'ins_10', 'num_07'] }, { x: 940, say: ['ins_13'], glow: 'bj' }, { x: 1500, say: ['ins_06'], glow: 'bd', show: 'dance' }, { x: 2250, say: ['l2_b'] }, { x: 2900, say: ['ins_13'] }] },

  { name: 'forest', need: 10, len: 6600, sticker: 3, collect: 'petal', ins: 'x_find_petals', joins: ['bilam'], arriveSay: 'l3_b', carry: true,
    finSay: ['fr_06', 'l3_c', 'pr_17'], meets: [{ kind: 'luna', x: 4200, do: 'dance' }],
    terrain: [{ x0: 0, x1: 700, top: G }, { x0: 700, x1: 950, top: G, top1: G - 120 }, { x0: 950, x1: 1200, top: G - 120 }, { x0: 1200, x1: 1450, top: G - 120, top1: G }, { x0: 1450, x1: 2300, top: G },
              { x0: 2460, x1: 4300, top: G }, { x0: 4300, x1: 4600, top: G - 70 }, { x0: 4600, x1: 4850, top: G - 130 }, { x0: 4850, x1: 5100, top: G - 70 }, { x0: 5100, x1: 5300, top: G },
              { x0: 5460, x1: 6600, top: G }],
    friend: { kind: 'tree', x: 6200 },
    items: [{ x: 520, y: G - 45 }, { x: 1075, y: G - 215 }, { x: 2010, y: G - 375, high: 0 }, { x: 2680, y: G - 190 }, { x: 3760, y: G - 375, high: 1 },
            { x: 3040, y: G - 50, kind: 'flower_1', grp: 'flower', to: 'pot', say: 'x_tea_flowers' }, { x: 3180, y: G - 50, kind: 'flower_2', grp: 'flower', to: 'pot', say: 'x_tea_flowers' }, { x: 3400, y: G - 50, kind: 'flower_3', grp: 'flower', to: 'pot', say: 'x_tea_flowers' },
            { x: 2540, y: G - 50, kind: 'water_drop', to: 'pot', say: 'x_tea_water' },
            { x: 0, y: 0, kind: 'teapot', to: 'fire', hid: 'pot', hidden: true }, { x: 0, y: 0, kind: 'teacup', to: 'serve', hid: 'cup', hidden: true }],
    stars: [{ x: 1560, g: 0 }, { x: 1645, g: 0 }, { x: 1730, g: 0 }, { x: 3300, g: 1 }, { x: 3385, g: 1 }, { x: 3470, g: 1 }],
    bonus: [].concat(arcRow(200, 560, G - 70, 0, 5), arcRow(740, 1180, G - 130, 60, 6), arcRow(1260, 1420, G - 130, 0, 3), arcRow(1800, 2300, G - 70, 0, 5), arcRow(2300, 2480, G - 90, 120, 4),
      arcRow(2560, 3150, G - 70, 0, 7), arcRow(2780, 3000, G - 250, 40, 4), arcRow(3560, 4250, G - 70, 0, 7), arcRow(4320, 5080, G - 210, 60, 9), arcRow(5280, 5480, G - 90, 120, 4), arcRow(5560, 6000, G - 70, 0, 6),
      arcRow(2230, 2330, G - 500, 0, 3), arcRow(2470, 2570, G - 610, 0, 3), arcRow(3980, 4080, G - 500, 0, 3), arcRow(4220, 4320, G - 610, 0, 3)),
    plats: [{ x: 1900, w: 230, top: G - 320, kind: 'branch' }, { x: 2600, w: 116, kind: 'rock' }, { x: 2900, w: 110, kind: 'stump' },
            { x: 3650, w: 230, top: G - 320, kind: 'branch' },
            { x: 2180, w: 200, top: G - 430, kind: 'branch' }, { x: 2420, w: 200, top: G - 540, kind: 'branch' }, { x: 3930, w: 200, top: G - 430, kind: 'branch' }, { x: 4170, w: 200, top: G - 540, kind: 'branch' },{ x: 4020, w: 110, kind: 'stump' }, { x: 5600, w: 116, kind: 'rock' }, { x: 5800, w: 110, kind: 'stump' }],
    stations: [{ id: 'pot', kind: 'pot', x: 3560, need: 4, r: 160, spawn: 'pot', hint: 'x_tea_pot', near: 420, say: ['x_tea_fire'] },
               { id: 'fire', kind: 'fire', x: 3830, need: 1, r: 170, spawn: 'cup', say: ['x_tea_boil', 'fr_14'] }, { id: 'serve', kind: 'table', x: 5200, need: 1, r: 220, show: 'teacup', wish: 'teacup', wy: 440, say: ['x_tea_thanks', 'pr_15'] },
               { id: 'hide', kind: 'seek', what: 'peek', mounds: ['bush_a', 'bush_b', 'bush_c'], peeks: ['pitzi', 'shluli', 'luna'], x: 1650, pts: [1650, 2790, 3850], hint: 'x_hide', near: 600, say: ['pr_13'] },
               { id: 'rain', kind: 'rain', x: 5725, zone: [5500, 5950], need: 6, hint: 'x_rain', near: 700, say: ['pr_13'] }],
    cues: [{ x: 0, say: ['l3_a', 'x_find_petals', 'ins_10', 'num_10'] }, { x: 1400, say: ['ins_15'] }, { x: 2450, say: ['x_tea_start'] }, { x: 3150, say: ['ins_15'] }] },

  /* ---- levels 4-8 (15 Nov 2026): things she picks up are USED. `to` = the station an item goes to, `stations` = the places that use them (design/STAGES-V2.md) ---- */
  { name: 'sky', need: 5, len: 5600, sticker: 4, collect: 'steam', ins: 'x_find_steam', joins: ['cloudunicorn'], carry: true, floaty: true, recover: true, drafts: [{ x: 2050, w: 180, h: 480 }],
    finSay: ['fr_08', 'l4_c', 'pr_02'],
    terrain: [{ x0: 0, x1: 900, top: G }, { x0: 900, x1: 1150, top: G - 60 }, { x0: 1150, x1: 1400, top: G - 120 }, { x0: 1400, x1: 1650, top: G - 60 }, { x0: 1650, x1: 2500, top: G },
              { x0: 2650, x1: 3700, top: G }, { x0: 3700, x1: 3950, top: G, top1: G - 130 }, { x0: 3950, x1: 4200, top: G - 130 }, { x0: 4200, x1: 4450, top: G - 130, top1: G }, { x0: 4450, x1: 5600, top: G }],
    friend: { kind: 'koko', x: 5350 },
    items: [{ x: 1275, y: G - 215, to: 'cloud' }, { x: 2262, y: G - 560, to: 'cloud' }, { x: 4075, y: G - 225, to: 'cloud' }],
    stations: [{ id: 'cloud', kind: 'cloud', x: 4850, need: 3, r: 230, say: ['l4_b'] }],
    bonus: [].concat(arcRow(260, 700, G - 90, 40, 5), arcRow(1700, 2400, G - 80, 60, 7), arcRow(3000, 3600, G - 100, 40, 6), arcRow(4500, 4800, G - 80, 30, 4), arcRow(1900, 2000, G - 250, 0, 2), arcRow(2900, 3000, G - 330, 0, 2)),
    plats: [{ x: 2520, w: 110, top: G - 70, kind: 'cloud' }, { x: 2900, w: 130, top: G - 150, kind: 'cloud' }, { x: 1900, w: 130, top: G - 130, kind: 'cloud' }, { x: 2200, w: 130, top: G - 470, kind: 'cloud' }],
    props: [{ k: 'teapot', x: 640, w: 150 }],
    decos: [{ kind: 'grandpa', x: 500, happy: true }],
    cues: [{ x: 0, say: ['fr_07', 'l4_a', 'x_find_steam', 'ins_10', 'num_05'] }, { x: 1950, say: ['x_draft', 'ins_15'] }] },

  { name: 'farm', need: 6, len: 7400, sticker: 5, collect: 'plank', ins: 'ins_17', joins: ['armon', 'anana'], carry: true,
    finSay: ['fr_11', 'l5_c', 'pr_15'],
    terrain: [{ x0: 0, x1: 800, top: G }, { x0: 940, x1: 1700, top: G }, { x0: 1700, x1: 1950, top: G, top1: G - 130 }, { x0: 1950, x1: 2200, top: G - 130 }, { x0: 2200, x1: 2450, top: G - 130, top1: G }, { x0: 2450, x1: 3200, top: G },
              { x0: 3360, x1: 4300, top: G }, { x0: 4300, x1: 4550, top: G - 60 }, { x0: 4550, x1: 7400, top: G }],
    friend: { kind: 'armon', x: 7230 },
    items: [{ x: 600, y: G - 50, to: 'bridge' }, { x: 1500, y: G - 190, to: 'bridge' }, { x: 2075, y: G - 225, to: 'bridge' }, { x: 3600, y: G - 190, to: 'bridge' }, { x: 4425, y: G - 160, to: 'bridge' },
            { x: 3000, y: G - 50, kind: 'carrot_bunch', to: 'horses' }, { x: 4050, y: G - 50, kind: 'carrot_bunch', to: 'horses' },
            { x: 5750, y: G - 50, kind: 'milk', to: 'fbowl', say: null }, { x: 5880, y: G - 50, kind: 'wheat', grp: 'wheat', to: 'mill', say: null }, { x: 6000, y: G - 50, kind: 'wheat', grp: 'wheat', to: 'mill', say: null },
            { x: 0, y: 0, kind: 'flour', to: 'fbowl', hid: 'flourm', hidden: true, nochip: true, say: null }, { x: 0, y: 0, kind: 'loaf', to: 'ftable', hid: 'loaf', hidden: true, nochip: true, say: null }],
    stations: [{ id: 'chicks', kind: 'seek', what: 'chick', mound: 'haybale', x: 1500, pts: [1500, 2550, 3050, 4050], hint: 'x_seek_a', near: 600, say: ['pr_13'] },
               { id: 'bridge', kind: 'bridge', x: 5000, need: 5, r: 230, say: ['l5_b', 'pr_12'] }, { id: 'horses', kind: 'horses', x: 5400, need: 2, r: 230, say: ['pr_16'], wish: 'carrot_bunch', wy: 310 },
               { id: 'mill', kind: 'mill', x: 6100, need: 2, r: 160, spawn: 'flourm', say: ['pr_13'] }, { id: 'fbowl', kind: 'bowl', x: 6330, need: 2, r: 150, arms: 'foven', ovenSay: 'x_oven_loaf' },
               { id: 'foven', kind: 'oven', x: 6570, need: 1, auto: true, spawn: 'loaf', say: ['pr_14'] }, { id: 'ftable', kind: 'table', x: 6880, need: 1, r: 220, img: 'prop_farmtable', show: 'loaf', wish: 'loaf', wy: 310, say: ['pr_15'] }],
    mud: [{ x: 1000, w: 300 }, { x: 3400, w: 300 }, { x: 4700, w: 420 }],
    bonus: [].concat(arcRow(200, 700, G - 80, 30, 6), arcRow(1000, 1600, G - 80, 50, 6), arcRow(2500, 3100, G - 80, 40, 6), arcRow(3400, 4200, G - 90, 50, 7), arcRow(4600, 4900, G - 160, 30, 3), arcRow(5700, 6900, G - 90, 40, 8)),
    plats: [{ x: 805, w: 110, kind: 'stone' }, { x: 3210, w: 110, kind: 'stone' }, { x: 1300, w: 110, kind: 'stump' }, { x: 3800, w: 110, kind: 'rock' }],
    props: [{ k: 'haybale', x: 2800, w: 130 }, { k: 'gate', x: 7340, w: 160 }],
    decos: [{ kind: 'anana', x: 5650, hap: 'horses' }, { kind: 'grandpa', x: 7130, happy: true }],
    cues: [{ x: 0, say: ['l5_a', 'fr_10', 'ins_17', 'ins_10', 'num_06'] }, { x: 700, say: ['ins_03'] }, { x: 3200, say: ['ins_15'] }] },

  { name: 'shabbat', need: 8, len: 6000, sticker: 6, collect: 'flour', ins: 'ins_18b', joins: ['rhino', 'solomon', 'dad'], carry: true, noIns: true,
    finSay: ['fr_11', 'pr_17'],
    terrain: [{ x0: 0, x1: 1000, top: G }, { x0: 1000, x1: 1250, top: G - 60 }, { x0: 1250, x1: 1500, top: G - 110 }, { x0: 1500, x1: 1750, top: G - 60 }, { x0: 1750, x1: 2700, top: G },
              { x0: 2850, x1: 3900, top: G }, { x0: 4040, x1: 6000, top: G }],
    friend: { kind: 'rhino', x: 5800 },
    items: [{ x: 600, y: G - 50, kind: 'flour', to: 'bowl' }, { x: 1375, y: G - 205, kind: 'eggs', to: 'bowl' }, { x: 3150, y: G - 185, kind: 'honey', to: 'bowl' },
            { x: 1900, y: G - 50, kind: 'carrot', to: 'bilam' }, { x: 4300, y: G - 50, kind: 'carrot', to: 'bilam' }, { x: 4560, y: G - 170, kind: 'carrot', to: 'bilam' },
            { x: 0, y: 0, kind: 'challah', to: 'table', hid: 'challah', hidden: true }],
    stations: [{ id: 'bowl', kind: 'bowl', x: 3550, need: 3, r: 150 },
               { id: 'oven', kind: 'oven', x: 3800, need: 1, auto: true, spawn: 'challah', say: ['fr_13'] },
               { id: 'bilam', kind: 'bilam', x: 4800, need: 3, r: 200, wish: 'carrot', wy: 310, say: ['fr_12', 'pr_16'] },
               { id: 'candles', kind: 'candles', x: 5150, need: 1, dance: true, hint: 'l6_b', near: 420, say: ['l6_c'] },
               { id: 'table', kind: 'table', x: 5450, need: 1, r: 220, say: ['pr_14'] }],
    bonus: [].concat(arcRow(240, 900, G - 80, 40, 6), arcRow(1800, 2600, G - 80, 60, 7), arcRow(2900, 3800, G - 90, 40, 7), arcRow(4100, 5000, G - 80, 30, 7), arcRow(1500, 1750, G - 160, 0, 3)),
    plats: [{ x: 2720, w: 110, kind: 'stone' }, { x: 3910, w: 110, kind: 'stone' }, { x: 2200, w: 120, kind: 'rock' }],
    cues: [{ x: 0, say: ['l6_a', 'ins_10', 'num_08'] }, { x: 1700, say: ['ins_18b'] }, { x: 4950, say: [], glow: 'bd' }] },

  { name: 'night', need: 8, len: 6400, sticker: 7, collect: 'ribbon', ins: 'ins_20', joins: ['riddletree'], carry: true, lights: true,
    finSay: ['l7_c', 'pr_08'],
    terrain: [{ x0: 0, x1: 1100, top: G }, { x0: 1100, x1: 1350, top: G, top1: G - 130 }, { x0: 1350, x1: 1600, top: G - 130 }, { x0: 1600, x1: 1850, top: G - 130, top1: G }, { x0: 1850, x1: 2800, top: G },
              { x0: 2960, x1: 4200, top: G }, { x0: 4340, x1: 6400, top: G }],
    friend: { kind: 'riddletree', x: 6050 },
    items: [{ x: 800, y: G - 50 }, { x: 1475, y: G - 220 }, { x: 3500, y: G - 190 }, { x: 4800, y: G - 50 }],
    stations: [{ id: 'lanterns', kind: 'simon', x: 3750, hint: 'x_simon', say: ['pr_13'] }, { id: 'riddle', kind: 'riddle', x: 5350, need: 1, say: ['pr_08'] }],
    bonus: [].concat(arcRow(240, 1000, G - 80, 40, 7), arcRow(1900, 2700, G - 80, 60, 7), arcRow(3000, 4100, G - 90, 50, 8), arcRow(4400, 5200, G - 80, 30, 6), arcRow(5500, 5900, G - 80, 20, 4)),
    plats: [{ x: 2830, w: 110, kind: 'stone' }, { x: 4210, w: 110, kind: 'stone' }, { x: 3300, w: 110, kind: 'stump' }],
    cues: [{ x: 0, say: ['l7_a', 'ins_20', 'ins_10', 'num_08'] }, { x: 2800, say: ['ins_15'] }] },

  { name: 'castle', need: 12, len: 8300, sticker: 8, collect: 'flower', ins: 'ins_23', joins: ['princess1', 'princess2'], arriveSay: 'l8_b', carry: true, fireworks: true,
    finSay: ['fr_16', 'l8_c', 'pr_20'],
    terrain: [{ x0: 0, x1: 1500, top: G }, { x0: 1500, x1: 1750, top: G - 60 }, { x0: 1750, x1: 2000, top: G - 110 }, { x0: 2000, x1: 2250, top: G - 60 }, { x0: 2250, x1: 3500, top: G },
              { x0: 3500, x1: 3750, top: G - 70 }, { x0: 3750, x1: 4000, top: G - 130 }, { x0: 4000, x1: 4250, top: G - 70 }, { x0: 4250, x1: 8300, top: G }],
    friend: { kind: 'princess1', x: 7900 },
    items: [{ x: 500, y: G - 60, col: '1' }, { x: 1000, y: G - 60, col: '2' }, { x: 1625, y: G - 140, col: '3' }, { x: 1875, y: G - 190, col: '4' }, { x: 2600, y: G - 60, col: '5' },
            { x: 3100, y: G - 60, col: '1' }, { x: 3875, y: G - 210, col: '2' }, { x: 4600, y: G - 60, col: '3' }, { x: 5000, y: G - 60, col: '4' }, { x: 5400, y: G - 60, col: '5' },
            { x: 5800, y: G - 60, kind: 'feather', grp: 'gift', to: 'g0' }, { x: 5960, y: G - 60, kind: 'bubble', col: 'red', grp: 'gift', to: 'g1' }, { x: 6120, y: G - 60, kind: 'petal', grp: 'gift', to: 'g2' },
            { x: 6280, y: G - 60, kind: 'steam', grp: 'gift', to: 'g3' }, { x: 6440, y: G - 60, kind: 'plank', grp: 'gift', to: 'g4' }, { x: 6600, y: G - 60, kind: 'challah', grp: 'gift', to: 'g5' },
            { x: 6760, y: G - 60, kind: 'ribbon', grp: 'gift', to: 'g6' }, { x: 6920, y: G - 60, kind: 'flower', col: '1', grp: 'gift', to: 'g7' }],
    stations: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ id: 'g' + i, kind: 'plate', x: 7160 + i * 90, need: 1, r: 46, icon: ['feather', 'bubble_red', 'petal', 'steam', 'plank', 'challah', 'ribbon', 'flower_1'][i] })).concat([{ id: 'beat', kind: 'rhythm', x: 4700, r: 330, need: 6, hint: 'x_rhythm', near: 520, say: ['pr_14'] }]),
    bonus: [].concat(arcRow(250, 1400, G - 80, 40, 9), arcRow(2300, 3400, G - 80, 50, 9), arcRow(4300, 5600, G - 80, 40, 12)),
    plats: [],
    decos: [{ kind: 'princess2', x: 8050, happy: true }],
    cues: [{ x: 0, say: ['l8_a', 'ins_23', 'ins_10', 'num_10'] }, { x: 5600, say: ['fr_16'] }] },
  /* ---- stage 9 (round 4): the Queen of Sheba's oasis. Water drops to the well, gems in the sand, a wind draft up to a high drop ---- */
  { name: 'oasis', need: 13, len: 7500, sticker: 9, collect: 'water_drop', ins: 'x_find_water2', joins: ['sheba', 'camel'], carry: true, drafts: [{ x: 3100, w: 180, h: 590 }],
    finSay: ['l9_c', 'l9_d', 'pr_17'],
    terrain: [{ x0: 0, x1: 900, top: G }, { x0: 900, x1: 1150, top: G - 60 }, { x0: 1150, x1: 1400, top: G - 110 }, { x0: 1400, x1: 1650, top: G - 60 }, { x0: 1650, x1: 2500, top: G },
              { x0: 2660, x1: 3600, top: G }, { x0: 3600, x1: 3850, top: G - 70 }, { x0: 3850, x1: 4100, top: G - 130 }, { x0: 4100, x1: 4350, top: G - 70 }, { x0: 4350, x1: 5300, top: G },
              { x0: 5580, x1: 7500, top: G }],
    friend: { kind: 'sheba', x: 6900 },
    items: [{ x: 600, y: G - 50, to: 'well' }, { x: 1275, y: G - 200, to: 'well' }, { x: 3200, y: G - 560, to: 'well' },
            { x: 4800, y: G - 50, kind: 'flour', to: 'bowl', say: null }, { x: 5100, y: G - 50, kind: 'eggs', to: 'bowl', say: null }, { x: 5720, y: G - 50, kind: 'honey', to: 'bowl', say: null },
            { x: 0, y: 0, kind: 'challah', to: 'table', hid: 'challah', hidden: true }],
    stations: [{ id: 'gems', kind: 'seek', what: 'gem', mound: 'sandmound', x: 1700, pts: [1700, 2150, 2950, 4000], hint: 'x_seek_b', near: 600, say: ['pr_13'] },
               { id: 'well', kind: 'well', x: 4600, need: 3, r: 220, hint: 'x_well', say: ['l9_b'] },
               { id: 'bowl', kind: 'bowl', x: 5900, need: 3, r: 150 }, { id: 'oven', kind: 'oven', x: 6150, need: 1, auto: true, spawn: 'challah', say: ['fr_13'] }, { id: 'table', kind: 'table', x: 6500, need: 1, r: 200, wish: 'challah', wy: 310, say: ['pr_16'] }],
    bonus: [].concat(arcRow(240, 820, G - 80, 40, 6), arcRow(930, 1370, G - 190, 50, 6), arcRow(1450, 1900, G - 80, 40, 5), arcRow(2000, 2450, G - 90, 70, 5), arcRow(2760, 3050, G - 80, 30, 4),
      arcRow(3140, 3240, G - 300, 0, 3), arcRow(3140, 3240, G - 440, 0, 2), arcRow(3620, 4300, G - 200, 40, 7), arcRow(4400, 5200, G - 80, 40, 7), arcRow(5340, 5540, G - 120, 60, 3), arcRow(5700, 6300, G - 80, 30, 6), arcRow(6600, 6800, G - 80, 30, 3)),
    plats: [{ x: 3270, w: 130, top: G - 470, kind: 'cloud' }, { x: 5320, w: 150, top: G - 50, kind: 'cloud', move: { a: 5310, b: 5420, sp: 0.012 } }],
    props: [300, 1950, 3000, 4950, 6800, 7300].map(x => ({ k: 'palm', x, w: 300 })),
    decos: [{ kind: 'camel', x: 7080, hap: 'well' }],
    cues: [{ x: 0, say: ['l9_a', 'x_find_water2', 'ins_10'] }, { x: 2950, say: ['x_draft', 'ins_15'] }] },

  /* ---- stage 10 (round 4): the Moon Mountain, the last stage. Count the cloud stairs, wind up to a star, light the lanterns, dance in rhythm with the Moon ---- */
  { name: 'moon', need: 15, len: 8200, sticker: 10, collect: 'moonstar', ins: 'x_find_moon2', joins: ['moon'], drafts: [{ x: 3500, w: 180, h: 590 }],
    finSay: ['l10_c', 'l10_d', 'pr_20'],
    terrain: [{ x0: 0, x1: 2900, top: G }, { x0: 3050, x1: 3700, top: G }, { x0: 3700, x1: 3950, top: G - 70 }, { x0: 3950, x1: 4200, top: G - 130 }, { x0: 4200, x1: 4450, top: G - 70 },
              { x0: 4450, x1: 5000, top: G }, { x0: 5160, x1: 5800, top: G }, { x0: 5800, x1: 8200, top: G }],
    friend: { kind: 'moon', x: 7500 },
    items: [{ x: 700, y: G - 60 }, { x: 2545, y: G - 640 }, { x: 3590, y: G - 560 }, { x: 4075, y: G - 220 }, { x: 5260, y: G - 60 }],
    stations: [{ id: 'steps', kind: 'count', x: 1930, pts: [[1565, G - 190], [1765, G - 280], [1965, G - 370], [2165, G - 460], [2365, G - 550]], hint: 'x_count', near: 700, say: ['pr_13'] },
               { id: 'lanterns', kind: 'simon', x: 4720, hint: 'x_simon', say: ['pr_13'] },
               { id: 'moondance', kind: 'rhythm', finish: true, tuneBeat: true, x: 6900, r: 380, need: 6, hint: 'x_rhythm', near: 700 }],
    bonus: [].concat(arcRow(240, 1300, G - 80, 40, 8), arcRow(1480, 2350, G - 200, 40, 5), arcRow(2720, 2880, G - 100, 50, 3), arcRow(3100, 3450, G - 80, 30, 4), arcRow(3720, 4400, G - 190, 50, 6),
      arcRow(4500, 4950, G - 80, 30, 4), arcRow(5030, 5130, G - 130, 60, 2), arcRow(5300, 5780, G - 80, 30, 4), arcRow(5900, 6700, G - 80, 40, 7)),
    plats: [0, 1, 2, 3, 4].map(i => ({ x: 1500 + i * 200, w: 130, top: G - 90 * (i + 1), kind: 'cloud' })).concat([{ x: 2480, w: 130, top: G - 540, kind: 'cloud' }]),
    cues: [{ x: 0, say: ['l10_a', 'x_find_moon2', 'ins_10'] }, { x: 3300, say: ['x_draft', 'ins_15'] }] },

  /* ---- stage 11 (round 6): the Princesses' Flower Party, the last stage. Bake the challah, make the tea, set the table, dance with everyone. The two friends she chose walk with her. ---- */
  { name: 'party', need: 12, len: 7700, sticker: 11, collect: 'flour', ins: 'ins_10', joins: [], without: ['princess1', 'princess2'], carry: true, noIns: true, fireworks: true, finale: true,
    finSay: ['l11_c', 'l11_d', 'pr_20'],
    terrain: [{ x0: 0, x1: 1500, top: G }, { x0: 1500, x1: 1700, top: G, top1: G - 110 }, { x0: 1700, x1: 1950, top: G - 110 }, { x0: 1950, x1: 2150, top: G - 110, top1: G }, { x0: 2150, x1: 3300, top: G },
              { x0: 3560, x1: 5000, top: G }, { x0: 5000, x1: 5200, top: G, top1: G - 70 }, { x0: 5200, x1: 5450, top: G - 70 }, { x0: 5450, x1: 5650, top: G - 70, top1: G }, { x0: 5650, x1: 7700, top: G }],
    friend: { kind: 'princess1', x: 7250 },
    items: [{ x: 600, y: G - 50, kind: 'flour', to: 'bowl', say: null }, { x: 1250, y: G - 50, kind: 'eggs', to: 'bowl', say: null }, { x: 1825, y: G - 215, kind: 'honey', to: 'bowl', say: null },
            { x: 3950, y: G - 50, kind: 'flower_1', grp: 'flower', to: 'pot', say: null }, { x: 4250, y: G - 50, kind: 'flower_2', grp: 'flower', to: 'pot', say: null }, { x: 4560, y: G - 50, kind: 'water_drop', to: 'pot', say: null },
            { x: 0, y: 0, kind: 'challah', to: 'table', hid: 'challah', hidden: true, nochip: true }, { x: 0, y: 0, kind: 'teapot', to: 'fire', hid: 'pot', hidden: true, nochip: true }, { x: 0, y: 0, kind: 'teacup', to: 'table', hid: 'cup', hidden: true, nochip: true }],
    stations: [{ id: 'bowl', kind: 'bowl', x: 2450, need: 3, r: 150 }, { id: 'oven', kind: 'oven', x: 2720, need: 1, auto: true, spawn: 'challah', say: ['fr_13'] },
               { id: 'pot', kind: 'pot', x: 4850, need: 3, r: 160, spawn: 'pot', hint: 'x_tea_pot', near: 420, say: ['x_tea_fire'] },
               { id: 'fire', kind: 'fire', x: 5120, need: 1, r: 170, spawn: 'cup', say: ['x_tea_boil'] },
               { id: 'table', kind: 'table', x: 5900, need: 2, r: 230, img: 'prop_table', show: ['challah', 'teacup'], hint: 'x_party_table', near: 560, say: ['l11_b'] },
               { id: 'partydance', kind: 'rhythm', finish: true, x: 6700, r: 380, need: 6, hint: 'x_rhythm', near: 700 }],
    bonus: [].concat(arcRow(240, 1400, G - 80, 40, 8), arcRow(1520, 2100, G - 215, 40, 5), arcRow(2200, 3250, G - 80, 40, 7), arcRow(3300, 3560, G - 150, 80, 3), arcRow(3600, 4800, G - 80, 40, 8), arcRow(5050, 5600, G - 150, 40, 5), arcRow(5700, 6500, G - 80, 30, 6)),
    plats: [{ x: 3335, w: 150, top: G - 40, kind: 'cloud', move: { a: 3320, b: 3400, sp: 0.012 } }],
    decos: [{ kind: 'princess2', x: 7420, happy: true }],
    cues: [{ x: 0, say: ['l11_a', 'x_party_cake', 'ins_10'] }, { x: 3600, say: ['x_party_tea'] }] },

  /* ---- stage 12 (round 9): Bouncy Castle Land, an extra land that opens after the party. Trampolines of three sizes, candy up in the air, a bounce counter, bubbles to tap, unicorns. Plan: design/ROUND9-PLAN.md ---- */
  { name: 'bouncy', need: 8, len: 6500, sticker: 12, collect: 'candy', ins: 'x_candy', joins: ['bouncy'],
    finSay: ['fr_17', 'l12_c', 'l12_d', 'pr_20'],
    terrain: [{ x0: 0, x1: 6500, top: G }],
    friend: { kind: 'bouncy', x: 6050 },
    items: [{ x: 700, y: G - 320, col: '1' }, { x: 1250, y: G - 330, col: '2' }, { x: 1550, y: G - 330, col: '3' }, { x: 2480, y: G - 540, col: '1' }, { x: 3050, y: G - 320, col: '2' }, { x: 3450, y: G - 500, col: '3' }, { x: 3900, y: G - 540, col: '1' }, { x: 5350, y: G - 330, col: '2' }],
    pads: [{ x: 600, w: 170, top: G - 58 }, { x: 1100, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }, { x: 1400, w: 150, top: G - 58, kind: 'candy', pw: -21.5 },
           { x: 2350, w: 230, top: G - 80, kind: 'big', pw: -27, st: 'bigpad' }, { x: 2950, w: 170, top: G - 58 }, { x: 3150, w: 230, top: G - 80, kind: 'big', pw: -27 }, { x: 3700, w: 230, top: G - 80, kind: 'big', pw: -27 },
           { x: 5250, w: 170, top: G - 58 }, { x: 5600, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }, { x: 5800, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }],
    plats: [{ x: 3450, w: 200, top: G - 420, kind: 'cloud' }],
    stations: [{ id: 'bigpad', kind: 'bounce', x: 2465, need: 5, hint: 'x_bounce', near: 700, say: ['pr_13'] },
               { id: 'skybubbles', kind: 'count', x: 4720, pts: [[4400, G - 200], [4560, G - 330], [4720, G - 440], [4880, G - 300], [5040, G - 420]], hint: 'x_count', near: 800, say: ['pr_13'] }],
    bonus: [].concat(arcRow(250, 560, G - 80, 0, 3), arcRow(800, 1060, G - 250, 100, 4), arcRow(1650, 2250, G - 120, 60, 6), arcRow(2640, 2900, G - 350, 100, 4), arcRow(4100, 4300, G - 80, 0, 3), arcRow(5500, 5900, G - 300, 120, 5), arcRow(5950, 6350, G - 80, 30, 4)),
    props: [{ k: 'bouncy_castle', x: 1900, w: 700 }, { k: 'lollipop_a', x: 330, w: 150 }, { k: 'lollipop_b', x: 1020, w: 150 }, { k: 'candycane', x: 2800, w: 130 }, { k: 'gumdrop', x: 4300, w: 150 }, { k: 'lollipop_a', x: 4560, w: 150 }, { k: 'candycane', x: 5120, w: 130 }, { k: 'lollipop_b', x: 5980, w: 150 }],
    decos: [{ kind: 'bunicorn_pink', x: 880, happy: true, bounce: true }, { kind: 'bunicorn_blue', x: 2020, happy: true, bounce: true }, { kind: 'bunicorn_mint', x: 4190, happy: true, bounce: true }],
    cues: [{ x: 0, say: ['l12_a', 'x_candy', 'ins_10', 'num_08'] }, { x: 450, say: ['x_pad'] }, { x: 5700, say: ['l12_b'] }] },

  /* ---- stage 13 (round 10): Candy Land. Sweet trampolines, candy and lollipops to take, a climbable cotton-candy castle, chocolate stars falling, a chocolate waterfall with marshmallows, hungry friends to feed, and a candy machine: press and DRAG the ingredients into it. Plan: design/ROUND10-PLAN.md ---- */
  { name: 'candy', need: 10, len: 8800, sticker: 13, collect: 'candy', ins: 'x_candy', joins: [], carry: true, hintStations: true,
    finSay: ['fr_18', 'l13_c', 'l13_d', 'pr_20'],
    terrain: [{ x0: 0, x1: 8800, top: G }],
    friend: { kind: 'bunicorn_mint', x: 8350 },
    items: [{ x: 650, y: G - 60, col: '1' }, { x: 900, y: G - 60, kind: 'lollipop', to: 'feed1', say: null }, { x: 1300, y: G - 330, col: '2' }, { x: 1560, y: G - 340, col: '3' }, { x: 2480, y: G - 540, col: '1' },
            { x: 3350, y: G - 60, col: '2' }, { x: 4320, y: G - 412, col: '3' }, { x: 4800, y: G - 602, kind: 'candycane', to: 'feed2', say: null }, { x: 6075, y: G - 382, col: '1' },
            { x: 0, y: 0, kind: 'candy', col: '1', to: 'feast', hid: 'made', hidden: true, nochip: true, dx: 150 }, { x: 0, y: 0, kind: 'candy', col: '2', to: 'feast', hid: 'made', hidden: true, nochip: true, dx: 260 }, { x: 0, y: 0, kind: 'candy', col: '3', to: 'feast', hid: 'made', hidden: true, nochip: true, dx: 370 }],
    pads: [{ x: 520, w: 170, top: G - 58, kind: 'candy', pw: -19 }, { x: 1100, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }, { x: 1400, w: 150, top: G - 58, kind: 'candy', pw: -21.5 },
           { x: 2350, w: 230, top: G - 80, kind: 'big', pw: -27 }, { x: 5050, w: 170, top: G - 58, kind: 'candy', pw: -19 }, { x: 6450, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }],
    plats: [{ x: 3780, w: 200, top: G - 110, kind: 'cotton' }, { x: 4000, w: 200, top: G - 230, kind: 'cotton' }, { x: 4220, w: 200, top: G - 350, kind: 'cotton' }, { x: 4440, w: 200, top: G - 470, kind: 'cotton' }, { x: 4640, w: 340, top: G - 540, kind: 'cotton' },
            { x: 5600, w: 150, top: G - 110, kind: 'marsh' }, { x: 5800, w: 150, top: G - 215, kind: 'marsh' }, { x: 6000, w: 150, top: G - 320, kind: 'marsh' }],
    stations: [{ id: 'feed1', kind: 'feed', who: 'bunicorn_pink', x: 2050, need: 1, r: 200, wish: 'lollipop', wy: 250, say: ['x_eat_done', 'pr_15'] },
               { id: 'choc', kind: 'rain', skin: 'choc', x: 2900, zone: [2600, 3250], need: 6, hint: 'x_choc', near: 800, say: ['pr_13'] },
               { id: 'feed2', kind: 'feed', who: 'bunicorn_blue', x: 5350, need: 1, r: 200, wish: 'candycane', wy: 250, say: ['x_eat_done', 'pr_16'] },
               { id: 'machine', kind: 'machine', x: 7000, need: 3, hint: 'x_machine', near: 800, spawn: 'made', say: ['x_machine_done'],
                 recipes: { pic: ['candy', '1'], target: ['sugar', 'strawberry', 'chocbar'], alts: [{ seq: ['chocbar', 'sugar', 'strawberry'], out: 'lollipop' }, { seq: ['strawberry', 'chocbar', 'sugar'], out: 'candycane' }] } },
               { id: 'feast', kind: 'table', x: 7750, need: 3, r: 230, img: 'prop_table', show: ['candy', 'lollipop', 'candycane'], hint: 'x_table', near: 560, say: ['pr_17'] }],
    bonus: [].concat(arcRow(250, 480, G - 80, 0, 3), arcRow(700, 1060, G - 260, 100, 5), arcRow(1650, 2250, G - 120, 60, 6), arcRow(2600, 3250, G - 380, 120, 6), arcRow(3400, 3650, G - 80, 0, 3), arcRow(5000, 5500, G - 300, 100, 5), arcRow(6200, 6600, G - 80, 30, 4), arcRow(7050, 7650, G - 150, 60, 5), arcRow(7850, 8200, G - 80, 30, 4)),
    props: [{ k: 'lollipop_a', x: 330, w: 150 }, { k: 'candycane', x: 1700, w: 130 }, { k: 'lollipop_b', x: 2250, w: 150 }, { k: 'gumdrop', x: 3000, w: 150 }, { k: 'cotton_castle', x: 4360, w: 1250 }, { k: 'candycane', x: 5200, w: 130 }, { k: 'choc_fall', x: 5900, w: 520 }, { k: 'lollipop_a', x: 6350, w: 150 }, { k: 'gumdrop', x: 7500, w: 150 }, { k: 'lollipop_b', x: 8050, w: 150 }],
    decos: [{ kind: 'bunicorn_pink', x: 7560, hap: 'feast' }, { kind: 'bunicorn_blue', x: 7940, hap: 'feast' }],
    cues: [{ x: 0, say: ['l13_a', 'x_candy', 'ins_10', 'num_10'] }, { x: 450, say: ['x_pad'] }, { x: 700, say: ['x_lolli'] }, { x: 3300, say: ['l13_b'] }, { x: 5450, say: ['x_fall'] }] }
];
/* ---------- 21 Nov 2026: two new stages after Candy Land ---------- */
LEVELS.push(
  /* stage 14: Jungle hide and seek. Animals hide in the bushes; touch the bush to find them. A big elephant waits at the end. */
  { name: 'jungle', need: 10, len: 7600, sticker: 14, collect: 'petal', ins: 'x_hide', joins: [], carry: true, hintStations: true,
    finSay: ['pr_20'],
    terrain: [{ x0: 0, x1: 2000, top: G }, { x0: 2000, x1: 2200, top: G, top1: G - 70 }, { x0: 2200, x1: 2700, top: G - 70 }, { x0: 2700, x1: 2900, top: G - 70, top1: G }, { x0: 2900, x1: 7600, top: G }],
    friend: { kind: 'jumbo', x: 7100 },
    items: [],
    stations: [{ id: 'hideA', kind: 'seek', what: 'peek', secret: true, mounds: ['bush_a', 'bush_b', 'bush_c'], peeks: ['parrot', 'tiger', 'frog'], x: 1500, pts: [1250, 1500, 1750], hint: 'x_hide', near: 600, say: ['pr_13'] },
               { id: 'rainJ', kind: 'rain', x: 3500, zone: [3250, 3750], need: 6, hint: 'x_rain', near: 700, say: ['pr_13'] },
               { id: 'hideB', kind: 'seek', what: 'peek', secret: true, mounds: ['bush_a', 'bush_b', 'bush_c'], peeks: ['frog', 'parrot', 'tiger'], x: 4700, pts: [4450, 4700, 4950], hint: 'x_hide', near: 600, say: ['pr_13'] },
               { id: 'hideC', kind: 'seek', what: 'peek', secret: true, mounds: ['bush_a', 'bush_b', 'bush_c'], peeks: ['tiger', 'frog', 'parrot'], x: 6000, pts: [5750, 6000, 6250], hint: 'x_hide', near: 600, say: ['pr_13'] }],
    bonus: [].concat(arcRow(300, 900, G - 80, 40, 5), arcRow(2000, 2700, G - 190, 40, 5), arcRow(3900, 4300, G - 90, 40, 4), arcRow(5100, 5600, G - 90, 40, 4), arcRow(6400, 6900, G - 90, 40, 4)),
    plats: [{ x: 3000, w: 110, kind: 'rock' }, { x: 5300, w: 116, kind: 'stump' }],
    cues: [{ x: 0, say: ['x_hide', 'ins_10', 'num_10'] }, { x: 3200, say: ['x_rain'] }] },
  /* stage 15: Deep sea with Shoshi the mermaid. Treasures hide under the sand, stars sink down, Shoshi waits at the end. */
  { name: 'deepsea', need: 10, len: 7600, sticker: 15, collect: 'petal', ins: 'x_seek_b', joins: [], carry: true, hintStations: true, floaty: true,      // Keeper 23 Nov: floaty = the sea feel (stage 4 already has it)
    finSay: ['pr_20'],
    terrain: [{ x0: 0, x1: 7600, top: G }],
    friend: { kind: 'shoshi', x: 7100 },
    items: [],
    stations: [{ id: 'gemsS1', kind: 'seek', what: 'gem', mound: 'sandmound', x: 1700, pts: [1400, 1700, 2000], hint: 'x_seek_b', near: 600, say: ['pr_13'] },
               { id: 'rainS', kind: 'rain', x: 3600, zone: [3350, 3850], need: 6, hint: 'x_rain', near: 700, say: ['pr_13'] },
               { id: 'gemsS2', kind: 'seek', what: 'gem', mound: 'sandmound', x: 5200, pts: [4900, 5200, 5500, 5800], hint: 'x_seek_b', near: 600, say: ['pr_13'] }],
    bonus: [].concat(arcRow(300, 900, G - 80, 40, 5), arcRow(2300, 3000, G - 100, 60, 5), arcRow(2800, 3000, G - 250, 0, 2), arcRow(4100, 4700, G - 100, 40, 4), arcRow(6100, 6900, G - 100, 40, 5)),
    plats: [{ x: 2750, w: 116, kind: 'rock' }, { x: 6400, w: 116, kind: 'rock' }],
    cues: [{ x: 0, say: ['x_seek_b', 'ins_10', 'num_10'] }, { x: 3300, say: ['x_rain'] }] }
);
/* ---------- round 8: longer stages. Each stage gets a flat stretch inserted at `at` (everything after it moves right by `by`), with one more thing to do in it ---------- */
function stretch(lv, at, by, pad){
  lv.len += by;
  lv.terrain.forEach(t => { if (t.x0 >= at) { t.x0 += by; t.x1 += by; } else if (t.x1 > at) t.x1 += by; });
  ['items', 'plats', 'bonus', 'props', 'decos', 'cues', 'mud', 'drafts', 'stars', 'meets', 'pads'].forEach(k => (lv[k] || []).forEach(o => { const was = o.x; if (o.x !== undefined && o.x >= at) o.x += by; if (o.move && was >= at) { o.move.a += by; o.move.b += by; } }));
  (lv.stations || []).forEach(st => { if (st.x >= at) { st.x += by; if (st.pts) st.pts = st.pts.map(q => Array.isArray(q) ? [q[0] + by, q[1]] : q + by); if (st.zone) st.zone = st.zone.map(v => v + by); } });
  if (lv.friend.x >= at) lv.friend.x += by;
  if (lv.splash && lv.splash.x >= at) lv.splash.x += by;
  ['slide', 'danceZone'].forEach(k => { const o = lv[k]; if (o && o.a >= at) { o.a += by; o.b += by; } });
  if (pad) { lv.len += pad; lv.terrain[lv.terrain.length - 1].x1 += pad; }       // room behind the friend so the picture is not cut by the screen edge
}
function addExt(n, at, by, pad, fn){ const lv = LEVELS[n]; stretch(lv, at, by, pad); lv.stations = lv.stations || []; lv.bonus = lv.bonus || []; fn(lv, at); lv.bonus.push(...arcRow(at + 40, at + by - 40, G - 80, 30, 6)); }
const BUSHES = ['bush_a', 'bush_b', 'bush_c'];
const countPts = (a, ys) => ys.map((y, i) => [a + 110 + i * 150, G - y]);
addExt(0, 4100, 700, 0, (lv, a) => lv.stations.push({ id: 'shoot', kind: 'rain', x: a + 350, zone: [a + 100, a + 650], need: 4, hint: 'x_rain', near: 700, say: ['pr_13'] }));     // stage 1: catch four falling stars
addExt(1, 5800, 750, 0, (lv, a) => lv.stations.push({ id: 'hide2', kind: 'seek', what: 'peek', mounds: BUSHES, peeks: ['luna', 'koko', 'shluli'], x: a + 380, pts: [a + 130, a + 380, a + 630], hint: 'x_hide', near: 600, say: ['pr_13'] }));     // stage 2: friends hide in bushes
addExt(2, 6080, 800, 0, (lv, a) => lv.stations.push({ id: 'steps2', kind: 'count', x: a + 400, pts: countPts(a, [90, 170, 100, 200, 120]).map(q => [q[0] + 20, q[1]]), hint: 'x_count', near: 650, say: ['pr_13'] }));     // stage 3: pop the numbers 1-5
addExt(3, 3000, 750, 250, (lv, a) => lv.stations.push({ id: 'shoot', kind: 'rain', x: a + 375, zone: [a + 80, a + 680], need: 5, hint: 'x_rain', near: 700, say: ['pr_13'] }));     // stage 4: shooting stars in the sky
addExt(4, 3120, 500, 250, (lv, a) => { lv.items.push({ x: a + 100, y: G - 50, kind: 'water_drop', to: 'bed', say: null }, { x: a + 230, y: G - 50, kind: 'water_drop', to: 'bed', say: null });
  lv.stations.push({ id: 'bed', kind: 'grow', x: a + 380, need: 2, r: 190, say: ['pr_15'] }); });     // stage 5: water the vegetable bed
addExt(5, 2000, 700, 400, (lv, a) => lv.stations.push({ id: 'lights', kind: 'simon', x: a + 350, hint: 'x_simon', say: ['pr_13'] }));     // stage 6: the four Shabbat lights
addExt(6, 4400, 700, 0, (lv, a) => lv.stations.push({ id: 'starsteps', kind: 'count', x: a + 380, pts: [[a + 100, G - 90], [a + 250, G - 170], [a + 400, G - 100], [a + 550, G - 200], [a + 680, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] }));     // stage 7: count the night stars
addExt(7, 3300, 600, 0, (lv, a) => lv.stations.push({ id: 'hide8', kind: 'seek', what: 'peek', mounds: BUSHES, peeks: ['anana', 'pitzi', 'bilam'], x: a + 300, pts: [a + 110, a + 300, a + 490], hint: 'x_hide', near: 600, say: ['pr_13'] }));     // stage 8: hide and seek in the castle garden
addExt(8, 2300, 600, 0, (lv, a) => lv.stations.push({ id: 'drops9', kind: 'count', x: a + 300, pts: [[a + 80, G - 90], [a + 200, G - 170], [a + 320, G - 100], [a + 440, G - 200], [a + 540, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] }));     // stage 9: pop the numbers at the oasis
addExt(9, 2750, 550, 0, (lv, a) => lv.stations.push({ id: 'moonrain', kind: 'rain', x: a + 275, zone: [a + 60, a + 490], need: 6, hint: 'x_rain', near: 700, say: ['pr_13'] }));     // stage 10: a shower of moon stars
addExt(10, 3620, 650, 0, (lv, a) => lv.stations.push({ id: 'hide11', kind: 'seek', what: 'peek', mounds: BUSHES, peeks: ['shluli', 'bilam', 'koko'], x: a + 325, pts: [a + 110, a + 325, a + 540], hint: 'x_hide', near: 600, say: ['pr_13'] }));     // stage 11: the guests hide
/* ---------- round 11: every stage twice as long. addB() opens a hole at `at` (everything after it moves right by `by`) and fills it with a new second half B: ground, stones, clouds, stations, friends, stars, one more thing to find. The halfway flag (rest) saves her place. Plan: design/ROUND11-LONGER-STAGES-PLAN.md ---------- */
function addB(n, at, by, fn){
  const lv = LEVELS[n]; stretch(lv, at, by, 0); lv.stations = lv.stations || []; lv.meets = lv.meets || []; lv.decos = lv.decos || []; lv.pads = lv.pads || [];
  const ter = [], end = at + by;
  fn({ a: at, end,
    hole: (x0, x1) => { const i = lv.terrain.findIndex(t => t.top1 === undefined && t.x0 < x0 && t.x1 > x1); if (i >= 0) { const t = lv.terrain[i]; lv.terrain.splice(i, 1, { x0: t.x0, x1: x0, top: t.top }, { x0: x1, x1: t.x1, top: t.top }); } },
    flat: (x0, x1, top) => ter.push({ x0, x1, top: top === undefined ? G : top }), ramp: (x0, x1, t0, t1) => ter.push({ x0, x1, top: t0, top1: t1 }),
    plat: o => lv.plats.push(o), item: o => lv.items.push(o), station: o => lv.stations.push(o), meet: o => lv.meets.push(o), cue: o => lv.cues.push(o), deco: o => lv.decos.push(o), pad: o => lv.pads.push(o),
    stars: (x0, x1, y, h, c) => lv.bonus.push(...arcRow(x0, x1, y, h, c)), star: (x, y) => lv.bonus.push({ x, y }),
    rest: (x, say) => { lv.rest = { x, say }; },
    need: (k, oldNum, newNum) => { lv.need = k; lv.cues.forEach(c => { c.say = c.say.map(id => oldNum && id === oldNum ? newNum : id); }); } });
  let k = lv.terrain.findIndex(t => t.x0 >= end); if (k < 0) k = lv.terrain.length; lv.terrain.splice(k, 0, ...ter);
}
/* stage 1, Garden: meadow with the flag, numbered bubbles, a ridge, a wide stream, hide and seek, a friend to jump for, a cloud stair to a feather, trampolines */
addB(0, 5650, 6300, B => {
  B.need(8, 'num_05', 'num_08'); B.rest(5760, ['pr_14', 'ins_10', 'num_08']);
  B.flat(5650, 6700); B.ramp(6700, 6900, G, G - 70); B.flat(6900, 7100, G - 70); B.ramp(7100, 7300, G - 70, G - 140); B.flat(7300, 7500, G - 140); B.ramp(7500, 7700, G - 140, G - 70); B.flat(7700, 7800, G - 70); B.ramp(7800, 8000, G - 70, G);
  B.flat(8000, 8300); B.flat(8650, 11950);
  B.station({ id: 'meadow', kind: 'count', x: 6330, pts: [[6030, G - 110], [6170, G - 200], [6310, G - 120], [6450, G - 210], [6590, G - 130]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.item({ x: 7400, y: G - 235 });
  [8350, 8606].forEach(x => B.plat({ x, w: 90, kind: 'stone' })); B.plat({ x: 8478, w: 100, kind: 'rock' });
  B.station({ id: 'hide1b', kind: 'seek', what: 'peek', mounds: BUSHES, peeks: ['luna', 'shluli', 'koko'], x: 9000, pts: [8800, 9000, 9200], hint: 'x_hide', near: 600, say: ['pr_13'] });
  B.meet({ kind: 'luna', x: 9650, do: 'jump' });
  B.pad({ x: 9830, w: 170, top: G - 58 });
  [[10100, 90], [10280, 170], [10460, 250], [10640, 330], [10820, 410]].forEach(([x, h]) => { B.plat({ x, w: 130, top: G - h, kind: 'cloud' }); B.star(x, G - h - 70); });
  B.item({ x: 10820, y: G - 500 }); B.pad({ x: 11300, w: 170, top: G - 58 });
  B.stars(5700, 6000, G - 80, 0, 4); B.stars(6700, 7050, G - 170, 60, 6); B.stars(7250, 7550, G - 230, 30, 4); B.stars(7850, 8250, G - 80, 60, 5); B.stars(8700, 9500, G - 80, 60, 8); B.stars(9700, 9990, G - 190, 100, 5); B.stars(11000, 11900, G - 100, 80, 9);
});
/* stage 2, Rainbow Road: a pink bubble to find, a wide gap crossed on three floating bubbles, falling stars, the flag, a rainbow ridge with a bubble on top, a cloud walkway, a second round of numbered bubbles */
addB(1, 4250, 6950, B => {
  B.need(10, 'num_07', 'num_10'); B.rest(6950, ['pr_14', 'ins_10', 'num_10']);
  B.flat(4250, 5000); B.flat(5750, 7400); B.ramp(7400, 7600, G, G - 60); B.ramp(7600, 7800, G - 60, G - 120); B.flat(7800, 8100, G - 120); B.ramp(8100, 8300, G - 120, G - 60); B.ramp(8300, 8500, G - 60, G); B.flat(8500, 9500); B.flat(10100, 11200);
  B.item({ x: 4700, y: G - 130, col: 'green' });
  B.plat({ x: 5110, w: 170, top: G, kind: 'bigbubble', move: { a: 5110, b: 5260, sp: 0.012 } }); B.plat({ x: 5390, w: 170, top: G, kind: 'bigbubble', move: { a: 5390, b: 5540, sp: 0.012, ph: 2 } }); B.plat({ x: 5620, w: 170, top: G, kind: 'bigbubble', move: { a: 5620, b: 5700, sp: 0.012, ph: 4 } });
  B.station({ id: 'bubblerain', kind: 'rain', x: 6350, zone: [6050, 6650], need: 5, hint: 'x_rain', near: 700, say: ['pr_13'] });
  B.plat({ x: 9640, w: 130, top: G - 100, kind: 'cloud' }); B.plat({ x: 9800, w: 130, top: G - 190, kind: 'cloud' }); B.plat({ x: 9960, w: 130, top: G - 100, kind: 'cloud' });
  B.station({ id: 'bubbles2', kind: 'count', x: 10650, pts: [[10350, G - 110], [10500, G - 210], [10650, G - 300], [10800, G - 210], [10950, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.stars(4300, 4950, G - 80, 50, 6); B.stars(5120, 5700, G - 160, 70, 6); B.stars(5800, 6000, G - 80, 0, 3); B.stars(6700, 7350, G - 80, 40, 6); B.stars(7500, 8400, G - 190, 90, 8);
  B.item({ x: 7950, y: G - 215, col: 'red' }); B.stars(8550, 9450, G - 80, 50, 7); B.stars(9600, 10100, G - 250, 60, 5); B.stars(10150, 10300, G - 80, 0, 3); B.stars(11000, 11150, G - 80, 0, 2);
});
/* stage 3, Forest (round 11 batch B): a flag, a memory game, a small hill, three branches over a gap, a second hide and seek, Luna to jump for, a branch stair to a high petal, falling leaves, a second row of numbered bubbles */
addB(2, 5460, 7400, B => {
  B.rest(5560, ['pr_14', 'ins_10', 'num_10']);
  B.flat(5460, 7100); B.ramp(7100, 7350, G, G - 100); B.flat(7350, 7650, G - 100); B.ramp(7650, 7900, G - 100, G); B.flat(7900, 8300); B.flat(8900, 12860);
  B.station({ id: 'memory', kind: 'simon', x: 6300, hint: 'x_simon', say: ['pr_13'] });
  B.item({ x: 6800, y: G - 60 }); B.item({ x: 7500, y: G - 215 });
  [[8420, G - 110], [8600, G - 190], [8780, G - 110]].forEach(([x, top]) => { B.plat({ x, w: 150, top, kind: 'branch' }); B.star(x, top - 70); });
  B.item({ x: 8600, y: G - 290 });
  B.station({ id: 'hide3b', kind: 'seek', what: 'peek', mounds: BUSHES, peeks: ['pitzi', 'bilam', 'koko'], x: 9500, pts: [9300, 9500, 9700], hint: 'x_hide', near: 600, say: ['pr_13'] });
  B.meet({ kind: 'luna', x: 10150, do: 'jump' }); B.pad({ x: 10330, w: 170, top: G - 58 });
  [[10600, 100], [10780, 190], [10960, 280], [11140, 370]].forEach(([x, h]) => { B.plat({ x, w: 150, top: G - h, kind: 'branch' }); B.star(x, G - h - 70); });
  B.item({ x: 11140, y: G - 440 });
  B.station({ id: 'leafrain', kind: 'rain', x: 11500, zone: [11250, 11750], need: 5, hint: 'x_rain', near: 700, say: ['pr_13'] });
  B.station({ id: 'treecount', kind: 'count', x: 12230, pts: [[11950, G - 100], [12090, G - 190], [12230, G - 110], [12370, G - 210], [12510, G - 130]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.stars(5600, 6100, G - 80, 40, 6); B.stars(6400, 7000, G - 80, 50, 7); B.stars(7150, 7850, G - 190, 60, 7); B.stars(7950, 8250, G - 80, 30, 4); B.stars(9000, 9900, G - 80, 50, 8); B.stars(10400, 10550, G - 90, 0, 3); B.stars(11800, 12800, G - 100, 60, 8);
});
/* stage 4, Sky (round 11 batch B): a flag, five slow moving clouds over a long gap, a wind draft up to a high cloud, a hill, a shower of shooting stars, a flock of cloud unicorns to count */
addB(3, 5200, 6600, B => {
  B.rest(5300, ['pr_14', 'ins_10', 'num_05']);
  B.flat(5200, 6300); B.flat(7700, 8900); B.ramp(8900, 9150, G, G - 110); B.flat(9150, 9450, G - 110); B.ramp(9450, 9700, G - 110, G); B.flat(9700, 11800);
  [[6520, 0, 0], [6790, 2, G - 120], [7060, 4, 0], [7330, 1, G - 120], [7560, 3, 0]].forEach(([x, ph, t], i) => { const top = t || G - 90; B.plat({ x, w: 130, top, kind: 'cloud', move: { a: x - 55, b: x + 55, sp: 0.012, ph } }); B.star(x, top - 70); });
  B.item({ x: 6925, y: G - 210 });
  B.plat({ x: 8520, w: 130, top: G - 470, kind: 'cloud' }); B.item({ x: 8580, y: G - 560 });
  LEVELS[3].drafts.push({ x: 8300, w: 180, h: 480 });
  B.item({ x: 9300, y: G - 225 });
  B.station({ id: 'rain2', kind: 'rain', x: 10000, zone: [9700, 10300], need: 5, hint: 'x_rain', near: 700, say: ['pr_13'] });
  B.station({ id: 'flock', kind: 'count', x: 10900, pts: [[10600, G - 100], [10750, G - 190], [10900, G - 120], [11050, G - 210], [11200, G - 130]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.stars(5350, 6200, G - 80, 50, 7); B.stars(7750, 8800, G - 90, 60, 8); B.stars(9200, 9650, G - 210, 60, 5); B.stars(9750, 10300, G - 80, 40, 5); B.stars(11300, 11750, G - 80, 30, 5);
});
/* stage 13, Candy Land (round 11 batch B): a second candy machine with THREE NEW ingredients (honey, milk, chocolate star) that makes THREE DIFFERENT candies (lollipop, candy cane, chocolate star) for a second table; marshmallow steps, a trampoline, a second row of stars */
addB(12, 8000, 2800, B => {
  B.pad({ x: 8100, w: 170, top: G - 58, kind: 'candy', pw: -19 });
  [[8330, 110], [8530, 215], [8730, 320]].forEach(([x, h]) => { B.plat({ x, w: 150, top: G - h, kind: 'marsh' }); B.star(x, G - h - 70); });
  B.item({ x: 8730, y: G - 382, col: '2' });
  B.station({ id: 'machine2', kind: 'machine', x: 9300, need: 3, tokens: ['honey', 'milk', 'chocstar'], th: [[-520, 260], [-330, 150], [-170, 270]], hint: 'x_machine', near: 800, spawn: 'made2', say: ['x_machine_done'],
    recipes: { pic: ['candy', '2'], target: ['honey', 'milk', 'chocstar'], alts: [{ seq: ['milk', 'honey', 'chocstar'], out: 'candy', col: '3' }, { seq: ['chocstar', 'honey', 'milk'], out: 'chocstar' }] } });
  B.item({ x: 0, y: 0, kind: 'lollipop', to: 'feast2', hid: 'made2', hidden: true, nochip: true, dx: 150 });
  B.item({ x: 0, y: 0, kind: 'candycane', to: 'feast2', hid: 'made2', hidden: true, nochip: true, dx: 260 });
  B.item({ x: 0, y: 0, kind: 'chocstar', to: 'feast2', hid: 'made2', hidden: true, nochip: true, dx: 370 });
  B.station({ id: 'feast2', kind: 'table', x: 10050, need: 3, r: 230, img: 'prop_table', show: ['lollipop', 'candycane', 'chocstar'], hint: 'x_table', near: 560, say: ['pr_17'] });
  B.deco({ kind: 'bunicorn_mint', x: 9850, hap: 'feast2' });
  B.stars(8350, 8650, G - 80, 30, 4); B.stars(9350, 9950, G - 150, 60, 6); B.stars(10100, 10700, G - 80, 30, 5);
});
/* stage 5, Farm (round 11 batch C): the first bread is baked, then a flag; a second half with a dance friend, chicks in the hay, a mud patch, a second vegetable bed, a small hill with a carrot, a stone over a gap, the horses again, a second bread (wheat, mill, bowl, oven, table), then a row of hay bales to count */
addB(4, 7500, 7500, B => {
  B.need(9, 'num_06', 'num_09'); B.rest(7620, ['pr_14', 'ins_10', 'num_09']);
  B.hole(10750, 10890);
  B.ramp(11100, 11350, G, G - 130); B.flat(11350, 11650, G - 130); B.ramp(11650, 11900, G - 130, G);
  LEVELS[4].mud.push({ x: 9500, w: 380 });
  B.meet({ kind: 'luna', x: 7950, do: 'dance' });
  B.station({ id: 'chicks2', kind: 'seek', what: 'chick', mound: 'haybale', x: 8600, pts: [8300, 8600, 8900, 9200], hint: 'x_seek_a', near: 600, say: ['pr_13'] });
  B.item({ x: 10050, y: G - 50, kind: 'water_drop', to: 'bed2', say: null }); B.item({ x: 10180, y: G - 50, kind: 'water_drop', to: 'bed2', say: null });
  B.station({ id: 'bed2', kind: 'grow', x: 10450, need: 2, r: 190, say: ['pr_15'] });
  B.plat({ x: 10755, w: 110, kind: 'stone' });
  B.item({ x: 10950, y: G - 50, kind: 'carrot_bunch', to: 'horses2' }); B.item({ x: 11500, y: G - 190, kind: 'carrot_bunch', to: 'horses2' });
  B.station({ id: 'horses2', kind: 'horses', x: 12300, need: 2, r: 230, say: ['pr_16'], wish: 'carrot_bunch', wy: 310 });
  B.deco({ kind: 'anana', x: 12550, hap: 'horses2' });
  B.item({ x: 12600, y: G - 50, kind: 'milk', to: 'fbowl2', say: null }); B.item({ x: 12700, y: G - 50, kind: 'wheat', grp: 'wheat', to: 'mill2', say: null }); B.item({ x: 12820, y: G - 50, kind: 'wheat', grp: 'wheat', to: 'mill2', say: null });
  B.item({ x: 0, y: 0, kind: 'flour', to: 'fbowl2', hid: 'flour2', hidden: true, nochip: true, say: null }); B.item({ x: 0, y: 0, kind: 'loaf', to: 'ftable2', hid: 'loaf2', hidden: true, nochip: true, say: null });
  B.station({ id: 'mill2', kind: 'mill', x: 13100, need: 2, r: 160, spawn: 'flour2', say: ['pr_13'] }); B.station({ id: 'fbowl2', kind: 'bowl', x: 13330, need: 2, r: 150, arms: 'foven2', ovenSay: 'x_oven_loaf' });
  B.station({ id: 'foven2', kind: 'oven', x: 13570, need: 1, auto: true, spawn: 'loaf2', say: ['pr_14'] }); B.station({ id: 'ftable2', kind: 'table', x: 13880, need: 1, r: 220, img: 'prop_farmtable', show: 'loaf', wish: 'loaf', wy: 310, say: ['pr_15'] });
  B.station({ id: 'haycount', kind: 'count', x: 14480, pts: [[14200, G - 100], [14340, G - 190], [14480, G - 110], [14620, G - 200], [14760, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.stars(7700, 8150, G - 80, 40, 5); B.stars(8350, 9300, G - 90, 50, 8); B.stars(9650, 10000, G - 80, 30, 4); B.stars(10250, 10650, G - 90, 40, 5); B.stars(11100, 11900, G - 200, 70, 7); B.stars(12000, 12500, G - 90, 40, 5); B.stars(13950, 14150, G - 80, 20, 3); B.stars(14900, 15000, G - 80, 0, 2);
});
/* stage 6, Shabbat (round 11 batch C): after the table a flag; then numbered bubbles, a second row of lanterns, carrots for Bil'am over a hill, honey on a mushroom, a second challah (bowl, oven, table), a shower of stars, a stone over a gap, a friend to dance for */
addB(5, 6400, 7000, B => {
  B.need(10, 'num_08', 'num_10'); B.rest(6520, ['pr_14', 'ins_10', 'num_10']);
  B.hole(12500, 12650);
  B.ramp(8500, 8750, G, G - 110); B.flat(8750, 9100, G - 110); B.ramp(9100, 9350, G - 110, G);
  B.station({ id: 'shabcount', kind: 'count', x: 7000, pts: [[6700, G - 100], [6850, G - 190], [7000, G - 110], [7150, G - 200], [7300, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.station({ id: 'lights2', kind: 'simon', free: true, x: 7800, hint: 'x_my_tune', say: ['pr_13'] });      // part 4b-1: play any three
  B.item({ x: 8250, y: G - 50, kind: 'carrot', to: 'bilam2' }); B.item({ x: 8400, y: G - 50, kind: 'carrot', to: 'bilam2' }); B.item({ x: 8900, y: G - 170, kind: 'carrot', to: 'bilam2' });
  B.plat({ x: 8830, w: 110, kind: 'mushroom', base: G - 110 }); B.item({ x: 8885, y: G - 275, kind: 'honey', to: 'bowl2' });
  B.station({ id: 'bilam2', kind: 'bilam', x: 9800, need: 3, r: 200, wish: 'carrot', wy: 310, say: ['fr_12', 'pr_16'] });
  B.plat({ x: 9580, w: 100, kind: 'stump' }); B.star(9630, G - 140);
  B.item({ x: 10100, y: G - 50, kind: 'flour', to: 'bowl2' }); B.item({ x: 10250, y: G - 50, kind: 'eggs', to: 'bowl2' });
  B.item({ x: 0, y: 0, kind: 'challah', to: 'table2', hid: 'challah2', hidden: true });
  B.station({ id: 'bowl2', kind: 'bowl', x: 10700, need: 3, r: 150, arms: 'oven2' }); B.station({ id: 'oven2', kind: 'oven', x: 10950, need: 1, auto: true, spawn: 'challah2', say: ['fr_13'] }); B.station({ id: 'table2', kind: 'table', x: 11350, need: 1, r: 220, say: ['pr_14'] });
  B.station({ id: 'shabrain', kind: 'rain', x: 12000, zone: [11750, 12250], need: 5, hint: 'x_rain', near: 700, say: ['pr_13'] });
  B.plat({ x: 12520, w: 110, kind: 'stone' });
  B.meet({ kind: 'pitzi', x: 12900, do: 'dance' });
  B.stars(6600, 6950, G - 80, 30, 4); B.stars(7400, 7700, G - 80, 30, 4); B.stars(8300, 9300, G - 190, 60, 8); B.stars(9400, 9900, G - 80, 30, 5); B.stars(10000, 10600, G - 80, 30, 5); B.stars(11600, 11700, G - 80, 0, 2); B.stars(11800, 12400, G - 90, 40, 6); B.stars(12700, 13300, G - 80, 40, 5);
});
/* stage 7, Night (round 11 batch C): a flag, a second row of lanterns to copy, a ribbon on a hill, a stone over a gap, a shower of shooting stars, a cloud stair to a high ribbon, a second hide and seek, numbered stars, a friend to jump for, then a second riddle before the old one */
addB(6, 5600, 7100, B => {
  B.need(10, 'num_08', 'num_10'); B.rest(5700, ['pr_14', 'ins_10', 'num_10']);
  B.hole(8200, 8340);
  B.ramp(7100, 7350, G, G - 130); B.flat(7350, 7650, G - 130); B.ramp(7650, 7900, G - 130, G);
  B.station({ id: 'lanterns2', kind: 'simon', free: true, x: 6300, hint: 'x_my_tune', say: ['pr_13'] });      // part 4b-1: play any three
  B.item({ x: 6900, y: G - 50 }); B.item({ x: 7500, y: G - 190 });
  B.plat({ x: 8220, w: 110, kind: 'stone' });
  B.station({ id: 'shooting', kind: 'rain', x: 9000, zone: [8700, 9300], need: 5, hint: 'x_rain', near: 700, say: ['pr_13'] });
  [[9600, 90], [9780, 170], [9960, 250], [10140, 330]].forEach(([x, h]) => { B.plat({ x, w: 130, top: G - h, kind: 'cloud' }); B.star(x, G - h - 70); });
  B.item({ x: 10140, y: G - 420 });
  B.station({ id: 'hide7b', kind: 'seek', what: 'peek', mounds: BUSHES, peeks: ['luna', 'shluli', 'pitzi'], x: 10900, pts: [10700, 10900, 11100], hint: 'x_hide', near: 600, say: ['pr_13'] });
  B.station({ id: 'nightcount', kind: 'count', x: 11500, pts: [[11200, G - 100], [11350, G - 190], [11500, G - 110], [11650, G - 200], [11800, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.meet({ kind: 'luna', x: 11950, do: 'jump' });
  B.station({ id: 'riddle2', kind: 'riddle', x: 12400, need: 1, say: ['pr_08'] });
  B.stars(5750, 6150, G - 80, 30, 5); B.stars(6500, 7000, G - 80, 40, 6); B.stars(7150, 7850, G - 200, 60, 7); B.stars(8400, 8650, G - 80, 20, 3); B.stars(9350, 9550, G - 80, 0, 3); B.stars(10300, 10650, G - 80, 30, 4); B.stars(12000, 12300, G - 80, 20, 3);
});
/* stage 8, Castle (round 11 batch C): a flag, flowers, a second dance on the beat, a tower hill to climb (with a flower at the top), a friend to jump for, a second hide and seek in the garden, numbered stars, a shower of sparks, a stone over a gap, a second row of lanterns, a friend to dance for; then the old gifts and plates */
addB(7, 5700, 8900, B => {
  B.rest(5820, ['pr_14']);
  B.hole(13100, 13240);
  B.ramp(7900, 8150, G, G - 110); B.flat(8150, 8400, G - 110); B.ramp(8400, 8650, G - 110, G - 220); B.flat(8650, 9000, G - 220); B.ramp(9000, 9250, G - 220, G - 110); B.flat(9250, 9500, G - 110); B.ramp(9500, 9750, G - 110, G);
  B.item({ x: 6200, y: G - 60, col: '1' }); B.item({ x: 6600, y: G - 60, col: '2' });
  B.station({ id: 'beat2', kind: 'rhythm', x: 7200, r: 330, need: 6, hint: 'x_rhythm', near: 520, say: ['pr_14'] });
  B.item({ x: 8200, y: G - 170, col: '3' }); B.item({ x: 8800, y: G - 280, col: '4' });
  B.meet({ kind: 'shluli', x: 9900, do: 'jump' });
  B.station({ id: 'hide8b', kind: 'seek', what: 'peek', mounds: BUSHES, peeks: ['pitzi', 'koko', 'shluli'], x: 10300, pts: [10100, 10300, 10500], hint: 'x_hide', near: 600, say: ['pr_13'] });
  B.station({ id: 'towercount', kind: 'count', x: 11200, pts: [[10900, G - 100], [11050, G - 190], [11200, G - 110], [11350, G - 200], [11500, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.item({ x: 11800, y: G - 60, col: '5' });
  B.station({ id: 'sparkle', kind: 'rain', x: 12600, zone: [12300, 12900], need: 6, hint: 'x_rain', near: 700, say: ['pr_13'] });
  B.plat({ x: 13120, w: 110, kind: 'stone' });
  B.station({ id: 'castlelights', kind: 'simon', x: 13900, hint: 'x_simon', say: ['pr_13'] });
  B.meet({ kind: 'pitzi', x: 14400, do: 'dance' });
  B.stars(5900, 6500, G - 90, 40, 7); B.stars(6700, 7000, G - 90, 30, 4); B.stars(7450, 7850, G - 90, 30, 4); B.stars(8200, 8900, G - 330, 60, 7); B.stars(9800, 10050, G - 90, 30, 3); B.stars(10600, 10850, G - 90, 30, 3); B.stars(11600, 12200, G - 90, 40, 6); B.stars(12950, 13500, G - 90, 30, 5); B.stars(13600, 13800, G - 90, 20, 3); B.stars(14100, 14300, G - 90, 20, 3); B.stars(14500, 14600, G - 90, 0, 2);
});
/* ---------- 21 Nov batch D/E: stages 9, 10, 11 and 12 get their second half ---------- */
/* stage 9, Oasis: flag; a second well with three more drops, a second treasure hunt in the sand, drops to count, a second challah (bowl, oven, table) */
addB(8, 5600, 7500, B => {
  { const fl = LEVELS[8].items.find(o => o.kind === 'flour' && o.to === 'bowl'); if (fl) fl.x = 13000; }       // Keeper 22 Nov: the first recipe's flour was left at 5400 while eggs, honey and bowl are at 13200+ (carried 28 s): flour now sits next to the eggs
  B.need(19, null, null); B.rest(5720, ['pr_14']);
  [6300, 6520, 6740].forEach(x => B.item({ x, y: G - 50, to: 'well2' }));
  B.station({ id: 'well2', kind: 'well', x: 7300, need: 3, r: 220, hint: 'x_well', say: ['pr_13'] });
  B.station({ id: 'gems2', kind: 'seek', what: 'gem', mound: 'sandmound', x: 8300, pts: [7900, 8300, 8700, 9100], hint: 'x_seek_b', near: 600, say: ['pr_13'] });
  B.station({ id: 'drops9b', kind: 'count', x: 9800, pts: [[9500, G - 90], [9640, G - 170], [9780, G - 100], [9920, G - 200], [10060, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] });
  B.item({ x: 10500, y: G - 50, kind: 'flour', to: 'bowl2', say: null }); B.item({ x: 10650, y: G - 50, kind: 'eggs', to: 'bowl2', say: null }); B.item({ x: 10800, y: G - 50, kind: 'honey', to: 'bowl2', say: null });
  B.item({ x: 0, y: 0, kind: 'challah', to: 'table2', hid: 'challah2', hidden: true, nochip: true });
  B.station({ id: 'bowl2', kind: 'bowl', x: 11300, need: 3, r: 150, arms: 'oven2' }); B.station({ id: 'oven2', kind: 'oven', x: 11560, need: 1, auto: true, spawn: 'challah2', say: ['fr_13'] });
  B.station({ id: 'table2', kind: 'table', x: 11950, need: 1, r: 200, wish: 'challah', wy: 310, say: ['pr_16'] });
  B.stars(5800, 6200, G - 80, 30, 4); B.stars(6900, 7200, G - 90, 40, 4); B.stars(7500, 8200, G - 90, 40, 6); B.stars(8800, 9400, G - 90, 40, 6); B.stars(10100, 10450, G - 90, 30, 4); B.stars(10900, 11250, G - 90, 30, 4); B.stars(12100, 12700, G - 90, 30, 5);
});
/* stage 10, Moon: flag; a second cloud staircase to count and climb, the stars' memory game, a shower of moon stars, a wind draft up to a star, a second dance */
addB(9, 5900, 8750, B => {
  B.need(20, null, null); B.rest(6020, ['pr_14']);
  for (let i = 0; i < 5; i++) B.plat({ x: 6600 + i * 200, w: 130, top: G - 90 * (i + 1), kind: 'cloud' });
  B.plat({ x: 7580, w: 130, top: G - 540, kind: 'cloud' });
  B.item({ x: 7645, y: G - 640 });
  B.station({ id: 'steps2', kind: 'count', x: 7065, pts: [[6665, G - 190], [6865, G - 280], [7065, G - 370], [7265, G - 460], [7465, G - 550]], hint: 'x_count', near: 700, say: ['pr_13'] });
  B.station({ id: 'stars2', kind: 'simon', free: true, x: 8700, hint: 'x_my_tune', say: ['pr_13'] });      // part 4b-1: play any three, the moon dance plays it back
  B.item({ x: 9100, y: G - 60 });
  B.station({ id: 'moonrain2', kind: 'rain', x: 9650, zone: [9350, 9950], need: 6, hint: 'x_rain', near: 700, say: ['pr_13'] });
  LEVELS[9].drafts.push({ x: 10600, w: 180, h: 590 }); B.item({ x: 10690, y: G - 560 });
  B.station({ id: 'moonbeat', kind: 'rhythm', x: 11900, r: 330, need: 6, hint: 'x_rhythm', near: 520, say: ['pr_14'] });
  B.stars(6050, 6500, G - 80, 30, 4); B.stars(6700, 7500, G - 200, 40, 5); B.stars(7800, 8500, G - 80, 40, 6); B.stars(9150, 9350, G - 80, 30, 3); B.stars(10000, 10500, G - 80, 30, 4); B.stars(10850, 11500, G - 80, 40, 6); B.stars(12200, 12800, G - 80, 40, 6);
});
/* stage 11, Party: second round of preparations (flowers, tea pot, fire, cups), balloons to pop, a second dance, a friend to dance with; the finale stays at the end */
addB(10, 3600, 4000, B => {
  B.need(17, null, null); B.rest(3720, ['pr_14']);
  B.item({ x: 4000, y: G - 50, kind: 'flower_1', grp: 'flower', to: 'pot2', say: null }); B.item({ x: 4250, y: G - 50, kind: 'flower_2', grp: 'flower', to: 'pot2', say: null }); B.item({ x: 4500, y: G - 50, kind: 'water_drop', to: 'pot2', say: null });
  B.item({ x: 0, y: 0, kind: 'teapot', to: 'fire2', hid: 'pot2', hidden: true, nochip: true }); B.item({ x: 0, y: 0, kind: 'teacup', to: 'table2', hid: 'cup2', hidden: true, nochip: true });
  B.station({ id: 'pot2', kind: 'pot', x: 4850, need: 3, r: 160, spawn: 'pot2', hint: 'x_tea_pot', near: 420, say: ['x_tea_fire'] });
  B.station({ id: 'fire2', kind: 'fire', x: 5120, need: 1, r: 170, spawn: 'cup2', say: ['x_tea_boil'] });
  B.station({ id: 'balloons', kind: 'rain', x: 5900, zone: [5600, 6200], need: 6, hint: 'x_rain', near: 700, say: ['pr_13'] });
  B.meet({ kind: 'shluli', x: 6500, do: 'dance' });
  B.station({ id: 'beat2', kind: 'rhythm', x: 6900, r: 330, need: 6, hint: 'x_rhythm', near: 520, say: ['pr_14'] });
  B.station({ id: 'table2', kind: 'table', x: 7300, need: 1, r: 230, img: 'prop_table', show: ['teacup'], hint: 'x_party_table', near: 560, say: ['pr_17'] });
  B.stars(3800, 4800, G - 80, 40, 6); B.stars(5200, 5600, G - 80, 30, 4); B.stars(6300, 6800, G - 80, 30, 4); B.stars(7000, 7250, G - 80, 20, 3);
});
/* stage 12, Bouncy: flag; a second bounce counter on a big pad, more candy up high, a second row of sky bubbles, a cloud step */
addB(11, 4000, 6500, B => {
  B.need(10, 'num_08', 'num_10'); B.rest(4100, ['pr_14']);
  B.pad({ x: 4200, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }); B.item({ x: 4350, y: G - 330, col: '3' });
  B.pad({ x: 4800, w: 230, top: G - 80, kind: 'big', pw: -27, st: 'bigpad2' }); B.station({ id: 'bigpad2', kind: 'bounce', x: 4915, need: 6, hint: 'x_bounce', near: 700, say: ['pr_13'] }); B.item({ x: 5100, y: G - 540, col: '1' });
  B.pad({ x: 5500, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }); B.pad({ x: 5700, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }); B.item({ x: 5880, y: G - 330, col: '2' });
  B.station({ id: 'skybubbles2', kind: 'count', x: 6700, pts: [[6380, G - 200], [6540, G - 330], [6700, G - 440], [6860, G - 300], [7020, G - 420]], hint: 'x_count', near: 800, say: ['pr_13'] });
  B.pad({ x: 7500, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }); B.pad({ x: 7800, w: 150, top: G - 58, kind: 'candy', pw: -21.5 }); B.item({ x: 7980, y: G - 330, col: '3' });
  B.pad({ x: 8300, w: 230, top: G - 80, kind: 'big', pw: -27 }); B.item({ x: 8560, y: G - 540, col: '1' });
  B.pad({ x: 9150, w: 230, top: G - 80, kind: 'big', pw: -27 }); B.plat({ x: 9500, w: 200, top: G - 420, kind: 'cloud' }); B.item({ x: 9500, y: G - 500, col: '2' });
  B.stars(4100, 4700, G - 120, 60, 5); B.stars(5200, 5500, G - 300, 100, 4); B.stars(6000, 6300, G - 80, 20, 3); B.stars(7100, 7450, G - 90, 30, 4); B.stars(8000, 8250, G - 80, 20, 3); B.stars(8700, 9100, G - 350, 100, 4); B.stars(9750, 10300, G - 80, 30, 4);
});
/* keep the order of things along the ground, so the sparkle trail and the hints always lead to the NEXT thing and never skip one she walked past */
[4, 5, 6, 7, 8, 9, 10, 11].forEach(n => { const lv = LEVELS[n]; lv.stations.sort((a, b) => a.x - b.x); lv.items.sort((a, b) => (a.hidden ? -1 : a.x) - (b.hidden ? -1 : b.x)); (lv.meets || []).sort((a, b) => a.x - b.x); });
/* Keeper 22 Nov (phase 2 slice d2): stage 5 bread. Eggs and honey lie up high near the mill (optional, they never count toward the goal). With both in the bowl the oven bakes a challah, without them a loaf. Pushed AFTER the x-sort below the addB calls, so every older saved index (save.half) still points at the same item. */
{ const lv = LEVELS[4], mill = lv.stations.find(s => s.id === 'mill'), bowl = lv.stations.find(s => s.id === 'fbowl'), oven = lv.stations.find(s => s.id === 'foven'), tb = lv.stations.find(s => s.id === 'ftable');
  lv.items.push({ x: mill.x - 380, y: G - 200, kind: 'eggs', to: 'fbowl', opt: true, nochip: true, say: null }, { x: mill.x - 160, y: G - 200, kind: 'honey', to: 'fbowl', opt: true, nochip: true, say: null },
    { x: 0, y: 0, kind: 'challah', to: 'ftable', hid: 'challahF', hidden: true, nochip: true, opt: true, say: null });
  bowl.opts = ['eggs', 'honey']; bowl.altSpawn = 'challahF'; bowl.tab = 'ftable'; oven.spawn0 = 'loaf'; tb.altShow = true; }
/* Keeper 23 Nov (phase 2 part 4a): the three-ingredient bowls (challah: flour, eggs, honey) get an ORDERED PICTURE CARD. The order on the card makes a challah; any other order makes a loaf (also fine, no failure, the table takes it). The alternate loaf is
   an optional hidden item (never counts toward the goal); the challah is then silently counted as done so the goal stays reachable. Appended after the sort: old saved indices unchanged. */
[5, 8, 10].forEach(n => { const lv = LEVELS[n];
  lv.stations.filter(b => b.kind === 'bowl' && !b.opts && b.need === 3).forEach(b => {
    const ov = lv.stations.find(o => o.id === (b.arms || 'oven')), mine = lv.items.filter(o => o.to === b.id).sort((a, c) => a.x - c.x), kinds = mine.map(o => o.kind), prod = ov && lv.items.find(o => o.hid === ov.spawn);
    if (!ov || !prod || new Set(kinds).size !== 3 || !['flour', 'eggs', 'honey'].every(k => kinds.includes(k))) return;
    b.card = { seq: ['flour', 'eggs', 'honey'] }; ov.spawn0 = ov.spawn; ov.altSpawn = ov.spawn + 'A';
    lv.items.push({ x: 0, y: 0, kind: 'loaf', to: prod.to, hid: ov.altSpawn, hidden: true, nochip: true, opt: true, say: null }); }); });
/* Keeper 23 Nov (owner correction 4, HALF_TWIST): the second half (B) of an extended stage must be a DIFFERENT activity from the first half (A), not the same mission again with other numbers.
   Rule used here, stage by stage (details in REVIEW-AND-PLAN-HE.md part 5): a little game kind (count, rain, seek, simon, rhythm) that already appeared in A is not repeated in B; B gets a kind A did not have, or the repeat is taken out.
   A repeated carry chain is turned into the tea chain (flowers and water -> teapot -> fire -> cup -> table), which uses the clips and pictures that already exist.
   Everything stays index-safe: items are only changed in place (never removed, never re-ordered) and the saved half-way positions of old saves still point at the same things.
   Taken-out stations: their things become invisible and optional (they never count toward the goal), their friend decoration is removed. */
const HALF_TWIST = {
  rainbow: lv => { asRhythm(lv, 'bubbles2'); },                                              // A: count, rain | B: rhythm, seek
  forest: lv => { asRhythm(lv, 'hide3b'); takeOut(lv, 'rain', 'steps2'); },                  // A: seek, tea | B: simon, rhythm, rain, count
  sky: lv => { asRhythm(lv, 'rain2'); },                                                     // A: rain | B: rhythm, count, cloud
  farm: lv => { asRhythm(lv, 'chicks2'); takeOut(lv, 'bed2', 'horses2');                    // A: chicks, bed, bridge, horses, bread | B: rhythm, tea for Grandpa, count
    teaChain(lv, { k: 'F', drop: ['mill2', 'fbowl2', 'foven2', 'ftable2'], flowers: it => it.filter(o => o.to === 'mill2'), water: it => it.find(o => o.kind === 'milk' && o.to === 'fbowl2'), pot: it => it.find(o => o.hid === 'flour2'), cup: it => it.find(o => o.hid === 'loaf2'), at: [13100, 13330, 13880], img: 'prop_farmtable' }); },
  shabbat: lv => { asRhythm(lv, 'bilam2'); takeOutItems(lv, 'bilam2'); },                    // A: lights, bread, donkey, candles | B: count, own tune, rhythm, ordered bread, rain
  night: lv => { asRhythm(lv, 'nightcount'); takeOut(lv, 'riddle2'); },                      // A: lanterns, count | B: own tune, rain, seek, rhythm, riddle
  castle: lv => { takeOut(lv, 'beat2', 'hide8b'); },                                         // A: seek, rhythm | B: count, rain, lanterns
  oasis: lv => { takeOut(lv, 'well2'); asRhythm(lv, 'gems2'); asRain(lv, 'drops9b');         // A: gems, count, well | B: rhythm, rain, tea, bread
    teaChain(lv, { k: 'O', drop: ['bowl2', 'oven2', 'table2'], flowers: it => it.filter(o => o.to === 'bowl2' && (o.kind === 'flour' || o.kind === 'eggs')), water: it => it.find(o => o.to === 'bowl2' && o.kind === 'honey'), pot: it => it.find(o => o.hid === 'challah2'), cup: null, at: [11300, 11560, 11950] }); },
  moon: lv => { asSeek(lv, 'steps2', ['luna', 'koko', 'shluli']); takeOut(lv, 'stars2', 'moonrain2'); asFree(lv, 'moonbeat'); },       // A: count, rain, lantern pattern | B: seek, own tune, dance with the moon
  party: lv => { takeOut(lv, 'pot', 'fire'); const tb = stOf(lv, 'table'); if (tb) { tb.need = 1; tb.show = ['challah']; } lv.items.forEach(o => { if (o.hid === 'cup' && o.to === 'table') hideItem(o); }); asCount(lv, 'partycount', 9770); asFree(lv, 'beat2'); },    // A: bread | B: tea, rain, own tune, seek, count, party dance
  bouncy: lv => { const pd = lv.pads.find(o => o.st === 'bigpad2'); if (pd) delete pd.st; asRain(lv, 'bigpad2', 'padrain'); asRhythm(lv, 'skybubbles'); }       // A: bounce | B: rain, count, rhythm
};
function stOf(lv, id){ return lv.stations.find(s => s.id === id); }
function reshape(lv, id, spec, nid){ const st = stOf(lv, id); if (!st) { console.warn('HALF_TWIST: no station ' + id); return null; } const x = st.x; Object.keys(st).forEach(k => delete st[k]); Object.assign(st, { id: nid || id, x }, spec); return st; }
function asRhythm(lv, id){ reshape(lv, id, { kind: 'rhythm', r: 330, need: 6, hint: 'x_rhythm', near: 520, say: ['pr_14'] }); }
function asSimon(lv, id){ reshape(lv, id, { kind: 'simon', hint: 'x_simon', say: ['pr_13'] }); }
function asFree(lv, id){ reshape(lv, id, { kind: 'simon', free: true, hint: 'x_my_tune', say: ['pr_13'] }); }
function asRain(lv, id, nid){ const st = stOf(lv, id); if (st) reshape(lv, id, { kind: 'rain', zone: [st.x - 300, st.x + 300], need: 5, hint: 'x_rain', near: 700, say: ['pr_13'] }, nid); }
function asSeek(lv, id, peeks){ const st = stOf(lv, id); if (st) reshape(lv, id, { kind: 'seek', what: 'peek', mounds: BUSHES, peeks, pts: [st.x - 215, st.x, st.x + 215], hint: 'x_hide', near: 600, say: ['pr_13'] }); }
function asCount(lv, id, x){ lv.stations.push({ id, kind: 'count', x, pts: [[x - 300, G - 100], [x - 150, G - 190], [x, G - 110], [x + 150, G - 200], [x + 300, G - 120]], hint: 'x_count', near: 650, say: ['pr_13'] }); }
function hideItem(o){ o.hidden = true; o.opt = true; o.nochip = true; delete o.to; }
function takeOutItems(lv, ...ids){ lv.items.forEach(o => { if (ids.includes(o.to)) hideItem(o); }); }
function takeOut(lv, ...ids){ lv.stations = lv.stations.filter(s => !ids.includes(s.id)); takeOutItems(lv, ...ids); lv.decos = (lv.decos || []).filter(d => !ids.includes(d.hap)); }
function teaChain(lv, o){
  const fl = o.flowers(lv.items), wa = o.water(lv.items), tp = o.pot(lv.items), cu = o.cup ? o.cup(lv.items) : null, k = o.k;
  if (!fl.length || !wa || !tp) { console.warn('HALF_TWIST: tea chain ' + k + ' incomplete'); return; }
  lv.stations = lv.stations.filter(s => !o.drop.includes(s.id));
  const plain = (it, fields) => { delete it.hid; delete it.hidden; delete it.opt; delete it.nochip; Object.assign(it, fields, { say: null }); };
  fl.forEach((it, i) => plain(it, { kind: 'flower_' + (i + 1), grp: 'flower', to: 'pot' + k }));
  plain(wa, { kind: 'water_drop', to: 'pot' + k }); delete wa.grp;
  const hid = (it, fields) => { delete it.grp; Object.assign(it, fields, { hidden: true, nochip: true, opt: false, say: null }); delete it.opt; };
  hid(tp, { kind: 'teapot', to: 'fire' + k, hid: 'pot' + k });
  if (cu) hid(cu, { kind: 'teacup', to: 'serve' + k, hid: 'cup' + k }); else lv.items.push({ x: 0, y: 0, kind: 'teacup', to: 'serve' + k, hid: 'cup' + k, hidden: true, nochip: true, say: null });
  lv.stations.push({ id: 'pot' + k, kind: 'pot', x: o.at[0], need: fl.length + 1, r: 160, spawn: 'pot' + k, hint: 'x_tea_pot', near: 420, say: ['x_tea_fire'] },
    { id: 'fire' + k, kind: 'fire', x: o.at[1], need: 1, r: 170, spawn: 'cup' + k, say: ['x_tea_boil', 'fr_14'] },
    Object.assign({ id: 'serve' + k, kind: 'table', x: o.at[2], need: 1, r: 220, show: 'teacup', wish: 'teacup', wy: 440, say: ['x_tea_thanks', 'pr_15'] }, o.img ? { img: o.img } : {}));
  lv.cues.push({ x: o.at[0] - 450, say: ['x_tea_start'] });
}
LEVELS.forEach(lv => { const f = HALF_TWIST[lv.name]; if (f) { f(lv); lv.stations.sort((a, b) => a.x - b.x); } });
const REST_W = 1.25;        // picture is a bit wider than the part you stand on
function prepLevel(lv){
  lv.gaps = []; for (let i = 0; i + 1 < lv.terrain.length; i++) if (lv.terrain[i + 1].x0 > lv.terrain[i].x1) lv.gaps.push({ x: lv.terrain[i].x1, w: lv.terrain[i + 1].x0 - lv.terrain[i].x1 });
  lv.plats.forEach(pl => { const pb = PB[pl.kind];
    if (pl.kind === 'stone' || pl.kind === 'rock' || pl.kind === 'mushroom' || pl.kind === 'stump') { pl.dw = pl.w * REST_W; pl.h = pl.dw * pb[3] / pb[2]; pl.top = (pl.base || G) - pl.h * 0.94; pl.rest = true; }
    else if (pl.kind === 'cloud') { pl.dw = pl.w * 1.2; pl.h = pl.dw * pb[3] / pb[2]; }
    else if (pl.kind === 'branch') { pl.dw = pl.w * 1.15; pl.h = pl.dw * pb[3] / pb[2]; }
    else if (pl.kind === 'bigbubble') { pl.dw = pl.w + 36; pl.h = pl.dw * pb[3] / pb[2]; } });
}
/* ---------- 1 Dec 2026 (Keeper): three more stages after Deep Sea, PRIVATE candidate. Plan: design/NEW-STAGES-16-18-PLAN.md. Each is one short puzzle you do with taps: no collecting, no walking race. ---------- */
/* ---------- Round 14 (4 Dec 2026, Keeper): stages 16-18 are long (12,600): the puzzle comes three times (learn, more, twist), with soft gates, gentle obstacles, things to tap and one magic moment each. Plan: design/ROUND14-ACTIVE-GAME-PLAN.md ---------- */
const PZ = (id, kind, x, hint, done, lay) => ({ id, kind, x, hint, near: 600, say: [done], lay, gate: x + 430 });
const cl = (x, top, a, b, sp) => ({ x, w: 150, top: G - top, kind: 'cloud', move: a === undefined ? undefined : { a, b, sp } });
const NWL = (name, sticker, friendKind, o) => {
  const ter = []; let x0 = 0; (o.holes || []).forEach(h => { ter.push({ x0, x1: h[0], top: G }); x0 = h[1]; }); ter.push({ x0, x1: 12600, top: G });
  const bonusRow = []; (o.stars || []).forEach(q => { for (let i = 0; i < q[2]; i++) bonusRow.push({ x: q[0] + i * 80, y: Math.round(G - q[1] - Math.sin(i / Math.max(1, q[2] - 1) * Math.PI) * 60) }); });
  return Object.assign({ name, puzzle: true, need: 0, len: 12600, sticker, ins: null, noIns: true, noFly: true, joins: [], hintStations: true, finSay: ['pr_20'],
    terrain: ter, friend: { kind: friendKind, x: 12250 }, items: [], plats: [], props: [], decos: [], bonus: bonusRow, rest: { x: 6350, say: ['pr_14'] } }, o.lv);
};
LEVELS.push(
  NWL('cloudboat', 16, 'cloudunicorn', { holes: [[1800, 2060], [8900, 9250], [9600, 9900]], stars: [[400, 90, 4], [1750, 230, 5], [6000, 90, 4], [8850, 240, 6], [9550, 240, 5], [11500, 120, 6]], lv: {
    noFly: false, flyAt: 4250, boatFly: true,
    stations: [PZ('wind', 'wind', 3200, 'nw1_wind', 'nw1_done'), PZ('wind2', 'wind', 7700, 'nw1_wind', 'nw1_done', { route: [[-400, -140], [-400, -420], [-100, -420], [-100, -220], [270, -220]], vanes: [[-270, -200], [-270, -340], [40, -330], [110, -120]], correct: [1, 2, 3, 2] }),
      PZ('wind3', 'wind', 10750, 'r14_storm', 'nw1_done', { storm: 1 })],
    gusts: [{ x: 800, w: 380 }, { x: 6850, w: 380 }],
    haz: [{ x: 1380, kind: 'cloud' }, { x: 2450, kind: 'cloud', a: 90, sp: 0.025 }, { x: 5900, kind: 'cloud' }, { x: 8450, kind: 'cloud', a: 120, sp: 0.03 }, { x: 11550, kind: 'cloud', a: 80, sp: 0.03 }],
    plats: [cl(1930, 90, 1830, 2030, 0.02), cl(9070, 90, 8930, 9220, 0.018), cl(9750, 100, 9630, 9870, 0.022), cl(9400, 230)],
    cues: [{ x: 0, say: ['nw1_intro'] }, { x: 520, say: ['r14_gust'] }, { x: 1150, say: ['r14_haz'] }, { x: 4000, say: ['r14_ride'] }] } }),
  NWL('watergates', 17, 'bunicorn_blue', { holes: [[2000, 2320], [9000, 9340]], stars: [[400, 90, 4], [1950, 240, 6], [4000, 150, 6], [4550, 330, 6], [5100, 200, 6], [8950, 240, 6], [11500, 120, 6]], lv: {
    swim: { a: 3850, b: 5650 },
    stations: [PZ('gates', 'gates', 3200, 'nw2_gate', 'nw2_done'),
      PZ('gates2', 'gates', 7700, 'nw2_gate', 'nw2_done', { leak: 4, nodes: { D: [-200, -420], S: [-430, -250], A: [-200, -250], PT: [250, -350], B: [-200, -110], PB: [250, -110] }, segs: [['S', 'A'], ['A', 'PT'], ['A', 'B'], ['B', 'PB'], ['A', 'D']], pools: [{ at: [320, -330], segs: [1] }, { at: [320, -100], segs: [3] }], open: [false, false, false, false, true] }),
      PZ('gates3', 'gates', 10750, 'r14_fount', 'nw2_done', { fountain: 0, open: [false, false, false, false, true] })],
    pops: [{ x: 850, kind: 'lever', gate: 1050, plats: [] }, { x: 1850, kind: 'lever', plats: [cl(2090, 90), cl(2230, 130)] }, { x: 6850, kind: 'lever', gate: 7050 }, { x: 8850, kind: 'lever', plats: [cl(9100, 90), cl(9250, 130)] }, { x: 11550, kind: 'lever', gate: 11750 }],
    haz: [{ x: 1380, kind: 'frog' }, { x: 2650, kind: 'frog', a: 90, sp: 0.025 }, { x: 5950, kind: 'frog' }, { x: 8450, kind: 'frog', a: 110, sp: 0.03 }, { x: 9650, kind: 'frog' }],
    cues: [{ x: 0, say: ['nw2_intro'] }, { x: 600, say: ['r14_lever'] }, { x: 1150, say: ['r14_haz'] }, { x: 3900, say: ['r14_swim'] }] } }),
  NWL('mirrorgarden', 18, 'bunicorn_pink', { holes: [[2000, 2300], [9000, 9320]], stars: [[400, 90, 4], [1950, 230, 5], [4250, 120, 5], [4900, 170, 5], [8950, 230, 5], [11500, 120, 6]], lv: {
    dark: { a: 3900, b: 5900 },
    stations: [PZ('mirrors', 'mirror', 3200, 'nw3_mirror', 'nw3_done'),
      PZ('mirrors2', 'mirror', 7700, 'nw3_mirror', 'nw3_done', { sun: [-430, -170], mirrors: [[-230, -170], [-230, -400], [60, -400], [60, -170]], target: [310, -170], correct: [3, 3, 1, 1], start: [0, 3, 1, 0], bud: [-90, -400] }),
      PZ('mirrors3', 'mirror', 10750, 'r14_place', 'nw3_done', { empty: 1, start: [3, 0, 0] })],
    pops: [{ x: 850, kind: 'bud', gate: 1050 }, { x: 1850, kind: 'bud', plats: [cl(2070, 90), cl(2220, 130)] }, { x: 3850, kind: 'lantern', bag: 'lantern', gate: 3990 }, { x: 4650, kind: 'bud', gate: 4850 }, { x: 5450, kind: 'bud', gate: 5650 }, { x: 6850, kind: 'bud', gate: 7050 }, { x: 8850, kind: 'bud', plats: [cl(9090, 90), cl(9240, 130)] }, { x: 9850, kind: 'mirrorpick', bag: 'mirror', gate: 10050 }],
    haz: [{ x: 1380, kind: 'hog' }, { x: 2650, kind: 'hog', a: 90, sp: 0.022 }, { x: 4250, kind: 'hog' }, { x: 5100, kind: 'hog', a: 90, sp: 0.025 }, { x: 8450, kind: 'hog', a: 110, sp: 0.03 }, { x: 11550, kind: 'hog' }],
    cues: [{ x: 0, say: ['nw3_intro'] }, { x: 600, say: ['r14_bud'] }, { x: 1150, say: ['r14_haz'] }, { x: 3700, say: ['r14_lantern'] }, { x: 9650, say: ['r14_mirror'] }] } }));
/* ---------- Round 14 phase 3 (4 Dec 2026): stages 1-5 get a magic tool each (learn it, then use it twice), flower fences after the self-contained games, gentle obstacles, three hidden foals and one magic flower. Nothing is added to items, so old saves still fit. ---------- */
const R14 = [ { tool: 'bell', haz: 'puddle' }, { tool: 'wand', haz: 'cloud' }, { tool: 'can', haz: 'hog' }, { tool: 'kite', haz: 'cloud' }, { tool: 'carrot', haz: 'frog' },
  { use: 'bud' }, { tool: 'lantern', cue: 'r14_lantern', haz: 'cloud', dark: true }, { use: 'lever', haz: 'hog' }, { use: 'bud', haz: 'puddle' }, { use: 'lever', haz: 'cloud', moon: true } ];
function r14Level(lv, cfg, n){
  const used = [];
  const free = (x, m) => {       // plain flat ground with nothing else going on around x
    if (x < 700 || x > lv.friend.x - 500) return false;
    if (!lv.terrain.some(t => t.top1 === undefined && t.top === G && t.x0 <= x - m && t.x1 >= x + m)) return false;
    if (lv.rest && Math.abs(x - lv.rest.x) < 380) return false;
    if ((lv.stations || []).some(q => { const xs = (q.pts || []).map(v => Array.isArray(v) ? v[0] : v).concat(q.zone || [], [q.x]); return x > Math.min(...xs) - 340 && x < Math.max(...xs) + 340; })) return false;
    if ((lv.plats || []).some(q => x > q.x - 120 && x < q.x + q.w + 120)) return false;
    if (['pads', 'meets', 'decos'].some(k => (lv[k] || []).some(q => Math.abs(q.x + (k === 'pads' ? q.w / 2 : 0) - x) < 260))) return false;
    if (lv.slide && x > lv.slide.a - 200 && x < lv.slide.b + 200) return false;
    return !used.some(u => Math.abs(u - x) < 520); };
  const spot = (frac, m) => { const c = lv.len * frac; for (let d = 0; d < lv.len; d += 40) for (const x of [c + d, c - d]) if (free(Math.round(x), m)) { used.push(Math.round(x)); return Math.round(x); } return null; };
  const pops = [], haz = [], secrets = [], cues = [];
  const stair = x => [{ x: x - 20, w: 130, top: G - 120, kind: 'cloud' }, { x: x + 130, w: 130, top: G - 225, kind: 'cloud' }];
  const pick = cfg.tool ? spot(0.09, 200) : null;
  if (pick !== null) { pops.push({ x: pick, kind: 'take', tool: cfg.tool, bag: cfg.tool, gate: pick + 190 }); cues.push({ x: pick - 450, say: [cfg.cue || 'r14_t_' + cfg.tool] }); }
  [0.2, 0.68].forEach((f, i) => { const x = spot(f, 340); if (x === null) return; pops.push({ x, kind: cfg.use || 'use', tool: cfg.tool, gate: i ? undefined : x + 190, plats: stair(x + 40) }); secrets.push({ x: x + 235, y: G - 300 }); if (!i) cues.push({ x: x - 450, say: [cfg.use ? 'r14_' + cfg.use : 'r14_use'] }); });
  const flower = spot(0.56, 200); if (flower !== null) { pops.push({ x: flower, kind: 'magic', moon: cfg.moon }); cues.push({ x: flower - 450, say: ['r14_magic'] }); }
  if (cfg.haz) [0.33, 0.45, 0.8, 0.9].forEach((f, i) => { const x = spot(f, 220); if (x === null) return; haz.push({ x, kind: cfg.haz, a: i % 2 ? 70 : 0, sp: 0.025 }); if (haz.length === 1) cues.push({ x: x - 450, say: ['r14_haz'] }); });
  const last = spot(0.74, 120); if (last !== null) secrets.push({ x: last, y: G - 215 });
  (lv.stations || []).forEach(q => { if (!['count', 'seek', 'rain'].includes(q.kind)) return;
    const xs = (q.pts || []).map(v => Array.isArray(v) ? v[0] : v).concat(q.zone || []); if (!xs.length) return; const gx = Math.max(...xs) + 190;
    if (gx < lv.friend.x - 300 && lv.terrain.some(t => t.x0 < gx - 90 && t.x1 > gx + 40)) q.gate = gx; });
  if (cfg.dark && pick !== null) lv.dark = { a: Math.round(lv.len * 0.42), b: Math.round(lv.len * 0.58) };      // a dark stretch; the lantern she picked up widens her light
  lv.pops = pops; lv.haz = haz; lv.secrets = secrets.slice(0, 3); lv.cues = (lv.cues || []).concat(cues);
}
R14.forEach((cfg, n) => r14Level(LEVELS[n], cfg, n));
/* stage 1 tool bag (14 Dec): the stage has no free ground for the usual two bell targets, so its bell was picked up near the end and never used.
   The pickup moves by hand to the first third, and its old clear spot becomes the one target (need: 'bag'). Hazards and hidden foals stay where they were. */
{ const lv = LEVELS[0], take = lv.pops.find(o => o.kind === 'take' && o.tool === 'bell'), old = take.x, cue = lv.cues.find(c => c.say[0] === 'r14_t_bell');
  take.x = 3600; take.gate = 3750; cue.x = 3150;
  lv.pops.push({ x: old, kind: 'use', tool: 'bell', gate: old + 190, need: 'bag' }); }
/* stages 14 (jungle) and 15 (deep sea): 7,600 -> 13,000 with a flag, two puzzles, a memory game and their own mechanic (swinging branches over wide holes; currents and a long swim) */
const mv = (x, h, a, b, kind) => ({ x, w: 130, top: G - h, kind, move: { a, b, sp: 0.018 } });
addB(13, 6600, 5400, B => {
  B.rest(6850, ['pr_14']);
  [[7150, 7520], [9900, 10300], [11450, 11800]].forEach(h => B.hole(h[0], h[1]));
  [mv(7260, 90, 7160, 7380, 'branch'), mv(10040, 100, 9910, 10160, 'branch'), mv(11560, 90, 11460, 11660, 'branch')].forEach(o => B.plat(Object.assign(o, { vine: true })));
  B.station(PZ('jwater', 'gates', 8450, 'nw2_gate', 'pr_13'));
  B.station({ id: 'jsimon', kind: 'simon', x: 9450, hint: 'x_simon', say: ['pr_13'], gate: 9890 });
  B.station(PZ('jlight', 'mirror', 10900, 'nw3_mirror', 'pr_13'));
  B.stars(7150, 7500, G - 220, 50, 4); B.stars(9900, 10300, G - 220, 50, 4); B.stars(11900, 12200, G - 90, 40, 4);
});
addB(14, 6600, 5400, B => {
  B.rest(6850, ['pr_14']);
  B.station(PZ('slight', 'mirror', 7900, 'nw3_mirror', 'pr_13', { sun: [-430, -170], mirrors: [[-230, -170], [-230, -400], [60, -400], [60, -170]], target: [310, -170], correct: [3, 3, 1, 1], start: [0, 1, 3, 0] }));
  B.station({ id: 'ssimon', kind: 'simon', x: 9050, hint: 'x_simon', say: ['pr_13'], gate: 9500 });
  B.station(PZ('swater', 'gates', 11000, 'nw2_gate', 'pr_13', { fountain: 0, open: [false, false, false, false, true] }));
  B.stars(9650, 10300, G - 260, 70, 6); B.stars(11700, 12200, G - 90, 40, 4);
});
Object.assign(LEVELS[14], { swim: { a: 9550, b: 10450 }, gusts: [{ x: 7100, w: 300 }, { x: 10050, w: 300 }, { x: 11750, w: 300 }] });
LEVELS[13].gusts = [];
/* logs to jump over, and the puddles and jellyfish of 14-15: placed on plain ground, away from everything else */
LEVELS.forEach((lv, n) => {
  const taken = (lv.pops || []).concat(lv.haz || [], lv.gusts || []).map(o => o.x);
  const free = x => x > 600 && x < lv.friend.x - 450 && lv.terrain.some(t => t.top1 === undefined && t.top === G && t.x0 <= x - 220 && t.x1 >= x + 220)
    && !(lv.rest && Math.abs(x - lv.rest.x) < 300) && !taken.some(u => Math.abs(u - x) < 330)
    && !(lv.stations || []).some(q => { if (['wind', 'gates', 'mirror'].includes(q.kind)) return x > q.x - 680 && x < q.x + 560; const xs = (q.pts || []).map(v => Array.isArray(v) ? v[0] : v).concat(q.zone || [], [q.x]); const m = n === 14 && q.kind === 'simon' ? 430 : 260; return x > Math.min(...xs) - m && x < Math.max(...xs) + m; })
    && !(lv.plats || []).some(q => x > q.x - 150 && x < q.x + q.w + 150) && !['pads', 'meets', 'decos', 'items'].some(k => (lv[k] || []).some(q => Math.abs(q.x - x) < 170)) && !(lv.slide && x > lv.slide.a - 200 && x < lv.slide.b + 200) && !(lv.flyAt && Math.abs(lv.flyAt - x) < 300);
  const place = frac => { const c = lv.len * frac; for (let d = 0; d < 2000; d += 40) for (const x of [Math.round(c + d), Math.round(c - d)]) if (free(x)) { taken.push(x); return x; } return null; };
  lv.logs = [];
  [0.14, 0.29, 0.52, 0.63, 0.83, 0.93].forEach(f => { const x = place(f); if (x !== null) lv.logs.push({ x }); });
  if (n === 13 || n === 14) { lv.haz = []; [0.1, 0.24, 0.42, 0.57, 0.72, 0.88].forEach((f, i) => { const x = place(f); if (x !== null) lv.haz.push({ x, kind: n === 13 ? 'frog' : 'jelly', a: i % 2 ? 90 : 0, sp: 0.025 }); }); }
  if (lv.logs.length) lv.cues = (lv.cues || []).concat([{ x: lv.logs[0].x - 380, say: ['r14_log'] }]);
});
LEVELS.forEach(prepLevel);

/* ---------- game state ---------- */
let fx = null;      // the love party after the last stage
let mode = 'title', li = 0, L = null, p = null, camX = 0, camY = 0, T = 0;     // camY: how far the view has moved up (0 = ground level, negative = looking up at clouds and treetops)
let bonus = [], bonusN = 0, meets = [];
let terr = [], items = [], stars = [], plats = [], followers = [], parts = [], hist = [], flowers = [];
let pocket = [], sts = [];          // pocket: things she carries (up to 4 KINDS, any number of each: Keeper 22 Nov); sts: the places that use them (bowl, oven, nest, plates ...)
const pocketKey = o => (o.kind || L.collect) + '|' + (o.col || '');
const pocketRoom = o => pocket.some(q => pocketKey(q) === pocketKey(o)) || new Set(pocket.map(pocketKey)).size < 4;
/* Keeper 22 Nov (phase 2 slice d1): the cooking chains (mill, bowl, tea pot, camp fire, oven) are no longer filled by just walking past. She TAPS the place (or the item in her bag) to put things in and TAPS the oven to bake;
   no failure and nobody can get stuck: standing next to it for 6 s does the same step for her, and every step is the same as before (same items, same results). */
const COOK_PUT = { mill: 1, bowl: 1, pot: 1, fire: 1 };
const cookPut = (st, i) => { const it = pocket.splice(i, 1)[0]; st.cd = 16; st.dwc = 0; sfx.pop(); burst(st.x, G - 110, 10, RB, 'star');
  if (st.opts && st.opts.includes(it.kind)) { st.extra = (st.extra || 0) + 1; return; }      // d2: optional extras (eggs, honey) go in but do not count toward what the bowl needs
  if (st.kind === 'pot' && !st.tea && /^flower_\d$/.test(it.kind)) st.tea = 'tea' + it.kind.slice(-1);      // d2: the first flower decides the colour of the tea
  if (st.kind === 'fire' && /^tea\d$/.test(it.col || '')) st.tea = it.col;
  if (st.kind === 'bowl') (st.seq = st.seq || []).push(it.kind);
  st.have++;
  if (st.have >= st.need) { if (st.kind === 'bowl') { st.stirring = 3; Voice.say('x_stir'); } else complete(st); } else if (Math.random() < 0.4) praise(); };
const stirTap = st => { st.stirring--; st.swirl = 26; sfx.pop(); burst(st.x, G - 120, 8, ['#fff3c4', '#ffd84d'], 'dot'); if (st.stirring <= 0) complete(st); };      // part 4a: the dough is stirred with three taps (or 6 s of standing by)
const putFirst = st => { const k = st.opts ? pocket.findIndex(o => o.to === st.id && st.opts.includes(o.kind)) : -1; return k >= 0 ? k : pocket.findIndex(o => o.to === st.id); };      // tapping the bowl itself puts the extras in first
const pocketGroups = () => { const grp = []; pocket.forEach(it => { const g0 = grp.find(q => pocketKey(q.it) === pocketKey(it)); if (g0) g0.n++; else grp.push({ it, n: 1 }); }); return grp; };
const cookStation = it => sts.find(s => !s.done && COOK_PUT[s.kind] && s.id === it.to && Math.abs(p.x - s.x) < 800);
function bake(st){ st.ready = false; st.armed = 110; st.rdy = 0; sfx.pop(); burst(st.x, G - 140, 14, ['#ffd84d', '#ff9f43', '#fff'], 'star'); Voice.say(st.bakeSay || 'x_oven'); }
/* stage 1 tool bag: the bell goes into a bag at the pickup; the later bell target (need: 'bag') wants a tap on the bag first. Nothing new is saved: it all comes from the pops, so half-saves work. */
function bagPop(){ return pops.some(q => q.kind === 'take' && q.tool === 'bell' && q.used) ? pops.find(q => q.need === 'bag' && !q.used) : null; }
function bagAt(){ return [(bonus.length ? 220 : 18) + 44, 142]; }
function openBag(o){ if (o.out) return; o.out = true; sfx.pick(); Voice.say('r14_use'); }
function tapBag(sx, sy){ const o = p && bagPop(); if (!o) return false; const [x, y] = bagAt(); if (Math.hypot(sx - x, sy - y) > 56) return false; openBag(o); return true; }
function drawBag(){
  const o = bagPop(); if (!o) return; const [x, y] = bagAt();
  spriteAt(IMG.storybook_satchel, x, y, 92);
  ctx.save(); if (o.out) ctx.translate(p.x - camX + 46, p.y - camY - 112); else ctx.translate(x + 24, y - 18); ctx.scale(0.65, 0.65); drawTool('bell', 0, 0); ctx.restore();
  if (!o.out && o.wait > 360) { ctx.strokeStyle = '#ffcf1f'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, 52 + Math.sin(T * 0.2) * 7, 0, 7); ctx.stroke(); }
}
function tapPocket(sx, sy){
  if (tapBag(sx, sy)) return true;      // the bag at the top left: tap a picture to put that thing into the place it belongs to (when she is near it)
  if (!L.carry || !p) return false; const x0 = bonus.length ? 220 : 18, y0 = 98, grp = pocketGroups();
  for (let i = 0; i < grp.length; i++) if (Math.hypot(sx - (x0 + 78 + i * 56), sy - (y0 + 27)) < 34) { const st = cookStation(grp[i].it); if (st) { const k = pocket.findIndex(o => o.to === st.id && pocketKey(o) === pocketKey(grp[i].it)); if (k >= 0) { cookPut(st, k); return true; } } }
  return false; }
let pops = [], haz = [], gusts = [];      // round 14: things to tap, gentle obstacles, winds
let restDone = false, got = 0, meter = 0, fin = null, arrived = false, hintT = 0, maxX = 0, danceN = 0, said = {}, falls = 0, trail = false;

const MAXPARTY = 2;
function paradeFor(i){
  let a = [];
  LEVELS.forEach((lv, k) => { if (save.done[k]) lv.joins.forEach(j => { if (!a.includes(j)) a.push(j); }); });
  return a.filter(k => !(LEVELS[i].without || []).includes(k));
}
function startLevel(i, party, resume){
  (party || paradeFor(i)).filter(k => k === 'jumbo' || k === 'shoshi').forEach(k => {
    ['_happy', '_sad'].forEach(pose => { if (!IMG[k + pose]) load(k + pose, NEWART[k]); });
  });
  (LAZY[i] || []).splice(0).forEach(fn => fn());
  li = i; L = LEVELS[i]; T = 0; mode = 'play'; fx = null;
  if (L.gaps?.length) {
    if (!IMG.groundStream) load('groundStream', 'art/fairyqueen/stream.png');
    if (!IMG.groundRavine) load('groundRavine', 'art/storybook/ravine.webp');
  }
  useBg(...(L.name === 'party' ? ['party', 'party_fallback'] : [L.name]));
  p = { x: 140, y: G, vx: 0, vy: 0, face: 1, on: true, run: 0, dance: 0, move: 0, wings: 0, bubble: 0, squash: 1 };
  items = L.items.map(o => ({ ...o, got: false, bob: rand(0, 6) }));
  pocket = []; sts = (L.stations || []).map(o => ({ ...o, have: 0, done: false, t: 0, cd: 0, armed: 0 }));
  sts.forEach(st => { if (st.kind === 'riddle') { st.want = Math.random() < 0.5 ? 'red' : 'blue'; st.objs = [['apple', 'red'], ['ball', 'blue'], ['leaf', 'green']].sort(() => Math.random() - 0.5).map((o, i) => ({ k: o[0], col: o[1], x: st.x + (i - 1) * 250, wob: 0 })); } });
  const SH = { bowl: 'x_bowl', table: 'x_table', bilam: 'x_feed', mill: 'x_mill', bridge: 'x_bridge', horses: 'x_horses', grow: 'x_bed', feed: 'x_eat' };      // what to do with the things she carries (said once, when she comes near carrying them)
  sts.forEach(st => { if (!st.hint && SH[st.kind]) { st.hint = SH[st.kind]; st.carryHint = true; } if (st.kind === 'bounce') st.n = 0;
    if (st.carryHint) { const nm = st.kind === 'feed' ? { bunicorn_pink: 'x_eat_pink', bunicorn_blue: 'x_eat_blue' }[st.who] : st.kind === 'bilam' ? 'x_feed_bilam' : st.kind === 'table' && st.img === 'prop_farmtable' ? 'x_table_farm' : null; if (nm) st.hint = nm; } });      // Keeper 23 Nov: the hint names who or whose it is
  sts.forEach(st => { const k = st.kind;
    if (k === 'count') { st.n = 0; st.need = st.pts.length; st.wob = st.pts.map(() => 0); }
    else if (k === 'rain') { st.n = 0; st.drops = []; st.sp = 40; }
    else if (k === 'seek') { st.n = 0; st.need = st.pts.length; st.rev = st.pts.map(() => 0); }
    else if (k === 'simon') { st.seq = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 3); st.phase = 'wait'; st.k = 0; st.t2 = 0; st.lit = [0, 0, 0, 0]; st.on = [false, false, false, false]; st.stand = 0; st.ign = -2; st.prev = -1; st.idle = 0; st.shake = 0; }
    else if (k === 'wind') { st.run = 0; st.rt = 0; st.lock = 0; const y = layOf(st); st.vane = y.correct.map(() => 0); st.leg = 0; st.bx = y.route[0][0]; st.by = y.route[0][1]; st.idle = 0; st.sp = []; st.held = false; st.spin = 0; }
    else if (k === 'gates') { st.run = 0; st.rt = 0; st.lock = 0; const y = layOf(st); st.open = y.open.slice(); st.wet = y.segs.map(() => 0); st.pf = y.pools.map(() => 0); st.idle = 0; st.clock = 0; }
    else if (k === 'mirror') { st.run = 0; st.rt = 0; st.lock = 0; const y = layOf(st); st.ang = y.start.slice(); st.da = y.start.slice(); st.hit = 0; st.idle = 0; st.go = 0; st.placed = y.empty === undefined; }
    else if (k === 'rhythm') { st.active = false; st.clock = 0; st.hits = 0; st.fb = 0; st.r = st.r || 300; }
    else if (k === 'machine') { st.n = 0; st.phase = 'fill'; st.run = 0; st.dw = 0;      // round 10: the ingredients float next to the machine, she drags them in
      const th = st.th || [[-470, 130], [-330, 235], [-190, 140]]; st.tok = (st.tokens || ['sugar', 'chocbar', 'strawberry']).map((kind, i) => ({ kind, hx: st.x + th[i][0], hy: G - th[i][1], x: st.x + th[i][0], y: G - th[i][1], s: 'idle', t: 0, ph: i * 2 }));
      st.rc = st.recipes || null; st.seq = []; st.miss = 0; st.shelf = []; st.sel = null; st.demo = 0; st.res = null; st.fbk = null; } });      // Keeper 22 Nov: recipes = ordered ingredients, different orders give different candies
  drag = null;
  (L.logs || []).forEach(l => { l.n = 0; l.off = false; l.told = 0; }); sts.forEach(st => { st.wait = 0; st.fails = 0; st.miss = 0; st.said = 0; st.ht = 0; }); magicT = 0; moonMagic = false; secretsHere = (L.secrets || []).map((o, k) => ({ ...o, got: ((save.secrets || {})[i] || []).includes(k) }));
  pops = (L.pops || []).map(o => ({ ...o, used: false })); haz = (L.haz || []).map(o => ({ ...o, n: 0, off: false, hx: o.x })); gusts = (L.gusts || []).map(o => ({ ...o, dir: -1 }));
  stars = (L.stars || []).map(o => ({ ...o, y: G - 70, got: false, back: 0 }));
  bonus = (L.bonus || []).map(o => ({ ...o, got: false })); bonusN = 0;
  meets = (L.meets || []).map(o => ({ ...o, done: false, seen: false, hop: 0 }));
  plats = L.plats.map(o => ({ ...o, dx: 0 })); terr = L.terrain;
  L.cues.forEach(c => c.done = false);
  followers = (party || paradeFor(i).slice(-MAXPARTY)).map(k => ({ kind: k }));      // at most two friends walk with her (she picks them before the stage)
  setupFly();
  parts = []; hist = []; flowers = []; got = items.filter(o => o.opt).length; meter = 0; fin = null; arrived = false; hintT = 0; maxX = 0; said = {}; falls = 0; trail = false; camX = 0; camY = 0;
  L.friend.happy = false; L.friend.bloom = 0; L.friend.fly = 0;
  ['title', 'map', 'end', 'pick'].forEach(s => $(s).classList.add('hide'));
  restDone = false; myTune = null; act = null; lastStar = -9999; lastMk = ''; Voice.hush(); showButtons(); glow(null); startMusic(i);
  if (resume && L.rest && save.half[i]) resumeHalf();
}

/* ---------- helpers ---------- */
/* a terrain segment is flat (top) or a ramp (top at x0 = top, top at x1 = top1) */
const tAt = (g, x) => g.top1 === undefined ? g.top : g.top + (g.top1 - g.top) * clamp((x - g.x0) / (g.x1 - g.x0), 0, 1);
function groundAt(x){ let t = null; for (const g of terr) if (x > g.x0 - 8 && x < g.x1 + 8) { const h = tAt(g, x); if (t === null || h < t) t = h; } return t; }
function inGap(x){ return (L.gaps || []).find(g => x > g.x && x < g.x + g.w); }
function burst(x, y, n, cols, shape){ for (let i = 0; i < n; i++) parts.push({ x, y, vx: rand(-3, 3), vy: rand(-4.5, -0.5), life: 1, c: cols[i % cols.length], s: rand(5, 11), shape: shape || 'dot', g: 0.12 }); }
const starsOK = () => bonusN >= (L.need || 0);
const stationsOK = () => sts.every(s => s.done);
const MINI = { count: 1, rain: 1, seek: 1, simon: 1, rhythm: 1, machine: 1, wind: 1, gates: 1, mirror: 1 };
const PUZ = { wind: 1, gates: 1, mirror: 1 };      // stages 16-18: wind vanes, water gates, mirrors       // round 4: the new little games
const restOK = st => got === items.length && starsOK() && sts.every(s => s === st || s.done);      // everything else is finished (the last rhythm game ends the level)
function stPos(st){        // where the sparkle trail and the hints should point for a station
  if (st.kind === 'count') { const q = st.pts[Math.min(st.n, st.pts.length - 1)]; return { x: q[0], y: q[1] }; }
  if (st.kind === 'seek') { const o = st.pts.filter((x, i) => !st.rev[i]).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0]; return { x: o === undefined ? st.x : o, y: G - 60 }; }
  if (st.kind === 'rain') return { x: clamp(p.x, st.zone[0], st.zone[1]), y: G - 100 };
  return { x: st.kind === 'riddle' ? st.x - 300 : st.x, y: G - 60 };
}
const readyFr = () => got === items.length && starsOK() && sts.every(s => s.done || s.dance);     // only dance stations (the candles) are left: dancing at the friend lights them
const goalMet = () => got === items.length && starsOK() && stationsOK();       // to finish a level: all the things (and each one put to use) AND enough gold stars
function target(){ if (act && !act.done) return stPos(act);
  const it = items.find(o => !o.got && !o.hidden && !o.opt);
  { const rd = sts.find(s => s.ready && !s.done); if (rd) return { x: rd.x, y: G - 60 }; }
  if (pocket.length) { const st = sts.find(s => s.id === pocket[0].to); if (st) return { x: st.x, y: G - 60 }; }
  if (it) return { x: it.x, y: it.y };
  { const st = sts.find(s => !s.done && !s.auto && !s.dance); if (st && got >= items.length - items.filter(o => o.hidden).length) return stPos(st); }
  { const dz = sts.find(s => !s.done && s.dance); if (dz && starsOK() && got === items.length && sts.every(z => z === dz || z.done || z.dance)) return { x: dz.x, y: G - 60 }; }
  if (!starsOK()) { const b = bonus.filter(o => !o.got).sort((a, c) => Math.abs(a.x - p.x) - Math.abs(c.x - p.x))[0]; if (b) return { x: b.x, y: b.y }; }
  return { x: L.friend.x, y: G - 60 }; }
/* Keeper 23 Nov (owner correction 3 and 2): ONE active mission at a time. missionNow() says which one it is and what the voice may say about it.
   - a station she is busy with ("act") owns the voice until it is done or she walks away from it;
   - otherwise: the oven that is ready, the things to find, the stars, the next station, the friend;
   - go-to directions name the real destination (GO, one line per character). */
const GO = { bird: 'go_bird', pitzi: 'go_pitzi', tree: 'go_tree', koko: 'go_koko', armon: 'go_farm', rhino: 'go_rhino', riddletree: 'go_riddletree', princess1: 'go_princesses', sheba: 'go_sheba', moon: 'go_moon', bouncy: 'go_bouncy', bunicorn_mint: 'go_bunicorn_mint', jumbo: 'go_jumbo', shoshi: 'go_shoshi' };
const goLine = () => GO[L.friend.kind] || 'ins_24';
let act = null, lastStar = -9999;
const starBusy = () => T - lastStar < 240;      // she just picked up a star: bubbles, lanterns and the rest wait their turn
const stElig = st => !st.done && !st.auto && !st.dance && (st.hint || st.kind === 'riddle') && (!st.carryHint || pocket.some(o => o.to === st.id)) && !(st.kind === 'rhythm' && st.finish && !restOK(st));
const stTrig = st => st.kind === 'riddle' ? Math.abs(p.x - st.x) < 800 && got >= items.length : st.kind === 'simon' ? Math.abs(p.x - st.x) < 560 : st.kind === 'rain' ? p.x > st.zone[0] - 300 && p.x < st.zone[1] + 300 : Math.abs(p.x - stPos(st).x) < (st.near || 520);
function missionNow(){
  if (act && !act.done) return { key: 'st:' + act.id, ins: act.kind === 'riddle' ? (act.asked ? (act.want === 'red' ? 'ins_21' : 'ins_22') : null) : act.hint };
  { const rd = sts.find(s => s.auto && s.ready && !s.done); if (rd) return { key: 'st:' + rd.id, ins: 'x_oven_tap' }; }
  if (got < items.length) { const nx = items.find(o => !o.got && !o.hidden && !o.opt); if (nx) return { key: 'items', ins: nx.say !== undefined ? nx.say : L.noIns ? null : L.ins }; if (!L.hintStations) return { key: 'wait', ins: null }; }
  if (!starsOK()) return { key: 'stars', ins: 'ins_10' };
  if (!stationsOK() || got < items.length) { const s = sts.find(o => !o.done && o.hint && (o.kind !== 'rhythm' || !o.finish || restOK(o)) && (!o.dance || sts.every(z => z === o || z.done || z.dance))); return s ? { key: 'st:' + s.id, ins: s.hint } : { key: 'wait', ins: null }; }
  if (Math.abs(p.x - L.friend.x) > 190) return { key: 'friend', ins: goLine() };
  return { key: 'friend', ins: L.auto ? null : 'ins_06' };
}
const curIns = () => missionNow().ins;
Voice.cmf = () => (mode === 'play' && L && p) ? missionNow().key : null;
let nextHint = 480, lastMk = '';
function progress(){ hintT = 0; nextHint = 480; trail = false; }
/* round 11: stages are twice as long, with a flag halfway. Reaching it saves her place (what she has gathered); coming back to the stage starts her at the flag. Finishing the stage clears it. */
function reachRest(){
  restDone = true; const rx = L.rest.x;
  save.half[li] = { it: items.map((o, k) => o.got && o.x < rx ? k : -1).filter(k => k >= 0), bn: bonusN }; persist();
  sfx.win(); burst(rx, G - 150, 36, RB, 'star'); burst(rx, G - 60, 16, RB, 'dot'); progress(); (L.rest.say || []).forEach(id => Voice.say(id));
}
function resumeHalf(){
  const h = save.half[li], rx = L.rest.x;
  (h.it || []).forEach(k => { const it = items[k]; if (it && !it.got) { it.got = true; if (!it.opt) got++; const dst = it.to && sts.find(o => o.id === it.to); if (dst && dst.x >= rx) pocket.push(it); } });
  bonus.forEach(b => { if (b.x < rx) b.got = true; }); bonusN = h.bn || 0;
  sts.forEach(st => { if (st.x < rx) st.done = true; }); pops.forEach(o => { if (o.x < rx) { o.used = true; addPlats(o); } }); gusts.forEach(g => { if (g.x < rx) g.dir = 1; }); haz.forEach(h => { if (h.x < rx) h.off = true; }); meets.forEach(m => { if (m.x < rx) m.done = true; }); L.cues.forEach(c => { if (c.x < rx) c.done = true; });
  p.x = rx + 40; maxX = p.x; restDone = true; camX = clamp(p.x - VW * 0.36, 0, Math.max(0, L.len - VW)); Voice.say('pr_05');
}

function pickup(it){
  it.got = true; if (!it.opt) got++; progress(); sfx.pick();
  burst(it.x, it.y, 12, RB, 'star');
  if (it.to) pocket.push(it);
  if (it.opt) { Voice.say('x_extra_got'); return; }      // optional extras never count toward the goal
  if (got <= 10) Voice.say('num_' + (got < 10 ? '0' : '') + got);
  if (L.collect === 'candy') Voice.say('x_candy_got');      // round 9: "sweet!" for each candy instead of the colour word
  else if (it.col && COL[it.col]) Voice.say(COL[it.col][1]);
  if (got === items.length) { Voice.say('pr_12'); if (!starsOK()) Voice.say('ins_10', 'stars'); else if (stationsOK()) Voice.say(goLine(), 'friend'); }
  else if (items.length - got === 1) Voice.say('ins_25');
  else praise();
}
/* a station has everything it needs */
function complete(st){
  st.done = true; st.t = 0; progress(); sfx.win && st.kind !== 'plate' ? sfx.star() : sfx.pick(); burst(st.x, G - 120, st.kind === 'plate' ? 10 : 26, RB, 'star');
  if (!st.finish) (st.say || []).forEach(id => Voice.say(id));
  if (st.spawn) items.filter(o => o.hid === st.spawn).forEach(it => { it.hidden = false; it.x = st.x + 10 + (it.dx || 0); it.y = G - 90 - (it.dy || 0); if (st.tea) it.col = st.tea;
    if (it.to && p.x > it.x + 24 && pocketRoom(it)) { it.x = p.x; it.y = p.y - 62; }      // Keeper 22 Nov: she already walked on (teapot 85 px, loaf 256 px behind): the product appears with her and goes straight into the pocket
    burst(it.x, it.y, 20, ['#ffe14d', '#fff'], 'star'); });
  if (st.kind === 'bowl') { const ov = sts.find(s => s.id === (st.arms || 'oven')); if (ov) { ov.ready = true; ov.rdy = 0; ov.rmind = 0; ov.bakeSay = st.ovenSay || 'x_oven'; }
    if (st.card && ov) { const ok = (st.seq || []).every((k, j) => k === st.card.seq[j]);      // order on the card -> challah; any other order -> a loaf
      if (!ok) { ov.spawn = ov.altSpawn; ov.bakeSay = 'x_oven'; const sw = items.find(o => o.hid === ov.spawn0 && !o.got); if (sw) { sw.got = true; got++; const tb = sts.find(o => o.id === sw.to); if (tb) tb.wish = 'loaf'; } Voice.say('x_bread_other'); } }
    if (st.opts) { for (let k = pocket.length - 1; k >= 0; k--) if (pocket[k].to === st.id && st.opts.includes(pocket[k].kind)) pocket.splice(k, 1);      // d2: eggs and honey left in the bag are put away; with both in, the oven bakes a challah instead of a loaf
      if (ov && (st.extra || 0) >= st.opts.length) { ov.spawn = st.altSpawn; ov.bakeSay = 'x_oven'; const sw = items.find(o => o.hid === ov.spawn0 && !o.got); if (sw) { sw.got = true; got++; } const tb = sts.find(o => o.id === st.tab); if (tb) tb.wish = 'challah'; } }
    Voice.say('x_oven_tap'); }
  if (st.kind === 'riddle') st.objs.forEach(o => burst(o.x, G - 70, 8, RB, 'star'));
  if (st.finish) { finish(); return; }
  if (got === items.length && starsOK() && stationsOK() && !sts.some(o => o.finish)) Voice.say(goLine(), 'friend');
}
function finish(){
  fin = { t: 0 }; L.friend.happy = true; progress(); glow(null); sfx.win();
  Voice.q.length = 0; L.finSay.forEach(id => Voice.say(id));
  L.joins.forEach(k => { if (followers.length < MAXPARTY && !followers.find(f => f.kind === k) && k !== L.friend.kind) followers.push({ kind: k, enter: 0 }); });
  burst(L.friend.x, G - 120, 40, RB, 'star');
}
/* a short meeting with a friend on the way (stages 1-3): the friend asks for a dance or a jump, then hops and a little arc of stars appears */
function meetDone(m){
  m.done = true; m.hop = 50; progress(); sfx.star(); burst(m.x, G - 150, 22, RB, 'star'); glow(null);
  Voice.say(m.do === 'dance' ? 'pr_07' : 'pr_09'); Voice.say('fr_03');
  const y0 = G - 150; for (let i = 0; i < 5; i++) { const k = i / 4; bonus.push({ x: Math.round(m.x - 130 + 260 * k), y: Math.round(y0 - Math.sin(k * Math.PI) * 60), got: false }); }
}
function meetPress(what){ const m = meets.find(o => !o.done && o.do === what && Math.abs(p.x - o.x) < (what === 'dance' ? 260 : 300)); if (m) { meetDone(m); return true; } return false; }
function endLevel(){ if (L.finale && !fx) { startFinale(); return; } finishLevel(); }
function finishLevel(){
  save.done[li] = true; delete save.half[li]; persist(); mode = 'end'; showButtons(); glow(null);
  $('sticker').innerHTML = '<img alt="" src="art/ui/sticker_' + L.sticker + '.png" onerror="this.onerror=null;this.src=\'art/ui/sticker_8.png\'">'; $('end').classList.remove('hide');
  $('sticker').style.animation = 'none'; void $('sticker').offsetWidth; $('sticker').style.animation = '';
  if (followers.length + 1 >= 4) Voice.sayIfFree('pr_19');
}

/* ---------- the little games (round 4): count, rain, seek, simon, rhythm ---------- */
const NUMV = n => 'num_' + (n < 10 ? '0' : '') + n;
const SIMON_TONE = [392, 523, 659, 784];
const lanternX = (st, i) => st.x + (i - 1.5) * 150;
let myTune = null;      // part 4b-1: the three notes she chose on the free-play lanterns (the stage 10 moon dance plays them)
/* one lantern is played (stood on for 12 frames, or tapped) */
function simonHit(st, c){
  st.idle = 0;
  if (st.free) { st.lit[c] = 40; tone(SIMON_TONE[c], 0.4, 'triangle', 0.14); burst(lanternX(st, c), G - 130, 10, RB, 'star'); st.tune.push(c); st.k = st.tune.length; progress();
    if (st.tune.length >= 3) { st.phase = 'echo'; st.t2 = 0; myTune = st.tune.slice(); Voice.say('x_tune_back'); } return; }
  if (c === st.seq[st.k]) { st.on[c] = true; st.lit[c] = 40; tone(SIMON_TONE[c], 0.4, 'triangle', 0.14); burst(lanternX(st, c), G - 130, 10, RB, 'star'); st.k++; progress();
    if (st.k >= 3) { st.on = [true, true, true, true]; st.phase = 'done'; complete(st); } else if (st.k === 2) Voice.say('pr_04'); }
  else { st.miss = (st.miss || 0) + 1; st.shake = 40; sfx.boing(); Voice.say('pr_11'); st.phase = 'show'; st.t2 = 0; st.k = 0; st.on = [false, false, false, false]; }
}
function miniUpdate(st, dt){
  const cx = p.x, cy = p.y - 62, k = st.kind;
  if (PUZ[k]) { puzzleUpdate(st, dt); return; }
  if (k === 'count') {       // numbered bubbles, pop them 1, 2, 3 ...
    st.wob = st.wob.map(w => Math.max(0, w - dt));
    const nq = st.pts[st.n];      // round 9: you TAP the bubbles; waiting right next to the next one for 3 seconds also pops it
    if (nq && Math.hypot(nq[0] - cx, nq[1] - cy) < 66) { st.dw = (st.dw || 0) + dt; if (st.dw > 90 && !st.tapped) { st.tapped = 1; Voice.say('x_tap', 'st:' + st.id); } if (st.dw > 180) popCount(st); } else st.dw = 0; }
  else if (k === 'rain') {      // falling stars: stand under them
    const z = st.zone;
    if (p.x > z[0] && p.x < z[1]) { st.sp += dt; if (st.sp >= 55) { st.sp = 0; st.drops.push({ x: clamp(p.x + rand(-200, 420), z[0], z[1]), y: camY - 40, vy: rand(2.8, 3.6), w: rand(0, 6) }); } }
    st.drops.forEach(d => { d.y += d.vy * dt; d.x += Math.sin(T * 0.05 + d.w) * 0.4 * dt;
      if (!d.dead && Math.hypot(d.x - cx, d.y - cy) < 66) { d.dead = true; st.n++; sfx.star(); burst(d.x, d.y, 10, ['#ffe14d', '#fff'], 'star'); progress(); if (st.n <= 10) Voice.say(NUMV(st.n)); if (st.n >= st.need) complete(st); } });
    st.drops = st.drops.filter(d => !d.dead && d.y < G + 40); }
  else if (k === 'seek') {      // touch the hay (or the sand) to see what hides in it
    st.dw = st.dw || {};         // round 9: you TAP the bush (hay, sand); standing next to it for 3 seconds also opens it
    st.pts.forEach((x, i) => { if (st.rev[i]) return; if (p.on && p.y >= G - 40 && Math.abs(p.x - x) < 70) { st.dw[i] = (st.dw[i] || 0) + dt; if (st.dw[i] > 90 && !st.tapped) { st.tapped = 1; Voice.say('x_tap', 'st:' + st.id); } if (st.dw[i] > 180) revealSeek(st, i); } else st.dw[i] = 0; }); }
  else if (k === 'simon') {     // four lanterns light up in a pattern of three; stand on them (or TAP them) in the same order. Part 4b-1 (23 Nov): taps count too; st.free = "play any three, in any order" and the tune is played back
    const cur = p.on && p.y >= G - 8 ? [0, 1, 2, 3].find(i => Math.abs(p.x - lanternX(st, i)) < 55) : undefined, c = cur === undefined ? -1 : cur;
    st.lit = st.lit.map(v => Math.max(0, v - dt)); st.shake = Math.max(0, st.shake - dt);
    if (st.phase === 'wait') { if (Math.abs(p.x - st.x) < 560 && act === st) {
        if (st.free) { st.phase = 'input'; st.k = 0; st.tune = []; st.stand = 0; st.idle = 0; st.ign = c; st.prev = c; Voice.say('x_my_tune', 'st:' + st.id); }      // free play: no pattern to watch, she plays
        else { st.phase = 'show'; st.t2 = 0; Voice.say('x_simon', 'st:' + st.id); } } return; }
    if (st.phase === 'echo') { st.t2 += dt;      // free play: her three notes come back, lantern by lantern, and then the station is done
      for (let j = 0; j < 3; j++) { const t0 = 50 + j * 45; if (st.t2 >= t0 && st.t2 - dt < t0) { const q = st.tune[j]; st.lit[q] = 40; tone(SIMON_TONE[q], 0.4, 'triangle', 0.14); burst(lanternX(st, q), G - 130, 8, RB, 'star'); } }
      if (st.t2 > 50 + 3 * 45 + 25) { st.on = [true, true, true, true]; st.phase = 'done'; complete(st); } return; }
    if (st.phase === 'show') { st.t2 += dt;
      for (let j = 0; j < 3; j++) { const t0 = 170 + j * 85; if (st.t2 >= t0 && st.t2 - dt < t0) { st.lit[st.seq[j]] = 55; tone(SIMON_TONE[st.seq[j]], 0.4, 'triangle', 0.14); } }
      if (st.t2 > 170 + 3 * 85 + 30) { st.phase = 'input'; st.k = 0; st.stand = 0; st.idle = 0; st.ign = c === st.seq[0] ? -2 : c; st.prev = c;      /* Keeper 22 Nov: standing already on the RIGHT first lantern counts (before it was ignored until she stepped off and on); a wrong one is still ignored so the show does not loop */ st.on = [false, false, false, false]; Voice.say('x_now', 'st:' + st.id); }
      return; }
    st.idle += dt;
    if (c !== st.prev) { st.prev = c; st.stand = 0; if (c !== st.ign) st.ign = -2; }
    if (c >= 0 && c !== st.ign && Math.abs(p.vx) < 0.5) st.stand += dt; else st.stand = 0;
    if (st.idle > 1500) { if (st.free) { st.idle = 0; Voice.say('x_my_tune', 'st:' + st.id); return; }
      st.phase = 'show'; st.t2 = 0; st.on = [false, false, false, false]; Voice.say('x_simon', 'st:' + st.id); return; }       // nobody tried for a long time: show it again (free play: say it again)
    if (st.idle > 540 && !st.tapSaid && !st.free) { st.tapSaid = 1; Voice.say('x_tap', 'st:' + st.id); }      // a gentle "tap!" if she only stands about
    if (st.stand >= 12) { st.stand = 0; st.ign = c; simonHit(st, c); } }
  else if (k === 'machine') {
    const h = hopperOf(st), busy = st.tok.some(t => t.s === 'in' || t.s === 'held');
    st.tok.forEach(t => { t.ph += 0.05 * dt;
      if (t.s === 'idle') { t.x = t.hx; t.y = t.hy + Math.sin(t.ph) * 8; }
      else if (t.s === 'back') { t.x += (t.hx - t.x) * 0.2 * dt; t.y += (t.hy - t.y) * 0.2 * dt; if (Math.hypot(t.hx - t.x, t.hy - t.y) < 6) t.s = 'idle'; }
      else if (t.s === 'in') { t.t += dt; const q = Math.min(1, t.t / 22); t.x = t.x0 + (h.x - t.x0) * q; t.y = t.y0 + (h.y - t.y0) * q - Math.sin(q * Math.PI) * 90;
        if (q >= 1) { t.s = 'gone'; st.n++; sfx.pick(); burst(h.x, h.y, 14, ['#ffd84d', '#ff8fc7', '#7fc4ff'], 'star'); progress(); if (st.rc) recipeAdd(st, t); else if (st.n < st.need) Voice.say(NUMV(st.n)); else { st.phase = 'run'; st.run = 0; sfx.win(); } } } });
    if (st.rc) recipeTick(st, dt);
    const idle = st.rc ? recipeNeed(st) : st.tok.find(t => t.s === 'idle');
    if (st.phase === 'fill' && idle && !busy && p.on && Math.abs(p.x - st.x) < 260) { st.dw += dt; if (st.dw > (st.rc ? 480 : 180)) { st.dw = 0; sendTok(st, idle); } } else if (!busy) st.dw = 0;
    if (st.phase === 'run') { const r0 = st.run; st.run += dt; if (Math.floor(r0 / 18) !== Math.floor(st.run / 18)) { tone(300 + (Math.floor(st.run / 18) % 4) * 90, 0.12, 'triangle', 0.1); burst(st.x + 120, G - 110, 3, ['#ffd84d', '#ff8fc7', '#7fc4ff'], 'dot'); }
      if (st.run > 110) { st.phase = 'done'; burst(st.x + 130, G - 130, 34, ['#ffd84d', '#ff8fc7', '#7fc4ff', '#fff'], 'star'); complete(st); } } }
  else if (k === 'rhythm') {     // dance on the beat: a ring shrinks to the target, press Dance when it closes
    st.fb = Math.max(0, st.fb - dt);
    if (st.active && Math.abs(p.x - st.x) < st.r) { const c0 = st.clock; st.clock += dt; if (Math.floor(c0 / 64) !== Math.floor(st.clock / 64)) { if (st.tuneBeat && myTune) tone(SIMON_TONE[myTune[Math.floor(st.clock / 64) % 3]], 0.2, 'triangle', 0.12); else tone(440, 0.07, 'sine', 0.07); } } }
}
/* round 10: press and drag an ingredient into the candy machine (Candy Land). A token let go near the hopper flies in; let go anywhere else it floats back. Standing next to the machine for 3 s also sends the next one in (never stuck). */
let drag = null;
const hopperOf = st => ({ x: st.x, y: G - 330 });
function sendTok(st, t){ t.s = 'in'; t.t = 0; t.x0 = t.x; t.y0 = t.y; if (st.sel === t) st.sel = null; sfx.pop(); }
/* ---- Keeper 22 Nov: the shared RECIPE interaction (candy machines). A picture card shows the target candy and its ingredients in order. She drags an ingredient into the hopper, or taps it and then taps the machine
   (tapping a selected ingredient again also sends it). The right order makes the target candy (the station completes). Another valid order makes a DIFFERENT candy that is shown on the shelf (an intended alternate, no penalty).
   Anything else makes a harmless fizzy mix. Ingredients always come back, nothing is lost, nothing can fail. After two off-target tries the next right ingredient glows; standing by the machine 3 s still sends the next right one. ---- */
function recipeNeed(st){ const k = st.rc.target[st.seq.length]; return st.tok.find(t => t.s === 'idle' && t.kind === k) || null; }
function recipeAdd(st, t){
  const rc = st.rc; st.seq.push(t.kind); const i = st.seq.length - 1, on = st.seq.every((k, j) => k === rc.target[j]);
  st.fbk = { i, ok: on, t: 70 }; if (on) tone(520 + i * 130, 0.25, 'triangle', 0.14); else { tone(250, 0.22, 'sine', 0.08); sfx.boing(); }
  if (st.seq.length < rc.target.length) return;
  const alt = rc.alts.find(a => a.seq.every((k, j) => k === st.seq[j]));
  if (on) { st.phase = 'run'; st.run = 0; sfx.win(); Voice.say('x_rc_ok'); }
  else { st.phase = 'alt'; st.run = 0; st.res = alt || null; st.miss++; }
}
function recipeReset(st){ const h = hopperOf(st); st.tok.forEach(t => { t.s = 'back'; t.x = h.x; t.y = h.y; }); st.seq = []; st.n = 0; st.sel = null; st.phase = 'fill'; st.fbk = null; }
function recipeTick(st, dt){
  if (!st.told && st.phase === 'fill' && p && Math.abs(p.x - st.x) < 650 && (!act || act === st)) { st.told = 1; Voice.say('x_rc_target', 'st:' + st.id); }
  if (st.fbk) { st.fbk.t -= dt; if (st.fbk.t <= 0) st.fbk = null; }
  if (st.demo > 0) { st.demo += dt; if (st.demo > st.rc.target.length * 50 + 40) st.demo = 0; }
  if (st.phase === 'alt') { const r0 = st.run; st.run += dt; if (Math.floor(r0 / 16) !== Math.floor(st.run / 16)) { tone(280 + (Math.floor(st.run / 16) % 4) * 70, 0.1, 'triangle', 0.08); burst(st.x + 100, G - 120, 3, ['#ffd84d', '#ff8fc7', '#7fc4ff'], 'dot'); }
    if (st.run > 72) { const a = st.res;
      if (a) { st.shelf.push({ kind: a.out, col: a.col || null, x: st.x + 150 + (st.shelf.length % 3) * 52, y: G - 80 - Math.floor(st.shelf.length / 3) * 54 }); burst(st.x + 130, G - 110, 22, ['#ffd84d', '#ff8fc7', '#7fc4ff', '#fff'], 'star'); sfx.star(); Voice.say('x_rc_alt'); }
      else { burst(st.x + 120, G - 120, 14, ['#c8a2ff', '#9be7b0', '#fff'], 'dot'); sfx.boing(); Voice.say('x_rc_mix'); }
      recipeReset(st); if (st.miss >= 2 && !st.helped) { st.helped = 1; Voice.say('x_rc_help'); } } } }
function recipeDraw(st){
  const rc = st.rc, x = st.x, y = G - 478, n = rc.target.length, w = 150 + n * 100;
  ctx.save(); rr(x - w / 2, y - 54, w, 108, 32, 'rgba(255,255,255,.9)'); rr(x - w / 2 + 6, y - 48, w - 12, 96, 27, 'rgba(255,214,236,.55)');
  ctx.save(); ctx.translate(x - w / 2 + 62, y); ctx.scale(1.05, 1.05); drawItem(rc.pic[0], 0, 0, rc.pic[1] || null, 0); ctx.restore();
  ctx.strokeStyle = '#b0409a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w / 2 + 112, y - 9); ctx.lineTo(x - w / 2 + 132, y - 9); ctx.moveTo(x - w / 2 + 112, y + 9); ctx.lineTo(x - w / 2 + 132, y + 9); ctx.stroke();      // the = sign
  for (let i = 0; i < n; i++) { const sx = x - w / 2 + 190 + i * 100, done = i < st.seq.length, ok = done && st.seq.slice(0, i + 1).every((k, j) => k === rc.target[j]);
    if (i === st.seq.length && st.phase === 'fill') circ(sx, y, 44 + Math.sin(T * 0.2) * 4, 'rgba(255,240,120,.8)');
    ctx.save(); ctx.translate(sx, y); ctx.scale(0.95, 0.95); drawItem(rc.target[i], 0, 0, null, T * 0.04); ctx.restore();
    if (done) { if (ok) tick(sx + 28, y + 26); else circ(sx + 28, y + 26, 13, '#ffb347'); }
    if (i < n - 1) { ctx.strokeStyle = '#b0409a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sx + 46, y); ctx.lineTo(sx + 58, y); ctx.moveTo(sx + 52, y - 7); ctx.lineTo(sx + 58, y); ctx.lineTo(sx + 52, y + 7); ctx.stroke(); } }
  ctx.restore();
  if (st.phase === 'fill' && st.sel) { const t = st.sel, h = hopperOf(st); ctx.strokeStyle = 'rgba(255,255,160,.95)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(t.x, t.y, 64 + Math.sin(T * 0.3) * 5, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(h.x, h.y, 74 + Math.sin(T * 0.3) * 8, 0, 7); ctx.stroke(); }
  else if (st.phase === 'fill' && st.miss >= 2) { const t = recipeNeed(st); if (t) { ctx.strokeStyle = 'rgba(255,240,120,.9)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(t.x, t.y, 62 + Math.sin(T * 0.25) * 6, 0, 7); ctx.stroke(); } }
  if (st.demo > 0) { const h = hopperOf(st), s = Math.floor(st.demo / 50); for (let i = 0; i <= Math.min(s, n - 1); i++) { const t = st.tok.find(o => o.kind === rc.target[i]); if (!t) continue; const q = i < s ? 1 : Math.min(1, (st.demo - i * 50) / 36); ctx.save(); ctx.globalAlpha = i < s ? 0.28 : 0.85; ctx.translate(t.hx + (h.x - t.hx) * q, t.hy + (h.y - t.hy) * q - Math.sin(q * Math.PI) * 80); drawItem(t.kind, 0, 0, null, 0); ctx.restore(); } }
  st.shelf.forEach(o => { ctx.save(); ctx.translate(o.x, o.y); ctx.scale(0.8, 0.8); drawItem(o.kind, 0, 0, o.col, 0); ctx.restore(); });
  if (st.phase === 'alt') { const m = st.res ? ['#ffd84d', '#ff8fc7'] : ['#c8a2ff', '#9be7b0']; for (let i = 0; i < 4; i++) circ(x + 110 + i * 22, G - 150 - ((T * 1.8 + i * 20) % 70), 9, m[i % 2]); }
}
function dragStart(w){
  for (const st of sts) { if (st.kind !== 'machine' || st.done || st.phase !== 'fill') continue;
    for (const t of st.tok) if ((t.s === 'idle' || t.s === 'back') && Math.hypot(t.x - w.x, t.y - w.y) < 100) { t.s = 'held'; t.x = w.x; t.y = w.y; drag = { st, t }; sfx.pop(); if (!said.drag) { said.drag = 1; } drag.sx = w.x; drag.sy = w.y; drag.moved = false; return true; } }
  return false;
}
function dragMove(w){ if (drag) { if (Math.hypot(w.x - drag.sx, w.y - drag.sy) > 36) drag.moved = true; drag.t.x = w.x; drag.t.y = w.y; } }
function dragEnd(){
  if (!drag) return; const { st, t, moved } = drag; drag = null; const h = hopperOf(st);
  if (st.rc && !moved) { if (st.sel === t) { sendTok(st, t); } else { st.sel = t; t.s = 'back'; sfx.pop(); } return; }      // a tap, not a drag: select it (tap it again or tap the machine to send it)
  if (Math.hypot(t.x - h.x, t.y - h.y) < 180) sendTok(st, t); else { t.s = 'back'; sfx.boing(); if (st.cd <= 0) { st.cd = 480; Voice.say('x_machine', 'st:' + st.id); } }
}
function bounceCount(st){ st.n = (st.n || 0) + 1; progress(); burst(st.x, G - 200, 10, RB, 'star'); if (st.n <= 10) Voice.say(NUMV(st.n)); if (st.n >= st.need) { burst(st.x, G - 260, 40, RB, 'star'); complete(st); } }
function popCount(st){ const q = st.pts[st.n]; st.n++; st.dw = 0; sfx.pop(); burst(q[0], q[1], 14, RB, 'star'); progress(); Voice.say(NUMV(st.n)); if (st.n >= st.pts.length) complete(st); }
function revealSeek(st, i){ const x = st.pts[i]; st.rev[i] = 1; st.n++; sfx.pick(); burst(x, G - 80, 14, st.what === 'gem' ? ['#7fd8ff', '#ff9fd0', '#fff'] : ['#ffe14d', '#fff'], 'star'); progress();
  Voice.say(st.n === 1 ? (st.what === 'peek' ? 'pr_13' : st.what === 'gem' ? 'x_gem' : 'x_chick') : NUMV(st.n)); if (st.n >= st.need) complete(st); }
/* a tap or click on the picture (world position w): the numbered bubbles and the hiding places react to it. Returns true if the tap was used. */
function tapWorld(w){
  if (worldTap(w)) return true;
  for (const st of sts) { if (st.done) continue;
    if (PUZ[st.kind] && Math.abs(p.x - st.x) < 900 && puzzleTap(st, w)) return true;
    if (st.stirring > 0 && Math.abs(w.x - st.x) < 170 && w.y > G - 340 && w.y < G + 40 && Math.abs(p.x - st.x) < 800) { stirTap(st); return true; }
    if (COOK_PUT[st.kind] && Math.abs(w.x - st.x) < 160 && w.y > G - 340 && w.y < G + 40 && Math.abs(p.x - st.x) < 800) { const i = putFirst(st); if (i >= 0) { cookPut(st, i); return true; } }
    else if (st.kind === 'oven' && st.ready && Math.abs(w.x - st.x) < 170 && w.y > G - 360 && w.y < G + 40 && Math.abs(p.x - st.x) < 900) { bake(st); return true; }
    if (st.kind === 'simon' && st.phase === 'input' && Math.abs(p.x - st.x) < 800 && w.y > G - 300 && w.y < G + 30) {      // part 4b-1: tap a lantern = play it (the window is twice as wide as standing on it)
      let bi = -1, bd = 98; for (let i = 0; i < 4; i++) { const d = Math.abs(w.x - lanternX(st, i)); if (d < bd) { bd = d; bi = i; } }
      if (bi >= 0) { st.stand = 0; if (p.on && Math.abs(p.x - lanternX(st, bi)) < 55) st.ign = bi; simonHit(st, bi); return true; } }
    if (st.kind === 'count') { for (let i = st.n; i < st.pts.length; i++) { const q = st.pts[i]; if (Math.hypot(q[0] - w.x, q[1] - w.y) < 84) {
        if (i === st.n) popCount(st); else { st.wob[i] = 50; sfx.boing(); if (st.cd <= 0) { st.cd = 420; Voice.say('x_count', 'st:' + st.id); } } return true; } } }
    else if (st.kind === 'seek') { for (let i = 0; i < st.pts.length; i++) if (!st.rev[i] && Math.abs(w.x - st.pts[i]) < 125 && w.y > G - 300 && w.y < G + 30) { revealSeek(st, i); return true; } }
    else if (st.kind === 'machine' && st.rc && st.phase === 'fill') {
      const cw = 150 + st.rc.target.length * 100; if (Math.abs(w.x - st.x) < cw / 2 && Math.abs(w.y - (G - 478)) < 66 && st.demo <= 0) { st.demo = 1; sfx.pop(); return true; }      // tap the picture card: a ghost shows the order (it does not play the turn)
      if (st.sel && Math.abs(w.x - st.x) < 210 && w.y > G - 450 && w.y < G + 20) { sendTok(st, st.sel); return true; } } }
  return false;
}
/* ---------- 1 Dec 2026 (Keeper): stages 16-18, three tap puzzles (private candidate). Coordinates are relative to the station: x = st.x + dx, y = G + dy ---------- */
const DIRS = [[-1, 0], [0, -1], [1, 0], [0, 1]];       // wind: left, up, right, down
const WP = [[-380, -140], [-380, -440], [100, -440], [100, -150]];       // the cloud boat's route: start, turn, turn, harbour
const WV = [[-260, -200], [-160, -330], [240, -330]];       // where the three vanes stand (on little clouds)
const WCORR = [1, 2, 3];       // up, then right, then down
const GN = { S: [-430, -200], A: [-170, -200], B: [-170, -90], PT: [260, -200], PB: [260, -90], P: [320, -145] };
const GSEG = [['S', 'A'], ['A', 'PT'], ['A', 'B'], ['B', 'PB']];       // gate 1 feeds A; gate 2 goes straight to the pool; gates 3 and 4 go round the bottom
const MS = [-410, -380], MM = [[-170, -380], [-170, -170], [260, -170]], MG = [260, -440], MCORR = [1, 1, 3];       // mirrors: sun, the three mirrors, the garden gate
const LAY = { wind: { route: WP, vanes: WV, correct: WCORR }, gates: { nodes: Object.assign({ D: [-170, -340] }, GN), segs: GSEG.concat([['A', 'D']]), leak: 4, pools: [{ at: GN.P, segs: [1, 3] }], open: [false, false, true, false, true] }, mirror: { sun: MS, mirrors: MM, target: MG, correct: MCORR, start: [3, 0, 0] } };
function layOf(st){ return st.full || (st.full = Object.assign({}, LAY[st.kind], st.lay || {})); }      // a station without its own layout is exactly the 1 Dec puzzle
const FOUNT = 260, FOUNT_DOWN = 160;       // the fountain on one gate: up, then down (the gate can be tapped only while it is down)
const fountUp = st => helpLevel(st) < 2 && st.clock % FOUNT >= FOUNT_DOWN;      // after two misses the jet stays down
const gateMid = (y, i) => { const a = y.nodes[y.segs[i][0]], b = y.nodes[y.segs[i][1]]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
const parentSeg = (y, i) => y.segs.findIndex(q => q[1] === y.segs[i][0]);
const GOBTN = [-492, -60];      // the big "go" button: nothing moves until she presses it, so tapping around at random does not solve a puzzle
function puzzleFail(st){ const y = layOf(st); st.run = 0; st.fails = (st.fails || 0) + 1; st.lock = 180; st.hit = 0; sfx.boing(); burst(st.x + GOBTN[0], G + GOBTN[1], 16, ['#c8c8d8', '#fff'], 'dot'); Voice.say('r14_again');
  if (st.kind === 'wind') { st.leg = 0; st.held = false; st.bx = y.route[0][0]; st.by = y.route[0][1]; }
  if (st.kind === 'gates') { st.wet = st.wet.map(() => 0); st.pf = st.pf.map(() => 0); } }
function puzzleUpdate(st, dt){
  const k = st.kind, y = layOf(st); if (Math.abs(p.x - st.x) < 900) st.idle += dt;
  if (st.lock > 0) st.lock -= dt;
  helpPuzzle(st, dt);
  if (st.run) st.rt += dt;
  if (st.idle > 360) { st.idle = 0; Voice.say(st.hint, 'st:' + st.id); }      // nobody touched anything for 6 s: say the hint again
  if (k === 'wind') {
    const i = st.leg, n = y.correct.length;
    if (st.run && !(y.storm === i) && st.vane[i] !== y.correct[i] && st.rt > 80) { puzzleFail(st); return; }
    if (st.run && st.rt > 1200) { puzzleFail(st); return; }
    if (y.storm === i && !st.held) { st.spin += dt; const slow = helpLevel(st) >= 2 ? 2 : 1, per = (st.vane[i] === y.correct[i] ? 150 : 70) * slow; if (helpLevel(st) >= 3 && st.leg === i && st.vane[i] === y.correct[i]) st.held = true; if (st.spin > per) { st.spin = 0; st.vane[i] = (st.vane[i] + 1) % 4; sfx.pop(); } }      // the storm turns this vane by itself: tap while the arrow is right
    const ok = st.run && st.vane[i] === y.correct[i] && (y.storm !== i || st.held), a = ok ? y.route[i + 1] : [y.route[i][0] + DIRS[st.vane[i]][0] * 38, y.route[i][1] + DIRS[st.vane[i]][1] * 38];      // the right wind carries the boat on; a wrong wind only nudges it, then it drifts back
    st.bx += (a[0] - st.bx) * Math.min(1, 0.035 * dt); st.by += (a[1] - st.by) * Math.min(1, 0.035 * dt);
    if (ok && Math.hypot(a[0] - st.bx, a[1] - st.by) < 8) { st.leg++; st.rt = 0; st.held = false; st.bx = a[0]; st.by = a[1]; sfx.pick(); burst(st.x + a[0], G + a[1], 12, RB, 'star'); progress(); if (st.leg >= n) { st.leg = n; complete(st); } }
    if (Math.random() < 0.25) st.sp.push({ x: Math.random() * 900 - 450, y: -120 - Math.random() * 380, l: 0 });
    st.sp.forEach(q => q.l += dt); st.sp = st.sp.filter(q => q.l < 60);
  } else if (k === 'gates') {
    const o = st.open, w = st.wet; st.clock += dt;
    y.segs.forEach((q, i) => { const pa = parentSeg(y, i), on = st.run && o[i] && (pa < 0 || w[pa] > 0.95); w[i] += ((on ? 1 : 0) - w[i]) * Math.min(1, (on ? 0.03 : 0.06) * dt); });
    y.pools.forEach((pl, j) => { const fed = pl.segs.some(i => w[i] > 0.95), was = st.pf[j]; st.pf[j] += ((fed ? 1 : 0) - st.pf[j]) * Math.min(1, 0.03 * dt);
      if (st.pf[j] > 0.97) { st.pf[j] = 1; if (was <= 0.97) { burst(st.x + pl.at[0], G + pl.at[1], 30, ['#7fd8ff', '#fff', '#b98cff'], 'star'); sfx.pick(); } } });
    if (st.run && ((y.leak !== undefined && w[y.leak] > 0.9) || st.rt > 420)) { puzzleFail(st); return; }
    if (st.pf.every(v => v > 0.97)) complete(st);
  } else if (k === 'mirror') {
    for (let i = 0; i < y.mirrors.length; i++) { const d = ((st.ang[i] - st.da[i]) % 4 + 4) % 4; st.da[i] += (d > 2 ? d - 4 : d) * Math.min(1, 0.25 * dt); }
    const b = mirrorBeam(st); if (st.run && !b.hit && st.rt > 150) { puzzleFail(st); return; } if (st.run && b.hit) { st.hit += dt; if (st.hit > 40) { st.go = 1; burst(st.x + y.target[0], G + y.target[1], 40, ['#ffe14d', '#fff', '#ff9fd0'], 'star'); complete(st); } } else st.hit = 0;
  }
}
function mirrorBeam(st){
  const y = layOf(st), M = y.mirrors, TG = y.target; const segs = []; let px = y.sun[0], py = y.sun[1], dx = 1, dy = 0, hit = false;
  for (let n = 0; n < 8; n++) {
    let best = null, bt = 1e9;
    M.forEach((m, i) => { if (i === y.empty && !st.placed) return; const t = (m[0] - px) * dx + (m[1] - py) * dy, off = Math.abs((m[0] - px) * dy - (m[1] - py) * dx); if (t > 8 && off < 14 && t < bt) { bt = t; best = i; } });
    const ex = best === null ? px + dx * 1100 : M[best][0], ey = best === null ? py + dy * 1100 : M[best][1];
    segs.push([px, py, ex, ey]);
    if (TG[0] >= Math.min(px, ex) - 6 && TG[0] <= Math.max(px, ex) + 6 && TG[1] >= Math.min(py, ey) - 6 && TG[1] <= Math.max(py, ey) + 6 && (Math.abs(ex - px) < 2 || Math.abs(ey - py) < 2)) hit = true;
    if (best === null) break;
    const a = st.ang[best] * Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a), dd = dx * ux + dy * uy;
    dx = Math.round(2 * dd * ux - dx); dy = Math.round(2 * dd * uy - dy); px = ex; py = ey; if (!dx && !dy) break;
  }
  return { segs, hit };
}
function puzzleTap(st, w){
  const k = st.kind, y = layOf(st), near = (d, r) => Math.hypot(w.x - (st.x + d[0]), w.y - (G + d[1])) < r;
  if (near(GOBTN, 75)) { if (!st.run && !(st.lock > 0)) { st.run = 1; st.rt = 0; st.idle = 0; sfx.sup(); burst(st.x + GOBTN[0], G + GOBTN[1], 14, RB, 'star'); } else { sfx.boing(); burst(st.x + GOBTN[0], G + GOBTN[1], 8, ['#c8c8d8', '#fff'], 'dot'); } return true; }
  if (k === 'wind' && st.run && y.storm !== st.leg) { const v = y.vanes.find(q => near(q, 70)); if (v) { sfx.boing(); burst(st.x + v[0], G + v[1], 8, ['#fff', '#cfe9ff'], 'dot'); return true; } }      // the boat is sailing: answer the tap at once
  if (st.run && !(k === 'wind' && y.storm === st.leg)) { const pts = k === 'gates' ? y.segs.map((q, i) => gateMid(y, i)) : k === 'mirror' ? y.mirrors : []; const v = pts.find(q => near(q, 70)); if (v) { sfx.boing(); burst(st.x + v[0], G + v[1], 8, ['#fff', '#cfe9ff'], 'dot'); return true; } return w.x < st.x + 420; }
  if (k === 'wind') { for (let i = 0; i < y.vanes.length; i++) if (near(y.vanes[i], 70)) { st.idle = 0; const at = [st.x + y.vanes[i][0], G + y.vanes[i][1]];
      if (y.storm === i && st.leg <= i) { if (st.leg === i && st.vane[i] === y.correct[i]) { st.held = true; sfx.star(); burst(at[0], at[1], 16, RB, 'star'); progress(); } else sfx.boing(); return true; }
      st.vane[i] = (st.vane[i] + 1) % 4; sfx.pop(); burst(at[0], at[1], 8, ['#fff', '#cfe9ff'], 'dot'); progress(); return true; } }
  else if (k === 'gates') { for (let i = 0; i < y.segs.length; i++) { const m = gateMid(y, i); if (near(m, 62)) { st.idle = 0; if (y.fountain === i && fountUp(st)) { sfx.splash(); burst(st.x + m[0], G + m[1], 16, ['#7fd8ff', '#fff'], 'dot'); return true; }
        st.open[i] = !st.open[i]; sfx.pop(); burst(st.x + m[0], G + m[1], 8, ['#7fd8ff', '#fff'], 'dot'); progress(); return true; } } }
  else if (k === 'mirror') { for (let i = 0; i < y.mirrors.length; i++) if (near(y.mirrors[i], 75)) { st.idle = 0; if (i === y.empty && !st.placed) { if (!(save.bag || []).includes('mirror')) { sfx.boing(); return true; } st.placed = true; sfx.star(); burst(st.x + y.mirrors[i][0], G + y.mirrors[i][1], 18, RB, 'star'); progress(); return true; }
        st.ang[i] = (st.ang[i] + 1) % 4; tone(440 + i * 90, 0.25, 'triangle', 0.1); progress(); return true; } }
  return false;
}
/* Round 14 art (Ironwing, 4 Dec): art/round14/. R14B = the painted part of each file [x, y, w, h]; the canvas drawings stay as the fallback. */
const R14B = { branch_vine:[12,4,176,81], bud:[25,7,79,145], bud_open:[22,12,83,139], fence:[7,59,115,314], foal:[14,12,66,70], foal_empty:[12,10,70,73], fountain:[28,17,69,183], go:[34,31,98,99], haz_cloud:[6,23,110,50], log:[18,47,93,32], log_sea:[16,43,98,42], leak:[7,15,114,63], tool_bell:[29,15,72,95], tool_wand:[29,24,57,83], tool_can:[13,34,103,59], tool_kite:[35,7,60,111], tool_carrot:[23,12,83,104], tool_lantern:[32,8,62,111], haz_hog:[25,20,82,53], haz_frog:[27,23,76,49], haz_puddle:[14,34,105,27], haz_jelly:[31,17,64,56], magic_flower:[13,7,134,186], magic_flower_used:[13,7,133,186], lever_left:[11,27,99,106], lever_right:[10,17,109,118], storm:[15,20,163,83] };
Object.keys(R14B).forEach(k => load('r14_' + k, 'art/round14/' + k + '.png'));
function art(k, cx, bottom, w, h){       // draws the painted part, w wide (or h tall), standing on `bottom`; false when the picture is not there
  const im = IMG['r14_' + k], b = R14B[k]; if (!im) return false; if (!w) w = h * b[2] / b[3]; h = w * b[3] / b[2];
  ctx.drawImage(im, b[0], b[1], b[2], b[3], cx - w / 2, bottom - h, w, h); return true; }
function drawGo(st){ if (st.done) return; const x = st.x + GOBTN[0], y = G + GOBTN[1], r = 52 + (!st.run && !(st.lock > 0) ? Math.sin(T * 0.15) * 4 : 0);
  if (IMG.r14_go) { const d = r * 2 + 12; if (st.run) circ(x, y, r + 16, 'rgba(255,216,77,.9)'); if (st.lock > 0) ctx.globalAlpha = 0.4; art('go', x, y + d / 2, d); ctx.globalAlpha = 1; return; }
  circ(x, y, r + 8, '#fff'); circ(x, y, r, st.lock > 0 ? '#b8b8c8' : st.run ? '#ffd84d' : '#3fbf6a'); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 17, y - 25); ctx.lineTo(x + 27, y); ctx.lineTo(x - 17, y + 25); ctx.fill(); }
function drawPuzzle(st){
  const k = st.kind, X = st.x, Y = G, y = layOf(st);
  if (k === 'wind') {
    const WP = y.route, WV = y.vanes, END = WP[WP.length - 1];
    spriteAt(IMG.windDock, X + END[0], Y + END[1] + 78, 160, 62);
    spriteAt(IMG.windFlag, X + END[0] + 62, Y + END[1] + 31, 85, 94);
    for (let i = 0; i < WV.length; i++) { const vx = X + WV[i][0], vy = Y + WV[i][1], d = DIRS[st.vane[i]], act = i === st.leg && !st.done;
      if (y.storm === i && !st.done && st.leg <= i) { const sx = vx + Math.sin(T * 0.1) * 8; if (!art('storm', sx, vy - 110, 160)) { [[-34, 0, 30], [0, -14, 38], [36, 0, 30]].forEach(q => circ(sx + q[0], vy - 150 + q[1], q[2], '#8a86b8')); circ(sx - 12, vy - 156, 5, '#fff'); circ(sx + 14, vy - 156, 5, '#fff'); } if (st.leg === i && st.vane[i] === y.correct[i] && !st.held) { ctx.strokeStyle = '#6fdc8c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(vx, vy + 4, 84, 0, 7); ctx.stroke(); } }
      spriteAt(IMG.prop_cloud, vx, vy + 49, 172, 68);
      if (act) { ctx.strokeStyle = 'rgba(255,240,120,.95)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(vx, vy + 4, 72 + Math.sin(T * 0.3) * 6, 0, 7); ctx.stroke(); }
      const im = IMG.nw_vane; if (im) { ctx.save(); ctx.translate(vx, vy + 4); if (d[0] < 0) ctx.scale(-1, 1); ctx.drawImage(im, -64, -64, 128, 128); ctx.restore(); } else circ(vx, vy, 30, '#ffa64d');
      ctx.save(); ctx.translate(vx, vy - 92); ctx.rotate(Math.atan2(d[1], d[0]));
      spriteAt(IMG['storybook_trail-leaf'], 0, 0, 85, 56); ctx.restore();
    }
    const cur = DIRS[st.vane[Math.min(st.leg, WV.length - 1)]]; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    st.sp.forEach(q => { ctx.globalAlpha = (1 - q.l / 60) * 0.8; ctx.beginPath(); ctx.moveTo(X + q.x, Y + q.y); ctx.lineTo(X + q.x + cur[0] * 70, Y + q.y + cur[1] * 70); ctx.stroke(); }); ctx.globalAlpha = 1;
    const bx = X + st.bx, by = Y + st.by + Math.sin(T * 0.06) * 6, im = IMG.nw_cloudboat;
    if (im) pic(im, bx, by + 64, 190); else rr(bx - 70, by, 140, 54, 14, '#a8744a');
  } else if (k === 'gates') {
    const GN = y.nodes, GSEG = y.segs;
    const seg = (i, f) => {
      const a = GN[GSEG[i][0]], b = GN[GSEG[i][1]], run = Math.hypot(b[0] - a[0], b[1] - a[1]);
      ctx.save();
      ctx.translate(X + a[0], Y + a[1]);
      ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      const im = IMG.nw_channel_straight;
      if (im) ctx.drawImage(im, -12, -24, run + 24, 45);
      if (f > .01) {
        const water = ctx.createLinearGradient(0, -16, 0, 14);
        water.addColorStop(0, 'rgba(228,255,255,.7)');
        water.addColorStop(.34, 'rgba(95,211,227,.8)');
        water.addColorStop(1, 'rgba(73,155,196,.3)');
        rr(-2, -16, run * f + 2, 28, 13, water);
        const pulse = (T * 2.6 + i * 29) % Math.max(1, run * f);
        ell(pulse, -7, 10, 2.5, 'rgba(244,255,255,.72)');
      }
      ctx.restore();
    };
    for (let i = 0; i < GSEG.length; i++) seg(i, st.wet[i]);
    if (y.leak !== undefined) { const d = GN[GSEG[y.leak][1]]; if (!art('leak', X + d[0], Y + d[1] + 30, 108)) { ell(X + d[0], Y + d[1], 40, 22, '#3a2f4a'); ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(X + d[0] - 16, Y + d[1] - 14); ctx.lineTo(X + d[0] + 16, Y + d[1] + 14); ctx.moveTo(X + d[0] + 16, Y + d[1] - 14); ctx.lineTo(X + d[0] - 16, Y + d[1] + 14); ctx.stroke(); } }      // the broken pipe: water must not go there
    spriteAt(IMG.spring, X + GN.S[0] - 30, Y + GN.S[1], 103, 92);
    y.pools.forEach((pl, j) => { const pim = IMG.nw_pool; if (pim) pic(pim, X + pl.at[0], Y + pl.at[1] + 60, y.pools.length > 1 ? 160 : 200); else ell(X + pl.at[0], Y + pl.at[1], 110, 70, '#5fc9e8');
      if (st.pf[j] > 0.01) { ctx.globalAlpha = st.pf[j] * 0.7; ell(X + pl.at[0], Y + pl.at[1] - 2, 70, 38, '#9fe8ff'); ctx.globalAlpha = 1; } });
    for (let i = 0; i < GSEG.length; i++) { const m = gateMid(y, i), mx = X + m[0], my = Y + m[1], im = st.open[i] ? IMG.nw_watergate_open : IMG.nw_watergate_closed;
      if (!st.open[i] && !st.done) { ctx.strokeStyle = 'rgba(255,240,120,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mx, my, 56 + Math.sin(T * 0.25 + i) * 4, 0, 7); ctx.stroke(); }
      if (im) ctx.drawImage(im, mx - 48, my - 48, 96, 96); else rr(mx - 30, my - 30, 60, 60, 10, st.open[i] ? '#6fdc8c' : '#c0583e');
      if (y.fountain === i && !st.done) { if (fountUp(st)) { if (!art('fountain', mx, my + 55, 0, 215)) for (let j = 0; j < 14; j++) circ(mx + Math.sin(T * 0.2 + j * 2) * (10 + j * 2), my + 40 - j * 11, 17 - j * 0.6, 'rgba(160,230,255,.85)'); } else { ctx.strokeStyle = '#6fdc8c'; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(mx, my, 62, 0, 7); ctx.stroke(); } } }
  } else if (k === 'mirror') {
    const b = mirrorBeam(st); ctx.lineCap = 'round'; const MS = y.sun, MM = y.mirrors, MG = y.target, MCORR = y.correct;
    spriteAt(IMG.paintedSun, X + MS[0], Y + MS[1], 116);
    (st.run || st.done ? b.segs : b.segs.slice(0, 1)).forEach(segment => {
      const [x1, y1, x2, y2] = segment;
      const run = Math.hypot(x2 - x1, y2 - y1);
      ctx.save();
      ctx.translate(X + x1, Y + y1);
      ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
      const light = ctx.createLinearGradient(0, -23, 0, 23);
      light.addColorStop(0, 'rgba(255,203,108,0)');
      light.addColorStop(.33, 'rgba(255,218,123,.46)');
      light.addColorStop(.5, 'rgba(255,253,202,.93)');
      light.addColorStop(.67, 'rgba(255,218,123,.46)');
      light.addColorStop(1, 'rgba(255,203,108,0)');
      ctx.fillStyle = light; ctx.fillRect(0, -23, run, 46);
      for (let j = 0; j < 3; j++) {
        const drift = (T * 2 + j * run / 3) % (run || 1);
        ell(drift, Math.sin(j + T * .055) * 5, 5, 2, 'rgba(255,251,198,.75)');
      }
      ctx.restore();
    });
    const gim = (st.go || st.done) ? IMG.nw_garden_gate_open : IMG.nw_garden_gate_closed; if (gim) pic(gim, X + MG[0], Y + MG[1] + 70, 110); else rr(X + MG[0] - 50, Y + MG[1] - 80, 100, 160, 10, st.go ? '#6fdc8c' : '#a98fc4');
    if (y.bud) { const bx = X + y.bud[0], by = Y + y.bud[1], lit = b.segs.some(q => y.bud[0] >= Math.min(q[0], q[2]) - 6 && y.bud[0] <= Math.max(q[0], q[2]) + 6 && Math.abs(q[1] - y.bud[1]) < 8 && Math.abs(q[3] - y.bud[1]) < 8); if (lit) for (let a = 0; a < 6; a++) circ(bx + Math.cos(a * 1.047 + T * 0.02) * 30, by + Math.sin(a * 1.047 + T * 0.02) * 30, 20, '#ff9fd0'); circ(bx, by, 18, lit ? '#ffd84d' : '#6fbf73'); }
    for (let i = 0; i < MM.length; i++) { const mx = X + MM[i][0], my = Y + MM[i][1], im = IMG.nw_mirror;
      if (i === y.empty && !st.placed) { ctx.save(); ctx.globalAlpha = .5; spriteAt(IMG.storybook_glow, mx, my, 116); ctx.restore(); if (im) { ctx.globalAlpha = 0.3; ctx.drawImage(im, mx - 40, my - 40, 80, 80); ctx.globalAlpha = 1; } continue; }
      if (!st.done && st.ang[i] !== MCORR[i]) { ctx.strokeStyle = 'rgba(255,240,120,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mx, my, 64 + Math.sin(T * 0.25 + i) * 4, 0, 7); ctx.stroke(); }
      if (IMG.mirrorStand) ctx.drawImage(IMG.mirrorStand, mx - 15, my + 16, 30, 78); ctx.save(); ctx.translate(mx, my); ctx.rotate(st.da[i] * Math.PI / 4); if (im) ctx.drawImage(im, -56, -56, 112, 112); else { ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.stroke(); } ctx.restore(); }
  }
  drawGo(st);       // drawn last so the boat never covers the button
}
/* ---------- round 14: soft gates, gentle obstacles, winds, things to tap, the tool bag ---------- */
function addPlats(o){ (o.plats || []).forEach(q => { const pl = { ...q, dx: 0 }, pb = PB[pl.kind]; pl.dw = pl.w * 1.2; pl.h = pl.dw * pb[3] / pb[2]; plats.push(pl); }); }
let secretsHere = [], gateFrom = 0, magicT = 0, moonMagic = false;
function softGates(){ const g = []; sts.forEach(s => { if (s.gate && !s.done) g.push(s.gate); }); pops.forEach(o => { if (o.gate && !o.used) g.push(o.gate); }); return g; }
const POP_Y = { bud: 90, lever: 90, lantern: 110, mirrorpick: 110, take: 110, use: 110, magic: 90 };
function popUse(o){ o.used = true; addPlats(o); if (o.kind === 'magic') { magicT = 1200; moonMagic = !!o.moon; sfx.sup(); for (let i = 0; i < 12; i++) bonus.push({ x: o.x + 120 + i * 75, y: Math.round(G - 250 - Math.sin(i * 0.9) * 90), got: false, sky: 1 }); } sfx.star(); burst(o.x, G - POP_Y[o.kind], 22, RB, 'star'); progress();
  if (o.bag) { save.bag = save.bag || []; if (!save.bag.includes(o.bag)) { save.bag.push(o.bag); persist(); } } }
function worldTap(w){
  for (const o of pops) if (!o.used && Math.abs(w.x - o.x) < 95 && Math.abs(w.y - (G - POP_Y[o.kind])) < 110 && Math.abs(p.x - o.x) < 700) { if (o.need && !o.out) { sfx.boing(); return true; } popUse(o); return true; }
  for (const g of gusts) if (Math.abs(w.x - (g.x - 20)) < 90 && w.y > G - 340 && w.y < G - 80 && Math.abs(p.x - g.x) < 800) { g.dir = -g.dir; sfx.pop(); burst(g.x - 20, G - 200, 14, ['#fff', '#cfe9ff'], 'dot'); progress(); return true; }
  return false;
}
/* ---------- stuck help (owner, 5 Dec: she is 5; some challenge, never frustrating). First she tries alone; then the thing to touch glows and the voice repeats; then a friend does it for her. Frames: 60 = 1 s. ---------- */
const helpLevel = st => (st.fails >= 4 || st.wait > 5400) ? 3 : (st.fails >= 2 || st.wait > 2400) ? 2 : (st.fails >= 1 || st.wait > 1200) ? 1 : 0;
function helpTarget(st){       // the next thing in a puzzle that is not right yet: { i, at, fix }
  const y = layOf(st), k = st.kind;
  if (k === 'wind') { const i = y.vanes.findIndex((v, j) => j !== y.storm && st.vane[j] !== y.correct[j]); return i < 0 ? null : { at: y.vanes[i], fix: () => { st.vane[i] = y.correct[i]; } }; }
  if (k === 'gates') { const need = []; y.pools.forEach(pl => { for (let i = pl.segs[0]; i >= 0; i = parentSeg(y, i)) need.push(i); });
    let i = need.find(j => !st.open[j]); if (i === undefined && y.leak !== undefined && st.open[y.leak]) i = y.leak;
    return i === undefined ? null : { at: gateMid(y, i), fix: () => { st.open[i] = !st.open[i]; } }; }
  if (y.empty !== undefined && !st.placed) return { at: y.mirrors[y.empty], fix: () => { st.placed = true; } };
  const i = y.mirrors.findIndex((m, j) => st.ang[j] !== y.correct[j]); return i < 0 ? null : { at: y.mirrors[i], fix: () => { st.ang[i] = y.correct[i]; } };
}
function helpSparkle(x, y){ sfx.star(); burst(x, y, 18, RB, 'star'); progress(); }
function helpPuzzle(st, dt){
  if (st.done || st.run || Math.abs(p.x - st.x) > 600) return;
  st.wait += dt; const lv = helpLevel(st);
  if (lv > st.said) { st.said = lv; Voice.say(st.hint, 'st:' + st.id); }
  if (lv < 3 || st.lock > 0) return;
  st.ht += dt; const t = helpTarget(st);
  if (t) { if (st.ht > 150) { st.ht = 0; t.fix(); helpSparkle(st.x + t.at[0], G + t.at[1]); } }
  else if (st.ht > 600) { st.ht = 0; st.run = 1; st.rt = 0; helpSparkle(st.x + GOBTN[0], G + GOBTN[1]); }       // everything is set and she still has not pressed GO
}
function helpUpdate(dt){
  pops.forEach(o => { if (o.need && !o.used && !o.told && p.x > o.x - 450) { o.told = 1; Voice.say(o.out ? 'r14_use' : 'r14_bag'); }
    if (o.used || !o.gate || p.x < o.x - 300 || p.x > o.gate + 20) return; o.wait = (o.wait || 0) + dt;
    if (o.wait > 360 && !o.said) { o.said = 1; Voice.say(o.need && !o.out ? 'r14_bag' : o.kind === 'take' ? (o.tool === 'lantern' ? 'r14_lantern' : 'r14_t_' + o.tool) : o.kind === 'use' ? 'r14_use' : o.kind === 'mirrorpick' ? 'r14_mirror' : 'r14_' + o.kind); }
    if (o.wait > 1500) { if (o.need) openBag(o); popUse(o); } });
  gusts.forEach(q => { if (q.dir > 0 || p.x < q.x - 200 || p.x > q.x + q.w) return; q.wait = (q.wait || 0) + dt;
    if (q.wait > 360 && !q.said) { q.said = 1; Voice.say('r14_gust'); } if (q.wait > 900) { q.dir = 1; helpSparkle(q.x - 20, G - 200); } });
  sts.forEach(st => { if (st.done) return;
    if (st.kind === 'rain' && p.x > st.zone[0] - 100 && p.x < st.zone[1] + 100) { st.wait += dt; if (st.wait > 900) st.drops.forEach(d => { d.x += clamp(p.x - d.x, -2.5, 2.5) * dt; }); }
    if (st.kind === 'simon' && st.gate && Math.abs(p.x - st.x) < 560) { st.wait += dt;
      if (st.phase === 'input' && (st.miss >= 3 || st.wait > 1800)) st.lit[st.seq[st.k]] = Math.max(st.lit[st.seq[st.k]], 12);       // the next lantern stays lit
      if (st.miss >= 6 || st.wait > 3600) { st.on = [true, true, true, true]; st.phase = 'done'; complete(st); } } });
}
function drawHelp(){
  const ring = (x, y) => { ctx.strokeStyle = '#ffcf1f'; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(x, y, 74 + Math.sin(T * 0.2) * 10, 0, 7); ctx.stroke();
    const ay = y - 108 - Math.abs(Math.sin(T * 0.12)) * 18; ctx.fillStyle = '#ffcf1f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, ay + 24); ctx.lineTo(x - 24, ay - 6); ctx.lineTo(x + 24, ay - 6); ctx.closePath(); ctx.stroke(); ctx.fill(); };
  pops.forEach(o => { if (!o.used && o.wait > 360) ring(o.x, G - POP_Y[o.kind]); });
  gusts.forEach(q => { if (q.dir < 0 && q.wait > 360) ring(q.x - 20, G - 200); });
  sts.forEach(st => { if (st.done || !PUZ[st.kind] || st.run || !helpLevel(st) || Math.abs(p.x - st.x) > 600) return; const t = helpTarget(st); if (t) ring(st.x + t.at[0], G + t.at[1]); else ring(st.x + GOBTN[0], G + GOBTN[1]); });
}
function worldUpdate(dt){
  helpUpdate(dt);
  if (p.inv > 0) p.inv -= dt;
  (L.logs || []).forEach(l => { if (l.off || p.fly > 0 || p.bubble > 0 || p.y <= G - 66) return; const side = gateFrom <= l.x - 55 ? -1 : gateFrom >= l.x + 55 ? 1 : 0;      // a log: she has to jump over it
    if (side && (p.x - (l.x + side * 55)) * side < 0) { p.x = l.x + side * 55; p.vx = 0; if (!(l.told > T)) { l.told = T + 300; l.n = (l.n || 0) + 1; sfx.boing(); glow('bj'); if (l.n > 1) Voice.say('r14_log'); } } });
  if (magicT > 0) { magicT -= dt; if (Math.random() < 0.4) burst(p.x + rand(-30, 30), p.y - rand(0, 90), 1, RB, 'star'); }
  secretsHere.forEach((q, i) => { if (q.got) return; const d = Math.hypot(q.x - p.x, q.y - (p.y - 62));
    if (d < 330 && T > (q.next || 0)) { q.next = T + 110; tone(1050, 0.12, 'sine', 0.07, 1400); }      // it chimes when she is near
    if (d < 78) { q.got = true; save.secrets = save.secrets || {}; (save.secrets[li] = save.secrets[li] || []).push(i); persist(); sfx.win(); burst(q.x, q.y, 30, RB, 'star'); Voice.say('r14_secret'); progress(); } });
  gusts.forEach(g => { if (p.x > g.x && p.x < g.x + g.w && !(p.fly > 0) && p.bubble <= 0) p.x += g.dir * (g.dir < 0 ? 6.2 : 2.5) * dt; });      // a head wind is stronger than her walk: tap the vane to turn it
  haz.forEach(h => { h.hx = h.x + (h.a || 0) * Math.sin(T * (h.sp || 0));
    if (h.off || fin || p.inv > 0 || p.fly > 0 || p.bubble > 0 || Math.abs(p.x - h.hx) >= 52 || p.y <= G - 66) return;
    const dir = p.x < h.hx ? -1 : 1; p.x = clamp(p.x + dir * 120, 60, L.len - 60); p.vy = -8; p.on = false; p.inv = 70; h.n++; sfx.boing(); burst(p.x, p.y - 60, 14, ['#ffe14d', '#fff'], 'star');
    const lost = Math.min(3, bonusN); bonusN -= lost; for (let i = 0; i < lost; i++) bonus.push({ x: p.x + dir * (70 + i * 55), y: G - 110, got: false });      // never a loss: the stars wait right there
    if (h.n >= 3) { h.off = true; burst(h.hx, G - 40, 30, RB, 'star'); sfx.star(); } });      // after three bumps the way is cleared for her
  softGates().forEach(x => { if (p.x > x - 40 && (L.puzzle || gateFrom <= x - 39)) { p.x = x - 40; p.vx = 0; } });
}
const TOOL_BG = { lantern: '#c9a3ff', bell: '#ffd84d', wand: '#9fe8ff', can: '#8fd68f', kite: '#ff9fd0', carrot: '#ffb347' };
function drawTool(k, x, y){
  if (art('tool_' + k, x, y + 34, 0, k === 'can' ? 42 : 68)) return;
  if (k === 'bell') { ctx.fillStyle = '#e0a100'; ctx.beginPath(); ctx.moveTo(x - 28, y + 18); ctx.quadraticCurveTo(x - 22, y - 34, x, y - 32); ctx.quadraticCurveTo(x + 22, y - 34, x + 28, y + 18); ctx.fill(); circ(x, y + 25, 9, '#8a5a00'); }
  else if (k === 'wand') { ctx.strokeStyle = '#7a4fb0'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 22, y + 28); ctx.lineTo(x + 6, y - 4); ctx.stroke(); ctx.strokeStyle = '#2f8fd0'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x + 14, y - 14, 18, 0, 7); ctx.stroke(); }
  else if (k === 'can') { rr(x - 24, y - 12, 38, 36, 8, '#2f8f5f'); ctx.strokeStyle = '#2f8f5f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + 10, y + 8); ctx.lineTo(x + 34, y - 18); ctx.stroke(); ctx.beginPath(); ctx.arc(x - 6, y - 12, 16, Math.PI, 0); ctx.stroke(); }
  else if (k === 'kite') { ctx.fillStyle = '#d6336c'; ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + 24, y - 6); ctx.lineTo(x, y + 20); ctx.lineTo(x - 24, y - 6); ctx.fill(); ctx.strokeStyle = '#7a2048'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.quadraticCurveTo(x + 16, y + 30, x, y + 40); ctx.stroke(); }
  else { ctx.fillStyle = '#e8590c'; ctx.beginPath(); ctx.moveTo(x - 16, y - 14); ctx.lineTo(x + 16, y - 14); ctx.lineTo(x, y + 36); ctx.fill(); for (let a = -1; a <= 1; a++) ell(x + a * 11, y - 26, 6, 14, '#2f9e44', a * 0.5); }
}
function drawWorldThings(){
  secretsHere.forEach(q => { if (q.got || q.x < camX - 100 || q.x > camX + VW + 100) return; const y = q.y + Math.sin(T * 0.08 + q.x) * 5; circ(q.x, y, 34, 'rgba(255,255,255,.45)'); if (art('foal', q.x, y + 30, 0, 62)) return; const im = IMG.cloudunicorn_happy; if (im) pic(im, q.x, y + 28, 58); else circ(q.x, y, 18, '#fff'); });
  pops.forEach(o => { if (o.x < camX - 200 || o.x > camX + VW + 200) return; const x = o.x, y = G - POP_Y[o.kind], bob = Math.sin(T * 0.1) * 5;
    if (o.kind === 'take' || o.kind === 'use') { if (o.kind === 'take' ? !o.used : true) { ctx.globalAlpha = o.used ? 0.4 : 1; circ(x, y + bob, 46, TOOL_BG[o.tool]); circ(x, y + bob, 38, '#fff'); drawTool(o.tool, x, y + bob); ctx.globalAlpha = 1; } }
    else if (o.kind === 'magic') { if (!art(o.used ? 'magic_flower_used' : 'magic_flower', x, G, 0, 150)) { ctx.fillStyle = '#4c9657'; ctx.fillRect(x - 6, y, 12, G - y); for (let a = 0; a < 8; a++) circ(x + Math.cos(a * 0.785 + T * 0.03) * 34, y + Math.sin(a * 0.785 + T * 0.03) * 34, 19, o.used ? '#ddd' : RB[a % 6]); circ(x, y, 22, '#fff3a0'); } }
    else if (o.kind === 'bud') { if (!art(o.used ? 'bud_open' : 'bud', x, G, 0, 140)) { ctx.fillStyle = '#4c9657'; ctx.fillRect(x - 6, y, 12, G - y); if (o.used) { for (let a = 0; a < 6; a++) circ(x + Math.cos(a * 1.047) * 38, y + Math.sin(a * 1.047) * 38, 26, '#ff9fd0'); circ(x, y, 22, '#ffd84d'); } else { ell(x, y, 28, 40, '#ff8fc7'); ell(x - 14, y + 14, 14, 28, '#6fbf73'); ell(x + 14, y + 14, 14, 28, '#6fbf73'); } } }
    else if (o.kind === 'lever') { if (!art(o.used ? 'lever_right' : 'lever_left', x, G, 0, 120)) { rr(x - 40, G - 30, 80, 30, 10, '#8a6fa8'); ctx.save(); ctx.translate(x, G - 26); ctx.rotate(o.used ? 0.7 : -0.7); rr(-7, -90, 14, 90, 7, '#a8744a'); circ(0, -92, 22, o.used ? '#6fdc8c' : '#ff5f7e'); ctx.restore(); } }
    else if (!o.used) { circ(x, y + bob, 56, 'rgba(255,240,150,.5)'); if (o.kind === 'lantern') { if (!art('tool_lantern', x, y + 38 + bob, 0, 76)) { rr(x - 26, y - 30 + bob, 52, 62, 14, '#8a5a2c'); rr(x - 18, y - 22 + bob, 36, 46, 10, '#ffe14d'); ctx.strokeStyle = '#8a5a2c'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y - 30 + bob, 18, Math.PI, 0); ctx.stroke(); } } else { const im = IMG.nw_mirror; if (im) ctx.drawImage(im, x - 44, y - 44 + bob, 88, 88); else circ(x, y + bob, 32, '#9fe8ff'); } }
    if (!o.used && Math.abs(p.x - x) < 500) { ctx.strokeStyle = 'rgba(255,240,120,.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, G - POP_Y[o.kind], 62 + Math.sin(T * 0.25) * 6, 0, 7); ctx.stroke(); } });
  gusts.forEach(g => { const x = g.x - 20, y = G - 200; ctx.fillStyle = '#a8744a'; ctx.fillRect(x - 5, y, 10, 200); const im = IMG.nw_vane; if (im) { ctx.save(); ctx.translate(x, y); if (g.dir < 0) ctx.scale(-1, 1); ctx.drawImage(im, -56, -56, 112, 112); ctx.restore(); } else circ(x, y, 34, '#ffa64d');
    if (g.dir < 0) { ctx.strokeStyle = 'rgba(255,240,120,.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 66 + Math.sin(T * 0.25) * 6, 0, 7); ctx.stroke(); }
    for (let i = 0; i < 7; i++) {
      const q = ((T * 5 * g.dir + i * 97) % g.w + g.w) % g.w;
      ctx.save();
      ctx.translate(g.x + q, G - 40 - (i * 37) % 150);
      ctx.scale(g.dir, 1);
      spriteAt(IMG['storybook_trail-leaf'], 0, 0, 58, 31);
      ctx.restore();
    }
  });
  haz.forEach(h => { if (h.off || h.hx < camX - 100 || h.hx > camX + VW + 100) return; const x = h.hx, y = G - 30;
    if (art('haz_' + h.kind, x, h.kind === 'jelly' ? G - 4 + Math.sin(T * 0.08 + h.x) * 8 : G + 2, h.kind === 'puddle' || h.kind === 'cloud' ? 104 : h.kind === 'jelly' ? 78 : 92)) return;
    if (h.kind === 'jelly') { const by = y - 14 + Math.sin(T * 0.08 + h.x) * 8; ell(x, by, 36, 28, '#c58aff'); for (let i = -2; i <= 2; i++) rr(x + i * 13 - 3, by + 16, 6, 26, 3, '#a66be0'); }
    else if (h.kind === 'puddle') { ell(x, G - 8, 46, 14, '#8a5a3a'); ell(x, G - 22, 24, 18, '#a8744a'); }
    else if (h.kind === 'hog') { for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 48, y + Math.sin(a) * 44); ctx.stroke(); } ell(x, y + 4, 38, 28, '#b98a58'); }
    else if (h.kind === 'frog') spriteAt(IMG.hazardFrog, x, y - 5, 91, 75);
    else { [[-26, 6, 24], [0, -8, 32], [28, 6, 24]].forEach(q => circ(x + q[0], y + q[1], q[2], '#8a86b8')); }
    circ(x - 14, y - 8, 7, '#fff'); circ(x + 14, y - 8, 7, '#fff'); circ(x - 13, y - 7, 4, '#333'); circ(x + 13, y - 7, 4, '#333'); });
  (L.logs || []).forEach(l => { if (l.off || l.x < camX - 100 || l.x > camX + VW + 100) return; const k = L.name === 'deepsea' ? 'log_sea' : 'log';
    if (IMG['r14_' + k]) { const b = R14B[k]; ctx.drawImage(IMG['r14_' + k], b[0], b[1], b[2], b[3], l.x - 55, G - 62, 110, 64); }      // squeezed to the height she has to jump
    else { rr(l.x - 30, G - 62, 60, 64, 22, '#9a6a45'); ell(l.x, G - 58, 30, 14, '#d9a86c'); ell(l.x, G - 58, 16, 7, '#b98a58'); }
    if (Math.abs(p.x - l.x) < 240) { const ay = G - 130 - Math.abs(Math.sin(T * 0.12)) * 14; ctx.fillStyle = '#3fbf6a'; ctx.beginPath(); ctx.moveTo(l.x, ay - 26); ctx.lineTo(l.x + 22, ay); ctx.lineTo(l.x - 22, ay); ctx.fill(); } });
  softGates().forEach(gx => { if (gx < camX - 100 || gx > camX + VW + 100) return; if (art('fence', gx, G + 2, 0, 380)) return; for (let j = 0; j < 7; j++) { const y = G - 30 - j * 52, x = gx + (j % 2 ? 10 : -10); circ(x, y, 30, '#63bd69'); for (let a = 0; a < 5; a++) circ(x + Math.cos(a * 1.257 + j) * 13, y + Math.sin(a * 1.257 + j) * 13, 9, j % 2 ? '#ff9fd0' : '#fff'); circ(x, y, 7, '#ffd84d'); } });
  if (L.swim) { ctx.fillStyle = 'rgba(90,190,240,.34)'; ctx.fillRect(L.swim.a, G - 520, L.swim.b - L.swim.a, 520); for (let i = 0; i < 26; i++) { const bx = L.swim.a + (i * 211) % (L.swim.b - L.swim.a), by = G - ((T * 1.5 + i * 67) % 510); circ(bx, by, 7 + i % 3 * 3, 'rgba(255,255,255,.6)'); } }
}
function drawDark(){       // the dark cave: only the circle around her (bigger with the lantern) and around things to tap stays bright
  const d = L.dark; if (!d || !p) return; const k = clamp(Math.min(p.x - d.a, d.b - p.x) / 200 + 0.3, 0, 1); if (k <= 0) return;
  const x = p.x - camX, y = p.y - 70 - camY, r = (save.bag || []).includes('lantern') ? 330 : 150;
  const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 1.35); g.addColorStop(0, 'rgba(20,10,50,0)'); g.addColorStop(1, 'rgba(20,10,50,' + 0.86 * k + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  pops.forEach(o => { if (!o.used) circ(o.x - camX, G - POP_Y[o.kind] - camY, 40, 'rgba(255,240,150,.45)'); });
  haz.forEach(h => { if (!h.off) { circ(h.hx - camX - 14, G - 38 - camY, 7, '#fff'); circ(h.hx - camX + 14, G - 38 - camY, 7, '#fff'); } });
}
function rhythmPress(st){
  if (!st.active) { st.active = true; st.clock = 1; return; }
  const ph = st.clock % 64, d = Math.min(ph, 64 - ph);
  if (d <= 16) { st.hits++; st.fb = 24; sfx.pick(); burst(st.x, G - 220, 12, RB, 'star'); progress(); if (st.hits >= st.need) complete(st); else if (st.hits === 3) Voice.sayIfFree('pr_13'); }
  else { st.fb = -14; tone(300, 0.08, 'sine', 0.05); }
}

/* ---------- update ---------- */
function update(dt){
  T += dt;
  // moving platforms
  plats.forEach(pl => { if (pl.move) { const m = pl.move, nx = m.a + (m.b - m.a) * (0.5 + 0.5 * Math.sin(T * m.sp + (m.ph || 0))); pl.dx = nx - pl.x; pl.x = nx; } });

  if (L.rest && !restDone && p.x >= L.rest.x) reachRest();      // round 11: the halfway flag
  // cues: spoken instructions tied to places
  L.cues.forEach(c => { if (!c.done && p.x >= c.x) { c.done = true; let af = false; c.say.forEach(id => { const star = id === 'ins_10' || (af && /^num_/.test(id)); af = id === 'ins_10'; Voice.say(id, star ? 'stars' : (id === L.ins || /^x_find_/.test(id)) ? 'items' : undefined); }); if (c.glow) glow(c.glow);
    if (c.show === 'dance' && !save.dance) { save.dance = true; persist(); showButtons(); } } });

  gateFrom = p.x;
  const dancing = p.dance > 0, locked = !!fin || p.bubble > 0;
  // walk
  let ax = 0; if (!locked && !dancing) { if (keys.left) ax -= 1; if (keys.right) ax += 1; }
  if (ptr.down && !locked && !dancing && !ax) {                       // steering with the mouse or a finger
    const w = ptrWorld(), dx = w.x - p.x;
    if (Math.abs(dx) > 34) ax = Math.sign(dx);
    if (p.on && Math.abs(dx) < 300 && w.y < p.y - 70) wantJump = true;                    // pointing above her: jump up there
    if (p.on && ax && groundAt(p.x + ax * 50) === null && Math.abs(dx) > 120) wantJump = true;   // a gap ahead: hop over it
    if (p.on && ax && terr.some(g => g.top1 === undefined && g.top < p.y - 10 && ((ax > 0 && g.x0 > p.x && g.x0 - p.x < 100) || (ax < 0 && g.x1 < p.x && p.x - g.x1 < 100)))) wantJump = true;   // a step ahead
  }
  const muddy = p.on && (L.mud || []).some(m => p.x > m.x && p.x < m.x + m.w && p.y >= G - 4);
  p.vx = ax * 5.2 * (muddy ? 0.45 : 1); if (ax) p.face = ax;
  if (L.slide) {       // round 7: the rainbow slide in stage 2 carries her down, whoosh
    const sl = L.slide, onSl = p.on && p.x > sl.a + 20 && p.x < sl.b && !locked && !dancing;
    if (onSl && ax >= 0 && p.y < G - 6) { p.vx = Math.max(p.vx, 8.5); p.face = 1; if (!p.sl) { p.sl = 1; tone(900, 0.7, 'triangle', 0.1, 260); } if (Math.random() < 0.5) burst(p.x, p.y - 30, 1, RB, 'star'); }
    if (p.sl && p.x >= sl.b - 30) { p.sl = 0; said.slfx = 50; if (!said.sl1) { said.sl1 = 1; Voice.sayIfFree('pr_14'); } }
    if (said.slfx > 0) said.slfx -= dt; }
  if (muddy && ax && !said.mud) { said.mud = 1; tone(150, 0.2, 'sine', 0.09, 60); }
  const swimming = L.swim && p.x > L.swim.a && p.x < L.swim.b;
  if (swimming && wantJump && !p.on && !locked) { p.vy = -7.5; sfx.pop(); burst(p.x, p.y - 20, 6, ['#fff', '#7fd8ff'], 'dot'); wantJump = false; }      // round 14: in the water every press is one more swim stroke
  // jump
  if (wantJump && p.on && !locked && !dancing) { p.vy = magicT > 0 ? -20 : L.floaty ? -13.4 : -15.2; p.on = false; p.squash = 1.25; sfx.jump(); meetPress('jump'); if ($('bj').classList.contains('glow')) glow(null); }
  else if (wantJump && !p.on && !p.hop2 && !(p.fly > 0) && !locked && !dancing && has('hop')) { p.vy = L.floaty ? -11.5 : -13; p.hop2 = 1; p.squash = 1.2; sfx.jump(); burst(p.x, p.y - 10, 14, RB, 'star'); powerUsed('hop'); }      // round 12: a hop friend gives a second jump in the air
  // super jump
  if (wantSuper && !locked && p.on && meter >= 3) { p.vy = -21.5; p.on = false; p.wings = 1; meter = 0; p.dance = 0; sfx.sup(); Voice.say('ex_04'); $('bs').classList.remove('ready', 'glow'); }
  // dance (a rhythm game nearby takes the press first; the dance picture is shorter then so she can press again on the next beat)
  if (wantDance && save.dance && p.on && !locked) { const rh = sts.find(s => s.kind === 'rhythm' && !s.done && Math.abs(p.x - s.x) < s.r && (!s.finish || restOK(s)));
    if (rh) { wantDance = false; if ($('bd').classList.contains('glow')) glow(null); const was = rh.active; rhythmPress(rh); p.dance = was ? 40 : 110; p.move = danceN++ % Math.max(1, save.done.filter(Boolean).length); sfx.dance(); } }
  if (wantDance && save.dance && p.on && !locked && !dancing) {
    p.dance = 110; p.move = danceN++ % Math.max(1, save.done.filter(Boolean).length); sfx.dance(); if ($('bd').classList.contains('glow')) glow(null);
    meetPress('dance');
    const near = Math.abs(p.x - L.friend.x) < 200 && goalMet();
    const cd = sts.find(s => s.dance && !s.done && Math.abs(p.x - s.x) < 280);
    if (cd) { complete(cd); }
    else if (near && !L.auto && !sts.some(o => o.finish)) finish();
    else if (Math.abs(p.x - L.friend.x) < 200 && readyFr() && !L.auto && !sts.some(o => o.finish)) { sts.filter(s => s.dance && !s.done).forEach(s => { s.done = true; s.t = 0; burst(s.x, G - 120, 26, RB, 'star'); }); sfx.star(); finish(); }
    else if (L.danceZone && p.x > L.danceZone.a && p.x < L.danceZone.b) { for (let i = 0; i < 9; i++) flowers.push({ x: p.x + rand(-260, 260), c: RB[i % 6], t: 0 }); if (!said.dz) { said.dz = 1; Voice.say('pr_07'); } progress(); }
    else Voice.sayIfFree(Math.random() < 0.5 ? 'pr_07' : 'pr_08');
  }
  const flapNow = wantJump; wantJump = wantDance = wantSuper = false;
  if (p.dance > 0) p.dance -= dt;

  // rescue bubble carries her back after a fall
  if (p.fly > 0) flyUpdate(dt, ax, flapNow);      // round 12: riding the unicorn's wings
  else if (p.bubble > 0) { p.bubble -= dt; const ty = groundAt(p.x); const gy = ty === null ? G : ty; p.y += (gy - p.y) * 0.06 * dt; p.vy = 0; if (p.bubble <= 0 || Math.abs(gy - p.y) < 3) { p.bubble = 0; p.y = gy; p.on = true; sfx.pop(); } }
  else {
    const py = p.y;
    (L.drafts || []).forEach(d => { if (p.x > d.x && p.x < d.x + d.w && p.y > G - d.h) { p.vy = Math.max(p.vy - 0.95 * dt, -9); if (Math.random() < 0.25) parts.push({ x: p.x + rand(-40, 40), y: p.y - rand(0, 80), vx: 0, vy: 1.5, life: 0.7, c: '#fff', s: rand(3, 6), shape: 'dot', g: 0 }); } });     // the wind lifts her
    p.vy += (swimming ? 0.2 : p.wings && p.vy > 0 ? 0.22 : magicT > 0 && moonMagic ? 0.3 : L.floaty ? 0.44 : 0.62) * dt; if (swimming && p.vy > 3.2) p.vy = 3.2; if (p.vy > 16) p.vy = 16;
    const px0 = p.x; p.x = clamp(p.x + p.vx * dt, 60, L.len - 60); p.y += p.vy * dt;
    for (const g of terr) if (p.x + 34 > g.x0 && p.x - 34 < g.x1) {        // the side of a raised block or the wall of a gap (next to a ramp the wall starts 40 px higher: her body reaches over the seam while her feet are still on the slope)
      const tol = terr.some(o => o.top1 !== undefined && (o.x1 === g.x0 || o.x0 === g.x1)) ? 40 : 12;
      if (px0 + 34 <= g.x0 + 2 && p.y > tAt(g, g.x0) + tol) p.x = g.x0 - 34; else if (px0 - 34 >= g.x1 - 2 && p.y > tAt(g, g.x1) + tol) p.x = g.x1 + 34; }
    let landed = null, wasOn = p.on; p.on = false;
    if (p.vy >= 0) {
      for (const g of terr) if (p.x > g.x0 - 10 && p.x < g.x1 + 10) { const gt = tAt(g, p.x), ramp = g.top1 !== undefined;
        if (py <= gt + (ramp ? 14 : 1) && (p.y >= gt || (ramp && wasOn && gt - p.y < 10))) { if (!landed || gt < landed.top) landed = { top: gt, dx: 0 }; } }
      if (has('bridge')) for (const gp of (L.gaps || [])) if (p.x > gp.x - 10 && p.x < gp.x + gp.w + 10 && bridgeGap(gp)) { const by = bridgeY(gp, p.x); if (py <= by + 2 && p.y >= by) { if (!landed || by < landed.top) landed = { top: by, dx: 0 }; powerUsed('bridge'); } }
      for (const pl of plats) if (p.x > pl.x - 12 && p.x < pl.x + pl.w + 12 && py <= pl.top + 1 && p.y >= pl.top) { if (!landed || pl.top < landed.top) landed = pl; }
      for (const pd of (L.pads || [])) if (p.x > pd.x && p.x < pd.x + pd.w && py <= pd.top + 60 && p.y >= pd.top) {      // walking into the trampoline bounces her too, no jump needed
        p.y = pd.top; p.vy = pd.pw || -19; p.squash = 0.7; pd.sq = 14; sfx.boing(); said.pad = 1; if (pd.st) { const bs = sts.find(o => o.id === pd.st); if (bs && !bs.done) bounceCount(bs); } burst(p.x, pd.top, 10, ['#fff', '#ffe14d'], 'star'); landed = 'pad'; }
      if (landed && landed !== 'pad') { p.y = landed.top; p.vy = 0; p.on = true; if (landed.dx) p.x += landed.dx; }
    }
    if (p.on && !wasOn) { p.hop2 = 0; p.squash = 0.8; if (p.wings) { p.wings = 0; Voice.sayIfFree('pr_09'); } }
    if (p.y > G + 260) {      // fell in a gap: never a loss, just a ride back
      if (!(L.gaps || []).length) { p.y = G - 240; p.vy = 0; return; }
      const gs = L.gaps.slice().sort((a, b) => Math.abs(a.x + a.w / 2 - p.x) - Math.abs(b.x + b.w / 2 - p.x)), g = gs[0]; falls++;
      p.x = falls >= 2 ? g.x + g.w + 90 : g.x - 90; if (falls >= 2) falls = 0;
      p.y = G - 240; p.vy = 0; p.vx = 0; p.bubble = 160; Voice.say(Math.random() < 0.5 ? 'pr_10' : 'pr_11');
    }
  }
  worldUpdate(dt);
  p.squash += (1 - p.squash) * 0.18 * dt;
  if (p.on && p.vx) p.run += 0.3 * dt;

  // puddle
  if (L.splash && p.on && p.y === G && p.x > L.splash.x && p.x < L.splash.x + L.splash.w && p.vx) {
    if (Math.random() < 0.3) parts.push({ x: p.x + rand(-20, 20), y: G - 4, vx: rand(-2, 2), vy: rand(-5, -2), life: 0.8, c: '#8fd3ff', s: rand(4, 8), shape: 'dot', g: 0.25 });
    if (!said.splash) { said.splash = 1; sfx.splash(); Voice.say('fr_05'); }
  }

  // items and stars
  const cx = p.x, cy = p.y - 62;
  // missed things (stage 4 first, then every carry stage): when she has walked far past one, it comes back to her, low and ahead, and the sparkle trail and the voice point at it
  if (L.recover && !fin && p.on && !locked) items.forEach(it => { if (it.got || it.hidden || it.x > p.x - 900) return;
    let nx = Math.min(L.len - 220, p.x + 420), g = groundAt(nx), n = 0; while (g === null && n++ < 8) { nx += 110; g = groundAt(Math.min(nx, L.len - 220)); }
    if (g === null) return; it.x = Math.min(nx, L.len - 220); it.y = g - 100; burst(it.x, it.y, 14, ['#ffe14d', '#fff'], 'star'); tone(660, 0.25, 'sine', 0.1, 990);
    trail = true; hintT = Math.max(hintT, 1200); Voice.say(L.noIns ? 'ins_25' : L.ins, 'items'); said.back = (said.back || 0) + 1; });
  items.forEach(it => { it.bob += 0.05 * dt; if (has('fetch')) fetchTo(it, cx, cy, dt); if (!it.got && !it.hidden && Math.hypot(it.x - cx, it.y - cy) < 72 && !(it.to && !pocketRoom(it))) pickup(it);
    if (!it.got && !it.hidden && hintT > 2400 && it === items.find(o => !o.got && !o.hidden)) { it.x += Math.sign(cx - it.x) * 1.4 * dt; it.y += Math.sign(cy - it.y) * 1.0 * dt; } });
  flyCheck(cx, cy, dt); if (has('fetch')) bonus.forEach(b => fetchTo(b, cx, cy, dt, 230));
  bonus.forEach(b => { if (!b.got && Math.hypot(b.x - cx, b.y - cy) < 60) { b.got = true; bonusN++; lastStar = T; sfx.star(); burst(b.x, b.y, 6, ['#ffe14d', '#fff'], 'star');
    if (bonusN === L.need) { Voice.say('pr_12'); if (got === items.length && stationsOK()) Voice.say(goLine(), 'friend'); } else if (bonusN % 10 === 0) praise(); } });
  stars.forEach(st => {
    if (!st.got && Math.hypot(st.x - cx, st.y - cy) < 66 && meter < 3) { st.got = true; st.back = 300; meter++; lastStar = T; sfx.star(); burst(st.x, st.y, 8, ['#ffe14d', '#fff'], 'star');
      if (meter === 3) { Voice.say('ex_03'); if (!save.sup) { save.sup = true; persist(); showButtons(); Voice.say('ins_08'); } $('bs').classList.add('ready', 'glow'); } }
    else if (st.got) { const need = items.find(o => o.high === st.g && !o.got); if (need && meter < 3 && !p.wings) { st.back -= dt; if (st.back <= 0) st.got = false; } }
  });

  // ONE mission at a time: the station she is busy with owns the voice, the hints and the glow until it is done or she walks away (0.75 s)
  if (act && (act.done || !stTrig(act))) { act.gone = (act.gone || 0) + dt; if (act.done || act.gone > 45) { act.gone = 0; act = null; } } else if (act) act.gone = 0;
  if (!act && !starBusy() && !fin) { let best = null, bd = 1e9; sts.forEach(s => { if (!stElig(s) || !stTrig(s)) return; const d = Math.abs(p.x - stPos(s).x); if (d < bd) { bd = d; best = s; } }); act = best; }
  { const mk = missionNow().key; if (mk !== lastMk) { lastMk = mk; Voice.q = Voice.q.filter(id => !Voice.qm[id] || Voice.qm[id] === mk); } }
  // stations: what she carries drops in when she walks up to the right place
  sts.forEach(st => { st.cd -= dt; st.t += dt;
    if (st.done) return;
    if (st.hint && !st.intro && (st.dance ? (!act && !starBusy() && stTrig(st) && readyFr()) : act === st)) { st.intro = 1; Voice.say(st.hint, 'st:' + st.id); if (st.kind === 'rhythm') glow('bd'); }
    if (st.auto) { if (st.armed > 0) { st.armed -= dt; if (st.armed <= 0) complete(st); }
      else if (st.ready) { if (Math.abs(p.x - st.x) < 520) { st.rdy += dt; if (st.rdy > 360) bake(st); } else st.rdy = 0; st.rmind = (st.rmind || 0) + dt; if (st.rmind > 700 && Voice.idle() && !act && !starBusy() && Math.abs(p.x - st.x) < 700) { st.rmind = 0; Voice.say('x_oven_tap', 'st:' + st.id); } }
      return; }
    if (st.dance) return;
    if (MINI[st.kind]) { miniUpdate(st, dt); return; }
    if (st.kind === 'riddle') {
      if (!st.asked && act === st) { st.asked = 1; Voice.say('l7_b'); Voice.say('fr_15'); Voice.say(st.want === 'red' ? 'ins_21' : 'ins_22', 'st:' + st.id); }
      if (st.asked) st.objs.forEach(o => { o.wob = Math.max(0, o.wob - dt);
        if (!st.done && Math.abs(p.x - o.x) < 80 && p.y > G - 130 && o.wob <= 0) {
          if (o.col === st.want) complete(st); else { o.wob = 60; sfx.boing(); if (st.cd <= 0) { st.cd = 300; Voice.say(st.want === 'red' ? 'ins_21' : 'ins_22', 'st:' + st.id); } } } });
      return; }
    if (st.stirring > 0) { if (p.on && Math.abs(p.x - st.x) < (st.r || 150) + 100) { st.dwc = (st.dwc || 0) + dt; if (st.dwc > 360) { st.dwc = 0; st.stirring = 0; complete(st); } } else st.dwc = 0; return; }
    if (COOK_PUT[st.kind]) { const i = putFirst(st);
      if (i >= 0 && p.on && Math.abs(p.x - st.x) < (st.r || 140)) { if (!st.toldPut && (!act || act === st)) { st.toldPut = 1; Voice.say('x_tap_put', 'st:' + st.id); } st.dwc = (st.dwc || 0) + dt; if (st.dwc > 360 && st.cd <= 0) cookPut(st, i); } else st.dwc = 0;
      return; }
    if (st.cd <= 0 && Math.abs(p.x - st.x) < (st.r || 140)) { const i = pocket.findIndex(o => o.to === st.id);
      if (i >= 0) { const o = pocket.splice(i, 1)[0]; st.last = o.kind; if (/^tea\d$/.test(o.col || '')) st.tea = o.col; st.have++; st.cd = 16; sfx.pop(); burst(st.x, G - 110, 10, RB, 'star'); if (st.have >= st.need) complete(st); else if (Math.random() < 0.4) praise(); } } });

  // friends she meets on the way: say what to do when she comes close, glow the button
  meets.forEach(m => { if (m.hop > 0) m.hop -= dt; if (!m.done && !m.seen && !fin && !act && !starBusy() && Math.abs(p.x - m.x) < 520) { m.seen = true; Voice.say(m.do === 'dance' ? 'ins_06' : 'ins_02'); glow(m.do === 'dance' ? 'bd' : 'bj'); } });
  // friend
  const near = Math.abs(p.x - L.friend.x) < 170;
  if (!fin && (goalMet() || readyFr()) && near && !sts.some(o => o.finish)) {
    if (L.auto) finish();
    else if (!arrived) { arrived = true; if (L.arriveSay) Voice.say(L.arriveSay); Voice.say('ins_06', 'friend'); glow('bd'); }
  }
  if (fin) {
    fin.t += dt; L.friend.fly = fin.t;
    if (L.friend.kind === 'tree') { L.friend.bloom = Math.min(1, fin.t / 150); p.x += (L.friend.x - 210 - p.x) * 0.05 * dt; p.face = 1; }   // step aside so the tree is seen
    if (p.on && fin.t % 46 < dt && fin.t < 230) { p.dance = 44; p.move = Math.floor(fin.t / 46) % 3; }
    if (Math.random() < 0.35) parts.push({ x: L.friend.x + rand(-260, 260), y: G - rand(260, 420), vx: rand(-1, 1), vy: rand(0.5, 2), life: 1.6, c: L.friend.kind === 'tree' ? '#ff9fd0' : RB[Math.floor(rand(0, 6))], s: rand(6, 11), shape: 'petal', g: 0.01 });
    if (fin.t > 260 && (Voice.idle() || fin.t > 900)) endLevel();      // never hang at the end if a voice clip does not finish
  }

  // help when she is stuck
  if (p.x > maxX + 220) { maxX = p.x; progress(); }
  if (!fin) { hintT += dt;
    const mi = missionNow(), ins = mi.ins;
    if (ins && hintT >= nextHint && Voice.idle()) {
      nextHint = hintT + 840; Voice.say(ins, mi.key); const tg = target();
      glow(ins === 'ins_06' || ins === 'x_rhythm' || ins === 'l6_b' ? 'bd' : (tg.y < p.y - 150 && Math.abs(tg.x - p.x) < 160) ? 'bj' : tg.x < p.x ? 'bl' : 'br'); }
    if (hintT > 1200) trail = true;
  }

  // parade and particles
  hist.push({ x: p.x, y: p.y, f: p.face }); if (hist.length > 900) hist.shift();
  followers.forEach(f => { if (f.enter !== undefined && f.enter < 1) f.enter += 0.012 * dt; if (f.flash > 0) f.flash -= dt; });
  parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; q.life -= 0.02 * dt; });
  parts = parts.filter(q => q.life > 0);
  flowers.forEach(f => f.t += dt);
  { const pz = sts.find(s => PUZ[s.kind] && Math.abs(p.x - s.x) < 760), camT = pz ? pz.x - 66 - VW / 2 : p.x - VW * 0.36;      // stages 16-18: the whole puzzle stays in view while she is at it
    camX += (clamp(camT, 0, Math.max(0, L.len - VW)) - camX) * 0.12 * dt; }
  camY += (clamp(p.y - 400, -480, 0) - camY) * 0.1 * dt;          // the view rises with her when she climbs up to clouds and branches
}

/* ---------- round 12 (Ashkeeper, 21 Nov 2026): unicorn flight and friend powers ----------
   Flight: after the halfway flag a unicorn waits on a little rainbow. Walk into it (or tap it): Bil'am gets wings for about
   13 s. Hold the green button (or a finger above her) to rise, let go to float down; she drifts forward by herself. A wave of
   sky stars and three rainbow rings (each ring = one more star) wait ahead. She can never crash: the ground pushes her up.
   Powers: the friends she picks each help in their own way. fetch = things and stars nearby float to her; hop = a second
   jump in the air; bridge = a rainbow bridge over gaps (not over a gap a plank bridge station is for). The power icon shows
   over the friend at the start and whenever it helps, and on the picker card. */
const POWER = { bird: 'fetch', pitzi: 'fetch', luna: 'fetch', moon: 'fetch', shluli: 'fetch', koko: 'fetch', mamabird: 'fetch',
  bouncy: 'hop', cloudunicorn: 'hop', anana: 'hop', princess1: 'hop', princess2: 'hop', bunicorn_pink: 'hop', bunicorn_blue: 'hop', bunicorn_mint: 'hop',
  bilam: 'bridge', armon: 'bridge', rhino: 'bridge', solomon: 'bridge', dad: 'bridge', sheba: 'bridge', camel: 'bridge', riddletree: 'bridge', grandpa: 'bridge', bobo: 'bridge' };
const POWER_ART = { fetch: 'glow', hop: 'bud', bridge: 'trail-leaf' };
const powerPath = k => 'art/storybook/' + POWER_ART[k] + '.webp';
let flyers = [], rings = [], jumpHeld = false;
const has = k => followers.some(f => POWER[f.kind] === k);
function powerUsed(k){ const f = followers.find(o => POWER[o.kind] === k); if (f) f.flash = 50; if (!said['pw_' + k]) { said['pw_' + k] = 1; Voice.sayIfFree('pr_16'); } }
function fetchTo(o, cx, cy, dt, r){
  if (o.got || o.hidden || (o.to && !pocketRoom(o))) return;
  const dx = cx - o.x, dy = cy - o.y, d = Math.hypot(dx, dy);
  if (d < (r || 280) && d > 20) { const sp = Math.min(d, 7.5 * dt); o.x += dx / d * sp; o.y += dy / d * sp;
    if (Math.random() < 0.3) parts.push({ x: o.x, y: o.y, vx: rand(-1, 1), vy: rand(-1, 1), life: 0.6, c: '#fff6b8', s: rand(4, 7), shape: 'star', g: 0 }); powerUsed('fetch'); }
}
const bridgeGap = gp => !sts.some(s => s.kind === 'bridge' && !s.done && s.x > gp.x - 400 && s.x < gp.x + gp.w + 400);
function bridgeY(gp, x){ const a = groundAt(gp.x - 2), b = groundAt(gp.x + gp.w + 2), ya = a === null ? G : a, yb = b === null ? G : b; return ya + (yb - ya) * clamp((x - gp.x) / gp.w, 0, 1); }
function setupFly(from){
  if (from === undefined) { flyers = []; rings = []; }
  if (L.noFly) return;
  let x = from !== undefined ? from : L.flyAt ? L.flyAt : L.rest ? L.rest.x + 260 : Math.round(L.len * 0.45), n = 0;      // Keeper 22 Nov: `from` = a second unicorn further on when the first one was walked past
  while ((groundAt(x) === null || inGap(x) || inGap(x - 80) || inGap(x + 80) || sts.some(s => Math.abs(s.x - x) < 450 || (s.pts || []).some(q => Math.abs((Array.isArray(q) ? q[0] : q) - x) < 220) || (s.zone && x > s.zone[0] - 200 && x < s.zone[1] + 200)) || (L.meets || []).some(m => Math.abs(m.x - x) < 300) || (L.pads || []).some(pd => x > pd.x - 280 && x < pd.x + pd.w + 300)) && n++ < 160) x += 60;
  const gy = groundAt(x); if (gy === null) return;
  flyers.push({ x, y: gy - 95, cd: 0, ride: false, used: false });
  for (let k = 0; k < 13; k++) { const sx = x + 260 + k * 190; if (sx > L.len - 300) break; bonus.push({ x: sx, y: Math.round(G - 250 - 150 * (0.5 + 0.5 * Math.sin(k * 0.8))), got: false, sky: 1 }); }
  [[760, 430], [1500, 300], [2250, 470]].forEach(([dx, hh]) => { if (x + dx < L.len - 300) rings.push({ x: x + dx, y: G - hh, got: false }); });
}
function startFly(fl){
  if (!fl || p.fly > 0 || fin || p.bubble > 0) return false;
  fl.ride = true; fl.used = true; p.fly = 780; p.on = false; p.vy = -9; p.wings = 1; p.dance = 0; p.hop2 = 0;
  sfx.sup(); Voice.say('ex_04'); burst(fl.x, fl.y, 30, RB, 'star'); glow('bj'); progress(); return true;
}
function tapFly(w){ const f = flyers.find(o => !o.ride && o.cd <= 0 && Math.hypot(w.x - o.x, w.y - o.y) < 120 && Math.abs(p.x - o.x) < 520); return !!(f && p.on && startFly(f)); }
function flyUpdate(dt, ax, flapNow){
  p.fly -= dt; p.wings = 1;
  p.vx = ax ? ax * 6.4 : (ptr.down ? 0 : 2.4); if (p.vx) p.face = p.vx < 0 ? -1 : 1;
  if (flapNow) { p.vy = Math.min(p.vy, -6.5); if ($('bj').classList.contains('glow')) glow(null); }
  if (jumpHeld) p.vy -= 0.5 * dt;
  if (ptr.down) { const w = ptrWorld(); p.vy += clamp((w.y + 60 - p.y) * 0.004, -0.55, 0.55) * dt; }
  p.vy = clamp((p.vy + 0.16 * dt) * 0.985, -8, 4);
  p.x = clamp(p.x + p.vx * dt, 60, L.len - 60); p.y += p.vy * dt;
  const gf = groundAt(p.x), floor = (gf === null ? G : gf) - 60;
  if (p.y > floor) { p.y += (floor - p.y) * Math.min(1, 0.35 * dt); p.vy = Math.min(p.vy, -2); }
  if (p.y < G - 640) { p.y = G - 640; p.vy = Math.max(p.vy, 0.5); }
  p.on = false;
  if (Math.random() < 0.7) parts.push({ x: p.x - 60 * p.face, y: p.y - 70 + rand(-14, 14), vx: -1.5 * p.face, vy: rand(-0.3, 0.3), life: 0.9, c: RB[Math.floor(T / 3) % 6], s: rand(6, 10), shape: 'dot', g: 0 });
  if (fin) p.fly = 0;
  if (p.fly <= 0) { p.fly = 0; p.vy = 0; flyers.forEach(f => { if (f.ride) { f.ride = false; f.cd = 420; } }); Voice.sayIfFree('pr_14'); }
}
function flyCheck(cx, cy, dt){
  if (flyers.length === 1 && !flyers[0].used && !flyers[0].ride && !(p.fly > 0) && !fin && p.x > flyers[0].x + 900 && L.len - p.x > 3400) setupFly(Math.round(p.x + 700));      // she walked past the unicorn: another one waits ahead, with its own stars and rings, so the flight is never lost
  flyers.forEach(f => { if (f.cd > 0) f.cd -= dt;
    if (!f.ride && f.cd <= 0 && !fin && p.on && !(p.dance > 0) && Math.abs(p.x - f.x) < 70 && Math.abs(p.y - (f.y + 95)) < 70) startFly(f); });
  rings.forEach(r => { if (!r.got && p.fly > 0 && Math.hypot(r.x - cx, r.y - cy) < 85) { r.got = true; bonusN++; sfx.star(); tone(784, 0.35, 'sine', 0.1, 1568); burst(r.x, r.y, 34, RB, 'star'); Voice.sayIfFree('pr_03'); } });
}
function drawFly(){
  if (has('bridge')) (L.gaps || []).forEach(gp => { if (!bridgeGap(gp)) return; const a = bridgeY(gp, gp.x), b = bridgeY(gp, gp.x + gp.w);
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = RB[i]; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(gp.x - 12, a + 4 + i * 6); ctx.lineTo(gp.x + gp.w + 12, b + 4 + i * 6); ctx.stroke(); } });
  rings.forEach(r => { if (r.got) return; const s = 1 + Math.sin(T * 0.1 + r.x) * 0.05;
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = RB[i]; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(r.x, r.y, (52 - i * 5) * s, (76 - i * 5) * s, 0, 0, 7); ctx.stroke(); } });
  flyers.forEach(f => { if (f.ride || f.cd > 0) return; const y = f.y + Math.sin(T * 0.07) * 10, im = IMG.cloudunicorn_happy || IMG.ufly_happy || IMG.ufly_a;
    circ(f.x, y, 92 + Math.sin(T * 0.12) * 8, 'rgba(255,255,255,.35)');
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = RB[i]; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(f.x, f.y + 95, 100 - i * 7, Math.PI, 2 * Math.PI); ctx.stroke(); }
    if (im) { const w = 170, hh = w * im.height / im.width; ctx.drawImage(im, f.x - w / 2, y - hh / 2, w, hh); } else star5(f.x, y, 40, '#fff');
    if (Math.random() < 0.15) parts.push({ x: f.x + rand(-80, 80), y: y + rand(-70, 50), vx: 0, vy: -0.6, life: 0.8, c: '#fff', s: rand(4, 8), shape: 'star', g: 0 }); });
}
const FSC = k => Math.min(1, 125 / (FH[k] || 125));      // walking friends at most 125 px tall (Noga on Bil'am is about 195)
function drawBadge(f, x, y, sc){ const pw = POWER[f.kind]; if (!pw || !(T < 420 || f.flash > 0)) return;
  const by = y - (FH[f.kind] || 120) * (sc || 1) - 40 + Math.sin(T * 0.15) * 4;
  spriteAt(IMG['storybook_' + POWER_ART[pw]], x, by, 64);
}

/* ---------- drawing: small helpers ---------- */
function circ(x, y, r, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function ell(x, y, rx, ry, c, rot){ ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7); ctx.fill(); }
function rr(x, y, w, h, r, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function face(x, y, s, happy, closed){
  ctx.fillStyle = '#3a2a3a';
  if (closed) { ctx.fillRect(x - s * 1.1, y, s * 0.8, 2); ctx.fillRect(x + s * 0.3, y, s * 0.8, 2); }
  else { circ(x - s * 0.7, y, s * 0.22, '#3a2a3a'); circ(x + s * 0.7, y, s * 0.22, '#3a2a3a'); circ(x - s * 0.64, y - s * 0.08, s * 0.08, '#fff'); circ(x + s * 0.76, y - s * 0.08, s * 0.08, '#fff'); }
  ctx.strokeStyle = '#3a2a3a'; ctx.lineWidth = Math.max(2, s * 0.14); ctx.lineCap = 'round'; ctx.beginPath();
  if (happy) ctx.arc(x, y + s * 0.35, s * 0.55, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.arc(x, y + s * 1.1, s * 0.45, 1.2 * Math.PI, 1.8 * Math.PI);
  ctx.stroke();
}
function star5(x, y, r, c){ ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }

/* ---------- drawing: friends (stand-ins; x,y = feet) ---------- */
const FH = { pitzi: 150, bird: 84, mamabird: 115, bobo: 135, dad: 250, shluli: 105, tree: 370, bilam: 168, koko: 170, armon: 230, anana: 230, rhino: 280, luna: 110, solomon: 260, riddletree: 330, princess1: 250, princess2: 250, grandpa: 250, cloudunicorn: 200, sheba: 250, camel: 230, moon: 330, bouncy: 240, bunicorn_pink: 170, bunicorn_blue: 170, bunicorn_mint: 170, shoshi: 250, jumbo: 240 };   // height of the whole picture frame, feet at the bottom
function drawFriend(kind, x, y, happy, o){
  o = o || {};
  const im0 = IMG[kind + (happy ? '_happy' : '_sad')] || IMG[kind], stand = !im0 && (kind === 'bouncy' || kind.indexOf('bunicorn') === 0), im = im0 || (stand ? IMG.cloudunicorn_happy : null);      // round 9: until Ghost's unicorns exist the little cloud unicorn, tinted, stands in
  ctx.save(); ctx.translate(x, y);
  if (o.face === -1) ctx.scale(-1, 1);
  if (o.bounce) ctx.translate(0, -Math.abs(Math.sin(T * 0.2 + x)) * 14);
  if (o.scale) ctx.scale(o.scale, o.scale);      // round 12: walking friends are drawn smaller so they never cover Noga or the play
  if (stand) { try { ctx.filter = 'hue-rotate(' + ({ bunicorn_blue: 170, bunicorn_mint: 90, bouncy: 300 }[kind] || 0) + 'deg)'; } catch (e) {} }
  if (im) { const h = FH[kind], w = h * im.width / im.height; ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); return; }
  const flap = Math.sin(T * 0.4) * 0.5;
  if (kind === 'bird' || kind === 'mamabird') {
    const s = kind === 'bird' ? 1 : 1.5, c = kind === 'bird' ? '#ffd84d' : '#6fb8ff', c2 = kind === 'bird' ? '#ffb52e' : '#4a8fe0';
    ctx.scale(s, s);
    ell(-16, -26, 14, 8, c2, happy ? flap - 0.6 : 0.5); circ(0, -24, 22, c); ell(4, -20, 13, 8, c2, happy ? -flap + 0.3 : 0.3);
    ctx.fillStyle = '#ff8a3c'; ctx.beginPath(); ctx.moveTo(19, -28); ctx.lineTo(33, -23); ctx.lineTo(19, -19); ctx.fill();
    circ(9, -31, 4, '#3a2a3a'); circ(10, -32, 1.4, '#fff');
    ctx.strokeStyle = '#ff8a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(-5, 0); ctx.moveTo(6, -3); ctx.lineTo(6, 0); ctx.stroke();
  } else if (kind === 'pitzi') {
    ell(-26, -84, 12, 26, '#c9a6ff', -0.4); ell(26, -84, 12, 26, '#c9a6ff', 0.4); circ(0, -44, 44, '#dcc4ff'); circ(0, -30, 26, '#f3e9ff');
    circ(-34, -34, 9, '#ffb3d9'); circ(34, -34, 9, '#ffb3d9'); circ(0, -40, 6, '#ff7fb5'); face(0, -54, 16, happy);
    ell(-20, -2, 14, 7, '#c9a6ff'); ell(20, -2, 14, 7, '#c9a6ff');
  } else if (kind === 'bobo') {
    const z = said.pad && T % 60 < 20;
    ell(0, -30, 78, 32, '#b98152'); ell(-60, -24, 16, 9, '#b98152', -0.6); circ(62, -44, 30, '#c99564'); ell(46, -62, 11, 20, '#8a5a34', -0.5); ell(80, -62, 11, 20, '#8a5a34', 0.5);
    ell(70, -36, 15, 11, '#f0d5b5'); circ(76, -40, 6, '#3a2a3a'); face(60, -52, 11, true, !z);
    if (T % 200 < 90 && !z) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('z', 96, -80 - (T % 200) * 0.2); }
  } else if (kind === 'dad') {          // Noga's dad, drawn in code until Ghost's dad_*.png arrive
    rr(-24, -78, 18, 78, 7, '#4a5a7a'); rr(6, -78, 18, 78, 7, '#4a5a7a'); rr(-34, -150, 68, 82, 20, '#e0793c');
    rr(-48, -144, 16, 60, 8, '#e0793c'); rr(32, -144, 16, 60, 8, '#e0793c'); circ(-40, -82, 9, '#f0c8a0'); circ(40, -82, 9, '#f0c8a0');
    circ(0, -178, 32, '#f0c8a0'); ctx.fillStyle = '#3a2a2a'; ctx.beginPath(); ctx.arc(0, -184, 33, Math.PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(70,50,50,.35)'; ctx.beginPath(); ctx.arc(0, -172, 30, 0.15, Math.PI - 0.15); ctx.fill();
    face(0, -178, 14, happy);
  } else if (kind === 'shluli') {
    ell(0, -4, 80, 16, '#8fd3ff'); ell(-10, -7, 50, 8, '#c4e9ff'); face(0, -9, 12, true);
  } else if (kind === 'tree') {
    const b = o.bloom || 0;
    ctx.strokeStyle = '#9a6a45'; ctx.lineCap = 'round';
    [[-70, -250, 16], [70, -255, 16], [-30, -295, 13], [36, -300, 13], [-110, -200, 11], [112, -205, 11]].forEach(q => { ctx.lineWidth = q[2]; ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(q[0] * 0.3, -210, q[0] + Math.sin(T * 0.05 + q[0]) * 4 * (0.3 + b), q[1]); ctx.stroke(); });
    rr(-30, -170, 60, 172, 20, '#b07a50'); ell(0, 0, 44, 10, '#9a6a45');
    face(0, -100, 17, happy);
    if (!happy) { circ(-26, -78, 7, 'rgba(255,150,170,.5)'); circ(26, -78, 7, 'rgba(255,150,170,.5)'); }
    [[-70, -250], [70, -255], [-30, -295], [36, -300], [-110, -200], [112, -205], [-52, -222], [54, -228], [0, -268], [-88, -232], [90, -236], [10, -230]].forEach((q, i) => {
      const k = clamp(b * 14 - i, 0, 1); if (k <= 0) { if (i < 6) circ(q[0], q[1], 5, '#a8d08a'); return; }
      const r = (15 + (i * 7) % 9) * k, c = ['#ff9fd0', '#ffb7dc', '#ff86c2'][i % 3];
      for (let a = 0; a < 5; a++) circ(q[0] + Math.cos(a * 1.257 + i) * r * 0.6, q[1] + Math.sin(a * 1.257 + i) * r * 0.6, r * 0.55, c);
      circ(q[0], q[1], r * 0.32, '#ffe14d'); });
  } else if (kind === 'sheba') {          // the Queen of Sheba, drawn in code until Ghost's sheba_*.png arrive
    rr(-30, -250 + 170, 60, 80, 8, '#d9a441'); ctx.fillStyle = happy ? '#b04fa0' : '#8a6a9a'; ctx.beginPath(); ctx.moveTo(-24, -170); ctx.lineTo(24, -170); ctx.lineTo(happy ? 62 : 50, 0); ctx.lineTo(happy ? -62 : -50, 0); ctx.closePath(); ctx.fill();
    rr(-30, -170, 60, 16, 6, '#ffd84d'); ctx.strokeStyle = '#b04fa0'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath();
    if (happy) { ctx.moveTo(-24, -160); ctx.lineTo(-62, -200); ctx.moveTo(24, -160); ctx.lineTo(62, -200); } else { ctx.moveTo(-24, -160); ctx.lineTo(-30, -110); ctx.moveTo(24, -160); ctx.lineTo(30, -110); } ctx.stroke();
    circ(0, -205, 28, '#a0673d'); ctx.fillStyle = '#2a1a1a'; ctx.beginPath(); ctx.arc(0, -210, 29, Math.PI, 0); ctx.fill(); face(0, -204, 12, happy);
    ctx.fillStyle = '#ffd028'; ctx.beginPath(); ctx.moveTo(-24, -228); ctx.lineTo(-24, -258); ctx.lineTo(-12, -242); ctx.lineTo(0, -264); ctx.lineTo(12, -242); ctx.lineTo(24, -258); ctx.lineTo(24, -228); ctx.fill();
  } else if (kind === 'camel') {
    const sw = Math.sin(T * 0.25) * 4;
    rr(-62 + sw * 0.4, -80, 14, 80, 6, '#c99a58'); rr(48 - sw * 0.4, -80, 14, 80, 6, '#c99a58'); rr(-36 - sw * 0.4, -80, 14, 80, 6, '#d8ac68'); rr(22 + sw * 0.4, -80, 14, 80, 6, '#d8ac68');
    ell(0, -110, 80, 40, '#e0b46e'); circ(-22, -156, 30, '#e0b46e'); circ(26, -150, 26, '#e0b46e'); rr(62, -190, 22, 100, 11, '#e0b46e'); ell(92, -202, 30, 22, '#e8c284', 0.1);
    face(90, -206, 8, true); ctx.fillStyle = '#ff7fb5'; rr(-50, -140, 100, 12, 6, happy ? '#ff7fb5' : '#9aa'); ctx.fillStyle = '#c99a58';
  } else if (kind === 'moon') {
    const g = ctx.createRadialGradient(0, -160, 20, 0, -160, 200); g.addColorStop(0, happy ? 'rgba(255,248,190,.9)' : 'rgba(200,205,255,.5)'); g.addColorStop(1, 'rgba(255,248,190,0)'); ctx.fillStyle = g; ctx.fillRect(-210, -360, 420, 400);
    circ(0, -160, 118, happy ? '#fff4b8' : '#d4d8f2'); circ(-50, -190, 18, happy ? '#f6e594' : '#bcc2e6'); circ(46, -120, 24, happy ? '#f6e594' : '#bcc2e6'); circ(60, -200, 12, happy ? '#f6e594' : '#bcc2e6');
    face(0, -160, 30, happy, !happy); if (happy) { circ(-60, -128, 14, 'rgba(255,150,170,.5)'); circ(60, -128, 14, 'rgba(255,150,170,.5)'); }
  } else if (kind === 'bilam') {
    const sw = Math.sin(T * 0.3) * 6;
    rr(-44 + sw * 0.3, -44, 12, 44, 5, '#8a8078'); rr(30 - sw * 0.3, -44, 12, 44, 5, '#8a8078');
    ell(0, -62, 56, 32, '#a39a90'); ell(-8, -54, 34, 18, '#bdb5ab');
    [['#ff7f9f', -0.9], ['#ffd84d', -0.6], ['#6fb8ff', -0.3]].forEach((w, i) => { ctx.strokeStyle = w[0]; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(-6 - i * 4, -92, 22, 9, w[1] + flap * 0.5, 0, 7); ctx.stroke(); });
    ell(56, -98, 24, 30, '#a39a90', 0.3); ell(66, -84, 15, 13, '#e8dfd2'); ell(44, -134, 8, 24, '#8a8078', -0.25); ell(64, -136, 8, 24, '#8a8078', 0.2);
    face(58, -104, 10, true); ctx.strokeStyle = '#6d645c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-54, -66); ctx.quadraticCurveTo(-76, -60, -70 + sw, -36); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- drawing: Noga on the unicorn (x,y = hooves) ---------- */
function drawHero(){
  const W = 170, H = 175.5, k = W / 310;
  ctx.save(); ctx.translate(p.x, p.y);
  ell(0, 4, 54 * (p.on ? 1 : 0.6), 10, 'rgba(0,0,0,.14)');
  if (p.dance > 0) { const d = 110 - p.dance;
    if (p.move === 0) ctx.translate(0, -Math.abs(Math.sin(d * 0.17)) * 46);
    else if (p.move === 1) ctx.scale(Math.cos(d * 0.17), 1);
    else ctx.rotate(Math.sin(d * 0.22) * 0.24);
    if (Math.random() < 0.4) parts.push({ x: p.x + rand(-50, 50), y: p.y - rand(20, 150), vx: rand(-1, 1), vy: rand(-2, -0.5), life: 0.9, c: RB[Math.floor(rand(0, 6))], s: rand(5, 10), shape: 'star', g: 0.02 });
  }
  ctx.scale(p.face, 1); ctx.scale(1 / Math.sqrt(p.squash), p.squash);
  if (p.on && p.vx) ctx.translate(0, Math.sin(p.run * 2) * 2);
  const sw = Math.sin(p.run) * 0.42 * (p.vx ? 1 : 0), back = p.on ? sw : -0.38, front = p.on ? -sw : 0.34;
  const leg = (key, q, rot) => { const im = IMG[key]; if (!im) return; ctx.save(); ctx.translate(q.hx * k - W / 2, q.hy * k - H); ctx.rotate(rot); ctx.drawImage(im, (q.bx - q.hx) * k, (q.by - q.hy) * k, q.w * k, q.h * k); ctx.restore(); };
  const painted = IMG.heroBody && IMG.heroBack && IMG.heroFront;
  const dkLegs = IMG.donkeyBody && IMG.donkeyBack && IMG.donkeyFront, dk = dkLegs ? IMG.donkeyBody : (IMG.donkeyFull || IMG.donkeyStand);      // round 3: Noga rides Bil'am (Ghost's leg-split set, else one whole picture, else the unicorn set)
  if (dk) {
    const dh = 195, sc = dh / dk.height, dw = dk.width * sc, left = -dw / 2, top = -dh;      // all pieces share the 914 x 1000 canvas; hips (268,681) and (626,678)
    if (p.wings && (IMG.donkeyWings || IMG.heroWings)) { const im = IMG.donkeyWings || IMG.heroWings, f = 0.72 + 0.28 * Math.sin(T * 0.5), ww = 215, wh = ww * im.height / im.width;
      ctx.save(); ctx.translate(left + 330 * sc, top + 500 * sc); ctx.rotate(-0.12 - 0.12 * Math.sin(T * 0.5)); ctx.scale(1, f); ctx.drawImage(im, -ww / 2, -wh * 0.7, ww, wh); ctx.restore(); }
    if (p.dance > 0 && IMG.donkeyHappy) { const hh = IMG.donkeyHappy; ctx.drawImage(hh, -dh * hh.width / hh.height / 2, -dh, dh * hh.width / hh.height, dh); }      // arms-up pose already has all four legs
    else if (dkLegs) {
      [[IMG.donkeyBack, 268, 681, back], [IMG.donkeyFront, 626, 678, front]].forEach(([im, hx, hy, an]) => { ctx.save(); ctx.translate(left + hx * sc, top + hy * sc); ctx.rotate(an); ctx.drawImage(im, -hx * sc, -hy * sc, dw, dh); ctx.restore(); });
      ctx.drawImage(IMG.donkeyBody, left, top, dw, dh);
    } else { ctx.save(); if (p.on && p.vx) ctx.rotate(Math.sin(p.run) * 0.035); ctx.drawImage(dk, left, top, dw, dh); ctx.restore(); }
  } else if (painted || IMG.heroFull) {
    // The three layers share the full sprite canvas. Rotate each leg at its hip.
    const scale = W / 911, top = -1000 * scale, left = -W / 2;
    const swingLeg = (im, hx, hy, angle) => {
      ctx.save();
      ctx.translate(left + hx * scale, top + hy * scale);
      ctx.rotate(angle);
      ctx.drawImage(im, -hx * scale, -hy * scale, W, -top);
      ctx.restore();
    };
    if (p.wings && IMG.heroWings) {       // Noga's pencil-drawn wings, behind the unicorn's shoulder
      const f = 0.72 + 0.28 * Math.sin(T * 0.5), ww = 215, wh = ww * 237 / 500;
      ctx.save(); ctx.translate(left + 470 * scale, top + 470 * scale); ctx.rotate(-0.12 - 0.12 * Math.sin(T * 0.5)); ctx.scale(1, f);
      ctx.drawImage(IMG.heroWings, -ww / 2, -wh * 0.7, ww, wh); ctx.restore(); }
    if (p.dance > 0 && IMG.heroHappy) ctx.drawImage(IMG.heroHappy, left, top, W, -top);
    else if (painted) {
      swingLeg(IMG.heroBack, 286, 690, back);
      swingLeg(IMG.heroFront, 583, 666, front);
      ctx.drawImage(IMG.heroBody, left, top, W, -top);
    } else ctx.drawImage(IMG.heroFull, left, top, W, -top);
  } else if (IMG.body) {
    leg('legA', { bx: 78, by: 228, w: 83, h: 92, hx: 119, hy: 250 }, back);
    leg('legB', { bx: 175, by: 228, w: 69, h: 92, hx: 210.5, hy: 250 }, front);
    ctx.drawImage(IMG.body, -W / 2, -H, W, 310 * k);
  } else { ell(0, -60, 60, 34, '#fff'); circ(56, -100, 26, '#fff'); rr(-40, -34, 12, 34, 5, '#fff'); rr(30, -34, 12, 34, 5, '#fff'); }
  // pencil-drawn wings for the super jump
  if (p.wings && !dk && !(IMG.heroWings && (painted || IMG.heroFull))) { const f = Math.sin(T * 0.5) * 0.5; ctx.lineWidth = 4; ctx.lineCap = 'round';
    RB.forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.ellipse(-22 - i * 5, -112 - i * 4, 40 - i * 3, 13, -0.9 + f - i * 0.08, 0, 7); ctx.stroke(); }); }
  if (!dk && !painted && !IMG.heroFull) {
  // Draw the rider only when the painted sprite is unavailable.
  ctx.save(); ctx.translate(-12, -96);
  rr(-4, 2, 13, 26, 6, '#f08fc0');                                   // leg, pink trousers
  rr(-15, -30, 30, 36, 12, '#2bb5a8');                               // teal sweatshirt
  ctx.fillStyle = '#ff7fb5'; ctx.beginPath(); ctx.arc(-4, -14, 4, 0, 7); ctx.arc(4, -14, 4, 0, 7); ctx.moveTo(-8, -12); ctx.lineTo(0, -4); ctx.lineTo(8, -12); ctx.fill();   // heart
  const arm = p.dance > 0 || !p.on ? -1.9 : -0.3; ctx.strokeStyle = '#2bb5a8'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(8, -20); ctx.lineTo(8 + Math.cos(arm) * 22, -20 + Math.sin(arm) * 22); ctx.stroke();
  circ(8 + Math.cos(arm) * 24, -20 + Math.sin(arm) * 24, 5, '#ffe0cc');
  ell(-9, -44, 15, 22, '#b07a4a', 0.25); circ(0, -48, 18, '#ffe0cc'); ctx.fillStyle = '#b07a4a'; ctx.beginPath(); ctx.arc(-1, -52, 18.5, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
  circ(7, -47, 2.8, '#3f8fe0'); circ(-2, -47, 2.8, '#3f8fe0'); ctx.strokeStyle = '#c0546a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(3, -42, 6, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#ffc928'; ctx.beginPath(); ctx.moveTo(-11, -64); ctx.lineTo(-11, -77); ctx.lineTo(-5, -70); ctx.lineTo(0, -80); ctx.lineTo(5, -70); ctx.lineTo(11, -77); ctx.lineTo(11, -64); ctx.fill();
  ctx.restore();
  }
  ctx.restore();
  if (p.bubble > 0) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y - 85, 125, 0, 7); ctx.stroke(); circ(p.x, p.y - 85, 125, 'rgba(190,230,255,.3)'); ell(p.x - 50, p.y - 150, 26, 12, 'rgba(255,255,255,.6)', -0.6); }
}

/* ---------- drawing: things ---------- */
/* draw a picture centred at (cx, cy) inside a box of size `box`, keeping its shape (the new pictures are not all square) */
function fit(im, cx, cy, box){ const a = im.width / im.height, w = a >= 1 ? box : box * a, h = a >= 1 ? box / a : box; ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h); }
/* 18 Dec, one art style: the petal and the star were painted without the dark-plum outline the rest has. Draw it once and keep it. */
const INKED = new Map();
function inked(im){
  if (!im || !im.width) return im;
  let c = INKED.get(im); if (c) return c;
  const size = 200, edge = 7, k = size / Math.max(im.width, im.height), w = Math.round(im.width * k), h = Math.round(im.height * k);
  const line = document.createElement('canvas'); line.width = w + edge * 2; line.height = h + edge * 2;
  const g = line.getContext('2d');
  for (let i = 0; i < 16; i++) g.drawImage(im, edge + Math.cos(i * Math.PI / 8) * edge, edge + Math.sin(i * Math.PI / 8) * edge, w, h);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#6b3355'; g.fillRect(0, 0, line.width, line.height);
  g.globalCompositeOperation = 'source-over'; g.drawImage(im, edge, edge, w, h);
  INKED.set(im, line); return line;
}
/* the painted cream bar behind every counter */
function panel(x, y, w, h){
  if (IMG.ui_goal_bar) ctx.drawImage(IMG.ui_goal_bar, x - w * .04, y - h * .1, w * 1.08, h * 1.2);
  else rr(x, y, w, h, h / 2, 'rgba(255,255,255,.85)');
}
function drawItem(kind, x, y, col, t){
  let tea = null; if ((kind === 'teacup' || kind === 'teapot') && /^tea\d$/.test(col || '')) { tea = col; col = null; }      // d2: tea colour = colour of the first flower
  const im = IMG['item_' + kind + (col ? '_' + col : '')] || (kind === 'teapot' ? IMG.prop_teapot : null);
  ctx.save(); ctx.translate(x, y + Math.sin(t) * 7);
  if (im) { if (kind === 'feather') ctx.rotate(Math.sin(t * 0.6) * 0.18); fit(kind === 'petal' || kind === 'star' ? inked(im) : im, 0, 0, 88); if (tea) { const tc = { tea1: '#ff8fa0', tea2: '#ffd84d', tea3: '#c8a2ff' }[tea]; ell(0, 34, 30, 8, tc); for (let q = 0; q < 3; q++) circ(-14 + q * 14, -48 - ((T * 1.2 + q * 12) % 34), 7, tc); } ctx.restore(); return; }
  if (kind === 'feather') { ctx.rotate(-0.6); RB.forEach((c, i) => ell(0, -24 + i * 9, 13 - Math.abs(i - 2.5) * 2.4, 8, c)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 40); ctx.stroke(); }
  else if (kind === 'bubble') { circ(0, 0, 30, COL[col][0]); circ(0, 0, 30, 'rgba(255,255,255,.25)'); ell(-11, -12, 9, 5, 'rgba(255,255,255,.85)', -0.6); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke(); }
  else if (kind === 'gem') { ctx.fillStyle = '#7fd8ff'; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(-14, -26); ctx.lineTo(14, -26); ctx.lineTo(26, -8); ctx.lineTo(0, 28); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ff9fd0'; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(0, -8); ctx.lineTo(0, 28); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(26, -8); ctx.moveTo(-14, -26); ctx.lineTo(0, -8); ctx.lineTo(14, -26); ctx.stroke(); }
  else if (kind === 'moonstar') { star5(0, 0, 32, '#dfe6ff'); star5(-3, -3, 16, '#fff'); }
  else if (kind === 'shootingstar') { ctx.strokeStyle = 'rgba(255,230,130,.7)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(-40, -44); ctx.stroke(); star5(0, 0, 26, '#ffd028'); star5(-3, -3, 10, '#fff6b8'); }
  else if (kind === 'chick') { circ(0, 4, 24, '#ffe14d'); circ(0, -14, 15, '#ffe14d'); ctx.fillStyle = '#ff9f43'; ctx.beginPath(); ctx.moveTo(12, -14); ctx.lineTo(24, -10); ctx.lineTo(12, -6); ctx.fill(); circ(5, -18, 3, '#3a2a3a'); }
  else if (kind === 'numbubble') { circ(0, 0, 36, 'rgba(160,220,255,.5)'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.stroke(); ell(-13, -14, 10, 5, 'rgba(255,255,255,.85)', -0.6); }
  else if (kind === 'water_drop') { ctx.fillStyle = '#5fb8ff'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(26, -2, 24, 26, 0, 28); ctx.bezierCurveTo(-24, 26, -26, -2, 0, -30); ctx.fill(); ell(-8, 6, 5, 9, 'rgba(255,255,255,.7)', 0.2); }
  else if (kind === 'candy') { const cc = { '1': '#ff8fc7', '2': '#7fc4ff', '3': '#ffd84d' }[col] || '#ff8fc7'; ctx.fillStyle = cc; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-40, -16); ctx.lineTo(-40, 16); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(40, -16); ctx.lineTo(40, 16); ctx.closePath(); ctx.fill(); circ(0, 0, 22, cc); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 13, 0.6, 2.6); ctx.stroke(); ell(-8, -10, 6, 3, 'rgba(255,255,255,.8)', -0.6); }
  else if (kind === 'lollipop') { ctx.rotate(-0.45); ctx.fillStyle = '#fff'; ctx.fillRect(-3, 8, 6, 36); circ(0, -10, 27, '#ff8fc7'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); for (let a = 0.3; a < 12; a += 0.3) ctx.lineTo(Math.cos(a) * a * 2.1, -10 + Math.sin(a) * a * 2.1); ctx.stroke(); ell(-10, -22, 7, 3.5, 'rgba(255,255,255,.7)', -0.6); }
  else if (kind === 'candycane') { ctx.rotate(0.25); ctx.lineCap = 'round'; const hook = () => { ctx.beginPath(); ctx.moveTo(-10, 40); ctx.lineTo(-10, -12); ctx.arc(6, -12, 16, Math.PI, 0); ctx.lineTo(22, -2); }; ctx.strokeStyle = '#fff'; ctx.lineWidth = 15; hook(); ctx.stroke(); ctx.strokeStyle = '#ff4f6f'; ctx.lineWidth = 15; ctx.setLineDash([9, 11]); hook(); ctx.stroke(); ctx.setLineDash([]); }
  else if (kind === 'chocstar') { star5(0, 2, 32, '#5e3220'); star5(-1, 0, 25, '#7b4a2e'); star5(-3, -3, 12, '#a8683f'); ell(-9, -13, 5, 3, 'rgba(255,255,255,.5)', -0.6); }
  else if (kind === 'sugar') { rr(-22, -22, 44, 44, 9, '#e3eefc'); rr(-22, -24, 44, 42, 9, '#fff'); star5(9, -8, 7, '#bfe9ff'); star5(-9, 9, 5, '#d6efff'); }
  else if (kind === 'chocbar') { rr(-28, -21, 56, 42, 7, '#5e3220'); rr(-28, -23, 56, 40, 7, '#7b4a2e'); ctx.strokeStyle = '#5e3220'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-9, -23); ctx.lineTo(-9, 17); ctx.moveTo(10, -23); ctx.lineTo(10, 17); ctx.moveTo(-28, -4); ctx.lineTo(28, -4); ctx.stroke(); rr(-24, -20, 16, 6, 3, 'rgba(255,255,255,.28)'); }
  else if (kind === 'strawberry') { ctx.fillStyle = '#ff4f6f'; ctx.beginPath(); ctx.moveTo(-24, -10); ctx.bezierCurveTo(-26, 20, -8, 32, 0, 32); ctx.bezierCurveTo(8, 32, 26, 20, 24, -10); ctx.bezierCurveTo(14, -20, -14, -20, -24, -10); ctx.fill(); ctx.fillStyle = '#4fae5a'; for (let i = -2; i <= 2; i++) ell(i * 7, -18, 6, 12, '#4fae5a', i * 0.5); [[-10, 0], [6, -4], [12, 10], [-4, 14], [-14, 14], [0, 24]].forEach(q => ell(q[0], q[1], 2, 3.4, '#ffe9a8')); }
  else if (kind === 'petal') { ctx.rotate(Math.sin(t * 0.7) * 0.4); ctx.fillStyle = '#ff8fc7'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(30, -12, 22, 26, 0, 30); ctx.bezierCurveTo(-22, 26, -30, -12, 0, -30); ctx.fill(); ell(-5, -4, 5, 12, '#ffc4e2', 0.2); }
  ctx.restore();
}
let marshPic = null;
function drawPlat(pl){
  if (pl.kind === 'marsh' && IMG.prop_cloud) {
    if (!marshPic) { const b = PB.cloud; marshPic = document.createElement('canvas'); marshPic.width = b[2]; marshPic.height = b[3]; const c = marshPic.getContext('2d'); c.drawImage(IMG.prop_cloud, b[0], b[1], b[2], b[3], 0, 0, b[2], b[3]); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,150,200,.38)'; c.fillRect(0, 0, b[2], b[3]); }
    const dw = pl.w * 1.2; ctx.drawImage(marshPic, pl.x + pl.w / 2 - dw / 2, pl.top - 12, dw, dw * marshPic.height / marshPic.width * .82); return; }
  if (pl.vine && art('branch_vine', pl.x + pl.w / 2, pl.top - 30 + pl.w * 1.3 * 81 / 176, pl.w * 1.3)) return;
  const x = pl.x, y = pl.top, w = pl.w;
  const pim = IMG[pl.kind === 'bigbubble' ? 'item_bigbubble' : 'prop_' + pl.kind], pb = PB[pl.kind];
  if (pim && pb && pl.dw) {
    const cx = x + w / 2, dw = pl.dw, dh = pl.h, sc = dw / pb[2];
    let dy = pl.rest ? y - dh * 0.06 : pl.kind === 'cloud' ? y - dh * 0.12 : pl.kind === 'branch' ? y - dh * 0.42 : y - 6;
    if (pl.kind === 'bigbubble') ctx.globalAlpha = 0.92;
    ctx.drawImage(pim, pb[0], pb[1], pb[2], pb[3], cx - dw / 2, dy, dw, dh); ctx.globalAlpha = 1; return; }
  if (pl.kind === 'stone') { rr(x - 6, y, w + 12, G - y + 6, 22, '#b9b3c4'); rr(x + 4, y + 5, w * 0.5, 9, 5, '#d6d1de'); }
  else if (pl.kind === 'rock') { rr(x - 6, y, w + 12, G - y + 6, 30, '#a59db5'); rr(x + 10, y + 7, w * 0.45, 10, 5, '#c9c3d6'); }
  else if (pl.kind === 'mushroom') { rr(x + w / 2 - 22, y + 20, 44, G - y - 16, 16, '#fff3e2'); ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + 26, w / 2 + 14, 30, 0, Math.PI, 0); ctx.fill(); circ(x + w * 0.3, y + 12, 8, '#fff'); circ(x + w * 0.62, y + 8, 6, '#fff'); circ(x + w * 0.82, y + 17, 5, '#fff'); }
  else if (pl.kind === 'stump') { rr(x - 4, y, w + 8, G - y + 4, 12, '#a8744c'); ell(x + w / 2, y + 5, w / 2 + 4, 9, '#d9b48a'); ctx.strokeStyle = '#b98d62'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + w / 2, y + 5, w / 4, 4, 0, 0, 7); ctx.stroke(); }
  else if (pl.kind === 'branch') { rr(x + w - 46, y - 150, 54, G - y + 150, 20, '#8f623f'); rr(x - 10, y, w + 10, 22, 11, '#a8744c'); for (let i = 0; i < 6; i++) circ(x + i * w / 5, y + 26 + (i % 2) * 8, 20, i % 2 ? '#7fcf7a' : '#63bd69'); circ(x + w - 20, y - 150, 80, '#63bd69'); circ(x + w + 30, y - 120, 60, '#7fcf7a'); }
  else if (pl.kind === 'cloud') { for (let i = 0; i < 4; i++) circ(x + 16 + i * (w - 32) / 3, y + 22 - (i % 2) * 6, 30, '#fff'); rr(x, y, w, 26, 13, '#fff'); }
  else if (pl.kind === 'cotton') { const bl = ['#ffc2e4', '#cfe8ff', '#fff0b8'][Math.floor(x / 220) % 3]; for (let i = 0; i < Math.round(w / 46); i++) circ(x + 22 + i * (w - 44) / Math.max(1, Math.round(w / 46) - 1), y + 26 + (i % 2) * 8, 30, i % 2 ? '#ffd9ee' : bl); rr(x, y, w, 34, 17, bl); rr(x + 8, y + 4, w - 16, 10, 5, 'rgba(255,255,255,.65)'); for (let i = 0; i < 5; i++) star5(x + 20 + ((i * 53 + x) % Math.max(40, w - 40)), y + 18 + (i % 2) * 8, 4, '#fff'); }
  else if (pl.kind === 'marsh') { rr(x, y + 6, w, 52, 24, '#f2e4ea'); rr(x, y, w, 52, 24, '#fff'); rr(x + 10, y + 6, w - 20, 10, 5, 'rgba(255,184,214,.55)'); ctx.strokeStyle = 'rgba(255,170,205,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 24, y + 30); ctx.lineTo(x + w - 24, y + 30); ctx.stroke(); }
  else if (pl.kind === 'bigbubble') { const cx = x + w / 2, r = w / 2 + 6; circ(cx, y + r - 8, r, 'rgba(160,220,255,.55)'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, y + r - 8, r, 0, 7); ctx.stroke(); ell(cx - 30, y + 18, 22, 10, 'rgba(255,255,255,.8)', -0.5);
    RB.forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = 0.5; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, y + r - 8, r - 8 - i * 4, 0.9, 2.2); ctx.stroke(); }); ctx.globalAlpha = 1; }
}

/* ---------- drawing: worlds ---------- */
function hills(par, base, amp, c, f){ ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, VH); for (let sx = 0; sx <= VW + 40; sx += 40) { const wx = sx + camX * par; ctx.lineTo(sx, base - Math.sin(wx * f) * amp - Math.sin(wx * f * 2.3 + 1) * amp * 0.4); } ctx.lineTo(VW, VH); ctx.fill(); }
function paintGround(segment, image) {
  const { x0, x1, top, top1 = top } = segment;
  const left = Math.max(camX, x0), right = Math.min(camX + VW, x1);
  if (right <= left) return;
  const tile = 360, slope = (top1 - top) / (x1 - x0);
  ctx.save();
  ctx.transform(1, slope, 0, 1, x0, top);
  ctx.beginPath();
  ctx.rect(left - x0, -5, right - left, VH + 5);
  ctx.clip();
  const inset = Math.max(2, Math.round(image.width * .06));
  const brushWidth = image.width - inset * 2, scale = tile / brushWidth;
  const soilTop = Math.floor(image.height * .5), soil = Math.floor(image.height * .3), cap = soilTop + soil;
  const capH = cap * scale, soilH = soil * scale;
  for (let tx = Math.floor(left / tile) * tile; tx < right; tx += tile) {
    ctx.save();
    ctx.translate(tx - x0, -5);
    // Alternate the direction so the painted left and right edges meet.
    const flip = Math.floor(tx / tile) % 2;
    if (flip) { ctx.translate(tile, 0); ctx.scale(-1, 1); }
    // Every second soil row is upside down, so the rows meet without a seam.
    for (let y = capH, row = 0; y < VH; y += soilH, row++) {
      ctx.save();
      if (row % 2) ctx.translate(0, y);
      else { ctx.translate(0, y + soilH); ctx.scale(1, -1); }
      ctx.drawImage(image, inset, soilTop, brushWidth, soil, 0, -.6, tile + .6, soilH + 1.2);
      ctx.restore();
    }
    ctx.drawImage(image, inset, 0, brushWidth, cap, 0, 0, tile + .6, capH + .6);
    ctx.restore();
  }
  // a soft shade toward the bottom, so the repeated soil does not read as a pattern
  const shade = ctx.createLinearGradient(0, capH, 0, capH + 170); shade.addColorStop(0, 'rgba(120,55,45,0)'); shade.addColorStop(1, 'rgba(120,55,45,.32)');
  ctx.fillStyle = shade; ctx.fillRect(left - x0, capH - 6, right - left, VH);
  ctx.restore();
}
function drawWorld(){
  const n = L.name, im = (fx && IMG.bg_finale) || IMG['bg_' + n] || (n === 'party' ? IMG.bg_party_fallback : null);
  const sky = { garden: ['#bfe9ff', '#eafff0'], rainbow: ['#ffdff3', '#e6dcff'], forest: ['#cdeccf', '#f4ffd9'], sky: ['#ffb78a', '#f6c7ee'], bouncy: ['#ffd9f0', '#cfe9ff'], candy: ['#ffd6ec', '#d8f3ff'], jungle: ['#cfeeb0', '#f4ffd9'], deepsea: ['#2a8fcf', '#0f5fa8'], farm: ['#bfe3ff', '#f1ffe0'], shabbat: ['#ffe2a6', '#fff3d6'], night: ['#1f2a5e', '#4b5fa8'], castle: ['#bfe9ff', '#ffe8f6'], party: ['#bfe9ff', '#ffe8f6'], oasis: ['#ff9f7a', '#ffe9b8'], moon: ['#150f46', '#4a3a9a'] }[n] || ['#bfe9ff', '#eafff0'];
  const gr = ctx.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  if (im && (n === 'flowers' || n === 'maccabees')) {
    ctx.drawImage(im, 0, 0, VW, VH);
    return;
  }
  if (im) {
    const h = VH, w = h * im.width / im.height, travel = camX * .4, by = -camY * .4;
    let tile = Math.floor(travel / w);
    for (let x = tile * w - travel; x < VW; x += w, tile++) {
      ctx.save();
      ctx.translate(x + (tile % 2 ? w : 0), 0);
      if (tile % 2) ctx.scale(-1, 1);
      if (by > 0) ctx.drawImage(im, 0, 0, im.width, 6, 0, 0, w + .5, by + 2);
      ctx.drawImage(im, 0, by, w + .5, h);
      ctx.restore();
    }
  }
  else if (n === 'garden') {
    ctx.lineWidth = 16; RB.forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(VW * 0.7 - camX * 0.05, G + 60, 430 - i * 16, Math.PI, 0); ctx.stroke(); }); ctx.globalAlpha = 1;
    circ(140 - camX * 0.02, 110, 56, '#fff3a8'); hills(0.15, 420, 50, '#c9efc4', 0.004); hills(0.3, 480, 36, '#a9e3a4', 0.006);
    for (let i = 0; i < 9; i++) { const x = ((i * 370 - camX * 0.2) % (VW + 300) + VW + 300) % (VW + 300) - 150; for (let j = 0; j < 4; j++) circ(x + j * 42, 120 + (i % 3) * 46 - (j % 2) * 12, 34, 'rgba(255,255,255,.85)'); }
  } else if (n === 'rainbow') {
    for (let i = 0; i < 12; i++) { const x = ((i * 310 - camX * (0.15 + (i % 3) * 0.08)) % (VW + 300) + VW + 300) % (VW + 300) - 150; for (let j = 0; j < 4; j++) circ(x + j * 46, 150 + (i % 4) * 90 - (j % 2) * 14, 40, 'rgba(255,255,255,.8)'); }
    for (let i = 0; i < 14; i++) star5(((i * 263 - camX * 0.1) % VW + VW) % VW, 60 + (i * 97) % 300, 7 + Math.sin(T * 0.06 + i) * 3, '#fff8c4');
  } else if (n === 'bouncy') {
    hills(0.1, 430, 50, '#ffd0ea', 0.004); hills(0.25, 490, 36, '#cfe8ff', 0.006);
    for (let i = 0; i < 9; i++) { const x = ((i * 470 - camX * 0.22) % (VW + 500) + VW + 500) % (VW + 500) - 250, cc = ['#ff9fd0', '#9fd0ff', '#ffe28a'][i % 3], by = 520 - camY * 0.2;       // far away inflatable castles
      rr(x, by - 140, 150, 140, 18, cc); circ(x + 12, by - 140, 30, cc); circ(x + 75, by - 160, 36, cc); circ(x + 138, by - 140, 30, cc); rr(x + 60, by - 90, 30, 90, 14, 'rgba(255,255,255,.55)'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 75, by - 196); ctx.lineTo(x + 75, by - 230); ctx.stroke(); ctx.fillStyle = '#ff5fa8'; ctx.fillRect(x + 75, by - 230, 22, 14); }
    for (let i = 0; i < 8; i++) { const x = ((i * 410 - camX * 0.4) % (VW + 400) + VW + 400) % (VW + 400) - 200; ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, 540); ctx.lineTo(x, 430); ctx.stroke(); circ(x, 410, 34, ['#ff8fc7', '#7fc4ff', '#ffd84d'][i % 3]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, 410, 20, 0.5, 4.5); ctx.stroke(); }
    for (let i = 0; i < 9; i++) { const x = ((i * 330 - camX * 0.12) % (VW + 300) + VW + 300) % (VW + 300) - 150; for (let j = 0; j < 4; j++) circ(x + j * 44, 110 + (i % 3) * 60 - (j % 2) * 12, 32, 'rgba(255,255,255,.88)'); }
  } else if (n === 'candy') {
    hills(0.1, 430, 52, '#ffd0ea', 0.004); hills(0.25, 490, 36, '#cdeedd', 0.006);
    for (let i = 0; i < 8; i++) { const x = ((i * 430 - camX * 0.25) % (VW + 450) + VW + 450) % (VW + 450) - 220, cc = ['#ff8fc7', '#7fc4ff', '#ffd84d', '#b79bff'][i % 4]; ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, 330, 6, 200); circ(x, 310, 46, cc); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); for (let a = 0.3; a < 11; a += 0.3) ctx.lineTo(x + Math.cos(a) * a * 3.8, 310 + Math.sin(a) * a * 3.8); ctx.stroke(); }
    for (let i = 0; i < 9; i++) { const x = ((i * 330 - camX * 0.12) % (VW + 300) + VW + 300) % (VW + 300) - 150; for (let j = 0; j < 4; j++) circ(x + j * 44, 110 + (i % 3) * 60 - (j % 2) * 12, 32, i % 2 ? 'rgba(255,214,238,.9)' : 'rgba(207,232,255,.9)'); }
    for (let i = 0; i < 30; i++) { const sx = ((i * 211 - camX * 0.3) % VW + VW) % VW, sy = (T * 0.8 + i * 71) % 520; ctx.fillStyle = ['#ff8fc7', '#7fc4ff', '#ffd84d', '#9be7b0'][i % 4]; ctx.save(); ctx.translate(sx, sy); ctx.rotate(i + T * 0.03); ctx.fillRect(-6, -2, 12, 4); ctx.restore(); }
  } else if (n === 'oasis') {
    circ(VW * 0.72 - camX * 0.02, 150 - camY * 0.2, 90, '#fff1b0'); circ(VW * 0.72 - camX * 0.02, 150 - camY * 0.2, 130, 'rgba(255,241,176,.3)');
    hills(0.1, 430, 50, '#f5c987', 0.004); hills(0.25, 490, 40, '#eab96b', 0.006);
    for (let i = 0; i < 5; i++) { const x = ((i * 520 - camX * 0.3) % (VW + 400) + VW + 400) % (VW + 400) - 200; ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, 520); ctx.quadraticCurveTo(x + 12, 440, x + 4, 380); ctx.stroke(); for (let a = 0; a < 5; a++) { ctx.strokeStyle = '#4c9657'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + 4, 380); ctx.quadraticCurveTo(x + 4 + Math.cos(a * 1.26 - 0.3) * 40, 350 + Math.sin(a) * 10, x + 4 + Math.cos(a * 1.26 - 0.3) * 70, 390 + Math.abs(Math.sin(a)) * 24); ctx.stroke(); } }
  } else if (n === 'moon') {
    for (let i = 0; i < 40; i++) star5(((i * 197 - camX * 0.08) % VW + VW) % VW, 30 + (i * 83) % 420 - camY * 0.2, 3 + (i % 3) + Math.sin(T * 0.07 + i) * 1.4, '#fff8c4');
    circ(VW * 0.78 - camX * 0.03, 140 - camY * 0.2, 80, '#fff4b8'); circ(VW * 0.78 - camX * 0.03, 140 - camY * 0.2, 118, 'rgba(255,244,184,.25)');
    hills(0.12, 420, 70, '#5b4aa8', 0.004); hills(0.28, 490, 50, '#7b68c8', 0.006);
  } else {
    hills(0.15, 400, 40, '#a8d9a0', 0.005);
    for (let i = 0; i < 16; i++) { const par = 0.25 + (i % 3) * 0.12, x = ((i * 260 - camX * par) % (VW + 300) + VW + 300) % (VW + 300) - 150, w = 44 + (i % 3) * 22; rr(x, -20, w, G + 20, 0, ['#7fae78', '#6f9f6c', '#8bbd82'][i % 3]); circ(x + w / 2, 40 + (i % 4) * 30, 120, 'rgba(120,190,110,.5)'); }
    for (let i = 0; i < 18; i++) circ(((i * 211 - camX * 0.5) % VW + VW) % VW + Math.sin(T * 0.03 + i) * 20, 180 + (i * 53) % 300 + Math.cos(T * 0.04 + i) * 14, 4 + Math.sin(T * 0.1 + i) * 2, 'rgba(255,250,170,.9)');
  }
  // ground: one block per terrain segment; the space between segments is a gap
  ctx.save(); ctx.translate(-camX, -camY);
  if (n !== 'rainbow') (L.gaps || []).forEach(g => {
    if (g.x + g.w < camX - 40 || g.x > camX + VW + 40) return;
    const im = n === 'moon' || n === 'oasis' ? IMG.groundRavine : IMG.groundStream;
    if (im) ctx.drawImage(im, g.x - 26, G - 1, g.w + 52, Math.max(155, VH - G + camY));
  });
  const groundArt = IMG['ground_' + GROUND_ART[li]];
  terr.forEach(sg => { if (sg.slide && !sg.base) return;
    if (groundArt) { paintGround(sg, groundArt); return; } const x0 = sg.x0, x1 = sg.x1, top = sg.top;
    if (n === 'rainbow') { RB.forEach((c, i) => rr(x0, top + i * 12, x1 - x0, 14, i ? 0 : 7, c)); rr(x0, top + 72, x1 - x0, VH, 0, '#fff');
      for (let x = x0 + 40; x < x1; x += 90) circ(x, top + 84, 46, '#fff'); }
    else { const c = { garden: ['#7fd58a', '#63bd72', '#c59a6d'], sky: ['#ffd1ec', '#f6b0da', '#d58fbf'], bouncy: ['#ffe3f3', '#ffc2e4', '#ff9fd0'], candy: ['#ff9fcf', '#ffd0e8', '#b87a5a'], jungle: ['#8cc75a', '#6aa84a', '#6b4a2e'], deepsea: ['#f2d9a0', '#e3c27e', '#c9a35c'], farm: ['#8ccf6a', '#6fb556', '#7a5a3c'], shabbat: ['#e6c866', '#d1a84d', '#a8794a'], night: ['#5a78bc', '#4562a6', '#2c3f78'], castle: ['#8fdc8a', '#6fc873', '#9a7a56'], party: ['#8fdc8a', '#6fc873', '#9a7a56'], oasis: ['#f2d391', '#e3b96a', '#c99a52'], moon: ['#9d8ae0', '#7c69c8', '#4a3a9a'] }[n] || ['#5fae68', '#4c9657', '#8f6d4b'];
      if (sg.top1 !== undefined) { const t1 = sg.top1, poly = (a, b, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, top + a); ctx.lineTo(x1, t1 + a); ctx.lineTo(x1, t1 + b); ctx.lineTo(x0, top + b); ctx.fill(); };
        poly(0, VH, c[2]); poly(-4, 36, c[0]); poly(22, 36, c[1]); }
      else { rr(x0, top, x1 - x0, VH, 0, c[2]); rr(x0, top - 4, x1 - x0, 40, 10, c[0]); rr(x0, top + 22, x1 - x0, 14, 0, c[1]); }
      if (n !== 'oasis' && n !== 'moon' && n !== 'deepsea') for (let x = Math.ceil(x0 / 130) * 130 + 40; x < x1 - 20; x += 130) { const k = (x * 7) % 5; ctx.fillStyle = '#4c9657'; { const fy = tAt(sg, x); ctx.fillRect(x - 1, fy - 22, 3, 20); circ(x, fy - 26, 8, RB[k]); circ(x, fy - 26, 3.5, '#fff7c4'); } } }
  });
  ctx.restore();
}

/* ---------- drawing: stations, props, pocket ---------- */
function pic(im, cx, bottom, w, sq){ const h = w * im.height / im.width * (sq || 1); ctx.drawImage(im, cx - w / 2, bottom - h, w, h); return h; }
function groups(){ const g = []; items.forEach(it => { if (it.nochip) return; const k = it.grp || it.kind || L.collect; let e = g.find(x => x.k === k); if (!e) { e = { k, kind: it.kind || L.collect, col: it.col, n: 0, got: 0 }; g.push(e); } e.n++; if (it.got) e.got++; }); return g; }
const CPROP = {
  cotton_castle(o){      // a big inflatable castle made of cotton candy (stand-in until Ghost's picture arrives); the steps in front of it are the platforms she climbs
    const x = o.x, w = o.w, L0 = x - w / 2, y0 = G + 4, pk = '#ffc2e4', bl = '#cfe8ff', yl = '#fff0b8', wh = '#ffffff';
    const puffs = (cx, cy, n, r, c) => { for (let i = 0; i < n; i++) circ(cx - (n - 1) * r * 0.7 + i * r * 1.4, cy + (i % 2) * 6, r, c); };
    rr(x - 330, y0 - 360, 660, 360, 40, pk); puffs(x, y0 - 372, 8, 40, pk);
    [[-420, 480, bl], [420, 480, bl], [-240, 540, yl], [240, 540, yl], [0, 620, pk]].forEach(q => { const tx = x + q[0], th = q[1]; rr(tx - 66, y0 - th, 132, th, 34, q[2]); puffs(tx, y0 - th - 6, 3, 36, q[2]); ctx.fillStyle = '#fff'; ctx.fillRect(tx - 2, y0 - th - 70, 4, 56); ctx.fillStyle = '#ff5fa8'; ctx.beginPath(); ctx.moveTo(tx + 2, y0 - th - 70); ctx.lineTo(tx + 46, y0 - th - 54); ctx.lineTo(tx + 2, y0 - th - 38); ctx.fill(); rr(tx - 20, y0 - th + 60, 40, 60, 20, '#ff9fd0'); });
    rr(x - 70, y0 - 220, 140, 220, 70, '#e86aa6'); rr(x - 52, y0 - 204, 104, 204, 52, '#b0409a');
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x - 330 + i * 165, y0 - 360, 34, Math.PI, 0); ctx.stroke(); }
    for (let i = 0; i < 24; i++) star5(L0 + 130 + ((i * 97) % (w - 260)), y0 - 40 - ((i * 53) % 560), 5 + (i % 3), 'rgba(255,255,255,.8)');
  },
  choc_fall(o){          // a chocolate waterfall into a pool full of marshmallows
    const x = o.x, w = o.w, top = G - 640, y0 = G + 4;
    rr(x - w / 2 - 60, top - 30, w + 120, 60, 26, '#4b2616'); for (let i = 0; i < 6; i++) ell(x - w / 2 + 10 + i * (w - 20) / 5, top + 34 + (i % 2) * 14, 26, 24 + (i % 3) * 8, '#4b2616');
    ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 + 40, top + 20, w - 80, G - top - 10); ctx.clip();
    const gr = ctx.createLinearGradient(0, top, 0, G); gr.addColorStop(0, '#7b4a2e'); gr.addColorStop(1, '#5e3220'); ctx.fillStyle = gr; ctx.fillRect(x - w / 2 + 40, top + 20, w - 80, G - top);
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const lx = x - w / 2 + 70 + i * (w - 140) / 6, off = (T * 6 + i * 80) % 220; ctx.beginPath(); ctx.moveTo(lx, top + 20 + off - 220); ctx.lineTo(lx, top + 20 + off - 130); ctx.stroke(); ctx.beginPath(); ctx.moveTo(lx + 20, top + 20 + ((off + 110) % 220) - 220); ctx.lineTo(lx + 20, top + 20 + ((off + 110) % 220) - 150); ctx.stroke(); }
    ctx.restore();
    ell(x, y0 - 14, w / 2 + 120, 46, '#4b2616'); ell(x, y0 - 22, w / 2 + 100, 38, '#6b3a22'); ell(x - 40, y0 - 30, w / 3, 12, 'rgba(255,255,255,.18)');
    for (let i = 0; i < 6; i++) { const mx = x - w / 2 - 40 + i * (w + 80) / 5, my = y0 - 30 + Math.sin(T * 0.05 + i * 1.7) * 4; rr(mx - 20, my - 18, 40, 34, 12, i % 2 ? '#ffd9ee' : '#fff'); }
  }
};
function drawRest(){
  if (!L.rest) return; const x = L.rest.x, w = Math.sin(T * 0.08) * 9, y = G;
  ell(x, y + 4, 50, 12, 'rgba(0,0,0,.14)'); ctx.fillStyle = '#b98a58'; ctx.fillRect(x - 5, y - 210, 10, 212);
  ctx.fillStyle = restDone ? '#ffd84d' : '#ff8fc7'; ctx.beginPath(); ctx.moveTo(x + 5, y - 206); ctx.lineTo(x + 120 + w, y - 176); ctx.lineTo(x + 5, y - 144); ctx.closePath(); ctx.fill();
  circ(x, y - 216, 13, '#ffd84d'); if (restDone) for (let i = 0; i < 3; i++) circ(x - 40 + i * 40, y - 20 - Math.abs(Math.sin(T * 0.1 + i)) * 12, 7, '#fff3a0');
}
function drawProps(){
  drawRest();
  (L.mud || []).forEach(m => { const im = IMG.prop_mud; if (im) pic(im, m.x + m.w / 2, G + 22, m.w * 1.08); else ell(m.x + m.w / 2, G + 4, m.w / 2, 14, '#8a6a46'); });
  (L.props || []).forEach(o => { const im = IMG['prop_' + o.k]; if (im) pic(im, o.x, G + 4, o.w); else if (CPROP[o.k]) CPROP[o.k](o); });
  if (L.slide && said.slfx > 0 && IMG.prop_slide_end) { ctx.globalAlpha = Math.min(1, said.slfx / 20); pic(IMG.prop_slide_end, L.slide.b + 70, G + 6, 240); ctx.globalAlpha = 1; }
  (L.pads || []).forEach(pd => { const cx = pd.x + pd.w / 2; if (pd.sq > 0) pd.sq--;     // the trampoline (it was Bobo the dog before round 3); Bobo is the fallback if the picture is missing
    const big = pd.kind === 'big', sweet = pd.kind === 'candy', sqz = pd.sq > 0;
    const im = (sqz && IMG[big ? 'prop_pad_big_squash' : sweet ? 'prop_pad_candy_squash' : 'prop_trampoline_squash']) || IMG[big ? 'prop_pad_big' : sweet ? 'prop_pad_candy' : 'prop_trampoline'] || (sqz && IMG.prop_trampoline_squash) || IMG.prop_trampoline;
    if (im) pic(im, cx, G + 6, pd.w * (big ? 1.45 : 1.3));
    else { const dip = pd.sq > 0 ? 12 : 0, tx = pd.w / 2 + 14, ty = pd.top + dip;      // canvas trampoline until Ghost's picture arrives: pastel frame, springs, bouncy mat
      ctx.save(); ctx.translate(cx, 0); ctx.strokeStyle = '#8f6bd0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      [-0.8, -0.4, 0, 0.4, 0.8].forEach(k => { ctx.beginPath(); ctx.moveTo(k * tx, ty + 6); for (let i = 1; i <= 5; i++) ctx.lineTo(k * tx + (i % 2 ? 7 : -7), ty + 6 + i * ((G + 4 - ty - 6) / 5)); ctx.stroke(); });
      rr(-tx - 6, G - 10, 12, 14, 5, '#ff8fc7'); rr(tx - 6, G - 10, 12, 14, 5, '#ff8fc7');
      ell(0, ty + 3, tx + 8, 13, '#ff8fc7'); ell(0, ty, tx, 10, '#ffe14d'); ell(0, ty - 1, tx - 22, 5, 'rgba(255,255,255,.55)'); ctx.restore(); } });
  (L.drafts || []).forEach(d => { const im = IMG.prop_windswirl, g = ctx.createLinearGradient(0, G, 0, G - d.h); g.addColorStop(0, 'rgba(200,240,255,.38)'); g.addColorStop(1, 'rgba(200,240,255,0)'); ctx.fillStyle = g; ctx.fillRect(d.x, G - d.h, d.w, d.h);
    for (let i = 0; i < 6; i++) { const y = G - ((T * 2.2 + i * d.h / 6) % d.h), a = 1 - (G - y) / d.h, x = d.x + d.w / 2 + Math.sin(T * 0.06 + i * 2) * d.w * 0.3;
      ctx.globalAlpha = a * 0.9; if (im) pic(im, x, y + 60, 120); else { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, 22, 0.3, 4.6); ctx.stroke(); star5(x + 26, y - 14, 5, '#fff'); } ctx.globalAlpha = 1; } });
  if (L.lights) items.forEach(it => { if (it.got) { const g = ctx.createRadialGradient(it.x + 380, G - 40, 40, it.x + 380, G - 40, 520); g.addColorStop(0, 'rgba(255,244,170,.38)'); g.addColorStop(1, 'rgba(255,244,170,0)'); ctx.fillStyle = g; ctx.fillRect(it.x - 160, G - 560, 1080, 700); } });
}
/* round 7: a friend or a place that asks for something shows a thought bubble with the wished thing inside until it has it */
function drawTapHints(){      // a little pointing hand over the thing to tap (the next numbered bubble, the nearest hiding place)
  sts.forEach(st => { if (st.done) return; let t = null;
    if (st.kind === 'count') { const q = st.pts[st.n]; if (q && Math.abs(q[0] - p.x) < 800) t = [q[0] + 26, q[1] + 78]; }
    else if (st.kind === 'machine' && st.phase === 'fill') { const tk = (st.rc && st.miss >= 2 ? [recipeNeed(st)].filter(o => o && Math.abs(o.hx - p.x) < 900) : st.tok.filter(o => o.s === 'idle' && Math.abs(o.hx - p.x) < 900)).sort((a, b) => Math.abs(a.hx - p.x) - Math.abs(b.hx - p.x))[0]; if (tk && !drag) { const h = hopperOf(st), q = (T % 110) / 110, e = q < 0.2 ? 0 : q > 0.8 ? 1 : (q - 0.2) / 0.6; t = [tk.x + (h.x - tk.x) * e + 26, tk.y + (h.y - tk.y) * e + 78]; } }
    else if (st.kind === 'seek') { const o = st.pts.filter((x, i) => !st.rev[i] && Math.abs(x - p.x) < 800).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0]; if (o !== undefined) t = [o + 40, G - 215]; }
    if (!t) return; ctx.save(); ctx.font = '60px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(t[0], t[1] + Math.sin(T * 0.14) * 9); ctx.rotate(-0.25); spriteAt(IMG.icon_tap, 0, 0, 90); ctx.restore(); });
}
function drawWishes(){
  sts.forEach(st => { if (!st.wish || st.done || Math.abs(p.x - st.x) > 1100) return;
    const bx = st.x + (st.wx || 0), by = G - (st.wy || 310) + Math.sin(T * 0.06 + st.x) * 6, im = IMG.prop_thought, wi = IMG['item_' + st.wish];
    if (im) fit(im, bx, by, 190); else { ell(bx, by, 80, 62, 'rgba(255,255,255,.92)'); circ(bx - 50, by + 62, 9, 'rgba(255,255,255,.92)'); circ(bx - 66, by + 82, 5, 'rgba(255,255,255,.92)'); }
    if (wi) fit(wi, bx + 2, by - 14, 84); else drawItem(st.wish, bx + 2, by - 14, null, 0); });
}
function drawStations(){
  sts.forEach(st => { const x = st.x, k = st.kind;
    if (PUZ[k]) { drawPuzzle(st); return; }
    if (st.stirring > 0) { ctx.strokeStyle = 'rgba(255,240,120,.95)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, G - 90, 80 + Math.sin(T * 0.3) * 7, 0, 7); ctx.stroke(); ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 6; ctx.beginPath(); for (let a = 0; a < 9; a += 0.4) ctx.lineTo(x + Math.cos(a + T * 0.25) * (6 + a * 5), G - 96 + Math.sin(a + T * 0.25) * (3 + a * 2.4)); ctx.stroke(); }
    if (st.card && !st.done && st.have < st.need && Math.abs(p.x - x) < 900) { const cw = 400, cy = G - 330; ctx.save(); rr(x - cw / 2, cy - 48, cw, 96, 30, 'rgba(255,255,255,.9)'); rr(x - cw / 2 + 6, cy - 42, cw - 12, 84, 25, 'rgba(255,230,190,.6)');
      ctx.save(); ctx.translate(x - cw / 2 + 56, cy); ctx.scale(0.95, 0.95); drawItem('challah', 0, 0, null, T * 0.04); ctx.restore(); ctx.strokeStyle = '#b0409a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - cw / 2 + 104, cy - 8); ctx.lineTo(x - cw / 2 + 122, cy - 8); ctx.moveTo(x - cw / 2 + 104, cy + 8); ctx.lineTo(x - cw / 2 + 122, cy + 8); ctx.stroke();
      st.card.seq.forEach((k2, i) => { const sx = x - cw / 2 + 180 + i * 90, doneI = i < (st.seq || []).length, okI = doneI && st.seq.slice(0, i + 1).every((q, j) => q === st.card.seq[j]); if (i === (st.seq || []).length) circ(sx, cy, 40 + Math.sin(T * 0.2) * 4, 'rgba(255,240,120,.8)'); ctx.save(); ctx.translate(sx, cy); ctx.scale(0.85, 0.85); drawItem(k2, 0, 0, null, T * 0.04); ctx.restore(); if (doneI) { if (okI) tick(sx + 26, cy + 24); else circ(sx + 26, cy + 24, 12, '#ffb347'); } });
      ctx.restore(); }
    if (COOK_PUT[k] && !st.done && Math.abs(p.x - x) < 800 && pocket.some(o => o.to === st.id)) { ctx.strokeStyle = 'rgba(255,240,120,.9)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, G - 110, 88 + Math.sin(T * 0.3) * 7, 0, 7); ctx.stroke(); }      // tap me
    if (k === 'cloud') { const im = IMG.prop_cotton_candy_platform, w = 640, top = G - 340; if (im) pic(im, x, top + 210, w); else ell(x, top + 110, 300, 90, '#ffb3d9');
      for (let i = 0; i < 3; i++) { const ux = x + (i - 1) * 200;
        if (i < st.have) drawFriend('cloudunicorn', ux, top + 70 + Math.sin(T * 0.06 + i * 2) * 8, true, { bounce: true });
        else { ctx.fillStyle = '#ffd84d'; ctx.beginPath(); ctx.moveTo(ux - 12, top + 52); ctx.lineTo(ux, top + 4); ctx.lineTo(ux + 12, top + 52); ctx.fill(); const wag = Math.sin(T * 0.25 + i) * 10; ctx.strokeStyle = '#ff8fc7'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ux + 40, top + 80); ctx.quadraticCurveTo(ux + 60 + wag, top + 50, ux + 52 + wag, top + 30); ctx.stroke(); } } }
    else if (k === 'bridge') { const im = IMG.prop_plank_bridge, w = 440; if (im && st.have > 0) { const f = Math.min(1, st.have / st.need), h = w * im.height / im.width * 0.5; ctx.drawImage(im, 0, 0, im.width * f, im.height, x - w / 2, G + 8 - h, w * f, h); }
      else if (!im && st.have > 0) rr(x - 220, G - 20, 440 * st.have / st.need, 24, 6, '#c58a4a'); }
    else if (k === 'mill') { const im = IMG.prop_mill; if (im) pic(im, x, G + 4, 230); else { ell(x, G - 40, 80, 40, '#9a9aa6'); rr(x - 60, G - 20, 120, 20, 6, '#a0673a'); }
      for (let i = 0; i < st.need; i++) circ(x - (st.need - 1) * 15 + i * 30, G - 220, 9, i < st.have ? '#ffd028' : 'rgba(255,255,255,.7)'); }
    else if (k === 'bowl') { const im = IMG[st.have >= st.need ? 'prop_bowl_dough' : 'prop_bowl']; if (im) pic(im, x, G + 4, 170); for (let i = 0; i < st.need; i++) circ(x - 30 + i * 30, G - 130, 9, i < st.have ? '#ffd028' : 'rgba(255,255,255,.7)'); }
    else if (k === 'pot') { const im = IMG.prop_teapot; if (!st.done) { if (im) pic(im, x, G + 4, 190); else { ell(x, G - 50, 70, 50, '#ff9fc7'); rr(x + 50, G - 70, 50, 14, 6, '#ff9fc7'); }
      for (let i = 0; i < st.need; i++) circ(x - (st.need - 1) * 15 + i * 30, G - 190, 9, i < st.have ? '#ffd028' : 'rgba(255,255,255,.7)'); } }
    else if (k === 'fire') { ell(x, G - 6, 78, 16, 'rgba(0,0,0,.18)');      // a camp fire on stones; the teapot sits on it once she has put it there
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; circ(x + Math.cos(a) * 56, G - 14 + Math.sin(a) * 9, 17, i % 2 ? '#8e8a98' : '#a9a4b4'); }
      for (let i = 0; i < 3; i++) { const fh = 70 + Math.sin(T * 0.3 + i * 2) * 14 - Math.abs(i - 1) * 18, fx = x + (i - 1) * 24; ctx.fillStyle = i === 1 ? '#ffd028' : '#ff8a3d'; ctx.beginPath(); ctx.moveTo(fx - 20, G - 14); ctx.quadraticCurveTo(fx - 12, G - 14 - fh * 0.6, fx + Math.sin(T * 0.2 + i) * 6, G - 14 - fh); ctx.quadraticCurveTo(fx + 12, G - 14 - fh * 0.6, fx + 20, G - 14); ctx.fill(); }
      if (st.done) { const im = IMG.prop_teapot; if (im) pic(im, x, G - 52, 170); else ell(x, G - 120, 60, 44, '#ff9fc7'); for (let i = 0; i < 3; i++) circ(x - 20 + i * 20, G - 215 - ((T * 1.4 + i * 25) % 70), 9, 'rgba(255,255,255,.75)'); } }
    else if (k === 'oven') { const im = IMG[st.done ? 'prop_oven_lit' : 'prop_oven']; if (im) pic(im, x, G + 4, 270); if (st.ready) { ctx.strokeStyle = 'rgba(255,240,120,.95)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, G - 120, 96 + Math.sin(T * 0.3) * 8, 0, 7); ctx.stroke(); } if (st.armed > 0) for (let i = 0; i < 3; i++) circ(x - 20 + i * 20, G - 250 - ((T * 1.5 + i * 25) % 70), 10, 'rgba(255,255,255,.7)'); }
    else if (k === 'candles') { const im = IMG[st.done ? 'prop_candle_lit' : 'prop_candle_unlit']; if (im) pic(im, x, G + 2, 150);
      for (let i = 0; i < 2; i++) { const sx = st.done ? x - 26 + i * 52 : x + Math.cos(T * 0.03 + i * 3.1) * 180, sy = st.done ? G - 140 : G - 200 + Math.sin(T * 0.05 + i * 2) * 60; drawItem('spark', sx, sy, null, T * 0.1 + i); } }
    else if (k === 'table') { const im = IMG[st.img || 'prop_plank_bridge']; if (im) pic(im, x, G + 6, st.img ? 380 : 420); else rr(x - 200, G - 110, 400, 40, 8, '#c58a4a'); st.gk = st.gk || new Set(); if (st.last) st.gk.add(st.last);
      const sh = [].concat(st.altShow && st.last ? st.last : st.show || 'challah').map(k2 => k2 === 'challah' && st.gk.has('loaf') && !st.gk.has('challah') ? 'loaf' : k2); if (st.done) sh.forEach((k2, i) => drawItem(k2, x + (i - (sh.length - 1) / 2) * 110, G - 170, k2 === 'teacup' ? st.tea : null, T * 0.04 + i)); else for (let i = 0; i < st.need; i++) circ(x - (st.need - 1) * 15 + i * 30, G - 240, 9, i < st.have ? '#ffd028' : 'rgba(255,255,255,.7)'); }
    else if (k === 'bilam') { drawFriend('bilam', x, G, st.done, { face: -1, bounce: st.done }); for (let i = 0; i < st.need; i++) circ(x - 45 + i * 30, G - 210, 9, i < st.have ? '#ff9f43' : 'rgba(255,255,255,.7)'); }
    else if (k === 'plate') { const im = IMG.item_gift_plate; if (im) pic(im, x, G - 8, 82); else ell(x, G - 30, 40, 14, '#fff'); const ic = IMG['item_' + st.icon]; ctx.globalAlpha = st.done ? 1 : 0.32; if (ic) ctx.drawImage(ic, x - 24, G - 66, 48, 48); ctx.globalAlpha = 1; if (st.done) circ(x, G - 80, 6 + Math.sin(T * 0.2 + x) * 2, '#ffe14d'); }
    else if (k === 'bounce') { for (let i = 0; i < st.need; i++) circ(x - (st.need - 1) * 17 + i * 34, G - 200, 10, i < st.n ? '#ffd028' : 'rgba(255,255,255,.7)'); }
    else if (k === 'feed') { drawFriend(st.who, x, G, st.done, { face: -1, bounce: st.done }); for (let i = 0; i < st.need; i++) circ(x - (st.need - 1) * 15 + i * 30, G - 215, 9, i < st.have ? '#ff9f43' : 'rgba(255,255,255,.7)'); }
    else if (k === 'machine') { const hx = x, hy = G - 330, run = st.phase === 'run' ? st.run : 0, im = IMG[run > 0 || st.done ? 'prop_candy_machine_run' : 'prop_candy_machine'] || IMG.prop_candy_machine;
      ctx.save(); if (run > 0) ctx.translate(Math.sin(run * 1.3) * 4, 0);
      if (im) pic(im, x, G + 4, 330);
      else { rr(x - 120, G - 270, 240, 270, 30, '#e86aa6'); rr(x - 110, G - 260, 220, 250, 26, '#ff8fc7'); rr(x - 84, G - 236, 168, 128, 20, 'rgba(255,255,255,.55)');
        for (let i = 0; i < 9; i++) circ(x - 56 + (i % 3) * 56, G - 205 + Math.floor(i / 3) * 36, 17, ['#ffd84d', '#7fc4ff', '#9be7b0'][i % 3]);
        ctx.fillStyle = '#b0409a'; ctx.beginPath(); ctx.moveTo(x - 100, G - 330); ctx.lineTo(x + 100, G - 330); ctx.lineTo(x + 46, G - 262); ctx.lineTo(x - 46, G - 262); ctx.closePath(); ctx.fill(); rr(x - 112, G - 342, 224, 18, 9, '#e86aa6');
        for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(x - 50 + i * 100, G - 62); ctx.rotate((run > 0 ? run : T) * (i ? -0.08 : 0.08)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; for (let j = 0; j < 4; j++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, 0); ctx.stroke(); } circ(0, 0, 9, '#ffd84d'); ctx.restore(); }
        rr(x + 100, G - 110, 100, 34, 14, '#b0409a'); rr(x + 160, G - 80, 70, 14, 6, '#e86aa6'); circ(x + 90, G - 250, 9, run > 0 ? '#ff5f6e' : '#9be7b0'); }
      ctx.restore();
      if (run > 0) for (let i = 0; i < 3; i++) circ(x - 20 + i * 24, G - 350 - ((T * 1.6 + i * 24) % 70), 10, 'rgba(255,255,255,.75)');
      if (drag && drag.st === st) { ctx.strokeStyle = 'rgba(255,255,160,.95)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(hx, hy, 74 + Math.sin(T * 0.3) * 8, 0, 7); ctx.stroke(); }
      for (let i = 0; i < st.need; i++) circ(x - (st.need - 1) * 15 + i * 30, G - 392, 9, i < st.n ? '#ffd028' : 'rgba(255,255,255,.7)');
      st.tok.forEach(t => { if (t.s === 'gone') return; ctx.save(); ctx.translate(t.x, t.y); const sc = (t.s === 'held' ? 1.25 : 1) * (t.s === 'in' ? 1 - Math.min(1, t.t / 22) * 0.5 : 1); ctx.scale(sc, sc); if (t.s === 'idle' || t.s === 'back') circ(0, 0, 54, 'rgba(255,255,255,.25)'); drawItem(t.kind, 0, 0, null, T * 0.05); ctx.restore(); }); if (st.rc) recipeDraw(st); }
    else if (k === 'grow') { const im = IMG.prop_vegetable_bed; if (im) pic(im, x, G + 6, 380); else rr(x - 170, G - 40, 340, 44, 12, '#8a6a46');
      for (let i = 0; i < st.need; i++) { const gx = x - 80 + i * 160, on = i < st.have, sw = Math.sin(T * 0.08 + i) * 4;
        if (on && IMG['prop_sprout_' + Math.min(3, st.done ? 3 : 1 + Math.floor(st.have / st.need * 2))]) pic(IMG['prop_sprout_' + Math.min(3, st.done ? 3 : 1 + Math.floor(st.have / st.need * 2))], gx, G - 30, 110); else if (on) { ctx.strokeStyle = '#4fae5a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; [-22, 0, 22].forEach(o => { ctx.beginPath(); ctx.moveTo(gx, G - 44); ctx.quadraticCurveTo(gx + o * 0.5 + sw, G - 84, gx + o + sw, G - 116 + Math.abs(o) * 0.5); ctx.stroke(); }); if (st.done) drawItem('carrot', gx, G - 62, null, T * 0.05); }
        else circ(gx, G - 110 + Math.sin(T * 0.08 + i) * 4, 9, 'rgba(255,255,255,.7)'); }
      if (st.done) for (let i = 0; i < 3; i++) star5(x - 80 + i * 80, G - 160 - ((T * 1.2 + i * 20) % 50), 8, '#ffe14d'); }
    else if (k === 'count') st.pts.forEach((q, i) => { if (i < st.n) return; const im = IMG.item_numbubble, nx = i === st.n, wb = st.wob[i] > 0 ? Math.sin(st.wob[i] * 0.8) * 8 : 0, sz = nx ? 112 + Math.sin(T * 0.15) * 6 : 96;
      ctx.save(); ctx.translate(q[0] + wb, q[1] + Math.sin(T * 0.06 + i) * 6); if (nx) circ(0, 0, 66, 'rgba(255,255,160,.35)'); if (im) fit(im, 0, 0, sz); else drawItem('numbubble', 0, 0, null, 0);
      ctx.fillStyle = '#b0409a'; ctx.font = 'bold 52px "Comic Sans MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), 0, 4); ctx.restore(); });
    else if (k === 'rain') st.drops.forEach(d => { const sk = st.skin === 'choc' ? 'chocstar' : 'shootingstar', im = IMG['item_' + sk]; ctx.save(); ctx.translate(d.x, d.y); circ(0, 0, 40, st.skin === 'choc' ? 'rgba(170,110,70,.3)' : 'rgba(255,240,150,.3)'); if (im) fit(im, 0, 0, 100); else drawItem(sk, 0, 0, null, 0); ctx.restore(); });
    else if (k === 'seek' && st.what === 'peek') st.pts.forEach((x, i) => { const pk = IMG['peek_' + st.peeks[i % st.peeks.length]], bi = IMG['prop_' + st.mounds[i % st.mounds.length]], up = st.rev[i] ? Math.min(1, st.rev[i] / 18) : 0;     // hide and seek: a friend peeks out of a bush, touch the bush
      if (st.rev[i]) st.rev[i] += 1;
      if (pk && (!st.secret || st.rev[i])) { const by = G - 118 - 70 * up - (st.rev[i] ? Math.abs(Math.sin(st.rev[i] * 0.12)) * 14 : Math.sin(T * 0.08 + i) * 4); fit(pk, x + (st.rev[i] ? 20 : 0), by, st.rev[i] ? 170 : 150); }
      if (bi) pic(bi, x + (st.secret && !st.rev[i] && Math.abs(p.x - x) < 520 ? Math.sin(T * 0.6 + i) * 2.5 : 0), G + 6, 215); else { ell(x, G - 50, 100, 55, '#6fbf5e'); ell(x - 35, G - 70, 50, 38, '#86d06f'); }
      if (!st.rev[i] && Math.abs(p.x - x) < 700) { const tw = (Math.sin(T * 0.12 + i) + 1) / 2; star5(x + 70, G - 150 - tw * 6, 7 + tw * 4, 'rgba(255,255,255,.9)'); } });
    else if (k === 'seek') st.pts.forEach((x, i) => { const mi = IMG['prop_' + st.mound]; if (mi) pic(mi, x, G + 6, st.mound === 'haybale' ? 140 : 190); else if (st.mound === 'haybale') { ell(x, G - 34, 66, 38, '#e6c35a'); ctx.strokeStyle = '#c9a23c'; ctx.lineWidth = 3; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(x + j * 22, G - 62); ctx.lineTo(x + j * 26, G - 6); ctx.stroke(); } } else ell(x, G - 22, 84, 30, '#e8c27a');
      if (st.rev[i]) { st.rev[i] += 1; const up = Math.min(1, st.rev[i] / 18); drawItem(st.what, x + 30 + Math.sin(st.rev[i] * 0.1) * 4, G - 36 - 60 * up - Math.abs(Math.sin(st.rev[i] * 0.12)) * 10, null, T * 0.05); }
      else if (Math.abs(p.x - x) < 700) { const tw = (Math.sin(T * 0.12 + i) + 1) / 2; star5(x + 44, G - 60 - tw * 6, 7 + tw * 4, 'rgba(255,255,255,.9)'); } });
    else if (k === 'simon') { for (let i = 0; i < 4; i++) { const lx = lanternX(st, i), col = ['red', 'blue', 'green', 'yellow'][i], lit = st.lit[i] > 0 || st.on[i], im = IMG['prop_lantern_' + col + (lit ? '_lit' : '')], sh = st.shake > 0 ? Math.sin(st.shake * 1.2) * 5 : 0;
        ctx.save(); ctx.translate(lx + sh, 0);
        if (lit) { const g = ctx.createRadialGradient(0, G - 130, 10, 0, G - 130, 130); g.addColorStop(0, 'rgba(255,244,170,.7)'); g.addColorStop(1, 'rgba(255,244,170,0)'); ctx.fillStyle = g; ctx.fillRect(-140, G - 270, 280, 280); }
        if (im) { const lh = 170; ctx.drawImage(im, -lh * im.width / im.height / 2, G + 4 - lh, lh * im.width / im.height, lh); } else { ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-3, G - 100, 6, 104); const c = COL[col][0]; ell(0, G - 150, 36, 46, lit ? c : 'rgba(80,80,110,.8)'); ell(0, G - 150, 36, 46, lit ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.15)'); rr(-22, G - 200, 44, 10, 5, '#7a5a3a'); rr(-22, G - 106, 44, 10, 5, '#7a5a3a'); }
        if (st.phase === 'input' && st.ign !== i && st.stand > 0 && st.prev === i) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, G - 150, 62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, st.stand / 12)); ctx.stroke(); }
        ctx.restore(); } }
    else if (k === 'rhythm') { const near = Math.abs(p.x - st.x) < 900, fy = G - 230; if (near) {
        const ph = st.clock % 64, until = st.active ? (64 - ph) % 64 : 0, rad = st.active ? 46 + until * 1.5 : 46 + Math.sin(T * 0.1) * 5;
        ell(st.x, G - 4, 90, 14, st.active ? 'rgba(255,143,199,.55)' : 'rgba(255,143,199,.3)');
        ctx.lineWidth = 8; ctx.strokeStyle = st.fb > 0 ? '#6fdc8c' : st.fb < 0 ? '#ff8a8a' : '#ffd028'; ctx.beginPath(); ctx.arc(st.x, fy, 46, 0, 7); ctx.stroke();
        if (st.active) { ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(st.x, fy, rad, 0, 7); ctx.stroke(); }
        circ(st.x, fy, 30 + (st.fb > 0 ? st.fb * 0.5 : 0), st.fb > 0 ? 'rgba(111,220,140,.55)' : 'rgba(255,143,199,.35)');
        spriteAt(IMG.storybook_lute, st.x, fy, 62);
        for (let i = 0; i < st.need; i++) circ(st.x - (st.need - 1) * 17 + i * 34, fy - 74, 10, i < st.hits ? '#ffd028' : 'rgba(255,255,255,.7)'); } }
    else if (k === 'well') { const im = IMG[st.done ? 'prop_well_full' : 'prop_well'];
      if (im) pic(im, x, G + 6, 300); else { rr(x - 90, G - 110, 180, 114, 20, '#b9b3c4'); rr(x - 70, G - 112, 140, 30, 14, st.done ? '#7fd0ff' : '#5a5560'); rr(x - 100, G - 190, 12, 84, 4, '#8f623f'); rr(x + 88, G - 190, 12, 84, 4, '#8f623f'); rr(x - 112, G - 204, 224, 18, 8, '#c58a4a'); if (!st.done) rr(x - 12, G - 160, 24, 24, 6, '#8a6a46'); }
      for (let i = 0; i < st.need; i++) circ(x - 30 + i * 30, G - 230, 9, i < st.have ? '#5fb8ff' : 'rgba(255,255,255,.7)');
      if (st.done) for (let i = 0; i < 3; i++) circ(x - 20 + i * 20, G - 120 - ((T * 1.2 + i * 20) % 60), 6, 'rgba(160,225,255,.8)'); }
    else if (k === 'riddle' && st.asked && !st.done) st.objs.forEach(o => { const im = IMG['riddle_' + o.k]; ctx.save(); ctx.translate(o.x, G); ctx.rotate(o.wob > 0 ? Math.sin(o.wob * 0.5) * 0.25 : 0); if (im) pic(im, 0, 4, 130); else circ(0, -50, 50, COL[o.col] ? COL[o.col][0] : '#6fdc8c'); ctx.restore(); });
  });
}
function drawPocket(){
  drawBag();
  if (!L.carry) return;
  const x0 = bonus.length ? 220 : 18, y0 = 98;
  const grp = pocketGroups();
  panel(x0, y0, 56 + grp.length * 56, 54);
  spriteAt(IMG.storybook_satchel, x0 + 28, y0 + 29, 48);
  grp.forEach((q, i) => { const it = q.it; ctx.save(); ctx.translate(x0 + 78 + i * 56, y0 + 27 + Math.sin(T * 0.1 + i) * 2); ctx.save(); ctx.scale(0.44, 0.44); drawItem(it.kind || L.collect, 0, 0, it.col, 0); ctx.restore();
    if (q.n > 1) { circ(15, 14, 11, '#b0409a'); ctx.fillStyle = '#fff'; ctx.font = 'bold 15px "Comic Sans MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(q.n), 15, 15); } ctx.restore(); });
}

/* Each missing object has a painted mark. Completed groups leave the counter. */
function goals(){
  const result = groups().map(g => ({ ...g, missing: g.n - g.got }));
  if (bonus.length && L.need) result.push({ kind: 'star', missing: Math.max(0, L.need - bonusN) });
  return result.filter(g => g.missing > 0);
}
function goalPictures(list, x, y, maxWidth, limit){
  if (!list.length) return;
  const spacing = Math.min(limit, (maxWidth - 40) / list.length);
  const width = list.length * spacing + 40;
  panel(x, y, width, limit + 8);
  list.forEach((g, i) => {
    ctx.save();
    ctx.translate(x + 20 + spacing * (i + .5), y + (limit + 8) / 2);
    ctx.scale(spacing / 95, spacing / 95);
    drawItem(g.kind, 0, 0, g.col, 0);
    ctx.restore();
  });
}
function tick(x, y){ spriteAt(IMG.ui_check, x, y, 34); }

/* small counters for the little games (what she has done / has to do) */
function chipFar(st){ const xs = [st.x].concat(st.zone || [], (st.pts || []).map(q => Array.isArray(q) ? q[0] : q)); return p.x < Math.min(...xs) - 1000 || p.x > Math.max(...xs) + 600; }      // round 13: only the little games near her get a counter
function drawChips(){
  let cx = 18, nc = 0; const cy = 162;
  sts.forEach(st => { if (st.done || nc >= 3 || (!(st.n > 0) && chipFar(st)) || !(st.kind === 'count' || st.kind === 'rain' || st.kind === 'seek' || st.kind === 'rhythm' || st.kind === 'bounce' || st.kind === 'machine')) return;
    const n = st.kind === 'rhythm' ? st.hits : st.n; if (st.kind === 'rhythm' && !st.active) return; nc++;
    const missing = Math.max(0, st.need - (n || 0)); if (!missing) return;
    const spacing = Math.min(40, 168 / missing), width = missing * spacing + 14;
    panel(cx, cy, width, 46);
    for (let i = 0; i < missing; i++) {
      ctx.save(); ctx.translate(cx + 7 + (i + .5) * spacing, cy + 23); ctx.scale(spacing / 100, spacing / 100);
    if (st.kind === 'seek') {
      if (st.what === 'peek') spriteAt(IMG.prop_bush_a, 0, 0, 99);
      else drawItem(st.what, 0, 0, null, 0);
    } else if (st.kind === 'rain') drawItem(st.skin === 'choc' ? 'chocstar' : 'shootingstar', 0, 0, null, 0); else if (st.kind === 'machine') drawItem('candy', 0, 0, '1', 0); else if (st.kind === 'count') spriteAt(IMG.item_numbubble, 0, 0, 94); else if (st.kind === 'bounce') drawItem('star', 0, 0, null, 0); else { spriteAt(IMG.storybook_lute, 0, 0, 105); }
          ctx.restore();
    }
    cx += width + 8;
  });
}

/* ---------- draw everything ---------- */
function draw(){
  ctx.setTransform(S, 0, 0, S, 0, 0);
  drawWorld();
  ctx.save(); ctx.translate(-camX, -camY);
  drawProps();
  flowers.forEach(f => { const k = Math.min(1, f.t / 20); ctx.fillStyle = '#4c9657'; ctx.fillRect(f.x - 2, G - 34 * k, 4, 34 * k); for (let a = 0; a < 5; a++) circ(f.x + Math.cos(a * 1.257) * 11 * k, G - 36 * k + Math.sin(a * 1.257) * 11 * k, 8 * k, f.c); circ(f.x, G - 36 * k, 6 * k, '#fff7c4'); });
  (L.decos || []).forEach(d => { if (d.kind === 'mamabird') { rr(d.x - 16, d.y, 32, G - d.y, 12, '#9a6a45'); circ(d.x - 30, d.y - 30, 70, '#7fcf7a'); circ(d.x + 40, d.y - 10, 60, '#63bd69'); rr(d.x - 90, d.y, 110, 14, 7, '#9a6a45'); drawFriend(d.kind, d.x - 50, d.y + 2, true); }
    else if (!((d.kind === 'pitzi' || d.kind === 'camel') && followers.find(f => f.kind === d.kind))) { const hp = d.hap ? !!(sts.find(s => s.id === d.hap) || {}).done : d.happy; drawFriend(d.kind, d.x, d.y || G, hp, { bounce: d.kind === 'pitzi' || d.bounce || (d.hap && hp), face: d.kind === 'camel' ? -1 : 1 }); } });
  meets.forEach(m => { const hy = m.hop > 0 ? Math.abs(Math.sin(m.hop * 0.25)) * 60 : 0; drawFriend(m.kind, m.x, G - hy, m.done, { bounce: m.done, face: p.x < m.x ? -1 : 1 });
    if (!m.done) { const by = G - (FH[m.kind] || 100) - 70 + Math.sin(T * 0.1) * 6; spriteAt(m.do === 'dance' ? IMG.storybook_lute : IMG.storybook_bud, m.x, by, 70); } });
  plats.forEach(drawPlat); drawFly();
  drawStations(); drawWorldThings(); drawHelp(); drawWishes(); drawTapHints();
  // the friend she is helping
  const fr = L.friend, fy = G - (fr.on || 0);
  if (fin && L.fireworks && IMG.prop_party_firework) { ctx.globalAlpha = Math.min(1, fin.t / 40) * 0.95; const w = 1100, h = w * 1024 / 1536; ctx.drawImage(IMG.prop_party_firework, fr.x - w / 2, G - 130 - h, w, h); ctx.globalAlpha = 1; }
  if (fin && L.lights && IMG.prop_shadow_stage) { ctx.globalAlpha = Math.min(1, fin.t / 50) * 0.9; const w = 760, h = w * 887 / 1774; ctx.drawImage(IMG.prop_shadow_stage, fr.x - w / 2 - 330, G - 30 - h, w, h); ctx.globalAlpha = 1; }
  if (!(fin && fr.kind === 'bird')) { if (fr.kind !== 'pitzi' || !followers.find(f => f.kind === 'pitzi') ) drawFriend(fr.kind, fr.x, fy, fr.happy, { bloom: fr.bloom, bounce: fr.happy && fr.kind !== 'tree', face: fr.kind === 'tree' ? 1 : -1 }); }
  else { const a = fin.t * 0.05, r = Math.min(150, fin.t * 1.4); drawFriend('bird', fr.x + Math.sin(a) * r, fy - 60 - (1 - Math.cos(a)) * r * 0.7, true, { face: Math.cos(a) > 0 ? 1 : -1 }); }
  if (!fr.happy && got < items.length) {      // thought bubble: what the friend needs
    const bx = fr.x - 30, by = fy - (FH[fr.kind] || 100) - 70; circ(bx, by, 46, 'rgba(255,255,255,.95)'); circ(bx + 30, by + 46, 10, 'rgba(255,255,255,.95)'); circ(bx + 42, by + 64, 6, 'rgba(255,255,255,.95)');
    ctx.save(); ctx.translate(bx, by); ctx.scale(0.75, 0.75); { const w = items.find(o => !o.got && !o.hidden) || items.find(o => !o.got) || {}; drawItem(w.kind || L.collect, 0, 0, w.col, 0); } ctx.restore(); }
  if (fin && L.name === 'rainbow') items.forEach((it, i) => drawItem('bubble', fr.x + Math.cos(fin.t * 0.06 + i * 1.57) * 150, G - 110 + Math.sin(fin.t * 0.06 + i * 1.57) * 80, it.col, 0));
  stars.forEach(st => { if (!st.got && IMG.item_star) { const bob = Math.sin(T * 0.08 + st.x) * 5; fit(inked(IMG.item_star), st.x, st.y + bob, 72); } else if (!st.got) { circ(st.x, st.y, 30, 'rgba(255,240,150,.35)'); star5(st.x, st.y + Math.sin(T * 0.08 + st.x) * 5, 22, '#ffd028'); star5(st.x - 4, st.y - 4 + Math.sin(T * 0.08 + st.x) * 5, 8, '#fff6b8'); } });
  bonus.forEach((b, i) => { if (!b.got && b.x > camX - 60 && b.x < camX + VW + 60) { const yy = b.y + Math.sin(T * 0.09 + i) * 4; if (IMG.item_star) fit(inked(IMG.item_star), b.x, yy, 44); else star5(b.x, yy, 17, '#ffd028'); } });
  items.forEach(it => { if (!it.got && !it.hidden) drawItem(it.kind || L.collect, it.x, it.y, it.col, it.bob); });
  // sparkle trail to the next thing
  if (trail && !fin) { const tg = target(), dx = tg.x - p.x, dy = tg.y - (p.y - 62), n = Math.floor(Math.hypot(dx, dy) / 60);
    for (let i = 1; i < n; i++) { const k = i / n; star5(p.x + dx * k, p.y - 62 + dy * k - Math.sin(k * Math.PI) * 60, 7 + Math.sin(T * 0.2 - i) * 4, '#fff'); } }
  // parade
  const circle = fin && L.friend.kind === 'tree';
  followers.forEach((f, i) => {
    let h = hist[Math.max(0, hist.length - 1 - 32 * (i + 1))] || { x: p.x - 120 * (i + 1), y: G, f: 1 }, x = h.x, y = h.y, fc = h.f;
    if (circle) { const a = fin.t * 0.04 + i * 2.1, k = Math.min(1, fin.t / 60); x += (L.friend.x + Math.cos(a) * 230 - x) * k; y = G; fc = Math.sin(a) > 0 ? -1 : 1; }
    if (f.enter !== undefined && f.enter < 1) x = L.friend.x + 500 - (L.friend.x + 500 - x) * f.enter;
    if (f.kind === 'bird') y -= 150 + Math.sin(T * 0.1) * 14;
    const fsc = FSC(f.kind); drawFriend(f.kind, x, y, true, { face: fc, bounce: p.dance > 0 || !!fin, scale: fsc }); drawBadge(f, x, y, fsc);
  });
  if (L.boatFly && p.fly > 0 && IMG.nw_cloudboat) pic(IMG.nw_cloudboat, p.x, p.y + 62, 250);
  const seeThrough = sts.some(q => PUZ[q.kind] && !q.done && Math.abs(p.x - q.x) < 560);      // round 14: at an unsolved puzzle she and the helper unicorn are half see-through, so no gate or mirror hides behind them
  if (seeThrough) ctx.globalAlpha = 0.5;
  drawHero(); if (seeThrough) ctx.globalAlpha = 0.5;
  { const ua = IMG.ufly_a || IMG.cloudunicorn_happy, ub = IMG.ufly_b || ua, uh = IMG.ufly_happy || ua;     // the little unicorn flies above Noga's head (round 3: it took the bird's old place)
    if (ua) { const im = p.dance > 0 || fin ? uh : (T % 16 < 8 ? ua : ub), h = hist[Math.max(0, hist.length - 1 - 8)] || { x: p.x - 20, f: 1 }, w = 150, ih = w * im.height / im.width;
      ctx.save(); ctx.translate(h.x - 10 * (h.f || 1), p.y - 250 - Math.sin(T * 0.09) * 12); if ((h.f || 1) < 0) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -ih / 2, w, ih); ctx.restore(); } }
  ctx.globalAlpha = 1;
  parts.forEach(q => { ctx.globalAlpha = clamp(q.life, 0, 1); if (q.shape === 'star') star5(q.x, q.y, q.s, q.c); else if (q.shape === 'petal') ell(q.x, q.y, q.s, q.s * 0.6, q.c, q.x * 0.05 + T * 0.05); else circ(q.x, q.y, q.s, q.c); }); ctx.globalAlpha = 1;
  ctx.restore();
  drawDark();
  if (secretsHere.length) { const gx = VW - 318; panel(gx, 100, 214, 52); secretsHere.forEach((q, i) => { ctx.save(); ctx.globalAlpha = q.got ? 1 : .55; spriteAt(IMG.cloudunicorn_happy, gx + 52 + i * 54, 126, 46); ctx.restore(); }); }
  if (!L.puzzle) {
    const pending = goals();
    if (T >= 420 || fin || !items.length) goalPictures(pending, 30, 14, VW - 376, 72);
    if (T < 420 && !fin && items.length) {
      const width = Math.min(VW * .55, pending.length * 92 + 40);
      ctx.globalAlpha = T < 360 ? 1 : (420 - T) / 60;
      goalPictures(pending, (VW - width) / 2, 166, width, 92);
      ctx.globalAlpha = 1;
    }
  }
  drawPocket(); drawChips();
  if (stars.length) { panel(VW - 318, 14, 214, 76); for (let i = 0; i < 3; i++) { const r = 24 + (meter >= 3 ? Math.sin(T * 0.2 + i) * 3 : 0), x = VW - 271 + i * 60; if (IMG.item_star) { ctx.save(); ctx.globalAlpha = i < meter ? 1 : .25; fit(inked(IMG.item_star), x, 52, r * 2.3); ctx.restore(); } else star5(x, 52, r, i < meter ? '#ffd028' : 'rgba(170,170,190,.45)'); } }
}

/* ---------- loop ---------- */
/* safety net (13 Dec 2026): one failed frame must not leave the stage blank for good, and a failure is written on the screen so it can be photographed */
let lastT = 0, frames = 0, errShown = false;
function showError(msg){
  if (errShown) return; errShown = true;
  const d = document.createElement('div'); d.id = 'err'; d.dir = 'ltr';
  d.style.cssText = 'position:fixed;left:8px;right:8px;top:30%;z-index:99;background:#fff;color:#b00020;font:14px/1.4 monospace;padding:10px;border-radius:10px;word-break:break-word';
  d.textContent = 'Please send a screenshot: ' + msg + ' | pictures=' + Object.keys(IMG).length + ' canvas=' + cv.width + 'x' + cv.height + ' frames=' + frames + ' | ' + navigator.userAgent;
  d.onclick = () => d.remove(); document.body.appendChild(d);
}
addEventListener('error', e => { if (e.message) showError(e.message + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno); });
function frame(now){
  requestAnimationFrame(frame);
  const due = Math.min(6, (now - lastT) / 16.67 || 1), steps = Math.max(1, Math.ceil(due / 1.3)), dt = due / steps; lastT = now; frames++;      // 17 Dec: up to 6 frames' worth of time (10 pictures a second) is caught up; before, anything under 24 a second ran in slow motion
  try {
    if (mode === 'play') { for (let i = 0; i < steps && mode === 'play'; i++) update(dt); draw(); }
    else if (mode === 'finale' || (mode === 'end' && fx)) { for (let i = 0; i < steps; i++) finaleUpdate(dt); drawFinale(); }
    else if (mode === 'end' && L) draw();
  } catch (e) { showError(e.name + ': ' + e.message + ' ' + String(e.stack || '').slice(0, 200)); }
}
requestAnimationFrame(frame);
/* 4 seconds into a stage the middle of the picture must not be empty; if it is, say so on screen */
let playSecs = 0;
setInterval(() => {
  if (mode !== 'play' || document.hidden) { playSecs = 0; return; }
  if (++playSecs !== 4) return;
  try { if (ctx.getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data[3] === 0) showError('the stage picture stayed empty'); } catch (e) { showError('canvas: ' + e.message); }
}, 1000);


/* ---------- the Love Party (after stage 11): every friend she met comes, they dance together under fireworks and hearts; tap the screen for a firework, the Dance button makes her dance ---------- */
let hearts = [];
const HEART_COL = ['#ff5f8f', '#ff8fc7', '#ffd028', '#ff6f6f', '#c58aff'];
function heartPath(x, y, r){ ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.9, y - r * 1.2, x, y - r * 0.4); ctx.bezierCurveTo(x + r * 0.9, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); ctx.closePath(); }
function guestList(){ const a = []; LEVELS.forEach(lv => lv.joins.concat([lv.friend.kind]).forEach(k => { if (k !== 'tree' && !a.includes(k)) a.push(k); })); ['shluli', 'grandpa'].forEach(k => { if (!a.includes(k)) a.push(k); }); return a; }
function startFinale(){
  mode = 'finale'; showButtons(); glow(null); Voice.hush(); Song.play('finale'); fx = { t: 0, fw: [], say: {}, last: 0 };
  useBg('finale', ...(L ? [L.name] : []));
  camX = Math.max(0, L.len - VW); camY = 0; const cx = camX + VW / 2;
  const kinds = guestList(); fx.g = kinds.map((k, i) => { const back = i % 2 === 0, row = kinds.filter((o, j) => j % 2 === i % 2), j = row.indexOf(k), f = (j + 0.5) / row.length;
    const q = back ? 0.82 : 0.74, tx = camX + VW * (f < 0.5 ? 0.05 + 0.9 * f * q : 0.95 - 0.9 * (1 - f) * q);
    return { kind: k, back, tx, ty: back ? G - 6 : G + 34, delay: 20 + i * 22, side: i % 2 ? 1 : -1, x: 0, vis: false, ph: i * 1.3 }; });
  fx.arrive = 20 + kinds.length * 22 + 100; fx.g.forEach((g, i) => { g.idx = i; g.off = 0; g.hop = 0; });
  p = { x: cx, y: G + 34, vx: 0, vy: 0, face: 1, on: true, run: 0, dance: 110, move: 0, wings: 0, bubble: 0, squash: 1 }; parts = []; hearts = []; hist = []; followers = [];
  sfx.win();
}
function fwBurst(x, y){ if (!fx) return; const cols = [['#ff5f8f', '#ffd1e6'], ['#ffd028', '#fff3b0'], ['#5fa8ff', '#c9e4ff'], ['#7fe08f', '#dfffe5'], ['#c58aff', '#ecd9ff']][Math.floor(rand(0, 5))], im = IMG[['prop_firework_pink', 'prop_firework_gold', 'prop_firework_blue'][Math.floor(rand(0, 3))]];
  for (let i = 0; i < 42; i++) { const a = i / 42 * 6.283, v = rand(2.5, 6); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(1.3, 2), c: cols[i % 2], s: rand(4, 8), shape: i % 5 === 0 ? 'star' : 'dot', g: 0.05 }); }
  fx.fw.push({ x, y, t: 0, im }); tone(rand(110, 160), 0.35, 'sine', 0.12, 40); setTimeout(() => tone(rand(900, 1500), 0.25, 'triangle', 0.06, 300), 120); }
function heartsUp(x, n){ for (let i = 0; i < n; i++) hearts.push({ x: x + rand(-90, 90), y: G - rand(0, 80), vy: rand(0.8, 1.9), sw: rand(0, 6), s: rand(11, 22), c: Math.floor(rand(0, 5)) }); }
function finaleUpdate(dt){
  T += dt; fx.t += dt; const t = fx.t, say = (k, id) => { if (!fx.say[k]) { fx.say[k] = 1; Voice.say(id); } };
  if (t > 5) say('a', 'fin_a');
  if (t > fx.arrive) say('pr19', 'pr_19');
  if (t > 150) say('b', 'fin_b');
  if (t > 380) say('c', 'fin_c');
  if (t > 650) say('d', 'fin_d');
  /* the bigger Love Party (21 Nov): four more parts after the first fireworks. Sway (900+), a hopping wave down the line (1900+), a giant glowing heart and two firework volleys with a heart shower (2600, 3500), a long goodbye */
  if (t > 2300) say('e2', 'pr_19');
  if (t > 3500) say('d2', 'fin_d');
  fx.g.forEach(g => { const sw = t > 900 && t < 1900 ? Math.sin((t - 900) / 28 + g.ph) * 110 : 0; g.off += (sw - g.off) * 0.08; g.hop = t > 1900 && t < 3300 ? Math.max(0, Math.sin(t * 0.09 - g.idx * 0.7)) * 55 : 0; });
  fx.heart = t > 1700 ? Math.min(1, (t - 1700) / 120) : 0;
  [[2600, 'v1'], [3500, 'v2']].forEach(([vt, k]) => { if (t > vt && !fx.say[k]) { fx.say[k] = 1; for (let i = 0; i < 14; i++) setTimeout(() => { if (fx) fwBurst(camX + VW * rand(0.06, 0.94), rand(60, 320)); }, i * 170); heartsUp(camX + VW / 2, 60); } });
  if (t > 1700 && Math.random() < 0.12) heartsUp(camX + rand(0.05, 0.95) * VW, 1);
  if (t - fx.last > (t < 120 ? 9999 : t < 650 ? 50 : 32)) { fx.last = t; fwBurst(camX + VW * rand(0.12, 0.88), rand(70, 300)); }
  if (Math.random() < 0.06) heartsUp(camX + rand(0.1, 0.9) * VW, 1);
  fx.g.forEach(g => { if (t >= g.delay) { g.vis = true; const k = Math.min(1, (t - g.delay) / 90), e = 1 - Math.pow(1 - k, 3), sx = g.side < 0 ? camX - 260 : camX + VW + 260; g.x = sx + (g.tx - sx) * e + (k >= 1 ? g.off : 0); g.arrived = k >= 1; } });
  if (wantDance) { wantDance = false; p.dance = 110; p.move = danceN++ % 3; sfx.dance(); heartsUp(p.x, 8); fwBurst(p.x + rand(-300, 300), rand(80, 260));
    if (IMG.prop_confetti) fx.fw.push({ x: p.x, y: p.y - 140, t: 0, im: IMG.prop_confetti, confetti: true }); }
  p.dance -= dt; if (p.dance <= 0) { p.dance = 110; p.move = danceN++ % 3; }
  hearts.forEach(h => { h.y -= h.vy * dt; h.sw += 0.05 * dt; }); hearts = hearts.filter(h => h.y > -60);
  parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; q.life -= 0.02 * dt; }); parts = parts.filter(q => q.life > 0);
  fx.fw.forEach(w => w.t += dt); fx.fw = fx.fw.filter(w => w.t < 50);
  if (mode === 'finale' && !fx.hold && t > 4300 && (Voice.idle() || t > 5200)) { finishLevel(); Voice.say('fin_e'); }
}
function drawFinale(){
  ctx.setTransform(S, 0, 0, S, 0, 0); drawWorld();
  if (!IMG.bg_finale) { const gr = ctx.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, 'rgba(25,15,70,.8)'); gr.addColorStop(0.7, 'rgba(70,35,110,.5)'); gr.addColorStop(1, 'rgba(70,35,110,.15)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 40; i++) { const sx = (i * 197 % VW), sy = (i * 83 % 330) + 10; ctx.globalAlpha = 0.5 + Math.sin(T * 0.08 + i) * 0.4; star5(sx, sy, 3 + i % 3, '#fff'); } ctx.globalAlpha = 1; }
  ctx.save(); ctx.translate(-camX, -camY);
  if (IMG.prop_bunting) { const w = Math.min(1200, VW * 0.7), h = w * IMG.prop_bunting.height / IMG.prop_bunting.width; ctx.drawImage(IMG.prop_bunting, camX + VW / 2 - w / 2, 10, w, h); }
  else { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= VW; x += 20) { const y = 40 + Math.sin(x / VW * Math.PI) * 50; x ? ctx.lineTo(camX + x, y) : ctx.moveTo(camX, y); } ctx.stroke();
    for (let x = 30; x < VW; x += 70) { const y = 40 + Math.sin(x / VW * Math.PI) * 50; circ(camX + x, y + 8, 9, ['#ffd028', '#ff8fc7', '#7fe08f', '#7fb8ff'][Math.floor(x / 70) % 4]); } }
  if (IMG.prop_dancefloor) { const w = VW * 0.95, h = w * IMG.prop_dancefloor.height / IMG.prop_dancefloor.width; ctx.drawImage(IMG.prop_dancefloor, camX + VW * 0.025, G + 60 - h, w, h); }
  else { const g = ctx.createRadialGradient(p.x, G + 30, 20, p.x, G + 30, VW * 0.5); g.addColorStop(0, 'rgba(255,170,230,.55)'); g.addColorStop(1, 'rgba(255,170,230,0)'); ctx.fillStyle = g; ctx.fillRect(camX, G - 120, VW, 260); }
  const guests = fx.g.slice().sort((a, b) => a.ty - b.ty).filter(g => g.vis);
  guests.forEach(g => { const run = !g.arrived, bob = Math.abs(Math.sin(T * 0.19 + g.ph)) * (run ? 10 : 30) + (g.hop || 0); ctx.save(); ctx.translate(g.x, g.ty - bob); const sc = clamp(VW / (fx.g.length / 2 * 175), 0.42, 0.95) * (g.back ? 0.86 : 1); ctx.scale(sc, sc); drawFriend(g.kind, 0, 0, true, { face: run ? (g.side < 0 ? 1 : -1) : (g.x < p.x ? 1 : -1) }); ctx.restore(); });
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1.35, 1.35); ctx.translate(-p.x, -p.y); drawHero(); ctx.restore();
  if (fx.heart) { const pu = 1 + Math.sin(T * 0.07) * 0.06, r = 95 * fx.heart * pu; ctx.save(); ctx.globalAlpha = 0.9 * fx.heart; ctx.shadowColor = '#ff8fc7'; ctx.shadowBlur = 40; ctx.fillStyle = '#ff5f8f'; heartPath(camX + VW / 2, 150, r); ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
  hearts.forEach(h => { const im = IMG[['prop_heart_pink', 'prop_heart_red', 'prop_heart_gold'][h.c % 3]], x = h.x + Math.sin(h.sw) * 20; ctx.globalAlpha = Math.min(1, h.y / 120);
    if (im) ctx.drawImage(im, x - h.s * 1.4, h.y - h.s * 1.4, h.s * 2.8, h.s * 2.8); else { ctx.fillStyle = HEART_COL[h.c]; heartPath(x, h.y, h.s); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); } ctx.globalAlpha = 1; });
  fx.fw.forEach(w => { const k = w.t / 50; if (w.im) { ctx.globalAlpha = 1 - k; const sz = w.confetti ? 120 + 140 * k : 200 + 420 * Math.min(1, k * 2.2); const y = w.y + (w.confetti ? 55 * k : 0); ctx.drawImage(w.im, w.x - sz / 2, y - sz / 2, sz, sz); ctx.globalAlpha = 1; } else if (k < 0.25) { circ(w.x, w.y, 90 * (1 - k * 3), 'rgba(255,255,255,' + (0.5 - k * 2) + ')'); } });
  parts.forEach(q => { ctx.globalAlpha = clamp(q.life, 0, 1); if (q.shape === 'star') star5(q.x, q.y, q.s, q.c); else circ(q.x, q.y, q.s, q.c); }); ctx.globalAlpha = 1;
  if (IMG.prop_discoball) { const w = 120, h = w * IMG.prop_discoball.height / IMG.prop_discoball.width; ctx.drawImage(IMG.prop_discoball, camX + VW * 0.5 - w / 2, 0, w, h); }
  ctx.restore();
}


/* ---------- title, map, end screens ---------- */
const MAP10_POS = [[11, 27], [30, 27], [46, 27], [68, 27], [88, 27], [88, 69], [68, 69], [49.5, 69], [30, 69], [10.5, 69], [50, 48], [24, 48], [73, 47]];   // the ten stops on art/ui/map10.jpg (Ghost's ten-stop map), in percent
const MAP_POS = [[13, 25], [37.5, 24], [62, 25], [86, 27], [86, 70], [60.5, 69], [36.5, 70], [12, 72], [30, 47], [60, 47], [46, 47], [14, 47], [74, 47], [10, 47], [90, 47]];   // the ten stops on art/ui/map.jpg, in percent (9 and 10 sit in the empty middle band until Ghost's map10.jpg arrives)
/* choose who comes along: pictures only, at most two; with two or fewer friends to pick from she just goes */
function goLevel(i){ if (paradeFor(i).length > MAXPARTY) showPick(i); else startLevel(i, paradeFor(i), true); }
let pickSel = [];
function showPick(i){
  mode = 'pick'; showButtons(); glow(null); Voice.hush(); Voice.say('x_pick');
  ['title', 'end', 'map'].forEach(s => $(s).classList.add('hide'));
  const avail = paradeFor(i); pickSel = (save.party || []).filter(k => avail.includes(k)).slice(0, MAXPARTY);
  for (let k = avail.length - 1; k >= 0 && pickSel.length < MAXPARTY; k--) if (!pickSel.includes(avail[k])) pickSel.push(avail[k]);
  const row = $('pickrow'); row.innerHTML = '';
  const paint = () => [...row.children].forEach(b => b.classList.toggle('sel', pickSel.includes(b.dataset.k)));
  avail.forEach(k => { const b = document.createElement('button'), im = IMG[k + '_happy'];
    b.className = 'fr'; b.dataset.k = k; b.setAttribute('aria-label', k);
    b.innerHTML = (im && im.src ? '<img alt="" src="' + im.src + '">' : '<span>' + k.charAt(0).toUpperCase() + '</span>') + '<i class="selected-paint"></i>' + (POWER[k] ? '<b class="pw"><img alt="" src="' + powerPath(POWER[k]) + '"></b>' : '');
    b.addEventListener('click', () => { ac(); const at = pickSel.indexOf(k); if (at >= 0) pickSel.splice(at, 1); else { pickSel.push(k); if (pickSel.length > MAXPARTY) pickSel.shift(); sfx.pick(); } paint(); });
    row.appendChild(b); });
  paint(); $('pick').classList.remove('hide');
  $('pickgo').onclick = () => { ac(); save.party = pickSel.slice(); persist(); $('pick').classList.add('hide'); startLevel(i, pickSel.slice(), true); };
}
/* Keeper 23 Nov, owner correction 1: levels 10, 11, 12 and 13 live on a SECOND map screen (stops keep their level ids, unlock rule and save); the first screen keeps the other stages. A big arrow card on each screen turns the page. */
const MAP_PAGE2 = [9, 10, 11, 12, 15, 16, 17];      // 2 Dec 2026 (owner): the last two map screens are one
const MAP2_POS = [[14.1, 29.6], [38, 32.4], [62, 29.6], [85.9, 32.4], [75.5, 69.9], [51, 72.7], [26.6, 69.9]];      // vignette centres in art/ui/map_second.jpg
const mapPageOf = i => MAP_PAGE2.includes(i) ? 1 : 0;
let mapPage = 0;
function mapSpot(i){ if (MAP_PAGE2.includes(i)) return MAP2_POS[MAP_PAGE2.indexOf(i)]; if (i === 13) return [10, 47]; if (i === 14) return [90, 47]; return (IMG.map10 ? MAP10_POS : MAP_POS)[i]; }
function refreshMapArtwork(){
  if (mode !== 'map') return;
  const box = $('stops');
  box.classList.toggle('page2', mapPage >= 1);
  box.style.backgroundImage = mapPage === 0 && IMG.map10 ? 'url("' + IMG.map10.src + '")' : '';
  box.querySelectorAll('.stop').forEach(b => { const s = mapSpot(+b.dataset.i); b.style.left = s[0] + '%'; b.style.top = s[1] + '%'; });
}
function showMap(page){
  const from = mode; mode = 'map'; fx = null; showButtons(); glow(null); Voice.hush(); Song.play('title');
  ['title', 'end', 'pick'].forEach(s => $(s).classList.add('hide'));
  const box = $('stops'); box.innerHTML = '';
  const nextI = LEVELS.findIndex((lv, i) => !save.done[i]);
  if (page === 0 || page === 1) mapPage = page;
  else { const ref = from === 'end' && save.done[li] && nextI >= 0 ? nextI : from === 'end' ? li : nextI >= 0 ? nextI : li; mapPage = mapPageOf(ref); }
  const isOpen = i => i === 0 || save.done[i - 1] || save.done[i];
  LEVELS.forEach((lv, i) => {
    if (!lv || mapPageOf(i) !== mapPage) return;
    const open = isOpen(i), b = document.createElement('button');
    b.className = 'stop' + (mapPage >= 1 ? ' s4' : '') + (save.done[i] ? ' done' : '') + (open ? '' : ' locked') + (i === nextI ? ' next' : '');
    const st = '<img alt="" src="art/ui/sticker_' + lv.sticker + '.png" onerror="this.onerror=null;this.src=\'art/ui/sticker_8.png\'">';
    const lock = '<img class="map-mark" alt="" src="art/storybook/lock.webp">';
    const go = '<img class="map-mark" alt="" src="art/storybook/go.webp">';
    b.innerHTML = mapPage >= 1 ? st + (!open ? '<i class="bd">' + lock + '</i>' : !save.done[i] ? '<i class="bd">' + go + '</i>' : '')
      : !open ? lock : save.done[i] ? st : go;
    if (open && !save.done[i]) b.classList.add('play');
    b.dataset.i = i; b.setAttribute('aria-label', 'level ' + (i + 1));
    if (open) b.addEventListener('click', () => { ac(); goLevel(i); });
    box.appendChild(b);
  });
  const nextPg = nextI >= 0 ? mapPageOf(nextI) : -1, addTurn = (cls, to, label, html, left) => { const t = document.createElement('button'); t.className = cls + (nextPg === to ? ' next' : ''); t.setAttribute('aria-label', label); t.innerHTML = html; if (left) t.style.left = left; t.addEventListener('click', () => { ac(); sfx.pick(); showMap(to); }); box.appendChild(t); };
  if (mapPage === 0) addTurn('gate', 1, 'next map: levels 10 to 13 and 16 to 18', MAP_PAGE2.slice(0, 4).map(i => '<img alt="" src="art/ui/sticker_' + LEVELS[i].sticker + '.png">').join('') + '<b><img alt="" src="art/storybook/trail-leaf.webp"></b>');
  else addTurn('back', 0, 'back to the previous map', '<b><img class="map-back" alt="" src="art/storybook/trail-leaf.webp"></b>');
  refreshMapArtwork();
  $('map').classList.remove('hide');
}
$('play').addEventListener('click', () => { ac(); const first = !save.done.some(Boolean); if (first) startLevel(0, undefined, true); else showMap(); Voice.say(first ? 'ex_01' : 'ex_02'); });
$('toMap').addEventListener('click', () => showMap());
$('next').addEventListener('click', () => { if (li + 1 < LEVELS.length) goLevel(li + 1); else showMap(); });
/* back to the main title (21 Nov, owner request): a small house button on every screen except the title itself */
function goTitle(){ if (mode === 'play' && typeof persist === 'function') persist(); mode = 'title'; fx = null; showButtons(); glow(null); Voice.hush(); Song.play('title'); ['map', 'end', 'pick'].forEach(s => $(s).classList.add('hide')); $('title').classList.remove('hide'); homeBtn(); }
const homeEl = document.createElement('button'); homeEl.id = 'home'; homeEl.setAttribute('aria-label', 'main screen');
homeEl.style.cssText = 'position:fixed;top:2vh;right:2vh;width:max(9vh,48px);height:max(9vh,48px);border-radius:50%;border:3px solid #fff;background:rgba(255,255,255,.7);font-size:5vh;z-index:30;cursor:pointer;padding:0;display:none;align-items:center;justify-content:center';
document.body.appendChild(homeEl); homeEl.addEventListener('click', () => { ac(); goTitle(); });
const partyEl = document.createElement('button'); partyEl.id = 'partybtn'; partyEl.setAttribute('aria-label', 'love party');
partyEl.style.cssText = 'position:fixed;top:2vh;right:calc(2vh + max(10.5vh,56px));width:max(9vh,48px);height:max(9vh,48px);border-radius:50%;border:3px solid #fff;background:rgba(255,180,220,.85);font-size:5vh;z-index:30;cursor:pointer;padding:0;display:none;align-items:center;justify-content:center';
document.body.appendChild(partyEl);
partyEl.addEventListener('click', () => { ac(); ['title', 'map', 'end', 'pick'].forEach(s => $(s).classList.add('hide')); startLevel(10, undefined, false); startFinale(); homeBtn(); });
function homeBtn(){ homeEl.style.display = mode === 'title' ? 'none' : 'flex'; partyEl.style.display = save.done[10] && (mode === 'title' || mode === 'map') ? 'flex' : 'none'; }
setInterval(homeBtn, 400); homeBtn();
showButtons();

/* for testing in the browser console */
window.__g = {
  get s(){ return { mode, li, meets: meets.map(m => m.kind + (m.done ? "!" : "")), x: p && Math.round(p.x), y: p && Math.round(p.y), on: p && p.on, got, total: items.length, meter, fin: !!fin, followers: followers.map(f => f.kind), said: Voice.last, save }; },
  keys, world: () => ({ pops, haz, gusts, gates: softGates(), secrets: secretsHere, logs: L.logs || [] }), go: GOBTN, lay: layOf, fountUp, flyers: () => flyers, rings: () => rings, fly: k => startFly(flyers[k || 0]), held: v => { jumpHeld = !!v; }, start: startLevel, finale: () => startFinale(), fx: () => fx, goLevel, pickSel: () => pickSel, P: () => p, sts: () => sts, pocket: () => pocket, goalMet: () => goalMet(), LV: () => L, gnd: groundAt, bonus: () => bonus, plats: () => plats, jump(){ wantJump = true; }, tapPocket, tune: () => myTune, tap: (x, y) => tapWorld({ x, y }), showMap: p => showMap(p), Voice, act: () => act && act.id, mission: () => missionNow(), vq: () => ({ q: Voice.q.slice(), qm: { ...Voice.qm }, last: Voice.last, busy: Voice.busy }), goLine, starBusy, mapInfo: () => ({ page: mapPage, stops: Array.from(document.querySelectorAll('#stops .stop')).map(b => +b.dataset.i), turn: (document.querySelector('#stops .gate,#stops .back') || {}).className }), dance(){ wantDance = true; }, sup(){ wantSuper = true; },
  step(n){ if (mode === 'finale' || (mode === 'end' && fx)) { for (let i = 0; i < n; i++) finaleUpdate(1); drawFinale(); return; } for (let i = 0; i < n; i++) { if (mode === 'finale') { finaleUpdate(1); continue; } update(1); } if (mode === 'finale') drawFinale(); else draw(); }, tp(x){ p.x = x; p.y = G; p.vy = 0; }, dragTok(st, i, tx, ty){ const t = st.tok[i]; if (!dragStart({ x: t.x, y: t.y })) return false; dragMove({ x: tx === undefined ? st.x : tx, y: ty === undefined ? G - 330 : ty }); dragEnd(); return true; }, cam: () => ({ x: camX, y: camY }), items: () => items, meets: () => meets, reset(){ localStorage.removeItem(SAVE_KEY); }
};
