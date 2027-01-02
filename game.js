/* 숫자 섬 탐험대 - 게임 본체 */
(() => {
'use strict';
const MG = window.MG;
const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto'), FAST = +Q.get('fast') || 1, WRONGRATE = Q.has('wrong') ? +Q.get('wrong') : 0.12;
window.onerror = (m, s, l) => { document.title = 'ERR ' + m + ' @' + l; };
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

/* ---------- 데이터 ---------- */
const REG = [
  { name: '조개 해변', sky: ['#6fd3ff', '#d8f6ff'], sea: ['#3cd0e8', '#0b8cc4'], bg: 'linear-gradient(#bff0ff,#7fdcf5)', tc: '#0b6a8f', sand: '#ffe3a1', boss: '집게 대왕' },
  { name: '덩굴 정글', sky: ['#8fe39a', '#eaffd2'], sea: ['#32c79a', '#0a7a68'], bg: 'linear-gradient(#c9f5b8,#8fdc92)', tc: '#1b6a2a', sand: '#d6c27a', boss: '넝쿨 골렘' },
  { name: '불꽃 화산', sky: ['#ff8a5c', '#ffe2a8'], sea: ['#e0603f', '#7a1f2c'], bg: 'linear-gradient(#ffd0a8,#ff9d78)', tc: '#8a2a12', sand: '#6b4a42', boss: '불꽃 도마뱀' },
  { name: '얼음 왕국', sky: ['#262a6e', '#7b88d8'], sea: ['#4f86d6', '#1c3a8c'], bg: 'linear-gradient(#c9d6ff,#9ab0f0)', tc: '#24307a', sand: '#f2f8ff', boss: '얼음 용' }
];
const ISL = ['조개섬', '소라섬', '불가사리섬', '산호섬', '집게 대왕의 둥지', '바나나섬', '덩굴섬', '앵무새섬', '폭포섬', '넝쿨 신전', '용암섬', '연기섬', '바위섬', '온천섬', '불꽃 산', '눈꽃섬', '고드름섬', '오로라섬', '별빛섬', '얼음 성'];
const GCOL = { 3: ['#d34329', '#952612'], 4: ['#f5b800', '#b88400', '#4a2c00'], 5: ['#178563', '#0e5a42'], 6: ['#4a63dc', '#2f429c'] };
const GEARC = { 3: '#4fc3f7', 4: '#ffd54a', 5: '#66d17a', 6: '#c77dff' };
const CNAME = ['콩이', '보리', '두부', '모찌', '밤이', '호두', '별이', '구름', '솜이', '초코', '몽이', '하루', '나나', '토리', '깨비', '보람', '마루', '달이', '새봄', '누리'];
const GNAME = ['탐험 모자', '황금 대포', '별빛 망토', '승리 깃발'];
const PERK = ['파도가 느려져요', '하트가 한 개 늘어요', '틀린 보기를 하나 지워요', '연속 정답이 빨리 차올라요', '얼음이 오래 가요'];

/* ---------- 저장 ---------- */
const KEY = 'math-island-save';
let save;
try { save = JSON.parse(localStorage.getItem(KEY)); } catch (e) { save = null; }
if (!save || save.v !== 1) save = { v: 1, snd: true, slow: false, st: { 3: [], 4: [], 5: [], 6: [] }, comp: [], gear: [], eq: null, stat: { combo: 0 }, medals: [] };
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };
const starsOf = g => (save.st[g] || []).reduce((a, b) => a + (b || 0), 0);
const stOf = (g, i) => (save.st[g] || [])[i] || 0;

/* ---------- 소리 ---------- */
const AU = {
  c: null,
  init() { if (!this.c) { try { this.c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (this.c && this.c.state === 'suspended') this.c.resume(); },
  tone(f, d, type = 'sine', v = 0.18, sl = 0, delay = 0) {
    if (!save.snd || !this.c) return; const c = this.c, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + sl), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  },
  noise(d, v = 0.25, fq = 900) {
    if (!save.snd || !this.c) return; const c = this.c, n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.frequency.value = fq; g.gain.value = v; s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start();
  },
  ok() { this.tone(660, .12, 'triangle', .2); this.tone(990, .18, 'triangle', .2, 0, .08); },
  bad() { this.tone(180, .25, 'sawtooth', .16, -60); },
  boom() { this.noise(.35, .35, 700); this.tone(120, .3, 'sine', .3, -70); },
  pop() { this.tone(500, .1, 'square', .1, 500); },
  hit() { this.noise(.4, .45, 500); this.tone(90, .4, 'sine', .35, -50); },
  combo() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, .2, 'triangle', .2, 0, i * .07)); },
  win() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => this.tone(f, .22, 'triangle', .22, 0, i * .12)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, .3, 'sine', .2, 0, i * .18)); },
  click() { this.tone(800, .06, 'square', .08); }
};
document.addEventListener('pointerdown', () => AU.init(), { once: false });
document.addEventListener('keydown', () => AU.init());

/* ---------- 그림 도우미 ---------- */
const star5 = (c, x, y, r, rot = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); };
const ell = (c, x, y, rx, ry, fill, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } };
const circ = (c, x, y, r, fill) => ell(c, x, y, r, r, fill);
const rrect = (c, x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } };
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
const lg = (c, x0, y0, x1, y1, a, b) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

/* 동료 */
function drawComp(c, x, y, s, g, i, t = 0, flip = false) {
  const kind = i % 5, hue = ((Math.floor(i / 5)) * 85 + (g - 3) * 30 + 15) % 360;
  const body = hsl(hue, 72, 66), dark = hsl(hue, 60, 45), belly = hsl(hue, 80, 88);
  c.save(); c.translate(x, y + Math.sin(t * 4 + i) * s * .03); if (flip) c.scale(-1, 1); const u = s / 2;
  ell(c, 0, u * .95, u * .75, u * .14, 'rgba(0,0,0,.18)');
  const face = (ey) => {
    circ(c, -u * .3, ey, u * .17, '#fff'); circ(c, u * .3, ey, u * .17, '#fff'); circ(c, -u * .27, ey + u * .02, u * .1, '#1b2b45'); circ(c, u * .33, ey + u * .02, u * .1, '#1b2b45');
    circ(c, -u * .24, ey - u * .03, u * .035, '#fff'); circ(c, u * .36, ey - u * .03, u * .035, '#fff');
    ell(c, -u * .5, ey + u * .28, u * .12, u * .07, 'rgba(255,90,120,.45)'); ell(c, u * .5, ey + u * .28, u * .12, u * .07, 'rgba(255,90,120,.45)');
    c.strokeStyle = '#1b2b45'; c.lineWidth = u * .05; c.lineCap = 'round'; c.beginPath(); c.arc(0, ey + u * .22, u * .13, .2, Math.PI - .2); c.stroke();
  };
  if (kind === 0) { // 고양이
    c.fillStyle = body; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * u * .75, -u * .35); c.lineTo(k * u * .55, -u * 1.05); c.lineTo(k * u * .2, -u * .7); c.closePath(); c.fill(); c.fillStyle = '#ffb3c1'; c.beginPath(); c.moveTo(k * u * .62, -u * .5); c.lineTo(k * u * .52, -u * .85); c.lineTo(k * u * .34, -u * .66); c.closePath(); c.fill(); c.fillStyle = body; });
    ell(c, 0, u * .1, u * .9, u * .82, lg(c, 0, -u, 0, u, body, dark)); ell(c, 0, u * .42, u * .5, u * .35, belly); face(-u * .08);
    c.strokeStyle = dark; c.lineWidth = u * .045; [-1, 1].forEach(k => [-.05, .1].forEach(o => { c.beginPath(); c.moveTo(k * u * .55, u * .18 + o * u); c.lineTo(k * u * 1.05, u * .1 + o * u * 2.2); c.stroke(); }));
  } else if (kind === 1) { // 토끼
    [-1, 1].forEach(k => { ell(c, k * u * .33, -u * .95, u * .2, u * .55, body, k * .12); ell(c, k * u * .33, -u * .92, u * .1, u * .4, '#ffb3c1', k * .12); });
    ell(c, 0, u * .1, u * .85, u * .8, lg(c, 0, -u, 0, u, body, dark)); ell(c, 0, u * .42, u * .5, u * .35, belly); face(-u * .05); circ(c, 0, u * .15, u * .07, '#ff7a98');
  } else if (kind === 2) { // 곰
    [-1, 1].forEach(k => { circ(c, k * u * .62, -u * .55, u * .3, body); circ(c, k * u * .62, -u * .55, u * .15, belly); });
    ell(c, 0, u * .1, u * .92, u * .82, lg(c, 0, -u, 0, u, body, dark)); ell(c, 0, u * .3, u * .42, u * .34, belly); face(-u * .1); ell(c, 0, u * .22, u * .13, u * .09, '#3a2a28');
  } else if (kind === 3) { // 새
    ell(c, 0, u * .15, u * .85, u * .8, lg(c, 0, -u, 0, u, body, dark)); ell(c, 0, u * .42, u * .5, u * .36, belly);
    c.fillStyle = dark; [-.3, 0, .3].forEach(k => { c.beginPath(); c.ellipse(k * u, -u * .72, u * .1, u * .26, k * .7, 0, TAU); c.fill(); });
    ell(c, -u * .85, u * .25, u * .26, u * .4, dark, .5); ell(c, u * .85, u * .25, u * .26, u * .4, dark, -.5); face(-u * .1);
    c.fillStyle = '#ffa000'; c.beginPath(); c.moveTo(-u * .16, u * .1); c.lineTo(u * .16, u * .1); c.lineTo(0, u * .34); c.closePath(); c.fill();
  } else { // 개구리/슬라임
    ell(c, 0, u * .25, u * .95, u * .72, lg(c, 0, -u, 0, u, body, dark)); ell(c, 0, u * .5, u * .55, u * .34, belly);
    circ(c, -u * .45, -u * .38, u * .3, body); circ(c, u * .45, -u * .38, u * .3, body);
    circ(c, -u * .45, -u * .4, u * .2, '#fff'); circ(c, u * .45, -u * .4, u * .2, '#fff'); circ(c, -u * .42, -u * .38, u * .11, '#1b2b45'); circ(c, u * .48, -u * .38, u * .11, '#1b2b45');
    ell(c, -u * .62, u * .38, u * .12, u * .07, 'rgba(255,90,120,.45)'); ell(c, u * .62, u * .38, u * .12, u * .07, 'rgba(255,90,120,.45)');
    c.strokeStyle = '#1b2b45'; c.lineWidth = u * .05; c.lineCap = 'round'; c.beginPath(); c.arc(0, u * .2, u * .22, .15, Math.PI - .15); c.stroke();
  }
  c.restore();
}
/* 장비 */
function drawGear(c, x, y, s, slot, col) {
  c.save(); c.translate(x, y); const u = s / 2; c.lineJoin = 'round';
  if (slot === 0) { ell(c, 0, u * .3, u * .9, u * .25, '#c98a3c'); c.beginPath(); c.moveTo(-u * .55, u * .3); c.quadraticCurveTo(-u * .5, -u * .7, 0, -u * .75); c.quadraticCurveTo(u * .5, -u * .7, u * .55, u * .3); c.closePath(); c.fillStyle = '#e0a552'; c.fill(); rrect(c, -u * .56, u * .02, u * 1.12, u * .22, u * .08, col); }
  else if (slot === 1) { c.rotate(-.5); rrect(c, -u * .8, -u * .22, u * 1.5, u * .44, u * .2, '#555'); rrect(c, -u * .75, -u * .17, u * 1.4, u * .3, u * .15, col); circ(c, u * .72, 0, u * .27, '#333'); circ(c, -u * .55, u * .4, u * .3, '#8a5a2b'); circ(c, -u * .55, u * .4, u * .12, '#ddd'); }
  else if (slot === 2) { c.beginPath(); c.moveTo(-u * .6, -u * .7); c.quadraticCurveTo(0, -u * .95, u * .6, -u * .7); c.lineTo(u * .9, u * .85); c.quadraticCurveTo(0, u * .6, -u * .9, u * .85); c.closePath(); c.fillStyle = col; c.fill(); star5(c, 0, u * .05, u * .3); c.fillStyle = '#fff6b0'; c.fill(); }
  else { rrect(c, -u * .65, -u * .9, u * .12, u * 1.8, u * .05, '#8a5a2b'); c.beginPath(); c.moveTo(-u * .53, -u * .85); c.quadraticCurveTo(0, -u * 1.1, u * .8, -u * .55); c.quadraticCurveTo(u * .2, -u * .4, u * .8, 0); c.quadraticCurveTo(0, -u * .2, -u * .53, 0); c.closePath(); c.fillStyle = col; c.fill(); star5(c, u * .1, -u * .45, u * .2); c.fillStyle = '#fff'; c.fill(); }
  c.restore();
}
const gearCol = i => GEARC[i];
function ownedGearColor(slot) { let col = null; for (const g of [3, 4, 5, 6]) if (save.gear.includes(g + '-' + slot)) col = GEARC[g]; return col; }

/* 하늘·바다 */
function drawSky(c, W, H, t, reg, hz) {
  const r = REG[reg]; c.fillStyle = lg(c, 0, 0, 0, hz, r.sky[0], r.sky[1]); c.fillRect(0, 0, W, hz + 2);
  if (reg === 3) { for (let i = 0; i < 40; i++) { const x = (i * 137.5) % W, y = (i * 59.3) % (hz * .9); c.globalAlpha = .5 + .5 * Math.sin(t * 2 + i); circ(c, x, y, 1.4 + (i % 3) * .6, '#fff'); } c.globalAlpha = 1;
    for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, hz * .5); for (let x = 0; x <= W; x += 20) c.lineTo(x, hz * (.3 + k * .1) + Math.sin(x * .01 + t * .6 + k) * hz * .1); c.lineTo(W, hz * .8); c.lineTo(0, hz * .8); c.closePath(); c.fillStyle = ['rgba(80,255,170,.18)', 'rgba(120,200,255,.16)', 'rgba(200,120,255,.14)'][k]; c.fill(); }
    circ(c, W * .82, hz * .35, hz * .16, '#fffbe0'); circ(c, W * .82 - hz * .05, hz * .32, hz * .14, REG[3].sky[0]); }
  else { const sx = reg === 2 ? W * .75 : W * .85, sy = reg === 2 ? hz * .72 : hz * .28, sr = hz * (reg === 2 ? .3 : .17); const g = c.createRadialGradient(sx, sy, sr * .3, sx, sy, sr * 2.4); g.addColorStop(0, reg === 2 ? 'rgba(255,90,50,.7)' : 'rgba(255,245,160,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(sx - sr * 3, sy - sr * 3, sr * 6, sr * 6); circ(c, sx, sy, sr, reg === 2 ? '#ff5a2e' : '#fff2a0'); }
  for (let i = 0; i < 4; i++) { const x = ((t * (8 + i * 3) + i * W / 3.2) % (W + 240)) - 120, y = hz * (.15 + (i % 3) * .2), s = hz * .1 * (1 + i % 2 * .5); c.globalAlpha = reg === 3 ? .25 : .85; ell(c, x, y, s * 2, s * .8, '#fff'); ell(c, x + s, y - s * .5, s * 1.1, s * .8, '#fff'); ell(c, x - s, y - s * .3, s * 1, s * .6, '#fff'); c.globalAlpha = 1; }
  // 먼 섬
  c.fillStyle = reg === 2 ? '#4a2430' : reg === 3 ? '#cfe3ff' : reg === 1 ? '#3fa56a' : '#58c2a0';
  if (reg === 2) { c.beginPath(); c.moveTo(W * .5, hz + 2); c.lineTo(W * .6, hz * .5); c.lineTo(W * .65, hz * .5); c.lineTo(W * .78, hz + 2); c.fill(); ell(c, W * .625, hz * .5, W * .03, hz * .04, '#ff7a30'); }
  else { c.beginPath(); c.moveTo(W * .45, hz + 2); c.quadraticCurveTo(W * .56, hz * .55, W * .68, hz + 2); c.fill(); c.beginPath(); c.moveTo(W * .08, hz + 2); c.quadraticCurveTo(W * .17, hz * .72, W * .28, hz + 2); c.fill(); }
  c.fillStyle = lg(c, 0, hz, 0, H, r.sea[0], r.sea[1]); c.fillRect(0, hz, W, H - hz);
  for (let i = 0; i < 7; i++) { const y = hz + (H - hz) * (i / 7) + 6, a = 3 + i * 1.2; c.beginPath(); for (let x = 0; x <= W; x += 14) { const yy = y + Math.sin(x * (.02 - i * .001) + t * (1 + i * .15) + i) * a; c[x ? 'lineTo' : 'moveTo'](x, yy); } c.strokeStyle = `rgba(255,255,255,${.12 + i * .03})`; c.lineWidth = 2 + i * .4; c.stroke(); }
}
/* 영웅 */
function drawHero(c, x, y, u, t, recoil) {
  c.save(); c.translate(x, y); const capeC = ownedGearColor(2), hatC = ownedGearColor(0), cannonC = ownedGearColor(1), flagC = ownedGearColor(3);
  if (flagC) { rrect(c, -u * 1.25, -u * 2.0, u * .09, u * 2.0, 3, '#8a5a2b'); const w = Math.sin(t * 4) * u * .06; c.beginPath(); c.moveTo(-u * 1.16, -u * 2.0); c.quadraticCurveTo(-u * .8, -u * 2.15 + w, -u * .45, -u * 1.85); c.quadraticCurveTo(-u * .8, -u * 1.7 - w, -u * 1.16, -u * 1.5); c.fillStyle = flagC; c.fill(); }
  const k = recoil || 0; // 대포
  c.save(); c.translate(-k * u * .25, 0); circ(c, u * .38, -u * .35, u * .36, '#6b4a2a'); circ(c, u * .38, -u * .35, u * .14, '#c9a36a');
  c.save(); c.translate(u * .35, -u * .75); c.rotate(-.12); rrect(c, 0, -u * .22, u * 1.15, u * .44, u * .2, cannonC ? lg(c, 0, -u * .2, 0, u * .2, cannonC, '#222') : lg(c, 0, -u * .2, 0, u * .2, '#6a6f7a', '#2a2e36')); rrect(c, u * 1.0, -u * .28, u * .2, u * .56, u * .08, '#2a2e36'); c.restore(); c.restore();
  if (capeC) { c.beginPath(); c.moveTo(-u * .4, -u * 1.35); c.quadraticCurveTo(-u * 1.0 + Math.sin(t * 3) * u * .06, -u * .7, -u * .8, -u * .05); c.lineTo(-u * .1, -u * .15); c.closePath(); c.fillStyle = capeC; c.fill(); }
  rrect(c, -u * .38, -u * .25, u * .26, u * .28, u * .08, '#2c4c8c'); rrect(c, u * 0, -u * .25, u * .26, u * .28, u * .08, '#2c4c8c');
  rrect(c, -u * .5, -u * 1.3, u * 1.0, u * 1.1, u * .3, lg(c, 0, -u * 1.3, 0, -u * .2, '#35b7ff', '#1e77d0'));
  rrect(c, -u * .5, -u * .62, u * 1.0, u * .12, 2, '#ffd54a');
  circ(c, 0, -u * 1.75, u * .52, '#ffd9b3'); ell(c, 0, -u * 1.98, u * .5, u * .28, '#5a3820');
  circ(c, -u * .2, -u * 1.72, u * .08, '#1b2b45'); circ(c, u * .2, -u * 1.72, u * .08, '#1b2b45'); ell(c, -u * .33, -u * 1.55, u * .09, u * .05, 'rgba(255,90,120,.5)'); ell(c, u * .33, -u * 1.55, u * .09, u * .05, 'rgba(255,90,120,.5)');
  c.strokeStyle = '#7a3a2a'; c.lineWidth = u * .05; c.lineCap = 'round'; c.beginPath(); c.arc(0, -u * 1.58, u * .15, .2, Math.PI - .2); c.stroke();
  if (hatC) { ell(c, 0, -u * 2.08, u * .8, u * .16, '#c98a3c'); c.beginPath(); c.moveTo(-u * .42, -u * 2.08); c.quadraticCurveTo(-u * .4, -u * 2.75, 0, -u * 2.78); c.quadraticCurveTo(u * .4, -u * 2.75, u * .42, -u * 2.08); c.fillStyle = '#e0a552'; c.fill(); rrect(c, -u * .42, -u * 2.2, u * .84, u * .14, 3, hatC); }
  else { c.beginPath(); c.moveTo(-u * .5, -u * 2.0); c.quadraticCurveTo(0, -u * 2.7, u * .5, -u * 2.0); c.quadraticCurveTo(0, -u * 2.15, -u * .5, -u * 2.0); c.fillStyle = '#e53935'; c.fill(); }
  c.restore();
}
/* 몬스터 */
function drawMon(c, m, x, y, r, t, reg) {
  const bob = Math.sin(t * 3 + m.ph) * r * .07, fr = m.frozen; y += bob;
  c.save(); c.translate(x, y); if (m.hurt > 0) c.translate(rnd(-3, 3), 0);
  ell(c, 0, r * .82, r * 1.05, r * .2, 'rgba(255,255,255,.55)'); ell(c, 0, r * .86, r * .8, r * .12, 'rgba(0,40,80,.25)');
  const A = [['#ff7a63', '#c73a3a'], ['#7fe07a', '#2e9a52'], ['#ffa24d', '#d94a1a'], ['#bdeeff', '#5fa8e8']][reg];
  const body = lg(c, 0, -r, 0, r, A[0], A[1]);
  if (reg === 0) { // 게
    c.strokeStyle = A[1]; c.lineWidth = r * .1; c.lineCap = 'round'; [-1, 1].forEach(k => [0, 1, 2].forEach(i => { c.beginPath(); c.moveTo(k * r * .6, r * (.2 + i * .15)); c.lineTo(k * r * (1.05 + i * .06), r * (.45 + i * .15) + Math.sin(t * 8 + i) * r * .05); c.stroke(); }));
    [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * r * .55, -r * .2); c.lineTo(k * r * 1.0, -r * .65); c.stroke(); circ(c, k * r * 1.1, -r * .75, r * .34, A[0]); c.fillStyle = A[1]; c.beginPath(); c.moveTo(k * r * 1.1, -r * .75); c.lineTo(k * r * 1.45, -r * .95); c.lineTo(k * r * 1.45, -r * .6); c.closePath(); c.fill(); });
    ell(c, 0, 0, r * 1.05, r * .8, body);
    [-1, 1].forEach(k => { c.strokeStyle = A[1]; c.beginPath(); c.moveTo(k * r * .3, -r * .6); c.lineTo(k * r * .32, -r * 1.0); c.stroke(); circ(c, k * r * .32, -r * 1.05, r * .2, '#fff'); circ(c, k * r * .28, -r * 1.03, r * .1, '#222'); });
  } else if (reg === 1) { // 덩굴
    [-1, 1].forEach(k => ell(c, k * r * .6, -r * .75, r * .22, r * .5, '#43b86a', k * .5)); ell(c, 0, 0, r * 1.0, r * .88, body);
    c.strokeStyle = '#2e7d3a'; c.lineWidth = r * .08; c.beginPath(); c.moveTo(-r * .8, r * .2); c.quadraticCurveTo(-r * .3, r * .6, r * .1, r * .45); c.stroke();
    c.fillStyle = '#ff6fa5'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(r * .15 + Math.cos(i * 1.256) * r * .15, -r * .9 + Math.sin(i * 1.256) * r * .15, r * .1, 0, TAU); c.fill(); } circ(c, r * .15, -r * .9, r * .08, '#ffe34d');
  } else if (reg === 2) { // 불꽃
    [-1, 0, 1].forEach((k, i) => { c.beginPath(); const fx = k * r * .5, h = r * (.8 + Math.sin(t * 9 + i * 2) * .12 + (k === 0 ? .25 : 0)); c.moveTo(fx - r * .3, -r * .5); c.quadraticCurveTo(fx - r * .2, -r * .5 - h * .6, fx, -r * .5 - h); c.quadraticCurveTo(fx + r * .2, -r * .5 - h * .6, fx + r * .3, -r * .5); c.fillStyle = '#ffd34d'; c.fill(); c.beginPath(); c.moveTo(fx - r * .16, -r * .5); c.quadraticCurveTo(fx, -r * .5 - h * .5, fx + r * .16, -r * .5); c.fillStyle = '#ff8a2a'; c.fill(); });
    ell(c, 0, 0, r * 1.0, r * .9, body); ell(c, 0, r * .3, r * .6, r * .4, 'rgba(255,230,150,.45)');
  } else { // 얼음
    [-.7, -.35, 0, .35, .7].forEach((k, i) => { c.beginPath(); const h = r * (.55 + (i % 2 ? .1 : .35)); c.moveTo(k * r - r * .17, -r * .6); c.lineTo(k * r, -r * .6 - h); c.lineTo(k * r + r * .17, -r * .6); c.closePath(); c.fillStyle = '#e8fbff'; c.fill(); c.strokeStyle = '#7fc4f0'; c.lineWidth = 2; c.stroke(); });
    ell(c, 0, 0, r * 1.05, r * .88, body); ell(c, -r * .45, -r * .4, r * .22, r * .12, 'rgba(255,255,255,.7)', -.5);
  }
  // 얼굴
  if (reg !== 0) { circ(c, -r * .36, -r * .1, r * .22, '#fff'); circ(c, r * .36, -r * .1, r * .22, '#fff'); circ(c, -r * .42, -r * .08, r * .11, '#1b1b2b'); circ(c, r * .3, -r * .08, r * .11, '#1b1b2b'); }
  c.strokeStyle = '#3a1515'; c.lineWidth = r * .07; c.lineCap = 'round';
  if (reg !== 0) { c.beginPath(); c.moveTo(-r * .6, -r * .4); c.lineTo(-r * .15, -r * .28); c.moveTo(r * .6, -r * .4); c.lineTo(r * .15, -r * .28); c.stroke(); }
  c.beginPath(); const my = r * .3; c.moveTo(-r * .4, my); for (let i = 1; i <= 6; i++) c.lineTo(-r * .4 + i * r * .8 / 6, my + (i % 2 ? r * .12 : 0)); c.stroke();
  if (m.boss) { // 왕관과 뿔
    c.beginPath(); const cy = -r * (reg === 2 ? 1.65 : reg === 3 ? 1.55 : 1.15); c.moveTo(-r * .5, cy + r * .3); c.lineTo(-r * .55, cy - r * .2); c.lineTo(-r * .25, cy); c.lineTo(0, cy - r * .3); c.lineTo(r * .25, cy); c.lineTo(r * .55, cy - r * .2); c.lineTo(r * .5, cy + r * .3); c.closePath(); c.fillStyle = '#ffd54a'; c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 3; c.stroke(); circ(c, 0, cy + r * .1, r * .08, '#ff5252');
  }
  if (fr) { c.globalAlpha = .55; rrect(c, -r * 1.2, -r * 1.2, r * 2.4, r * 2.2, r * .5, 'rgba(160,230,255,.8)'); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.roundRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.2, r * .5); c.stroke(); }
  if (m.hurt > 0) { c.globalAlpha = Math.min(1, m.hurt * 3) * .55; ell(c, 0, 0, r * 1.1, r * .95, '#fff'); c.globalAlpha = 1; }
  c.restore();
}

/* ---------- 화면 전환 ---------- */
let screen = 'title', grade = +save.grade || 3;
function show(id) { screen = id; for (const s of ['title', 'map', 'play']) $('#' + s).classList.toggle('hidden', s !== id); $('#bg').style.display = id === 'play' ? 'none' : 'block'; }
const modal = $('#modal');
function openModal(html) { modal.innerHTML = html; modal.classList.remove('hidden'); paintAll(modal); }
function closeModal() { modal.classList.add('hidden'); modal.innerHTML = ''; }
function paintAll(root) {
  root.querySelectorAll('canvas[data-comp]').forEach(cv => { const [g, i] = cv.dataset.comp.split('-').map(Number); const dpr = 2, w = cv.clientWidth || 80; cv.width = cv.height = w * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr); drawComp(c, w / 2, w * .5, w * .78, g, i, 0); });
  root.querySelectorAll('canvas[data-gear]').forEach(cv => { const [g, s] = cv.dataset.gear.split('-').map(Number); const dpr = 2, w = cv.clientWidth || 80; cv.width = cv.height = w * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr); drawGear(c, w / 2, w / 2, w * .7, s, GEARC[g]); });
}

/* 소수·분수 표시 */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function rich(s) { return esc(s).replace(/(?:(\d+) )?(\d+)\/(\d+)/g, (m, w, n, d) => (w ? `<span class="wh">${w}</span>` : '') + `<span class="fr"><i>${n}</i><i>${d}</i></span>`); }

/* ---------- 타이틀 ---------- */
function renderTitle() {
  $('#gcards').innerHTML = [3, 4, 5, 6].map(g => `<button class="gc" data-g="${g}" style="--c:${GCOL[g][0]};--d:${GCOL[g][1]}${GCOL[g][2] ? ';color:' + GCOL[g][2] + ';text-shadow:none' : ''}"><div class="n"${GCOL[g][2] ? ' style="text-shadow:none"' : ''}>${g}<small>학년</small></div><div class="p">별 ${starsOf(g)} / 60</div><div class="p">동료 ${save.comp.filter(x => x.startsWith(g + '-')).length} / 20</div></button>`).join('');
  $('#tgSlow').classList.toggle('on', !!save.slow); $('#tgSnd').classList.toggle('on', !!save.snd);
  $('#tgSlow').setAttribute('aria-checked', !!save.slow); $('#tgSnd').setAttribute('aria-checked', !!save.snd);
}
['#tgSlow', '#tgSnd'].forEach(s => $(s).addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $(s).click(); } }));
$('#gcards').addEventListener('click', e => { const b = e.target.closest('.gc'); if (!b) return; AU.click(); grade = +b.dataset.g; save.grade = grade; persist(); renderMap(); show('map'); });
$('#tgSlow').onclick = () => { save.slow = !save.slow; persist(); renderTitle(); AU.click(); };
$('#tgSnd').onclick = () => { save.snd = !save.snd; persist(); renderTitle(); AU.click(); };

/* ---------- 지도 ---------- */
const STAR = (on, s = 15) => `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><path d="${(() => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.4 : 9.5; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2); } return d + 'Z'; })()}" fill="${on ? '#ffc400' : 'rgba(0,0,0,.25)'}" stroke="${on ? '#b87800' : 'none'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
function isleSVG(reg, boss) {
  const sand = REG[reg].sand, sc = boss ? 1.12 : 1;
  let f = '';
  if (reg === 0) f = `<path d="M30 40 Q28 24 34 12" stroke="#9a6a3a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#2fbf5a"><ellipse cx="34" cy="12" rx="11" ry="4" transform="rotate(-25 34 12)"/><ellipse cx="34" cy="12" rx="11" ry="4" transform="rotate(25 34 12)"/><ellipse cx="34" cy="12" rx="11" ry="4" transform="rotate(-70 34 12)"/><ellipse cx="34" cy="12" rx="11" ry="4" transform="rotate(70 34 12)"/></g><circle cx="38" cy="16" r="2.4" fill="#7a4a1a"/><path d="M44 42 q4 -8 9 -2 q-2 4 -9 2z" fill="#ff8aa0"/>`;
  else if (reg === 1) f = `<circle cx="24" cy="30" r="12" fill="#2e9a52"/><circle cx="38" cy="26" r="14" fill="#43b86a"/><circle cx="46" cy="34" r="9" fill="#2e9a52"/><rect x="36" y="34" width="4" height="10" fill="#7a4a1a"/><circle cx="42" cy="22" r="3" fill="#ff6fa5"/><circle cx="28" cy="26" r="2.4" fill="#ffe34d"/>`;
  else if (reg === 2) f = `<path d="M16 44 L30 14 L38 14 L52 44Z" fill="#7a4a42"/><path d="M28 18 L40 18 L38 14 L30 14Z" fill="#ff5a2e"/><path d="M33 18 q-3 14 -6 26 h4 q0 -12 4 -20z" fill="#ff8a2a"/><circle cx="34" cy="8" r="5" fill="rgba(90,90,100,.55)"/><circle cx="40" cy="3" r="4" fill="rgba(90,90,100,.4)"/>`;
  else f = `<path d="M14 44 Q16 18 34 16 Q52 18 54 44Z" fill="#f5fbff"/><path d="M14 44 Q16 18 34 16 Q40 17 44 20 Q24 22 20 44Z" fill="#cfe6fa"/><path d="M42 20 L48 4 L54 22Z" fill="#9fdcff" stroke="#fff" stroke-width="1"/><path d="M24 24 L26 8 L31 22Z" fill="#bfeaff" stroke="#fff" stroke-width="1"/>`;
  const bossArt = boss ? `<rect x="56" y="8" width="2.4" height="32" fill="#6b4a2a"/><path d="M58 9 L72 14 L58 20Z" fill="#ff5252"/><circle cx="62" cy="14" r="2" fill="#fff"/>` : '';
  return `<svg class="art" viewBox="0 0 ${boss ? 76 : 68} 64"><ellipse cx="34" cy="48" rx="31" ry="12" fill="rgba(255,255,255,.55)"/><ellipse cx="34" cy="46" rx="27" ry="10.5" fill="${sand}"/><ellipse cx="34" cy="43" rx="22" ry="7" fill="rgba(255,255,255,.25)"/><g transform="translate(${boss ? -2 : 0},${boss ? -3 : 0}) scale(${sc})">${f}</g>${bossArt}</svg>`;
}
function renderMap() {
  $('#mTitle').textContent = grade + '학년 탐험';
  $('#mStat').innerHTML = STAR(true, 20) + ' ' + starsOf(grade) + '/60';
  let h = '';
  for (let r = 0; r < 4; r++) {
    const done = [0, 1, 2, 3, 4].every(i => stOf(grade, r * 5 + i) > 0);
    let row = '';
    for (let i = 0; i < 5; i++) {
      const idx = r * 5 + i, st = stOf(grade, idx), unlocked = idx === 0 || st > 0 || stOf(grade, idx - 1) > 0, boss = i === 4;
      const cur = unlocked && st === 0 && (idx === 0 || stOf(grade, idx - 1) > 0);
      row += `<button class="isle${unlocked ? '' : ' lock'}${boss ? ' boss' : ''}${cur ? ' cur' : ''}" data-i="${idx}" ${unlocked ? '' : 'disabled'} aria-label="${ISL[idx]}">${cur ? '<span class="flag"></span>' : ''}<span class="no">${idx + 1}</span>${isleSVG(r, boss)}<span class="st">${[1, 2, 3].map(k => STAR(st >= k)).join('')}</span></button>`;
    }
    h += `<div class="reg" style="--bg:${REG[r].bg};--tc:${REG[r].tc}"><h3>${REG[r].name}<span class="m">${done ? STAR(true, 22) : ''}</span></h3><div class="row${r % 2 ? ' rev' : ''}">${row}</div></div>`;
  }
  $('#isles').innerHTML = h;
  const cur = $('#isles .cur'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'auto' }), 30);
}
$('#isles').addEventListener('click', e => { const b = e.target.closest('.isle'); if (!b || b.disabled) return; AU.click(); startStage(+b.dataset.i); });
$('#mBack').onclick = () => { AU.click(); renderTitle(); show('title'); };
$('#mCol').onclick = () => { AU.click(); openCollection('comp'); };

/* ---------- 도감 ---------- */
function medalDefs() {
  const L = [];
  for (const g of [3, 4, 5, 6]) {
    for (let r = 0; r < 4; r++) L.push({ id: `r${g}${r}`, n: `${g}학년 ${REG[r].name}`, d: '다섯 섬 모두 정복', c: ['#ffd54a', '#7be07b', '#ff8a5c', '#9fdcff'][r], ok: () => [0, 1, 2, 3, 4].every(i => stOf(g, r * 5 + i) > 0) });
    [[30, '동메달'], [45, '은메달'], [60, '금메달']].forEach(([n, nm], k) => L.push({ id: `s${g}-${n}`, n: `${g}학년 별 ${nm}`, d: `별 ${n}개 모으기`, c: ['#cd8a4b', '#c9d2dc', '#ffc400'][k], ok: () => starsOf(g) >= n }));
  }
  L.push({ id: 'cb10', n: '연속 10번', d: '틀리지 않고 10번 연속 정답', c: '#ff7a59', ok: () => save.stat.combo >= 10 });
  L.push({ id: 'cb20', n: '연속 20번', d: '틀리지 않고 20번 연속 정답', c: '#e53935', ok: () => save.stat.combo >= 20 });
  L.push({ id: 'c20', n: '동료 모임', d: '동료 20명 모으기', c: '#c77dff', ok: () => save.comp.length >= 20 });
  L.push({ id: 'c80', n: '동료 대장', d: '동료 80명 모두 모으기', c: '#7c4dff', ok: () => save.comp.length >= 80 });
  L.push({ id: 'p10', n: '별 셋 열 번', d: '별 3개 섬 10곳', c: '#26c6da', ok: () => [3, 4, 5, 6].reduce((a, g) => a + (save.st[g] || []).filter(v => v === 3).length, 0) >= 10 });
  return L;
}
const medalSVG = col => `<svg viewBox="0 0 44 44"><path d="M12 2l6 14h8l6-14z" fill="#e53935"/><circle cx="22" cy="28" r="14" fill="${col}" stroke="rgba(0,0,0,.25)" stroke-width="2"/><circle cx="22" cy="28" r="10" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/>${(() => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8; d += (i ? 'L' : 'M') + (22 + Math.cos(a) * r).toFixed(1) + ' ' + (28 + Math.sin(a) * r).toFixed(1); } return `<path d="${d}Z" fill="#fff"/>`; })()}</svg>`;
function checkMedals() { const out = []; for (const m of medalDefs()) if (m.ok() && !save.medals.includes(m.id)) { save.medals.push(m.id); out.push(m); } return out; }
let colTab = 'comp', colGrade = 3;
function openCollection(tab, g) {
  colTab = tab || colTab; if (g) colGrade = g; else if (!g && screen === 'map') colGrade = grade;
  let body = '';
  const eq = save.eq;
  if (colTab === 'comp') {
    body = `<div class="tabs">${[3, 4, 5, 6].map(x => `<button data-cg="${x}" class="${x === colGrade ? 'on' : ''}">${x}학년</button>`).join('')}</div><div class="grid">${Array.from({ length: 20 }, (_, i) => { const id = colGrade + '-' + i, own = save.comp.includes(id); return `<div class="cell${own ? '' : ' no'}${eq === id ? ' eq' : ''}" data-id="${id}">${eq === id ? '<span class="badge">함께</span>' : ''}<canvas data-comp="${colGrade}-${i}"></canvas>${own ? CNAME[i] : '???'}</div>`; }).join('')}</div><div class="perk" id="perk">${eq ? '함께하는 동료: ' + CNAME[+eq.split('-')[1]] + ' - ' + PERK[+eq.split('-')[1] % 5] : '동료를 눌러 함께 가요'}</div>`;
  } else if (colTab === 'gear') {
    body = `<div class="grid">${[3, 4, 5, 6].map(g => [0, 1, 2, 3].map(s => { const own = save.gear.includes(g + '-' + s); return `<div class="cell${own ? '' : ' no'}"><canvas data-gear="${g}-${s}"></canvas>${own ? GNAME[s] : '???'}<br>${g}학년</div>`; }).join('')).join('')}</div><div class="perk">보스 섬을 이기면 장비를 얻어요</div>`;
  } else {
    body = `<div class="mgrid">${medalDefs().map(m => `<div class="medal${save.medals.includes(m.id) ? '' : ' no'}">${medalSVG(m.c)}<div><b>${m.n}</b>${m.d}</div></div>`).join('')}</div>`;
  }
  openModal(`<div class="card" style="max-width:640px"><div class="tabs"><button data-t="comp" class="${colTab === 'comp' ? 'on' : ''}">동료 ${save.comp.length}/80</button><button data-t="gear" class="${colTab === 'gear' ? 'on' : ''}">장비 ${save.gear.length}/16</button><button data-t="med" class="${colTab === 'med' ? 'on' : ''}">메달 ${save.medals.length}</button></div>${body}<div class="btns"><button class="btn blue" id="mClose">닫기</button></div></div>`);
}
modal.addEventListener('click', e => {
  const t = e.target.closest('[data-t]'); if (t) { AU.click(); return openCollection(t.dataset.t); }
  const cg = e.target.closest('[data-cg]'); if (cg) { AU.click(); return openCollection('comp', +cg.dataset.cg); }
  const cell = e.target.closest('.cell[data-id]'); if (cell && save.comp.includes(cell.dataset.id)) { save.eq = save.eq === cell.dataset.id ? null : cell.dataset.id; persist(); AU.ok(); return openCollection('comp'); }
  if (e.target.closest('#mClose')) { AU.click(); closeModal(); if (screen === 'map') renderMap(); }
});

/* ---------- 전투 ---------- */
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 800, H = 400, P = null, uid = 0;
function fit() { const r = cv.getBoundingClientRect(); const d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.max(10, Math.round(r.width * d)); cv.height = Math.max(10, Math.round(r.height * d)); W = r.width; H = r.height; cx.setTransform(d, 0, 0, d, 0, 0); }
window.addEventListener('resize', () => { if (screen === 'play') fit(); });
const CHC = [['#d9402f', '#9c2a1d'], ['#1a78cf', '#0f5292'], ['#22834a', '#145a30'], ['#ffb300', '#c27d00', '#4a2c00']];
const heartSVG = lost => `<svg viewBox="0 0 24 24" class="${lost ? 'lost' : ''}"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#ff4b6e" stroke="#fff" stroke-width="1.6"/><ellipse cx="8.5" cy="8.5" rx="1.6" ry="1" fill="#fff" opacity=".7"/></svg>`;
function perkKind() { return save.eq ? +save.eq.split('-')[1] % 5 : -1; }

function startStage(idx, carry) {
  const def = MG.GR[grade][idx], boss = def.b, pk = perkKind(), slow = save.slow ? 1.5 : 1;
  const Tn = (22 - 8 * idx / 19) * slow, hp = 7 + Math.floor(idx / 5);
  P = {
    g: grade, idx, def, boss, reg: Math.floor(idx / 5), maxH: 3 + (pk === 1 ? 1 : 0), hearts: 3 + (pk === 1 ? 1 : 0), lost: 0, mons: [], spawned: 0, total: 8 + Math.floor(idx / 5), spawnT: .3, Tn, gap: Tn * .5,
    v: (1 / (boss ? Math.max(hp * 7.5, 50) * slow : Tn)) * (pk === 0 ? .88 : 1), bossHp: hp, minT: Tn * .8, combo: 0, need: pk === 3 ? 3 : 5, best: 0, freeze: 0, frz: pk === 4 ? 8 : 5,
    parts: [], proj: [], texts: [], shake: 0, flash: 0, front: null, wrong: 0, dis: new Set(), ready: 1.6, over: null, endT: 0, missed: new Map(), asked: 0, extra: 0, calm: 0, again: (carry || []).slice(0, 2).map((prob, i) => ({ prob, at: 2 + i * 2 })), lock: 0, t: 0, recoil: 0, bot: 1, kills: 0
  };
  show('play'); closeModal(); hideWhy(); fit(); $('#pName').textContent = ISL[idx] + (boss ? ' (보스)' : '');
  $('#qbox').innerHTML = ''; $('#choices').innerHTML = ''; hudHearts(); hudCombo();
  if (boss) spawn(true);
  $('#ready').classList.remove('hidden');
}
/* 틀린 문제는 두 문제쯤 뒤에 다시 나온다 */
function nextProb(boss) {
  P.asked++; const k = P.again.findIndex(a => a.at <= P.asked); if (k < 0) return MG.stageProblem(P.g, P.idx, boss);
  const pr = P.again.splice(k, 1)[0].prob, c = pr.c.slice(); for (let i = c.length - 1; i > 0; i--) { const j = R(0, i); [c[i], c[j]] = [c[j], c[i]]; }
  return { ...pr, c, back: (pr.back || 0) + 1 };
}
function putBack(m) {
  const pr = m.prob; if ((pr.back || 0) > 1 || P.again.some(a => a.prob.q === pr.q)) return;
  if (P.boss) { if (!m.boss || m.hp > 1) P.again.push({ prob: pr, at: P.asked + (m.boss ? Math.min(3, m.hp - 1) : 3) }); return; }
  // 뒤에 올 괴물이 모자라면 한 판에 두 마리까지 더 온다
  const left = P.total - P.spawned, room = left + 2 - P.extra, k = Math.min(room, Math.max(1, 3 - P.mons.filter(o => o !== m && !o.dying).length)); if (k < 1) return;
  const more = Math.min(2 - P.extra, Math.max(0, Math.max(k, P.again.length + 1) - left)); P.extra += more; P.total += more;
  P.again.push({ prob: pr, at: P.asked + k });
}
function spawn(boss) {
  const m = { id: ++uid, p: 0, boss: !!boss, hp: boss ? P.bossHp : 1, maxhp: boss ? P.bossHp : 1, dying: 0, ph: Math.random() * 6, prob: nextProb(P.boss), hurt: 0, frozen: false, sz: boss ? 1.75 : 1, pop: 0 };
  if (boss) m.p = 0.02; P.mons.push(m); if (!boss && !P.boss) P.spawned++;
}
function hudHearts() { $('#hearts').innerHTML = Array.from({ length: P.maxH }, (_, i) => heartSVG(i >= P.hearts)).join(''); }
function hudCombo() { $('#combo').innerHTML = Array.from({ length: P.need }, (_, i) => `<i class="${i < P.combo ? 'on' : ''}"></i>`).join(''); }
function renderQ(m) {
  hideWhy(); const q = m.prob.q.split('\n'), long = q[q.length - 1].length > 20, back = m.prob.back ? '<b>다시 나온 문제</b> ' : '';
  $('#qbox').innerHTML = (q.length > 1 || back ? `<div class="q1">${back}${q.length > 1 ? rich(q[0]) : ''}</div>` : '') + `<div class="q2${long ? ' long' : ''}">${rich(q[q.length - 1])}</div>`;
  P.dis = new Set();
  $('#choices').innerHTML = m.prob.c.map((c, i) => `<button class="ch" data-i="${i}" style="--c:${CHC[i][0]};--d:${CHC[i][1]}${CHC[i][2] ? `;color:${CHC[i][2]};text-shadow:none` : ''}"><span class="k">${i + 1}</span>${rich(c)}</button>`).join('');
  if (perkKind() === 2) { const wr = m.prob.c.map((c, i) => i).filter(i => m.prob.c[i] !== m.prob.a); const k = wr[R(0, wr.length - 1)]; P.dis.add(k); $('#choices').children[k].classList.add('off'); }
}
$('#choices').addEventListener('pointerdown', e => { const b = e.target.closest('.ch'); if (!b) return; e.preventDefault(); answer(+b.dataset.i); });
document.addEventListener('keydown', e => {
  if (screen !== 'play' || !P) return;
  if (e.key >= '1' && e.key <= '4') answer(+e.key - 1); else if (e.key === 'Escape' || e.key === 'p') pause();
});
function say(txt, x, y, col = '#fff', big = 1) { P.texts.push({ t: txt, x, y, life: 1.1, col, big }); }
function burst(x, y, n, cols, sp = 220) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(sp * .3, sp); P.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rnd(.5, 1), max: 1, r: rnd(3, 8), col: cols[R(0, cols.length - 1)], star: Math.random() < .4 }); } }
function geo() { const u = Math.min(H * .19, W * .11), laneY = H * .66; return { u, laneY, spawnX: W - u * 1.0, campX: W * .26 + u * .3, heroX: W * .11, heroY: laneY + u * .1 }; }
const monPos = (m, G) => ({ x: G.spawnX + (G.campX - G.spawnX) * m.p, y: G.laneY - (m.boss ? G.u * .35 : 0), r: G.u * .62 * m.sz });
function addMiss(prob, got, seen) { const o = P.missed.get(prob.q) || { prob }; o.ok = false; if (got != null) o.got = got; if (seen) o.seen = true; P.missed.set(prob.q, o); }
/* 틀린 문제를 그림으로 풀어 주는 판. 처음에는 답 자리가 ?, 또 틀리면 답까지 */
const whyEl = $('#why');
function whyHTML(pr, got, full) { try { const w = WHY(pr, got, full); return `<div class="pic">${w.svg}</div><p>${rich(w.say)}</p>`; } catch (e) { console.warn(e); return ''; } }
function hideWhy() { whyEl.classList.add('hidden'); whyEl.innerHTML = ''; if (P) P.calm = 0; }
function showWhy(pr, got, full) { const h = whyHTML(pr, got, full); if (!h) return hideWhy(); whyEl.innerHTML = h; whyEl.classList.remove('hidden'); P.calm = (full ? 6 : 10) * (save.slow ? 1.5 : 1); }

function answer(i) {
  if (!P || P.over || P.ready > 0 || P.lock > 0 || P.paused || !P.front || P.dis.has(i)) return;
  const m = P.front, pr = m.prob, ok = pr.c[i] === pr.a, G = geo(), mp = monPos(m, G); const btn = $('#choices').children[i];
  if (ok) {
    AU.ok(); if (P.wrong === 0) { P.combo++; P.streak = (P.streak || 0) + 1; save.stat.combo = Math.max(save.stat.combo, P.streak); } else { P.combo = 0; P.streak = 0; }
    P.recoil = 1; P.lock = .3; P.proj.push({ m, t: 0, x0: G.heroX + G.u * 1.2, y0: G.heroY - G.u * .95, boss: m.boss });
    say(['좋아요!', '명중!', '굿!', '멋져요!', '대단해요!'][R(0, 4)], mp.x, mp.y - mp.r * 1.4, '#fff3a0');
    if (pr.back && P.wrong === 0 && P.missed.has(pr.q)) P.missed.get(pr.q).ok = true;
    hideWhy();
    if (m.boss) { m.hp--; if (m.hp > 0) { m.prob = nextProb(true); P.wrong = 0; renderQ(m); } else { m.dying = 1; P.mons.forEach(o => { if (o !== m) o.dying = 1; }); P.over = 'win'; P.endT = 1.7; P.front = null; } }
    else { m.dying = 1; P.wrong = 0; }
    if (P.combo >= P.need) { P.combo = 0; P.freeze = P.frz; AU.combo(); say('얼음 파도!', W / 2, H * .3, '#9ff3ff', 1.6); }
    hudCombo();
  } else {
    AU.bad(); P.wrong++; P.lock = .5; P.dis.add(i); btn.classList.add('bad'); if (P.wrong === 1) putBack(m); addMiss(pr, pr.c[i], P.wrong > 1); showWhy(pr, pr.c[i], P.wrong > 1); P.combo = 0; P.streak = 0; hudCombo(); m.p = Math.min(.985, m.p + (m.boss ? .03 : .06)); P.shake = .25;
    if (P.wrong >= 2) { [...$('#choices').children].forEach((b, k) => { if (pr.c[k] === pr.a) b.classList.add('hint'); else b.classList.add('dis'); }); }
  }
}
function pause() {
  if (!P || P.over || P.ready > 0) return; P.paused = true;
  openModal(`<div class="card"><h1>잠깐 멈춤</h1><div class="btns"><button class="btn green" id="rs">계속하기</button><button class="btn gray" id="qt">지도로</button></div></div>`);
  $('#rs').onclick = () => { P.paused = false; closeModal(); }; $('#qt').onclick = () => { P = null; closeModal(); renderMap(); show('map'); };
}
$('#pPause').onclick = () => { AU.click(); pause(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'play' && P && !P.over && modal.classList.contains('hidden')) pause(); });

function updatePlay(dt) {
  const G = geo();
  P.t += dt; P.lock = Math.max(0, P.lock - dt); P.recoil = Math.max(0, P.recoil - dt * 5); P.shake = Math.max(0, P.shake - dt); P.flash = Math.max(0, P.flash - dt * 2);
  if (P.ready > 0) { P.ready -= dt; const rd = $('#ready'); rd.textContent = P.ready > .5 ? '준비!' : '출발!'; if (P.ready <= 0) rd.classList.add('hidden'); return; }
  // 파티클·글자
  for (const p of P.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; } P.parts = P.parts.filter(p => p.life > 0);
  for (const t of P.texts) { t.life -= dt; t.y -= 40 * dt; } P.texts = P.texts.filter(t => t.life > 0);
  for (const m of P.mons) { m.hurt = Math.max(0, m.hurt - dt); }
  // 탄환
  for (const b of P.proj) { b.t += dt / .28; if (b.t >= 1 && !b.done) { b.done = true; const mp = monPos(b.m, G); AU.boom(); burst(mp.x, mp.y, b.m.boss && b.m.hp <= 0 ? 60 : 16, ['#ffd54a', '#ff8a3c', '#fff', '#ff5252']); if (b.m.boss && b.m.hp > 0) { b.m.hurt = .4; b.m.p = Math.max(0, b.m.p - .07); } else { P.kills++; b.m.dead = true; } } }
  P.proj = P.proj.filter(b => !b.done); P.mons = P.mons.filter(m => !m.dead);
  if (P.over) { P.endT -= dt; if (P.endT <= 0 && !P.shown) { P.shown = true; showResult(P.over === 'win'); } return; }
  const slow = P.calm > 0 ? .2 : 1; P.calm -= dt; // 그림을 보는 동안은 느리게
  const fz = P.freeze > 0; if (fz) P.freeze -= dt; P.mons.forEach(m => m.frozen = fz);
  // 생성
  if (!fz) {
    if (!P.boss) {
      P.spawnT -= dt * slow; const alive = P.mons.filter(m => !m.dying).length;
      if (alive === 0 && P.spawned < P.total) P.spawnT = Math.min(P.spawnT, .35);
      if (P.spawned < P.total && P.spawnT <= 0 && alive < 3) { spawn(false); P.spawnT = P.gap; }
    } else { P.minT -= dt * slow; const al = P.mons.filter(m => !m.boss && !m.dying).length; if (P.minT <= 0 && al < 2) { spawn(false); P.minT = P.Tn * .9; } }
  }
  // 이동
  for (const m of P.mons) {
    if (m.dying || fz) continue; m.p += P.v * dt * slow;
    if (m.p >= 1) {
      const mp = monPos(m, G); AU.hit(); P.hearts--; P.lost++; P.shake = .5; P.flash = 1; hudHearts(); if (!P.missed.has(m.prob.q) || m.prob.back) putBack(m); addMiss(m.prob); P.combo = 0; P.streak = 0; hudCombo();
      burst(G.campX, G.laneY, 24, ['#ff5252', '#ffb74d', '#fff']); say('앗!', G.campX + G.u, G.laneY - G.u * 1.5, '#ff9a9a', 1.4);
      if (m.boss) { m.p = .4; m.prob = nextProb(true); P.wrong = 0; renderQ(m); } else { m.dead = true; if (P.front === m) P.front = null; }
      if (P.hearts <= 0) { P.over = 'lose'; P.endT = 1.1; AU.lose(); P.mons.forEach(o => o.dying = 1); return; }
    }
  }
  P.mons = P.mons.filter(m => !m.dead);
  if (!P.boss && P.spawned >= P.total && P.mons.length === 0) { P.over = 'win'; P.endT = .8; }
  // 앞 몬스터
  let f = null; for (const m of P.mons) if (!m.dying && (!f || m.p > f.p)) f = m;
  if (f !== P.front) { P.front = f; P.wrong = 0; if (f) renderQ(f); else hideWhy(); }
  if (AUTO && P.front) { P.bot -= dt; if (P.bot <= 0) { const m = P.front, ci = m.prob.c.indexOf(m.prob.a); let k = ci; if (Math.random() < WRONGRATE) { const w = m.prob.c.map((c, i) => i).filter(i => i !== ci && !P.dis.has(i)); k = w.length ? w[R(0, w.length - 1)] : ci; } if (P.dis.has(k)) k = ci; answer(k); P.bot = rnd(1.0, 2.4); } }
}
function drawPlay(t) {
  const G = geo(), u = G.u; cx.save(); cx.clearRect(0, 0, W, H);
  if (P.shake > 0) cx.translate(rnd(-1, 1) * P.shake * 14, rnd(-1, 1) * P.shake * 10);
  drawSky(cx, W, H, t, P.reg, H * .4);
  // 레인 물결
  cx.fillStyle = 'rgba(255,255,255,.1)'; cx.fillRect(0, G.laneY - u * .5, W, u * 1.5);
  // 캠프 섬
  ell(cx, G.heroX + u * .4, G.laneY + u * .75, u * 2.5, u * .75, 'rgba(255,255,255,.5)'); ell(cx, G.heroX + u * .4, G.laneY + u * .65, u * 2.3, u * .62, REG[P.reg].sand); ell(cx, G.heroX + u * .4, G.laneY + u * .52, u * 2.0, u * .38, 'rgba(255,255,255,.25)');
  if (save.eq) { const [g, i] = save.eq.split('-').map(Number); drawComp(cx, G.heroX - u * 1.1, G.heroY - u * .45, u * 1.2, g, i, t); }
  drawHero(cx, G.heroX, G.heroY, u * .78, t, P.recoil);
  // 몬스터
  const ms = P.mons.slice().sort((a, b) => b.p - a.p);
  for (const m of ms) {
    const mp = monPos(m, G); if (m.dying && !m.boss) { /* 맞는 순간까지 표시 */ }
    drawMon(cx, m, mp.x, mp.y, mp.r, t, P.reg);
  }
  const bm = P.mons.find(m => m.boss && !m.dead);
  if (bm) { const bw = Math.min(W * .5, 420), bx = (W - bw) / 2, by = 10; rrect(cx, bx - 4, by - 4, bw + 8, 24, 12, 'rgba(0,0,0,.45)'); rrect(cx, bx, by, Math.max(0, bw * bm.hp / bm.maxhp), 16, 8, lg(cx, 0, by, 0, by + 16, '#ff9e9e', '#e53935')); cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 2; for (let i = 1; i < bm.maxhp; i++) { cx.beginPath(); cx.moveTo(bx + bw * i / bm.maxhp, by); cx.lineTo(bx + bw * i / bm.maxhp, by + 16); cx.stroke(); } }
  if (P.front && !P.over) { const mp = monPos(P.front, G), ty = mp.y - mp.r * (P.front.boss ? 3.1 : 1.8) + Math.sin(t * 8) * 5 - (P.front.boss && P.reg > 1 ? mp.r * .5 : 0); cx.fillStyle = '#ffeb3b'; cx.strokeStyle = '#b38600'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(mp.x - u * .22, ty - u * .3); cx.lineTo(mp.x + u * .22, ty - u * .3); cx.lineTo(mp.x, ty); cx.closePath(); cx.fill(); cx.stroke(); }
  // 탄환
  for (const b of P.proj) { const mp = monPos(b.m, G), k = Math.min(1, b.t), x = b.x0 + (mp.x - b.x0) * k, y = b.y0 + (mp.y - b.y0) * k - Math.sin(k * Math.PI) * u * .8; circ(cx, x, y, u * .2, 'rgba(255,200,80,.5)'); circ(cx, x, y, u * .13, '#2b2b35'); circ(cx, x - u * .04, y - u * .04, u * .04, '#fff'); }
  // 얼음 효과
  if (P.freeze > 0) { cx.fillStyle = `rgba(150,230,255,${.18 + .06 * Math.sin(t * 10)})`; cx.fillRect(0, 0, W, H); cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 10; cx.strokeRect(0, 0, W, H); }
  // 입자
  for (const p of P.parts) { cx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); if (p.star) { star5(cx, p.x, p.y, p.r * 1.4, p.life * 6); cx.fillStyle = p.col; cx.fill(); } else circ(cx, p.x, p.y, p.r, p.col); } cx.globalAlpha = 1;
  cx.textAlign = 'center'; cx.lineJoin = 'round';
  for (const tx of P.texts) { cx.globalAlpha = Math.min(1, tx.life * 2); cx.font = `900 ${u * .42 * tx.big}px "Jua","Malgun Gothic",sans-serif`; cx.lineWidth = 6; cx.strokeStyle = '#0b3d73'; cx.strokeText(tx.t, tx.x, tx.y); cx.fillStyle = tx.col; cx.fillText(tx.t, tx.x, tx.y); } cx.globalAlpha = 1;
  if (P.flash > 0) { cx.fillStyle = `rgba(255,40,40,${P.flash * .3})`; cx.fillRect(0, 0, W, H); }
  cx.restore();
}

/* ---------- 결과 ---------- */
function showResult(win) {
  const { g, idx, boss } = P; let html = '';
  const miss = [...P.missed.values()].sort((a, b) => a.ok - b.ok).slice(0, 4), carry = miss.filter(o => !o.ok).map(o => ({ ...o.prob, back: 0 }));
  const missHTML = miss.length ? `<div class="miss"><b>틀린 문제를 누르면 그림으로 풀어 줘요</b>${miss.map((o, i) => `<button class="mq" data-q="${i}" aria-expanded="false"><span>${rich(o.prob.q.replace('\n', ' '))}</span>${o.ok ? '<small>다시 맞힘</small>' : ''}<em>${rich(o.prob.a)}</em></button><div class="mw hidden"></div>`).join('')}</div>` : '';
  if (win) {
    AU.win(); const seen = [...P.missed.values()].filter(o => o.seen && !o.ok).length, stars = Math.max(1, 3 - P.lost - (seen >= 5 ? 2 : seen >= 2 ? 1 : 0)); const prev = stOf(g, idx); save.st[g][idx] = Math.max(prev, stars); for (let i = 0; i < 20; i++) save.st[g][i] = save.st[g][i] || 0;
    const rw = []; const cid = g + '-' + idx; if (!save.comp.includes(cid)) { save.comp.push(cid); rw.push(`<div class="rw"><canvas data-comp="${g}-${idx}"></canvas><div>새 동료 ${CNAME[idx]}!<small>${PERK[idx % 5]}</small></div></div>`); if (!save.eq) save.eq = cid; }
    if (boss) { const r = Math.floor(idx / 5), gid = g + '-' + r; if (!save.gear.includes(gid)) { save.gear.push(gid); rw.push(`<div class="rw"><canvas data-gear="${g}-${r}"></canvas><div>새 장비 ${GNAME[r]}!<small>영웅이 멋지게 변해요</small></div></div>`); } }
    const nm = checkMedals(); persist();
    const medalHTML = nm.map(m => `<div class="rw" style="background:#e9fbe9;border-color:#7be07b"><div style="width:48px">${medalSVG(m.c)}</div><div>메달! ${m.n}<small>${m.d}</small></div></div>`).join('');
    html = `<div class="card"><h1>${boss ? '보스를 이겼어요!' : '섬을 지켰어요!'}</h1><div class="stars">${[1, 2, 3].map(k => `<span>${STAR(stars >= k, 64).replace('<svg', `<svg class="${stars >= k ? 'pop' : ''}" style="animation-delay:${k * .2}s"`)}</span>`).join('')}</div>${stars < 3 ? `<p>${P.lost ? '하트를 지키면' : '정답이 반짝이기 전에 맞히면'} 별을 더 받아요</p>` : ''}${rw.join('')}${medalHTML}${missHTML}<div class="btns"><button class="btn gray" id="rMap">지도</button><button class="btn blue" id="rAgain">다시</button>${idx < 19 ? '<button class="btn green" id="rNext">다음 섬</button>' : ''}</div></div>`;
  } else {
    html = `<div class="card"><h1 class="lose">파도에 휩쓸렸어요!</h1>${missHTML}<div class="btns"><button class="btn gray" id="rMap">지도</button><button class="btn green" id="rAgain">다시 도전</button></div></div>`;
  }
  (window.__MI_LOG = window.__MI_LOG || []).push({ g, idx, win, lost: P.lost }); document.documentElement.dataset.log = JSON.stringify(window.__MI_LOG);
  openModal(html); hideWhy();
  const mq = [...modal.querySelectorAll('.mq')], look = n => mq.forEach((b, i) => { const on = i === n && b.nextElementSibling.classList.contains('hidden'), w = b.nextElementSibling; w.classList.toggle('hidden', !on); b.setAttribute('aria-expanded', on); w.innerHTML = on ? whyHTML(miss[i].prob, miss[i].got, true) : ''; if (on) b.scrollIntoView({ block: 'nearest' }); });
  mq.forEach((b, i) => b.onclick = () => { AU.click(); look(i); }); if (!win && mq.length) look(0);
  const go = (fn) => () => { AU.click(); fn(); };
  $('#rMap').onclick = go(() => { P = null; closeModal(); renderMap(); show('map'); });
  $('#rAgain').onclick = go(() => startStage(idx, carry));
  if ($('#rNext')) $('#rNext').onclick = go(() => startStage(idx + 1));
  if (AUTO && !window.__SIMALL) setTimeout(() => { const lim = +Q.get('chain') || 1; if ((window.__MI_LOG.length < lim) && win && idx < 19) startStage(idx + 1); else if (!win && window.__MI_LOG.length < lim) startStage(idx); }, 1200);
}

/* ---------- 배경(타이틀·지도) ---------- */
const bg = $('#bg'), bx = bg.getContext('2d'); let bw = 0, bh = 0;
const bubbles = Array.from({ length: 16 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: rnd(.5, 1), n: R(0, 9), sp: rnd(.02, .06), c: i % 4 }));
function drawBg(t) {
  const d = Math.min(2, window.devicePixelRatio || 1), w = bg.clientWidth, h = bg.clientHeight; if (bw !== w || bh !== h) { bg.width = w * d; bg.height = h * d; bw = w; bh = h; }
  bx.setTransform(d, 0, 0, d, 0, 0); drawSky(bx, w, h, t, 0, h * .42);
  // 제목·학년 단추 뒤로는 숫자가 지나가지 않게 가까워지면 흐려진다
  const box = screen === 'title' ? [$('#title .logo'), $('#title .opts')].map(e => e.getBoundingClientRect()) : null, half = box && Math.max(box[0].width / 2, $('#gcards').lastElementChild.getBoundingClientRect().right - w / 2);
  for (const b of bubbles) { b.y -= b.sp * .016; if (b.y < -.1) { b.y = 1.1; b.x = Math.random(); } const x = b.x * w, y = b.y * h, r = (18 + b.s * 20) * (w > 700 ? 1.3 : 1); let k = 1; if (box) { const dx = Math.max(0, Math.abs(x - w / 2) - half), dy = Math.max(0, box[0].top - y, y - box[1].bottom); k = Math.min(1, Math.max(0, (Math.hypot(dx, dy) - r) / 40)); if (!k) continue; }
    bx.globalAlpha = .55 * k; circ(bx, x, y, r, 'rgba(255,255,255,.35)'); bx.strokeStyle = 'rgba(255,255,255,.8)'; bx.lineWidth = 2; bx.stroke(); bx.globalAlpha = .85 * k; bx.fillStyle = '#fff'; bx.font = `900 ${r}px sans-serif`; bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillText(b.n, x, y + 2); bx.globalAlpha = 1; }
  bx.textBaseline = 'alphabetic';
}

/* ---------- 루프 ---------- */
let last = performance.now(), tt = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; tt += dt;
  try {
    if (screen === 'play' && P) { if (!P.paused) updatePlay(dt * FAST); drawPlay(tt); }
    else if (screen !== 'play') drawBg(tt);
  } catch (e) { document.title = 'ERR ' + e.message; console.error(e); }
  requestAnimationFrame(loop);
}

/* ---------- 시작 ---------- */
renderTitle();
const qs = Q.get('screen'), qg = +Q.get('grade'), qst = +Q.get('stage');
if (qg >= 3 && qg <= 6) grade = qg;
if (Q.has('unlock')) { for (const g of [3, 4, 5, 6]) for (let i = 0; i < 20; i++) save.st[g][i] = save.st[g][i] || 3; }
if (Q.has('col')) { for (const g of [3, 4, 5, 6]) { for (let i = 0; i < (g === 3 ? 20 : 7); i++) if (!save.comp.includes(g + '-' + i)) save.comp.push(g + '-' + i); for (let r = 0; r < 4; r++) if (g < 5 && !save.gear.includes(g + '-' + r)) save.gear.push(g + '-' + r); } if (!save.eq) save.eq = '3-2'; }
if (qst >= 1 && qst <= 20) { for (let i = 0; i < 20; i++) save.st[grade][i] = save.st[grade][i] || 0; startStage(qst - 1); }
else if (qs === 'map') { renderMap(); show('map'); }
else if (qs === 'col') { renderMap(); show('map'); openCollection('comp', grade); }
else show('title');
if (Q.has('simall')) {
  const res = []; const lim = +Q.get('simall') || 20; window.__SIMALL = true;
  for (const g of [3, 4, 5, 6]) for (let i = 0; i < lim; i++) { try { grade = g; startStage(i); let n = 0; while (P && !P.shown && n++ < 40000) updatePlay(1 / 30); res.push([g, i, P && P.over, P && P.lost, n, P ? P.kills : 0].join(',')); } catch (e) { res.push('ERR ' + g + ' ' + i + ' ' + e.stack); document.title = 'ERR'; continue; } if (false) res.push([g, i, P && P.over, P && P.lost, n, P ? P.kills : 0].join(',')); }
  document.documentElement.dataset.simall = res.join(';'); document.title = 'SIMALL ' + res.length;
  P = null; closeModal(); show('title');
}
const SIM = +Q.get('sim') || 0; if (SIM && P) for (let i = 0; i < SIM && P && !P.shown; i++) updatePlay(1 / 30);
requestAnimationFrame(loop);
window.MI = { get P() { return P; }, save, startStage, MG };
})();
