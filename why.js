/* 숫자 섬 탐험대 - 틀린 문제를 그림으로 풀어 주기
   WHY(문제, 고른 답, 다 보여 줄지) → { say: 한두 문장, svg: 그림, val: 그림대로 계산한 답 }
   문제는 problems.js 가 만든 { q, a, c, m } 이고, 그림은 m 에 적힌 수만 보고 그린다. */
(function (root) {
'use strict';
const C = { ink: '#10335a', a: '#3d9be9', b: '#f5892b', pa: '#d5e9fb', pb: '#ffe3c6', hot: '#ffef9e', line: '#8aa4c0', no: '#d9463c', ok: '#1b8a3a', mute: '#5f7894' };
const W = 420;

/* ---------- 수 ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const lcm = (a, b) => a / gcd(a, b) * b;
const cm = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const D = (n, p) => { let s = String(Math.abs(n)); while (s.length <= p) s = '0' + s; const i = s.slice(0, s.length - p), f = s.slice(s.length - p).replace(/0+$/, ''); return i + (f ? '.' + f : ''); };
const mx = (n, d) => { const g = gcd(n, d); n /= g; d /= g; const w = Math.floor(n / d), r = n - w * d; return r ? (w ? w + ' ' : '') + r + '/' + d : String(w); };
const pf = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; };
const divs = n => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };
const num = s => s == null ? NaN : +String(s).replace(/[,%]/g, '');
// '1 2/3' '5/3' '4' → [분자, 분모]
const frac = s => { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s || ''); if (m) return [(+m[1] || 0) * +m[3] + +m[2], +m[3]]; return /^\d+$/.test(s || '') ? [+s, 1] : null; };

/* ---------- 수 뒤에 붙는 말 ---------- */
// 0 받침 없음, 1 받침 있음, 2 ㄹ 받침
function tail(s) {
  s = String(s).replace(/,/g, ''); if (/%$/.test(s)) return 0;
  const f = /(\d+)\/\d+$/.exec(s); if (f) s = f[1];
  const c = s.slice(-1); return '178'.includes(c) ? 2 : '036'.includes(c) ? 1 : 0;
}
const j = (s, a, b) => s + (tail(s) ? a : b);
const un = s => j(s, '은', '는'), i_ = s => j(s, '이', '가'), ul = s => j(s, '을', '를'), wa = s => j(s, '과', '와'), yo = s => j(s, '이에요', '예요'), ra = s => j(s, '이라', '라');
const ro = s => s + (tail(s) === 1 ? '으로' : '로');

/* ---------- 그리기 ---------- */
const r1 = v => Math.round(v * 10) / 10;
const T = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${o.s || 20}" fill="${o.f || C.ink}" text-anchor="${o.a || 'middle'}" font-weight="800">${s}</text>`;
const B = (x, y, w, h, f, o = {}) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${o.r == null ? 5 : o.r}" fill="${f || 'none'}"${o.st ? ` stroke="${o.st}" stroke-width="${o.sw || 2}"` : ''}/>`;
const L = (x, y, x2, y2, f = C.ink, w = 2) => `<path d="M${r1(x)} ${r1(y)}L${r1(x2)} ${r1(y2)}" stroke="${f}" stroke-width="${w}" stroke-linecap="round"/>`;
const O = (x, y, r, f) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${f}"/>`;
const ARC = (x1, x2, y, h, f = C.b) => `<path d="M${r1(x1)} ${r1(y)}Q${r1((x1 + x2) / 2)} ${r1(y + h * 2)} ${r1(x2)} ${r1(y)}" fill="none" stroke="${f}" stroke-width="2.6" stroke-linecap="round"/>`;
const AR = (x1, x2, y, f = C.b) => L(x1, y, x2, y, f, 3) + `<path d="M${r1(x2 - 8)} ${y - 6}L${r1(x2)} ${y}L${r1(x2 - 8)} ${y + 6}" fill="none" stroke="${f}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = (h, body) => `<svg viewBox="0 0 ${W} ${r1(h)}" aria-hidden="true">${body}</svg>`;
const tw = (s, z) => String(s).length * z * .6;
// 분수·대분수·수를 가운데 (x, y) 에
function V(x, y, s, z = 20, f) {
  s = String(s); const m = /^(?:([\d?]+) )?([\d?]+)\/([\d?]+)$/.exec(s);
  if (!m) return T(x, y + z * .36, s, { s: z, f });
  const q = z * .84, fw = Math.max(tw(m[2], q), tw(m[3], q)) + 5, ww = m[1] ? tw(m[1], z) + 4 : 0, cx = x + ww / 2;
  return (m[1] ? T(x - fw / 2, y + z * .36, m[1], { s: z, f }) : '') + T(cx, y - q * .28, m[2], { s: r1(q), f }) + L(cx - fw / 2, y, cx + fw / 2, y, f || C.ink, 2) + T(cx, y + q * .96, m[3], { s: r1(q), f });
}
// 글과 분수가 섞인 한 줄 ('1/5짜리 3칸')
function TX(x, y, s, o = {}) {
  const z = o.s || 20, ps = s.split(/(\d+\/\d+)/).filter(Boolean), wd = t => /^\d+\/\d+$/.test(t) ? Math.max(...t.split('/').map(v => tw(v, z * .84))) + 15 : [...t].reduce((a, c) => a + (/[가-힣]/.test(c) ? .95 : c === ' ' ? .34 : .62) * z, 0);
  let at = x - ps.reduce((a, t) => a + wd(t), 0) / 2, out = ''; for (const t of ps) { const w = wd(t); out += /\//.test(t) ? V(at + w / 2, y - z * .36, t, z, o.f) : T(at + w / 2, y, t, o); at += w; } return out;
}
const ANS = (x, y, s, full, z = 26) => full ? V(x, y, s, z, C.ok) : T(x, y + z * .36, '?', { s: z, f: C.no });
// 막대 하나를 d칸으로 나누어 n칸 칠하기
function bar(x, y, w, h, d, n, f = C.a, from = 0) {
  const c = w / d; let s = B(x, y, w, h, '#fff', { r: 0 });
  if (n > 0) s += B(x + c * from, y, c * n, h, f, { r: 0 });
  if (d <= 48) for (let i = 1; i < d; i++) s += L(x + c * i, y, x + c * i, y + h, C.ink, d > 20 ? .7 : 1.3);
  return s + B(x, y, w, h, 'none', { r: 3, st: C.ink, sw: 2.4 });
}
// 1짜리 막대를 여러 개 늘어놓고 모두 tot칸 칠하기. cols: 칸마다 쓸 색
function units(tot, d, o = {}) {
  const n = Math.max(1, Math.ceil(tot / d)), per = o.per || Math.min(n, n > 4 ? Math.ceil(n / 2) : n), gap = 12, uw = Math.min(o.max || 190, (W - 30 - gap * (per - 1)) / per), h = o.h || 34, y0 = o.y || 8;
  const wide = per * uw + gap * (per - 1), x0 = (W - wide) / 2; let s = '';
  for (let k = 0; k < n; k++) {
    const x = x0 + (k % per) * (uw + gap), y = y0 + Math.floor(k / per) * (h + 12), c = uw / d, m = Math.min(d, tot - k * d);
    s += B(x, y, uw, h, '#fff', { r: 0 });
    for (let i = 0; i < m; i++) s += B(x + c * i, y, c + .3, h, o.col ? o.col(k * d + i) : C.a, { r: 0 });
    for (let i = 1; i < d; i++) s += L(x + c * i, y, x + c * i, y + h, C.ink, d > 14 ? .7 : 1.2);
    s += B(x, y, uw, h, 'none', { r: 3, st: C.ink, sw: 2.4 });
  }
  return { s, h: y0 + Math.ceil(n / per) * (h + 12) };
}
const NAME = ['일', '십', '백', '천', '만', '십만', '백만', '천만', '억', '십억'];
// 자릿수 표. rows: [{d:'숫자열', f, mark}], hot: 오른쪽에서 몇째 칸
function digits(rows, n, o = {}) {
  const c = Math.min(46, 396 / n), x = k => W / 2 + n * c / 2 - c * (k + .5), dp = o.dp || 0, rh = o.rh || 36; let y = 6, s = '';
  const top = y; if (!dp) { y += 18; }
  if (o.hot != null) s += B(x(o.hot) - c / 2 + 1, top, c - 2, (dp ? 0 : 18) + rows.length * rh + 4, C.hot, { r: 8 });
  if (!dp) for (let k = 0; k < n; k++) if (n < 6 || k === o.hot) s += T(x(k), top + 16, NAME[k], { s: 17, f: k === o.hot ? C.ink : C.mute });
  for (const r of rows) {
    const a = r.d.padStart(n, ' ');
    for (let k = 0; k < n; k++) { const ch = a[n - 1 - k]; if (ch !== ' ') s += T(x(k), y + rh * .74, ch, { s: 25, f: r.f || C.ink }); }
    if (dp) s += O(x(dp) + c / 2, y + rh * .7, 3, r.f || C.ink);
    y += rh;
  }
  return { s, h: y + 6, x, c };
}

/* ---------- 세로셈 ---------- */
function column(op, A, Bn, dp, got, full, o = {}) {
  const R = op === '+' ? A + Bn : A - Bn, n = Math.max(String(A).length, String(Bn).length, String(R).length, dp + 1);
  const at = (v, k) => Math.floor(v / Math.pow(10, k)) % 10;
  const g = Math.round(num(got) * Math.pow(10, dp)), okg = Number.isFinite(g) && Math.abs(num(got) * Math.pow(10, dp) - g) < 1e-6;
  const up = [], eff = []; let cin = 0;
  for (let k = 0; k < n; k++) {
    const a = at(A, k), b = at(Bn, k);
    if (op === '+') { const s = a + b + cin; up[k] = cin; eff[k] = s; cin = s >= 10 ? 1 : 0; }
    else { let e = a - cin; const need = e < b; if (need) e += 10; up[k] = (need ? 2 : 0) + cin; eff[k] = e; cin = need ? 1 : 0; }
  }
  let hot = -1; if (okg) for (let k = 0; k < n && hot < 0; k++) if (at(g, k) !== at(R, k)) hot = k;
  if (hot < 0) hot = Math.max(0, up.findIndex(v => v));
  const bz = String(Bn).length - 1, far = !dp && op === '+' && Bn >= 1000 && Bn % Math.pow(10, bz) === 0 && !(hot > bz && up[hot]); if (far) hot = bz;
  const c = Math.min(46, 380 / (n + 1)), x = k => W / 2 + n * c / 2 - c * (k + .5), x0 = W / 2 - n * c / 2, top = 4, yc = dp ? 20 : 38, ya = yc + 32, yb = ya + 36, yr = yb + 44;
  let s = B(x(hot) - c / 2 + 1, top, c - 2, yr - top + 10, C.hot, { r: 8 });
  const z = 27, val = [];
  for (let k = 0; k < n; k++) {
    if (!dp && (n < 6 || k === hot)) s += T(x(k), 20, NAME[k], { s: 17, f: k === hot ? C.ink : C.mute });
    const inA = k < Math.max(String(A).length, dp + 1), inB = k < Math.max(String(Bn).length, dp + 1), padA = k < dp - (o.pa == null ? dp : o.pa), padB = k < dp - (o.pb == null ? dp : o.pb);
    if (op === '+') { if (up[k]) s += T(x(k), yc, 1, { s: 17, f: C.b }); }
    else if (up[k]) { s += T(x(k), yc, eff[k], { s: 17, f: C.b }); if (inA) s += L(x(k) - 9, ya - 2, x(k) + 9, ya - 18, C.b, 2.4); }
    if (inA) s += T(x(k), ya, at(A, k), { s: z, f: padA ? C.line : C.ink });
    if (inB) s += T(x(k), yb, at(Bn, k), { s: z, f: padB ? C.line : C.ink });
    const dg = op === '+' ? eff[k] % 10 : eff[k] - at(Bn, k); val[k] = dg;
    if (k < Math.max(String(R).length, dp + 1)) s += full || k !== hot ? T(x(k), yr, dg, { s: z, f: k === hot ? C.ok : C.ink }) : T(x(k), yr, '?', { s: z, f: C.no });
  }
  if (dp) for (const y of [ya, yb, yr]) s += O(x(dp) + c / 2, y - 1, 3.2, C.ink);
  s += T(x0 - 14, yb, op === '+' ? '+' : '−', { s: z }) + L(x0 - 26, yb + 11, x0 + n * c + 4, yb + 11, C.ink, 2.6);
  // 말
  const a = at(A, hot), b = at(Bn, hot), pos = dp ? (hot >= dp ? NAME[hot - dp] + '의 자리' : ['소수 첫째 자리', '소수 둘째 자리', '소수 셋째 자리'][dp - 1 - hot]) : NAME[hot] + '의 자리';
  let say;
  if (!okg && got != null && dp) say = '소수점 자리를 맞추어 쓰고 계산해요.';
  else if (op === '+') {
    const u = up[hot], t = eff[hot];
    if (full) say = `${pos}는 ${a} + ${b}${u ? ' + 1' : ''} = ${t >= 10 ? `${ra(t)} ${ul(t % 10)} 쓰고 윗자리로 1을 올려요.` : yo(t) + '.'}`;
    else if (hot >= String(A).length && hot >= String(Bn).length) say = `${pos}에는 올라온 1을 써요.`;
    else if (far) say = `${cm(Bn)}의 ${un(b)} ${pos} 숫자예요. ${a} + ${ul(b)} 해요.`;
    else say = `${pos}는 ${u ? `${a} + ${b}에 올라온 1까지 더해요.` : `${a} + ${ul(b)} 해요.`}${t >= 10 ? ' 10이거나 넘으면 윗자리로 1을 올려요.' : ''}`;
  } else {
    const u = up[hot], e = eff[hot], end = full ? `${e} − ${b} = ${yo(e - b)}.` : `${e} − ${ul(b)} 해요.`;
    say = `${pos}는 ` + (u === 2 ? `${a}에서 ${ul(b)} 뺄 수 없어 윗자리에서 10을 받아요. ` : u === 1 ? `아랫자리에 1을 빌려주었어요. ` : u === 3 ? `1을 빌려주고 10을 받아요. ` : '') + end;
  }
  let v = 0; for (let k = n - 1; k >= 0; k--) v = v * 10 + val[k];
  return { say, svg: svg(yr + 16, s), val: v };
}

/* ---------- 곱셈 ---------- */
function gugu(a, b, got, full) {
  const rh = Math.min(26, 196 / b), z = Math.min(18, rh * .86), wide = a * rh, x0 = b > 5 ? 90 : 110; let s = '', sum = 0;
  for (let r = 0; r < b; r++) {
    const y = 8 + r * rh + (b > 5 && r >= 5 ? 8 : 0), f = r < 5 ? C.a : C.b; sum += a;
    s += B(x0, y + 1, wide, rh - 2, r < 5 ? C.pa : C.pb, { r: rh / 2 });
    for (let k = 0; k < a; k++) s += O(x0 + rh * (k + .5), y + rh / 2, rh * .33, f);
    if (b <= 5) s += T(x0 + wide + 30, y + rh / 2 + z * .36, r === b - 1 && !full ? '?' : sum, { s: z, f: r === b - 1 ? (full ? C.ok : C.no) : C.ink });
  }
  const h = 8 + b * rh + (b > 5 ? 8 : 0) + 6;
  if (b > 5) {
    const X = x0 + wide + 12, br = (y1, y2, t, f) => `<path d="M${X} ${r1(y1)}h7v${r1(y2 - y1)}h-7" fill="none" stroke="${f}" stroke-width="2.4"/>` + T(X + 14, (y1 + y2) / 2 + 6, t, { s: 18, a: 'start', f: C.ink });
    s += br(10, 8 + 5 * rh - 2, `${a} × 5 = ${a * 5}`, C.a) + br(18 + 5 * rh, 16 + b * rh - 2, `${a} × ${b - 5} = ${a * (b - 5)}`, C.b);
  }
  const g = num(got); let say = '';
  if (g % a === 0 && g !== a * b && g / a < 10 && g > 0) { const k = g / a; say = `고른 ${un(g)} ${a} × ${yo(k)}. ${Math.abs(k - b) === 1 ? (k > b ? '한 묶음 많아요.' : '한 묶음 모자라요.') : ''}`.trim() + ' '; }
  say += full ? (b > 5 ? `${a * 5} + ${a * (b - 5)} = ${yo(a * b)}.` : `${a}씩 ${b}묶음은 ${yo(a * b)}.`) : (b > 5 ? `${wa(a * 5)} ${ul(a * (b - 5))} 더해요.` : `${a}씩 ${b}번 뛰어 세어요.`);
  return { say, svg: svg(h, s), val: b > 5 ? a * 5 + a * (b - 5) : sum };
}
const bare = v => String(v).replace(/0+$/, ''), zeros = v => String(v).length - bare(v).length;
function tens(a, b, full) {
  const p = +bare(a), q = +bare(b), u = a * b / (p * q);
  if (p > 9 || q > 9) { // 383 × 30
    const v = p * q, s = T(W / 2, 34, `${cm(p)} × ${q} = ${cm(v)}`, { s: 27 }) + `<path d="M${W / 2} 48v30M${W / 2 - 7} 70l7 9l7-9" fill="none" stroke="${C.b}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + T(W / 2 + 18, 70, `× ${u}`, { s: 19, f: C.b, a: 'start' }) + T(W / 2, 112, `${cm(a)} × ${b} = `, { s: 27 }).replace('</text>', `<tspan fill="${full ? C.ok : C.no}">${full ? cm(v * u) : '?'}</tspan></text>`);
    return { say: `${cm(p)} × ${ul(q)} 먼저 하고 0을 ${zeros(a) + zeros(b) > 1 ? zeros(a) + zeros(b) + '개 ' : ''}붙여요.`, svg: svg(130, s), val: v * u };
  }
  const w = Math.min(46, 250 / p), h = Math.min(30, 186 / q), x0 = 24; let s = '';
  for (let r = 0; r < q; r++) for (let k = 0; k < p; k++) s += B(x0 + k * w, 8 + r * h, w, h, (r + k) % 2 ? C.pa : '#eaf4fd', { r: 0, st: C.ink, sw: 1.6 }) + T(x0 + (k + .5) * w, 8 + (r + .5) * h + 6, u, { s: Math.min(17, h * .7, w * .42) });
  const X = (x0 + p * w + W) / 2, y = 8 + q * h / 2;
  s += T(X, y - 8, `${u}이 ${p * q}개`, { s: 19, f: C.mute }) + ANS(X, y + 18, cm(p * q * u), full, 27);
  return { say: full ? `${p} × ${q} = ${p * q}, ${u}이 ${p * q}개라 ${yo(cm(a * b))}.` : `칸 하나가 ${yo(u)}. ${p} × ${q}칸이니 ${i_(u)} 몇 개인지 세어요.`, svg: svg(Math.max(16 + q * h, 84), s), val: p * q * u };
}
function area(a, b, full) {
  if (zeros(a) * zeros(b) || (zeros(a) && b < 10) || (a > 99 && zeros(b))) return tens(a, b, full);
  const sp = (v, big) => { const k = Math.pow(10, String(v).length - 1); return big ? [v] : [Math.floor(v / k) * k, v % k].filter(x => x); };
  const ca = a > 99 ? [a] : sp(a), cb = b < 10 ? [b] : sp(b);
  const big = a > 99, w = ca.length > 1 ? [210, 104] : [big ? 250 : 260], h = cb.length > 1 ? [66, 50] : [86], x0 = 78, y0 = 32; let s = '', sum = 0, y = y0; const ps = [];
  ca.forEach((v, i) => { s += T(x0 + w.slice(0, i).reduce((p, q) => p + q, 0) + w[i] / 2, 23, cm(v), { s: 20, f: C.mute }); });
  cb.forEach((u, r) => {
    let x = x0; s += T(x0 - 14, y + h[r] / 2 + 7, u, { s: 20, f: C.mute, a: 'end' });
    ca.forEach((v, i) => { const p = u * v; sum += p; ps.push(p); s += B(x, y, w[i], h[r], (r + i) % 2 ? C.pb : C.pa, { r: 0, st: C.ink, sw: 2 }) + T(x + w[i] / 2, y + h[r] / 2 + 8, cm(p), { s: 23 }); x += w[i]; });
    y += h[r];
  });
  const line = ps.map(cm).join(' + ') + ' = ', z = line.length > 28 ? 18 : 21;
  s += `<text x="${W / 2}" y="${y + 32}" font-size="${z}" font-weight="800" text-anchor="middle" fill="${C.ink}">${line}<tspan fill="${full ? C.ok : C.no}">${full ? cm(sum) : '?'}</tspan></text>`;
  const A = ca.length > 1 ? `${ul(a)} ${wa(ca[0])} ${ro(ca[1])} ` : '', Bt = cb.length > 1 ? `${ul(b)} ${wa(cb[0])} ${ro(cb[1])} ` : '';
  const say = `${A && Bt ? `${ul(a)} ${wa(ca[0])} ${ro(ca[1])}, ${ul(b)} ${wa(cb[0])} ${ro(cb[1])} ` : A || Bt}나누어 곱한 다음 모두 더해요.`;
  return { say, svg: svg(y + 44, s), val: sum };
}

/* ---------- 나눗셈 ---------- */
const chk = (a, b, c) => { const p = b * c; return !c || p === a ? '' : `고른 ${ul(c)} 넣으면 ${b} × ${c} = ${cm(p)}, ${cm(a)}보다 ${p < a ? '작아요' : '커요'}. `; };
function divide(a, b, got, full) {
  const q = a / b, c = num(got); let s = '', h, tip, val;
  if (b < 10 && q < 10) {
    const rh = Math.min(26, 196 / q), z = Math.min(18, rh * .86), x0 = 120;
    for (let r = 0; r < q; r++) { const y = 8 + r * rh; s += B(x0, y + 1, b * rh, rh - 2, C.pa, { r: rh / 2 }); for (let k = 0; k < b; k++) s += O(x0 + rh * (k + .5), y + rh / 2, rh * .33, C.a); s += T(x0 + b * rh + 28, y + rh / 2 + z * .36, b * (r + 1), { s: z, f: r === q - 1 ? C.b : C.mute }); if (full) s += T(x0 - 22, y + rh / 2 + z * .36, r + 1, { s: z, f: C.ok }); }
    h = 14 + q * rh; val = q; tip = full ? `${b}개씩 ${q}묶음이라 몫은 ${yo(q)}.` : `${b}개씩 몇 묶음인지 세어 봐요.`;
  } else if (q < 10) {
    const r = blocks(a, b, q, 0, full); s = r.s; h = r.h; val = q; tip = full ? `${ul(b)} ${q}번 더하면 ${yo(cm(a))}.` : `${ul(b)} 몇 번 더하면 ${i_(cm(a))} 되는지 세어 봐요.`;
  } else {
    const r = split(a, b, q, 0, full); s = r.s; h = r.h; val = r.val; tip = r.parts > 1 ? (full ? `${wa(r.q1)} ${ul(r.q0)} 더해 ${yo(q)}.` : `${ul(cm(a))} 둘로 나누어 계산해요.`) : (full ? `몫은 ${yo(q)}.` : `${b} × ${un(r.q1 / 10)} ${yo(b * r.q1 / 10)}. 0을 붙여 생각해요.`);
  }
  return { say: (full ? '' : chk(a, b, c)) + tip, svg: svg(h, s), val: String(val) };
}
// b짜리 칸 q개와 나머지 r
function blocks(a, b, q, r, full) {
  const n = q + (r ? 1 : 0), w = Math.min(64, 404 / Math.max(n, 1)), rw = r ? Math.max(26, w * r / b) : 0, x0 = (W - (q * w + rw)) / 2; let s = '', y = 16;
  for (let k = 0; k < q; k++) { s += B(x0 + k * w, y, w, 52, k % 2 ? C.pa : '#eaf4fd', { r: 0, st: C.ink, sw: 2 }) + T(x0 + (k + .5) * w, y + 33, b, { s: 19 }) + T(x0 + (k + 1) * w - (k === q - 1 && !r ? 8 : 0), y + 74, b * (k + 1), { s: w < 46 && b * q > 99 ? 16 : 17, f: k === q - 1 ? C.b : C.mute }); }
  if (r) s += B(x0 + q * w, y, rw, 52, C.pb, { r: 0, st: C.ink, sw: 2 }) + T(x0 + q * w + rw / 2, y + 33, full ? r : '?', { s: 19, f: full ? C.ok : C.no });
  return { s, h: 100 };
}
// 몫을 몇십과 몇으로 나누기
function split(a, b, q, r, full) {
  const q1 = Math.floor(q / 10) * 10, q0 = q % 10, ps = [[q1, b * q1]]; if (q0) ps.push([q0, b * q0]);
  const rw = r ? 54 : 0, tot = 372 - rw, w = ps.length > 1 ? [tot * .6, tot * .4] : [tot]; let x = (W - 372) / 2, s = '', sum = 0;
  s += T(W / 2, 22, cm(a), { s: 21, f: C.mute }) + L(x, 31, x + 372, 31, C.line, 2);
  ps.forEach((p, i) => { s += B(x, 38, w[i], 54, i ? C.pb : C.pa, { r: 0, st: C.ink, sw: 2 }) + T(x + w[i] / 2, 72, cm(p[1]), { s: 23 }) + T(x + w[i] / 2, 118, `${cm(p[1])} ÷ ${b} = ${i === ps.length - 1 && !full ? '?' : p[0]}`, { s: 18, f: full ? C.ok : C.ink }); sum += p[0]; x += w[i]; });
  if (r) s += B(x, 38, rw, 54, C.hot, { r: 0, st: C.ink, sw: 2 }) + T(x + rw / 2, 72, full ? r : '?', { s: 22, f: full ? C.ok : C.no });
  return { s, h: 130, val: sum, q1, q0, parts: ps.length };
}

/* ---------- 종류별 ---------- */
const K = {};
K.expr = (m, got, full, p) => {
  const x = /^(\d+)([-+*/])(\d+)$/.exec(m.e);
  if (!x) return steps(m.e, got, full);
  const a = +x[1], b = +x[3];
  if (x[2] === '+' || x[2] === '-') { const r = column(x[2], a, b, 0, got, full); r.val = /,/.test(p.a) ? cm(r.val) : String(r.val); return r; }
  if (x[2] === '*') { const r = a < 10 && b < 10 ? gugu(a, b, got, full) : area(a, b, full); r.val = /,/.test(p.a) ? cm(r.val) : String(r.val); return r; }
  return divide(a, b, got, full);
};
K.divr = (m, got, full) => {
  const { a, b, q, r } = m, g = /^(\d+) … (\d+)$/.exec(got || ''), pic = q < 10 ? blocks(a, b, q, r, full) : split(a, b, q, r, full);
  let say = ''; if (g && !full) { const v = b * g[1] + +g[2]; say = `고른 답으로 다시 계산하면 ${b} × ${g[1]} + ${g[2]} = ${yo(v)}. ${i_(a)} 나와야 해요.`; }
  else say = full ? `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${yo(a - b * q)}.` : `${ul(a)} ${b}씩 묶고, 못 묶은 수가 나머지예요.`;
  return { say, svg: svg(pic.h, pic.s), val: `${q < 10 ? q : pic.val} … ${a - b * q}` };
};
K.divchk = (m, got, full) => {
  const { b, q, r } = m, p = b * q, g = num(got), rw = Math.max(54, 372 * r / (p + r)), w = 372 - rw, x = 24;
  const s = B(x, 20, w, 58, C.pa, { r: 0, st: C.ink }) + T(x + w / 2, 57, `${b} × ${q} = ${p}`, { s: 22 }) + B(x + w, 20, rw, 58, C.pb, { r: 0, st: C.ink }) + T(x + w + rw / 2, 57, r, { s: 22 }) + `<path d="M${x} 90v10h372v-10" fill="none" stroke="${C.mute}" stroke-width="2.4"/>` + ANS(W / 2, 122, p + r, full, 27);
  const say = full ? `${p} + ${r} = ${yo(p + r)}.` : g === p ? `나머지 ${ul(r)} 더하지 않았어요.` : g === p - r ? '나머지는 빼지 않고 더해요.' : g === b + q + r ? '나누는 수와 몫은 곱해요.' : `${wa(b)} ${ul(q)} 곱하고 나머지 ${ul(r)} 더해요.`;
  return { say, svg: svg(138, s), val: String(p + r) };
};
K.fcmp = (m, got, full) => {
  const f = x => `${x[0]}/${x[1]}`, srt = m.items.slice().sort((x, y) => y[0] / y[1] - x[0] / x[1]), ans = m.ask === 'max' ? srt[0] : m.ask === 'min' ? srt[srt.length - 1] : srt[1]; let s = '';
  m.items.forEach((it, i) => { const y = 6 + i * 48, me = f(it) === got, ok = full && it === ans; s += V(40, y + 18, f(it), 23, ok ? C.ok : me ? C.no : C.ink) + bar(82, y + 1, 324, 34, it[1], it[0], me ? C.b : ok ? '#4bb866' : C.a); });
  const one = m.items.every(x => x[0] === 1), same = m.items.every(x => x[1] === m.items[0][1]), g = m.items.find(x => f(x) === got);
  let say = one ? '똑같은 막대를 많이 나눌수록 한 칸이 작아져요.' : same ? '한 칸의 크기가 같으니 칠한 칸 수를 비교해요.' : '칠한 길이를 비교해요.';
  if (!full && m.ask === 'second') say = g === srt[0] ? '가장 긴 막대를 골랐어요. 그다음으로 긴 막대를 찾아요.' : '가장 긴 막대 다음으로 긴 막대를 찾아요.';
  if (full && !one && !same) { const o = g && g !== ans ? g : srt.find(x => x !== ans), l = lcm(ans[1], o[1]); say = `분모를 ${ro(l)} 같게 하면 ${wa(f(ans))} ${un(f(o))} ${wa(ans[0] * l / ans[1] + '/' + l)} ${yo(o[0] * l / o[1] + '/' + l)}.`; }
  return { say, svg: svg(196, s), val: f(ans) };
};
K.fof = (m, got, full) => {
  const { tot, n, d } = m, k = tot / d, w = Math.min(92, 400 / d), x0 = (W - w * d) / 2, per = k > 6 ? 3 : k > 3 ? Math.min(3, Math.ceil(k / 2)) : Math.min(k, w > 70 ? 3 : 2), g = Math.min(20, (w - 12) / per), rows = Math.ceil(k / per), h = rows * g + 18; let s = '', cnt = 0;
  for (let i = 0; i < d; i++) { const x = x0 + i * w, on = i < n; if (on) cnt += k; s += B(x + 3, 10, w - 6, h, on ? C.pb : '#eef3f8', { r: 10, st: on ? C.b : C.line, sw: on ? 3 : 2 }); for (let c = 0; c < k; c++) s += O(x + w / 2 + ((c % per) - (Math.min(per, k) - 1) / 2) * g, 20 + g / 2 + Math.floor(c / per) * g, g * .38, on ? C.b : C.line); }
  s += ANS(W / 2, h + 36, `${cnt}개`, full, 25);
  return { say: full ? `한 묶음이 ${k}개씩이라 ${n}묶음은 ${cnt}개예요.` : `${tot}개를 똑같이 ${d}묶음으로 나누어요. 색칠한 ${n}묶음을 세어요.`, svg: svg(h + 54, s), val: String(cnt) };
};
function tenths(k) { // 0.1짜리 k칸, 열 칸이 1
  const n = Math.ceil(k / 10), two = n > 3, w = two ? 194 : 300, h = 24; let s = '';
  for (let i = 0; i < n; i++) { const c = two ? i % 2 : 0, r = two ? Math.floor(i / 2) : i, full = k - i * 10 >= 10; s += bar(two ? 10 + c * 206 : 36, 8 + r * 34, w, h, 10, Math.min(10, k - i * 10), full ? C.a : C.b); if (!two) s += T(362, 8 + r * 34 + 19, full ? '1' : D(k - i * 10, 1), { s: 19, f: full ? C.a : C.b }); }
  return { s, h: 12 + (two ? Math.ceil(n / 2) : n) * 34 };
}
K.dec01 = (m, got, full) => { const t = tenths(m.k), w = Math.floor(m.k / 10), r = m.k % 10; return { say: full ? `1이 ${w}개, 0.1이 ${r}개라 ${yo(D(m.k, 1))}.` : `0.1이 10개면 1이에요. 꽉 찬 막대를 먼저 세어요.`, svg: svg(t.h, t.s), val: D(w * 10 + r, 1) }; };
K.dec01r = (m, got, full) => { const t = tenths(m.k), w = Math.floor(m.k / 10), r = m.k % 10; return { say: `1은 0.1이 10개예요. ${un(w)} 0.1이 ${w * 10}개, 0.${un(r)} 0.1이 ${r}개예요.`, svg: svg(t.h, t.s), val: String(w * 10 + r) }; };
// 자리를 맞추어 쓰고, 고른 수와 정답이 처음 달라지는 자리를 칠한다
function align(nums, dp, ask, got, full, show) {
  const ans = ask === 'max' ? Math.max(...nums) : Math.min(...nums), n = Math.max(...nums.map(v => String(v).length), dp + 1), ds = nums.map(v => String(v).padStart(n, '0')), A = String(ans).padStart(n, '0');
  let gi = nums.findIndex(v => show(v) === got); if (gi < 0 || nums[gi] === ans) { const o = nums.slice().sort((x, y) => ask === 'max' ? y - x : x - y); gi = nums.indexOf(o[1]); }
  let p = 0; while (ds[gi][p] === A[p]) p++; // 왼쪽에서 몇째 칸
  const out = ds.map(d => d.slice(0, p) !== A.slice(0, p)), hot = n - 1 - p;
  const t = digits(ds.map((d, i) => ({ d: dp && d[0] === '0' && n > dp + 1 ? ' ' + d.slice(1) : d, f: full && nums[i] === ans ? C.ok : out[i] ? '#b6c4d4' : i === gi && show(nums[gi]) === got ? C.no : C.ink })), n, { hot, dp });
  const pos = dp ? (hot >= dp ? NAME[hot - dp] + '의 자리' : ['소수 첫째 자리', '소수 둘째 자리'][dp - 1 - hot]) : NAME[hot] + '의 자리', w = ask === 'max' ? '큰' : '작은';
  return { say: full ? `${pos} 숫자 ${i_(A[p])} 가장 ${ask === 'max' ? '커요' : '작아요'}.` : `왼쪽부터 차례로 비교해요. ${pos} 숫자가 더 ${w} 수가 있어요.`, svg: svg(t.h, t.s), val: show(ans) };
}
K.dcmp = (m, got, full) => align(m.s, m.p, m.ask, got, full, v => D(v, m.p));
K.ncmp = (m, got, full) => align(m.s, 0, m.ask, got, full, cm);
K.place = (m, got, full) => {
  const s = String(m.n), t = digits([{ d: s }], s.length, { hot: m.pw, rh: 42 }), v = m.d * Math.pow(10, m.pw), x = Math.max(70, Math.min(W - 70, t.x(m.pw)));
  return { say: `${un(m.d)} ${NAME[m.pw]}의 자리 숫자예요. ${m.pw < 4 ? cm(Math.pow(10, m.pw)) : NAME[m.pw]}이 ${m.d}개예요.`, svg: svg(t.h + 34, t.s + ANS(x, t.h + 14, cm(v), full, 25)), val: cm(v) };
};
K.x10 = (m, got, full) => {
  const a = String(m.a), b = String(m.a * 10), n = b.length, t = digits([{ d: a }], n, { rh: 42 }), c = t.c; let s = t.s;
  for (let k = 0; k < n - 1; k++) if (a[a.length - 1 - k] !== '0') s += L(t.x(k), t.h + 2, t.x(k + 1), t.h + 22, C.b, 2.6);
  for (let k = 0; k < n; k++) { const ch = b[n - 1 - k]; s += T(t.x(k), t.h + 48, full || k === 0 || ch === '0' ? ch : '?', { s: 25, f: full ? C.ok : ch !== '0' ? C.no : C.ink }); }
  return { say: '10배를 하면 숫자가 모두 한 자리씩 왼쪽으로 가요.', svg: svg(t.h + 60, s), val: cm(+(a + '0')) };
};

/* ---------- 분수의 덧셈·뺄셈 ---------- */
K.fr = (m, got, full) => {
  const [w1, a, b] = m.x, [w2, c, d] = m.y, add = m.op === '+', l = lcm(b, d), A = a * l / b, Cn = c * l / d, tot = (w1 * l + A) + (add ? 1 : -1) * (w2 * l + Cn), val = mx(tot, l), g = frac(got);
  const badden = g && g[1] !== l && l % g[1] !== 0;
  if (b === d && !w2 && (w1 === 0 || (w1 === 1 && a === 0))) { // 분모가 같은 진분수, 1에서 빼기
    const X = w1 * d + a, n = add ? X + c : X, u = units(n, d, { max: 380, per: Math.ceil(n / d), h: 46, y: 10, col: i => add ? (i < X ? C.a : C.b) : (i < X - c ? C.a : '#f3c9c5') }); let s = u.s;
    if (!add) { const uw = Math.min(380, W - 30), x0 = (W - uw) / 2, cw = uw / d; for (let i = X - c; i < X; i++) s += L(x0 + cw * i + 4, 52, x0 + cw * (i + 1) - 4, 14, C.no, 2.4); }
    s += TX(W / 2, u.h + 24, `1/${d}짜리 ${X}칸 ${add ? '+' : '−'} ${c}칸`, { s: 20 });
    s += ANS(W / 2, u.h + 60, val, full, 26);
    return { say: badden ? '분모는 한 칸의 크기예요. 칸 크기는 그대로이고 칸 수만 계산해요.' : add && X + c > d ? `${d}칸이 모이면 1이 돼요. 꽉 찬 막대를 먼저 세어요.` : w1 ? `1은 ${yo(`${d}/${d}`)}. ${d}칸에서 ${c}칸을 빼요.` : `1/${d}짜리가 몇 칸인지 세어요.`, svg: svg(u.h + 86, s), val };
  }
  if (b === d) { // 분모가 같은 대분수
    const row = (y, w, n, f) => { const big = Math.max(w1, w2) + 1, uw = Math.min(70, 312 / big - 6); let s = V(56, y + 15, n ? `${w} ${n}/${d}` : w, 22); for (let k = 0; k < w + (n ? 1 : 0); k++) s += bar(92 + k * (uw + 6), y, uw, 30, d, k < w ? d : n, f); return s; };
    let say; const F = add ? a + c : a - c;
    if (add) say = F >= d ? `분수끼리 더하면 ${F}/${d}, 1이 하나 더 생겨요. 자연수에 1을 보태요.` : '자연수는 자연수끼리, 분수는 분수끼리 더해요.';
    else say = F < 0 ? `${a}/${d}에서 ${ul(`${c}/${d}`)} 뺄 수 없으니 1을 ${ro(`${d}/${d}`)} 바꾸어요.` : '자연수는 자연수끼리, 분수는 분수끼리 빼요.';
    const mid = add ? (F >= d ? `${w1 + w2} ${F}/${d}` : '') : (F < 0 ? `${w1 - 1} ${a + d}/${d}` : ''); let s = row(8, w1, a, C.a) + T(15, 82, add ? '+' : '−', { s: 24 }) + row(58, w2, c, C.b) + L(14, 108, 406, 108, C.ink, 2.4);
    if (mid) s += V(add ? 130 : 110, 136, mid, 24) + (add ? T(196, 145, '=', { s: 24 }) + ANS(262, 136, val, full, 26) : T(168, 145, '−', { s: 24 }) + V(222, 136, c ? `${w2} ${c}/${d}` : w2, 24) + T(276, 145, '=', { s: 24 }) + ANS(330, 136, val, full, 26));
    else s += ANS(W / 2, 136, val, full, 26);
    return { say, svg: svg(164, s), val };
  }
  const row = (y, w, n, dd, N, f) => V(36, y + 17, `${n}/${dd}`, 22) + bar(66, y, 262, 34, l, N, f) + Array.from({ length: dd - 1 }, (_, i) => L(66 + 262 * (i + 1) / dd, y - 3, 66 + 262 * (i + 1) / dd, y + 37, C.ink, 2.6)).join('') + T(346, y + 24, '=', { s: 20 }) + V(384, y + 17, `${N}/${l}`, 22);
  const s = row(10, w1, a, b, A, C.a) + row(66, w2, c, d, Cn, C.b) + V(w1 ? 130 : 150, 140, `${w1 ? w1 + ' ' : ''}${A}/${l}`, 24) + T(w1 ? 180 : 190, 149, add ? '+' : '−', { s: 24 }) + V(w1 ? 230 : 230, 140, `${w2 ? w2 + ' ' : ''}${Cn}/${l}`, 24) + T(w1 ? 280 : 270, 149, '=', { s: 24 }) + ANS(w1 ? 336 : 322, 140, val, full, 26);
  const wrong = g && g[0] * (b + d) === (add ? (w1 * b + a) + (w2 * d + c) : Math.max((w1 * b + a) - (w2 * d + c), 1)) * g[1];
  const say = wrong && !full ? `분모끼리 ${add ? '더하면' : '빼면'} 안 돼요. 분모를 ${ro(l)} 같게 만들어요.` : !add && w1 && A < Cn ? `분모를 ${ro(l)} 같게 해요. ${A}/${l}에서 ${ul(`${Cn}/${l}`)} 뺄 수 없으니 1을 ${ro(`${l}/${l}`)} 바꾸어요.` : `분모를 ${ro(l)} 같게 하면 칸 크기가 같아져요. 이제 칸 수를 ${add ? '더해요' : '빼요'}.`;
  return { say, svg: svg(168, s), val };
};
K.conv = (m, got, full, p) => {
  const { n, d, w, r } = m, u = units(n, d, { max: 150, h: 36, col: i => i < w * d ? C.a : C.b }), to = /^가분수/.test(p.q);
  const say = to ? (full ? `${w} × ${d} + ${r} = ${n}, 모두 ${n}칸이에요.` : `1은 ${d}칸이에요. ${un(w)} ${d}칸씩 ${w}번이고 ${r}칸을 더해요.`) : (full ? `${n} ÷ ${d} = ${w} … ${r}, 1이 ${w}개이고 ${r}칸이 더 있어요.` : `${d}칸이 모이면 1이 돼요. 꽉 찬 막대가 몇 개인지 세어요.`);
  const v = to ? `${w * d + r}/${d}` : `${Math.floor(n / d)} ${n % d}/${d}`;
  return { say, svg: svg(u.h + 46, u.s + ANS(W / 2, u.h + 20, v, full, 26)), val: v };
};
K.dec = (m, got, full) => {
  const dp = Math.max(m.pa, m.pb), A = m.a * Math.pow(10, dp - m.pa), Bn = m.b * Math.pow(10, dp - m.pb), sa = D(m.a, m.pa), sb = D(m.b, m.pb), dc = t => (t.split('.')[1] || '').length, r = column(m.op, A, Bn, dp, got, full, { pa: dc(sa), pb: dc(sb) });
  if (dc(sa) !== dc(sb) && !full) { const s = dc(sa) < dc(sb) ? sa : sb; r.say = `${un(s)} ${s}${dc(s) ? '' : '.'}${'0'.repeat(dp - dc(s))}과 같아요. 소수점 자리를 맞추어 계산해요.`; }
  r.val = D(r.val, dp); return r;
};

/* ---------- 섞인 계산 ---------- */
function steps(e, got, full) {
  const sg = { '+': '+', '-': '−', '*': '×', '/': '÷' }, ev = (a, o, b) => o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : a / b;
  let tk = e.match(/\d+|[()+\-*/]/g).map(x => /\d/.test(x) ? +x : x); const rows = [], first = tk.slice(); let fresh = -1;
  while (tk.length > 1) {
    let s = 0, t = tk.length; for (let i = 0; i < tk.length; i++) { if (tk[i] === '(') s = i + 1; else if (tk[i] === ')') { t = i; break; } }
    let k = -1; for (let i = s; i < t && k < 0; i++) if (tk[i] === '*' || tk[i] === '/') k = i; for (let i = s; i < t && k < 0; i++) if (tk[i] === '+' || tk[i] === '-') k = i;
    rows.push({ tk: tk.slice(), hi: k - 1, fresh });
    tk.splice(k - 1, 3, ev(tk[k - 1], tk[k], tk[k + 1])); fresh = k - 1;
    if (tk[fresh - 1] === '(' && tk[fresh + 1] === ')') { tk.splice(fresh - 1, 3, tk[fresh]); fresh--; }
  }
  const z = 25, gap = Math.min(42, 200 / (rows.length + 1)), wd = t => typeof t === 'number' ? tw(t, z) : t === '(' || t === ')' ? 10 : 30; let s = '', y = 26;
  for (const r of rows) {
    let x = (W - r.tk.reduce((q, t) => q + wd(t), 0)) / 2; const xs = r.tk.map(t => { const q = x; x += wd(t); return q; });
    s += B(xs[r.hi] - 5, y - 21, xs[r.hi + 2] + wd(r.tk[r.hi + 2]) - xs[r.hi] + 10, 28, C.hot, { r: 7 });
    r.tk.forEach((t, i) => { s += T(xs[i] + wd(t) / 2, y, typeof t === 'number' ? t : sg[t] || t, { s: z, f: i === r.fresh ? C.a : C.ink }); }); y += gap;
  }
  s += full ? T(W / 2, y + 2, tk[0], { s: 27, f: C.ok }) : T(W / 2, y + 2, '?', { s: 27, f: C.no });
  const g = num(got), has = o => first.some(t => o.includes(t)); let naive = NaN;
  if (!has('()')) { naive = first[0]; for (let i = 1; i < first.length; i += 2) naive = ev(naive, first[i], first[i + 1]); }
  const md = has('*') && has('/') ? '곱셈과 나눗셈' : has('*') ? '곱셈' : '나눗셈', as = has('+') && has('-') ? '덧셈과 뺄셈' : has('+') ? '덧셈' : '뺄셈', O1 = w => w + (/셈$/.test(w) ? '을' : '를');
  const say = g === naive && g !== tk[0] ? `앞에서부터 차례로 계산했어요. ${O1(md)} 먼저 해요.` : has('(') ? '괄호 안을 가장 먼저 계산해요.' : has('*/') && has('+-') ? `${O1(md)} 먼저, ${O1(as)} 나중에 해요.` : '앞에서부터 차례로 계산해요.';
  return { say, svg: svg(y + 14, s), val: String(tk[0]) };
}

/* ---------- 약수와 배수 ---------- */
function grid(n, per, x, y, hh, o = {}) { const g = Math.min(26, 392 / per, hh / Math.ceil(n / per)), x0 = (W - per * g) / 2; let s = ''; for (let i = 0; i < n; i++) s += O(x0 + g * ((i % per) + .5), y + g * (Math.floor(i / per) + .5), g * .36, i >= Math.floor(n / per) * per ? C.b : C.a); return { s, h: y + Math.ceil(n / per) * g }; }
K.notdiv = (m, got, full) => {
  const g = num(got), k = full || !(g > 0) || m.n % g ? m.nd : g, r = m.n % k, t = grid(m.n, k, 0, 10, 170);
  return { say: r ? `${m.n}개를 ${k}개씩 놓으면 마지막 줄이 꽉 차지 않아요. ${un(k)} 약수가 될 수 없어요.` : `${m.n}개를 ${k}개씩 놓으면 ${m.n / k}줄로 꼭 맞아요. ${un(k)} ${m.n}의 약수예요.`, svg: svg(t.h + 10, t.s), val: String(m.nd) };
};
function pairs(n) {
  const p = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) p.push([i, n / i]);
  const w = Math.min(66, 400 / p.length), x0 = (W - w * p.length) / 2, bw = Math.min(50, w - 8); let s = '';
  p.forEach(([a, b], i) => { const x = x0 + w * (i + .5); if (a === b) s += B(x - bw / 2, 52, bw, 40, C.pb, { r: 9, st: C.ink }) + T(x, 79, a, { s: 21 }); else s += L(x, 46, x, 100, C.line, 3) + B(x - bw / 2, 10, bw, 40, C.pa, { r: 9, st: C.ink }) + T(x, 37, a, { s: 21 }) + B(x - bw / 2, 94, bw, 40, C.pa, { r: 9, st: C.ink }) + T(x, 121, b, { s: 21 }); });
  return { s, h: 144, all: p.reduce((q, [a, b]) => q.concat(a === b ? [a] : [a, b]), []) };
}
K.ndiv = (m, got, full) => { const t = pairs(m.n), sq = t.all.length % 2; return { say: full ? `약수는 모두 ${t.all.length}개예요.` : `곱해서 ${i_(m.n)} 되는 두 수끼리 짝지었어요.${sq ? ` 가운데 ${un(Math.sqrt(m.n))} 혼자예요.` : ''} 모두 세어 봐요.`, svg: svg(t.h, t.s), val: String(t.all.length) }; };
K.sumdiv = (m, got, full) => { const t = pairs(m.n), v = t.all.reduce((a, b) => a + b, 0), g = num(got); return { say: full ? `모두 더하면 ${yo(v)}.` : g === v - m.n ? `${m.n} 자신도 약수예요. ${m.n}까지 더해요.` : `곱해서 ${i_(m.n)} 되는 두 수끼리 짝지었어요. 모두 더해요.`, svg: svg(t.h, t.s), val: String(v) }; };
K.notmul = (m, got, full) => {
  const { a, bad } = m, g = num(got); let s = '', k0 = Math.floor(bad / a);
  for (let k = 1; k <= 12; k++) { const x = 9 + ((k - 1) % 6) * 67, y = 8 + Math.floor((k - 1) / 6) * 66, me = k * a === g, nb = full && (k === k0 || k === k0 + 1); s += B(x, y, 62, 58, me ? C.pb : nb ? C.hot : '#fff', { r: 8, st: me ? C.b : C.line, sw: me ? 3 : 2 }) + T(x + 31, y + 28, k * a, { s: 23, f: me ? C.no : C.ink }) + T(x + 31, y + 49, a > 9 ? `${a}×${k}` : `${a} × ${k}`, { s: 16, f: C.mute }); }
  return { say: full || !(g % a === 0) ? `${un(bad)} ${a}의 배수 ${wa(k0 * a)} ${(k0 + 1) * a} 사이에 있어요.` : `${un(g)} ${a} × ${ra(g / a)} ${a}의 배수예요.`, svg: svg(142, s), val: String(bad) };
};
K.nextmul = (m, got, full) => {
  const { a, x } = m, v = (Math.floor(x / a) + 1) * a, lo = v - 2 * a, X = t => 40 + (t - lo) / (3 * a) * 340, g = num(got); let s = L(16, 92, 404, 92, C.ink, 2.6);
  for (let k = 0; k < 4; k++) { const t = lo + k * a; s += L(X(t), 84, X(t), 100, C.ink, 2.6) + (k === 2 && !full ? T(X(t), 128, '?', { s: 24, f: C.no }) : T(X(t), 128, t, { s: 22, f: k === 2 ? C.ok : C.ink })); if (k < 3) s += ARC(X(t), X(t + a), 82, -18, C.a) + (k === 1 ? '' : T(X(t + a / 2), 54, `+${a}`, { s: 18, f: C.mute })); }
  s += `<path d="M${r1(X(x))} 78l-8 -14h16z" fill="${C.b}"/>` + T(X(x), 26, x, { s: 20, f: C.b }) + L(X(x), 32, X(x), 62, C.b, 2);
  const say = full ? `${x}보다 큰 첫 배수는 ${yo(v)}.` : g % a ? `${un(g)} ${ro(a)} 나누어떨어지지 않아요. ${a}씩 뛰어 세어요.` : g <= x ? `${un(g)} ${a}의 배수이지만 ${x}보다 크지 않아요.` : g > v ? `${g}보다 먼저 나오는 배수가 있어요.` : `${a}씩 뛰어 ${ul(x)} 처음 넘는 수를 찾아요.`;
  return { say, svg: svg(140, s), val: String(v) };
};
K.cntmul = (m, got, full) => {
  const a = m.a, all = []; for (let v = a; v <= 99; v += a) all.push(v); const one = all.filter(v => v < 10), two = all.length - one.length, per = all.length > 21 ? 9 : 7, w = 400 / per; let s = '';
  all.forEach((v, i) => { const x = 10 + (i % per) * w, y = 8 + Math.floor(i / per) * 38, o = v < 10; s += B(x + 2, y, w - 4, 32, o ? '#fff' : C.pa, { r: 7, st: o ? C.line : null }) + T(x + w / 2, y + 23, v, { s: 19, f: o ? C.line : C.ink }) + (o ? L(x + 9, y + 25, x + w - 9, y + 7, C.no, 2.4) : ''); });
  return { say: full ? `색칠한 두 자리 수는 모두 ${two}개예요.` : one.length ? `한 자리 수 ${un(one.join(', '))} 빼고 세어요.` : `${a}의 배수를 99까지 쓰고 세어요.`, svg: svg(12 + Math.ceil(all.length / per) * 38, s), val: String(two) };
};
K.gcd = (m, got, full) => {
  const g = gcd(m.a, m.b), c = num(got); let s = '';
  [m.a, m.b].forEach((n, r) => { const d = divs(n), w = Math.min(40, 352 / d.length), y = 10 + r * 66; s += T(28, y + 32, n, { s: 23, f: C.mute }); d.forEach((v, i) => { const both = m.a % v === 0 && m.b % v === 0, x = 60 + i * w; if (both) s += B(x + 1, y + 6, w - 2, 38, full && v === g ? '#bfe8c8' : C.hot, { r: 8, st: full && v === g ? C.ok : null }); s += T(x + w / 2, y + 32, v, { s: w < 34 ? 18 : 20, f: both ? C.ink : C.line }); }); });
  const bad = c > 0 && (m.a % c ? m.a : m.b % c ? m.b : 0);
  return { say: full ? `공약수 가운데 가장 큰 수는 ${yo(g)}.` : bad ? `${un(c)} ${bad}의 약수가 아니에요. 둘 다에 있는 수를 찾아요.` : c && c < g ? `${c}도 공약수예요. 더 큰 공약수가 있어요.` : '노란 수가 두 수의 공약수예요. 그 가운데 가장 큰 수를 찾아요.', svg: svg(140, s), val: String(g) };
};
K.lcm = (m, got, full) => {
  const l = lcm(m.a, m.b), c = num(got); let s = '';
  [m.a, m.b].forEach((n, r) => { const k = l / n, w = 352 / k, y = 10 + r * 78; s += T(26, y + 27, n, { s: 23, f: C.mute }); for (let i = 1; i <= k; i++) { const x = 52 + w * (i - 1); s += B(x, y, w, 36, r ? (i % 2 ? C.pb : '#fff1e2') : (i % 2 ? C.pa : '#eaf4fd'), { r: 0, st: C.ink }); s += i === k ? T(x + w - 6, y + 58, full ? l : '?', { s: 20, f: full ? C.ok : C.no }) : T(x + w, y + 57, n * i, { s: 17 }); } });
  const bad = c % m.a ? m.a : c % m.b ? m.b : 0;
  return { say: full ? `두 줄이 처음 만나는 수는 ${yo(l)}.` : bad ? `${un(c)} ${bad}의 배수가 아니에요. 두 줄이 처음 만나는 수를 찾아요.` : c > l ? `${c}도 공배수예요. 더 작은 공배수가 있어요.` : `${m.a}씩, ${m.b}씩 뛰어 처음 만나는 수를 찾아요.`, svg: svg(164, s), val: String(l) };
};

/* ---------- 약분·통분 ---------- */
// 분모와 분자에 같은 수를 곱하거나 나누는 그림
function same(y, l, op, r, hide, fill) {
  const s = V(112, y, l, 36) + V(306, y, r, 36, hide ? C.no : fill || C.ok);
  return s + AR(152, 262, y - 20) + AR(152, 262, y + 20) + T(206, y - 28, op, { s: 19, f: C.b }) + T(206, y + 42, op, { s: 19, f: C.b });
}
K.red = (m, got, full) => {
  const g = gcd(m.n, m.d), p = m.n / g, q = m.d / g, c = frac(got); let s = bar(40, 8, 340, 28, m.d, m.n, C.a) + bar(40, 42, 340, 28, q, p, C.b) + same(118, `${m.n}/${m.d}`, `÷ ${g}`, full ? `${p}/${q}` : '?/?', !full);
  const eq = c && c[0] * q === c[1] * p && c[1] !== q;
  return { say: eq && !full ? `크기는 같아요. ${wa(c[0])} ${ul(c[1])} ${ro(c[1] / q)} 더 나눌 수 있어요.` : `${wa(m.n)} ${ul(m.d)} 둘 다 ${ro(g)} 나누어요.`, svg: svg(164, s), val: `${m.n / g}/${m.d / g}` };
};
K.cden = (m, got, full) => {
  const { a, b, c, d } = m, l = lcm(b, d), x = a * l / b, y = c * l / d;
  const s = V(70, 46, `${a}/${b}`, 32) + AR(104, 190, 28) + AR(104, 190, 64) + T(146, 20, `× ${l / b}`, { s: 18, f: C.b }) + T(146, 86, `× ${l / b}`, { s: 18, f: C.b }) + V(224, 46, full ? `${x}/${l}` : `?/${l}`, 32, full ? C.ok : C.ink) + bar(266, 30, 144, 32, l, x, C.a)
    + V(70, 138, `${c}/${d}`, 32) + AR(104, 190, 120) + AR(104, 190, 156) + T(146, 112, `× ${l / d}`, { s: 18, f: C.b }) + T(146, 178, `× ${l / d}`, { s: 18, f: C.b }) + V(224, 138, full ? `${y}/${l}` : `?/${l}`, 32, full ? C.ok : C.ink) + bar(266, 122, 144, 32, l, y, C.b);
  const say = got === `${a}/${l}, ${c}/${l}` ? '분모에만 곱했어요. 분자에도 같은 수를 곱해요.' : got === `${y}/${l}, ${x}/${l}` ? '두 분수의 순서가 바뀌었어요.' : `분모를 ${ro(l)} 만들어요. 분모에 곱한 수를 분자에도 곱해요.`;
  return { say, svg: svg(184, s), val: `${x}/${l}, ${y}/${l}` };
};

/* ---------- 분수의 곱셈·나눗셈 ---------- */
// 가로 b칸 세로 d줄, 가로 a칸 세로 c줄이 겹친 곳
function tiles(a, b, c, d) {
  const w = 190, h = 138, x = 24, y = 10, cw = w / b, ch = h / d; let s = B(x, y, w, h, '#fff', { r: 0 }) + B(x, y, cw * a, h, C.pa, { r: 0 }) + B(x, y, w, ch * c, 'rgba(245,137,43,.22)', { r: 0 }) + B(x, y, cw * a, ch * c, C.b, { r: 0 });
  for (let i = 1; i < b; i++) s += L(x + cw * i, y, x + cw * i, y + h, C.ink, 1.3); for (let i = 1; i < d; i++) s += L(x, y + ch * i, x + w, y + ch * i, C.ink, 1.3);
  return s + B(x, y, w, h, 'none', { r: 2, st: C.ink, sw: 2.6 });
}
K.fmul = (m, got, full) => {
  const [w, a, b] = m.x, [, c, d] = m.y, A = w * b + a, val = mx(A * c, b * d), red = gcd(A * c, b * d) > 1;
  if (d === 1 && !w) {
    const u = units(A * c, b, { max: 190, h: 30, per: Math.ceil(A * c / b) > 2 ? Math.min(3, Math.ceil(Math.ceil(A * c / b) / 2)) : undefined, col: i => Math.floor(i / A) % 2 ? C.b : C.a });
    return { say: full ? `${A} × ${c} = ${A * c}, 1/${b}짜리가 ${A * c}칸이에요.` : `${A}/${b}씩 ${c}번 칠했어요. 1/${b}짜리가 몇 칸인지 세어요.`, svg: svg(u.h + 44, u.s + V(150, u.h + 18, full ? `${A * c}/${b}` : `?/${b}`, 25) + T(206, u.h + 27, '=', { s: 24 }) + ANS(264, u.h + 18, val, full, 26)), val };
  }
  if (!w) {
    const s = tiles(a, b, c, d) + T(312, 42, `겹친 곳 ${a} × ${c}칸`, { s: 18 }) + T(312, 68, `전체 ${b} × ${d}칸`, { s: 18 }) + V(282, 114, `${a * c}/${b * d}`, 27) + (red ? T(322, 123, '=', { s: 22 }) + ANS(366, 114, val, full, 27) : '');
    return { say: full ? (red ? `${ul(`${a * c}/${b * d}`)} 약분하면 ${yo(val)}.` : `전체 ${b * d}칸 가운데 ${a * c}칸이에요.`) : g1(got, a * d, b * c) ? '곱하기에서는 분모와 분자를 바꾸지 않아요. 분모끼리, 분자끼리 곱해요.' : `분모끼리 곱하면 전체 칸, 분자끼리 곱하면 겹친 칸이에요.${red ? ' 마지막에 약분해요.' : ''}`, svg: svg(158, s), val };
  }
  const u = units(A, b, { max: 92, h: 32 }), y = u.h + 24;
  const s = u.s + V(70, y, `${w} ${a}/${b}`, 25) + T(112, y + 9, '=', { s: 22 }) + V(146, y, `${A}/${b}`, 27, C.a) + T(182, y + 9, '×', { s: 24 }) + V(214, y, d === 1 ? c : `${c}/${d}`, 27) + T(250, y + 9, '=', { s: 22 }) + V(290, y, full ? `${A * c}/${b * d}` : `?/${b * d}`, 27) + T(330, y + 9, '=', { s: 22 }) + ANS(376, y, val, full, 26);
  return { say: `대분수를 가분수로 바꾸어요. ${un(`${w} ${a}/${b}`)} 1/${b}짜리 ${A}칸이에요.`, svg: svg(y + 34, s), val };
};
const g1 = (got, n, d) => { const g = frac(got); return !!g && g[0] * d === g[1] * n; };
K.fdiv = (m, got, full) => {
  const [w, a, b] = m.x, [, c, d] = m.y, val = mx(a * d, b * c);
  if (d === 1) { // 분수 ÷ 자연수
    const s = tiles(a, b, 1, c) + T(312, 42, `전체 ${b} × ${c}칸`, { s: 18 }) + T(312, 68, `한 줄은 ${a}칸`, { s: 18 }) + V(282, 114, `${a}/${full ? b * c : '?'}`, 27) + (gcd(a, b * c) > 1 ? T(322, 123, '=', { s: 22 }) + ANS(366, 114, val, full, 27) : '');
    return { say: g1(got, a * c, b) && !full ? '나누면 더 작아져야 해요. 분자에 곱하면 커져요.' : `${ul(`${a}/${b}`)} ${c}줄로 나누면 한 줄은 전체 ${b} × ${c}칸 가운데 ${a}칸이에요.`, svg: svg(158, s), val };
  }
  const l = lcm(b, d), x = a * l / b, y = c * l / d, one = (X, yy, n, f, lab) => { let s = V(38, yy + 17, lab, 24); const k = Math.max(1, Math.ceil(n / l)), uw = Math.min(252, 300 / k - 6); if (k > 4) return s + TX(206, yy + 25, `1/${l}짜리 ${n}칸`, { s: 20 }); for (let i = 0; i < k; i++) s += bar(70 + i * (uw + 6), yy, uw, 34, l, Math.min(l, n - i * l), f); return s + (k * (uw + 6) < 270 ? T(372, yy + 24, `${n}칸`, { s: 20 }) : ''); };
  const s = one(0, 8, x, C.a, b === 1 ? a : `${a}/${b}`) + one(0, 56, y, C.b, `${c}/${d}`) + T(126, 128, `${x} ÷ ${y}`, { s: 27 }) + T(210, 128, '=', { s: 24 }) + ANS(276, 119, val, full, 28);
  const inv = g1(got, b * c, a * d) && a * d !== b * c, mul = g1(got, a * c, b * d);
  return { say: inv && !full ? '나누는 수와 나누어지는 수가 바뀌었어요. 앞의 칸 수를 뒤의 칸 수로 나누어요.' : mul && !full ? `두 분수를 그냥 곱한 값이에요. ${x}칸을 ${y}칸씩 나누어요.` : b === d ? `1/${l}짜리 ${x}칸을 ${y}칸씩 나누니 ${x} ÷ ${wa(y)} 같아요.` : `분모를 ${ro(l)} 같게 하면 ${x}칸 ÷ ${y}칸이라 ${x} ÷ ${wa(y)} 같아요.`, svg: svg(150, s), val };
};

/* ---------- 소수의 곱셈·나눗셈 ---------- */
// 숫자를 칸에 쓰고 소수점을 k칸 옮기는 그림. to: 점이 옮겨 갈 자리(오른쪽에서 센 칸)
function hop(ds, from, to, y) {
  const n = ds.length, c = Math.min(44, 360 / n), x0 = (W - n * c) / 2, px = p => x0 + (n - p) * c; let s = '';
  for (let i = 0; i < n; i++) s += B(x0 + i * c + 2, y, c - 4, 42, '#eef5fc', { r: 7 }) + T(x0 + (i + .5) * c, y + 31, ds[i], { s: 27 });
  const st = to > from ? 1 : -1; for (let p = from; p !== to; p += st) s += ARC(px(p), px(p + st), y + 46, 11, C.b);
  return s + O(px(from), y + 41, 4, C.line) + O(px(to), y + 41, 5.4, C.no);
}
K.dmul = (m, got, full) => {
  const { a, pa, b, pb } = m, dp = pa + pb, P = a * b, val = D(P, dp);
  if (/^10+$/.test(b) && !pb) {
    const z = String(b).length - 1, ds = String(a) + '0'.repeat(Math.max(0, z - pa)), s = T(W / 2, 28, `${D(a, pa)} × ${b}`, { s: 23 }) + hop(ds, pa + Math.max(0, z - pa), Math.max(0, pa - z), 44) + ANS(W / 2, 132, val, full, 27);
    return { say: `${ul(b)} 곱하면 소수점이 오른쪽으로 ${['', '한', '두', '세'][z]} 칸 가요.${z > pa ? ' 빈자리에는 0을 써요.' : ''}`, svg: svg(150, s), val };
  }
  if (pa === 1 && pb === 1 && a < 10 && b < 10) {
    const g = 15, x0 = 26, y0 = 8; let s = B(x0, y0, g * 10, g * 10, '#fff', { r: 0 }) + B(x0, y0, g * b, g * a, C.b, { r: 0 }); for (let i = 1; i < 10; i++) s += L(x0 + g * i, y0, x0 + g * i, y0 + 150, C.ink, 1) + L(x0, y0 + g * i, x0 + 150, y0 + g * i, C.ink, 1); s += B(x0, y0, 150, 150, 'none', { r: 2, st: C.ink, sw: 2.6 });
    s += T(298, 48, '작은 칸 하나는 0.01', { s: 19 }) + T(298, 82, `${a} × ${b} = ${P}칸`, { s: 21 }) + ANS(298, 120, val, full, 28);
    return { say: full ? `0.01이 ${P}개라 ${yo(val)}.` : `1을 100칸으로 나누면 한 칸이 0.01이에요. 칠한 칸이 몇 칸인지 봐요.`, svg: svg(168, s), val };
  }
  const ds = String(P).padStart(dp + 1, '0'), s = T(W / 2, 28, `${a} × ${b} = ${P}`, { s: 23 }) + hop(ds, 0, dp, 44) + ANS(W / 2, 132, val, full, 27), cnt = ['', '한', '두', '세'][dp];
  return { say: full ? `소수점을 왼쪽으로 ${cnt} 칸 옮겨 ${yo(val)}.` : pb ? `소수점 아래 자리가 모두 ${cnt} 자리예요. 자연수처럼 곱하고 점을 ${cnt} 칸 옮겨요.` : `${un(D(a, pa))} 소수 ${cnt} 자리 수예요. 자연수처럼 곱하고 점을 ${cnt} 칸 옮겨요.`, svg: svg(150, s), val };
};
K.ddiv = (m, got, full) => {
  const { a, pa, b, pb } = m, big = (y, l, r, f) => T(150, y, l, { s: 30, f, a: 'end' }) + T(188, y, '÷', { s: 28, f }) + T(226, y, r, { s: 30, f, a: 'start' });
  if (!pb) { // 소수 ÷ 자연수
    const q = a / b, val = D(q, pa), bx = (x, y, w, t, f, o) => B(x - w / 2, y, w, 44, f, { r: 10, st: C.ink }) + (o || T(x, y + 30, t, { s: 24 })), dn = x => `<path d="M${x} 58v32M${x - 7} 82l7 9l7-9" fill="none" stroke="${C.b}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + T(x + 14, 80, `÷ ${b}`, { s: 19, f: C.b, a: 'start' });
    const s = bx(72, 8, 112, D(a, pa), C.pa) + AR(134, 184, 30) + bx(298, 8, 218, `0.1이 ${a}개`, C.pa) + dn(72) + dn(298) + bx(298, 96, 218, `0.1이 ${q}개`, C.pb) + `<path d="M184 118H136M144 112l-8 6l8 6" fill="none" stroke="${C.b}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + bx(72, 96, 112, '', full ? '#d8f2de' : '#fff', ANS(72, 118, val, full, 26));
    return { say: full ? `0.1이 ${q}개라 ${yo(val)}.` : `${un(D(a, pa))} 0.1이 ${a}개예요. ${a} ÷ ${b} = ${yo(q)}. 0.1이 ${q}개면 얼마일까요?`, svg: svg(148, s), val };
  }
  const A = pa ? a / Math.pow(10, pa - 1) : a * 10, At = pa > 1 ? D(a, pa - 1) : String(A), val = pa > 1 ? D(a / b, pa - 1) : String(A / b);
  const s = big(36, D(a, pa), D(b, pb)) + `<path d="M120 48v34M114 75l6 8l6-8M246 48v34M240 75l6 8l6-8" fill="none" stroke="${C.b}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + T(88, 72, '× 10', { s: 18, f: C.b }) + T(282, 72, '× 10', { s: 18, f: C.b }) + big(112, At, b, C.a) + T(284, 112, '=', { s: 26, f: C.a }) + ANS(340, 102, val, full, 29);
  return { say: full ? `${At} ÷ ${b} = ${yo(val)}.` : `두 수에 똑같이 10을 곱해도 몫은 같아요. ${At} ÷ ${ul(b)} 해요.`, svg: svg(132, s), val };
};

/* ---------- 비와 비율 ---------- */
K.ratio = (m, got, full) => {
  const k = gcd(m.a, m.b), p = m.a / k, q = m.b / k, w = Math.min(44, 344 / Math.max(p, q)); let s = '';
  [[m.a, p, C.pa], [m.b, q, C.pb]].forEach(([v, n, f], r) => { const y = 8 + r * 54; s += T(32, y + 29, v, { s: 24, f: C.mute }); for (let i = 0; i < n; i++) s += B(62 + i * w, y, w, 42, f, { r: 0, st: C.ink }) + T(62 + (i + .5) * w, y + 28, k, { s: 20 }); });
  s += ANS(W / 2, 138, `${p} : ${q}`, full, 28);
  return { say: got === `${q} : ${p}` ? '앞의 수와 뒤의 수가 바뀌었어요. 순서를 지켜요.' : `두 수를 똑같이 ${ro(k)} 나누어요. ${k}짜리가 몇 칸씩인지 세어요.`, svg: svg(158, s), val: `${p} : ${q}` };
};
const dec10 = (a, b) => { let p = 1; while (a * Math.pow(10, p) % b) p++; return p; };
function part(a, b, la, lb) { const w = Math.max(26, 372 * a / b); return B(24, 30, 372, 40, '#eef3f8', { r: 0, st: C.ink, sw: 2.4 }) + B(24, 30, w, 40, C.a, { r: 0, st: C.ink, sw: 2.4 }) + T(Math.min(340, Math.max(74, 24 + w / 2)), 20, la, { s: 17, f: C.a }) + `<path d="M24 78v9h372v-9" fill="none" stroke="${C.mute}" stroke-width="2.4"/>` + T(W / 2, 108, lb, { s: 18, f: C.mute }); }
K.ratiod = (m, got, full) => {
  const { a, b } = m, p = dec10(a, b), N = a * Math.pow(10, p) / b, val = D(N, p), s = part(a, b, `비교하는 양 ${a}`, `기준량 ${b}`) + V(112, 146, `${a}/${b}`, 27) + T(158, 155, '=', { s: 22 }) + V(206, 146, full ? `${N}/${Math.pow(10, p)}` : `?/${Math.pow(10, p)}`, 27) + T(262, 155, '=', { s: 22 }) + ANS(316, 146, val, full, 27);
  return { say: full ? `${un(`${a}/${b}`)} ${ra(`${N}/${Math.pow(10, p)}`)} ${yo(val)}.` : `비교하는 양을 기준량으로 나누어요. 분모를 ${ro(Math.pow(10, p))} 만들면 쉬워요.`, svg: svg(176, s), val };
};
K.ratiof = (m, got, full) => {
  const { a, b } = m, val = pf(a, b), s = part(a, b, `비교하는 양 ${a}`, `기준량 ${b}`) + ANS(W / 2, 144, val, full, 29);
  return { say: g1(got, b, a) && a !== b ? '기준량과 비교하는 양이 바뀌었어요. 뒤의 수가 분모예요.' : g1(got, a, a + b) ? `두 수를 더하지 않아요. 기준량 ${i_(b)} 분모예요.` : `${a} : ${b}에서 뒤의 ${i_(b)} 기준량, 분모예요.${gcd(a, b) > 1 ? ' 그다음 약분해요.' : ''}`, svg: svg(172, s), val };
};
const KN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], kan = t => { const f = Math.floor(t + 1e-9), h = t - f > .1; return f ? KN[f] + ' 칸' + (h ? ' 반' : '') : '반 칸'; };
// 열 칸으로 나눈 막대. 한 칸 값 u, 칠한 칸 수 t(0.5칸까지)
function tenbar(u, t, top, pct) {
  const c = 38, x = 20; let s = ''; for (let i = 0; i < 10; i++) { const f = Math.max(0, Math.min(1, t - i)); s += B(x + i * c, 34, c, 44, '#fff', { r: 0 }) + (f ? B(x + i * c, 34, c * f, 44, C.a, { r: 0 }) : '') + B(x + i * c, 34, c, 44, 'none', { r: 0, st: C.ink, sw: 2 }) + T(x + (i + .5) * c, 62, D(u, 1), { s: D(u, 1).length > 3 ? 14 : 17, f: f > .5 ? '#fff' : C.ink }); }
  return s + T(Math.max(60, Math.min(360, x + c * t)), 22, top, { s: 19, f: C.a }) + T(x + 380, 100, pct, { s: 18, f: C.mute, a: 'end' });
}
K.cmpq = (m, got, full) => {
  const { std, r2 } = m, v = std * r2 / 100, s = tenbar(std, r2 / 10, full ? v : '?', `기준량 ${std}`) + T(W / 2, 132, `${std} × ${D(r2, 2)} = `, { s: 23 }).replace('</text>', `<tspan fill="${full ? C.ok : C.no}">${full ? v : '?'}</tspan></text>`);
  return { say: num(got) === std - v && v * 2 !== std && !full ? '칠하지 않은 쪽을 구했어요. 비교하는 양은 칠한 쪽이에요.' : `기준량을 열 칸으로 나누면 한 칸이 ${yo(D(std, 1))}. ${D(r2, 2)}만큼 칠했어요.`, svg: svg(146, s), val: String(D(std, 1) * r2 / 10).replace(/\.0+$/, '') };
};
K.stdq = (m, got, full) => {
  const { cmp, r2 } = m, std = cmp * 100 / r2, s = part(r2, 100, `${cmp} (비율 ${D(r2, 2)})`, '기준량 (비율 1)') + T(W / 2, 142, `${cmp} ÷ ${D(r2, 2)} = `, { s: 23 }).replace('</text>', `<tspan fill="${full ? C.ok : C.no}">${full ? std : '?'}</tspan></text>`);
  return { say: `비율이 ${D(r2, 2)}일 때 ${yo(cmp)}. 비율 1일 때가 기준량이니 ${ro(D(r2, 2))} 나누어요.`, svg: svg(156, s), val: String(Math.round(std)) };
};
function hundred(v) { const g = 15, x0 = 30, y0 = 8; let s = B(x0, y0, 150, 150, '#fff', { r: 0 }); const r = Math.floor(v / 10); if (r) s += B(x0, y0, 150, g * r, C.a, { r: 0 }); if (v % 10) s += B(x0, y0 + g * r, g * (v % 10), g, C.a, { r: 0 }); for (let i = 1; i < 10; i++) s += L(x0 + g * i, y0, x0 + g * i, y0 + 150, C.ink, 1) + L(x0, y0 + g * i, x0 + 150, y0 + g * i, C.ink, 1); return s + B(x0, y0, 150, 150, 'none', { r: 2, st: C.ink, sw: 2.6 }); }
K.pct = (m, got, full) => {
  const { a, b } = m, k = 100 / b, v = a * k, s = hundred(v) + V(246, 62, `${a}/${b}`, 29) + T(292, 71, '=', { s: 23 }) + V(340, 62, full ? `${v}/100` : '?/100', 29) + ANS(300, 126, v + '%', full, 30);
  return { say: full ? `100칸 가운데 ${v}칸이라 ${v}%예요.` : `분모를 100으로 만들면 분자가 퍼센트예요. 분모와 분자에 ${ul(k)} 곱해요.`, svg: svg(168, s), val: v + '%' };
};
K.pctd = (m, got, full) => ({ say: full ? `0.01이 ${m.p}개라 ${yo(D(m.p, 2))}.` : `1%는 100칸 가운데 한 칸, 0.01이에요. ${m.p}%는 ${m.p}칸이에요.`, svg: svg(168, hundred(m.p) + T(300, 66, `${m.p}%`, { s: 30 }) + T(300, 96, `0.01이 ${m.p}개`, { s: 19, f: C.mute }) + ANS(300, 130, D(m.p, 2), full, 30)), val: D(m.p, 2) });
K.pctp = (m, got, full) => ({ say: full ? `0.01이 ${m.v}개라 ${m.v}%예요.` : `0.01은 100칸 가운데 한 칸, 1%예요. 칠한 칸을 세어요.`, svg: svg(168, hundred(m.v) + T(300, 66, D(m.v, 2), { s: 30 }) + T(300, 96, '한 칸이 0.01', { s: 19, f: C.mute }) + ANS(300, 130, m.v + '%', full, 30)), val: m.v + '%' });
K.pctof = (m, got, full) => {
  const { b, p } = m, u = b / 10, t = p / 10, v = u * t;
  return { say: num(got) === b - v && !full && v * 2 !== b ? '칠하지 않은 쪽을 구했어요. 칠한 쪽을 더해요.' : num(got) === v * 10 && !full ? `10%인 한 칸이 ${yo(u)}. ${p}%는 ${kan(t)}이에요.` : `열 칸으로 나누면 10%인 한 칸이 ${yo(u)}. ${p}%는 ${kan(t)}이에요.`, svg: svg(150, tenbar(b, t, `${p}%`, `전체 ${b}`) + ANS(W / 2, 128, v, full, 28)), val: String(v) };
};
K.pctrev = (m, got, full) => {
  const { b, v } = m, t = v / (b / 10), p = Math.round(t * 1000) / 100;
  return { say: full ? `10%짜리가 ${kan(t)}이라 ${p}%예요.` : `기준량을 열 칸으로 나누면 10%인 한 칸이 ${yo(D(b, 1))}. ${i_(v)} 몇 칸인지 세어요.`, svg: svg(150, tenbar(b, t, v, `기준량 ${b}`) + ANS(W / 2, 128, p + '%', full, 28)), val: p + '%' };
};
K.frdec = (m, got, full) => { const p = dec10(m.n, m.d), t = Math.pow(10, p), N = m.n * t / m.d, v = D(N, p); return { say: full ? `${ra(`${N}/${t}`)} ${yo(v)}.` : `분모를 ${ro(t)} 만들어요. 분모와 분자에 ${ul(t / m.d)} 곱해요.`, svg: svg(166, bar(40, 8, 340, 28, m.d, m.n, C.a) + same(90, `${m.n}/${m.d}`, `× ${t / m.d}`, full ? `${N}/${t}` : `?/${t}`, false, C.ink) + ANS(W / 2, 150, v, full, 26)), val: v }; };
K.decfr = (m, got, full) => {
  const t = Math.pow(10, m.p), g = gcd(m.v, t), val = mx(m.v, t), s = T(W / 2, 30, D(m.v, m.p), { s: 27 }) + (g > 1 ? same(92, `${m.v}/${t}`, `÷ ${g}`, full ? `${m.v / g}/${t / g}` : '?/?', !full) : V(W / 2, 90, full ? val : `?/${t}`, 38, full ? C.ok : C.no)) + (full && g > 1 && m.v > t ? V(376, 92, val, 28, C.ok) : '');
  return { say: `소수 ${['', '한', '두', '세'][m.p]} 자리 수는 분모가 ${yo(t)}. ${g > 1 ? `분모와 분자를 ${ro(g)} 나누어 약분해요.` : '더 약분할 수 없어요.'}`, svg: svg(148, s), val };
};

/* ---------- 비례식·비례배분 ---------- */
const four = (v, f) => [[60, v[0]], [150, v[1]], [270, v[2]], [360, v[3]]].map(([x, t], i) => T(x, 84, t, { s: 32, f: f && f[i] })).join('') + T(105, 82, ':', { s: 28 }) + T(210, 82, '=', { s: 28 }) + T(315, 82, ':', { s: 28 });
K.prop1 = (m, got, full) => { const k = m.c / m.a, v = m.b * k; return { say: `앞의 수에 ${ul(k)} 곱했으니 뒤의 수에도 ${ul(k)} 곱해요.`, svg: svg(150, four([m.a, m.b, m.c, full ? v : '□'], [, , , full ? C.ok : C.no]) + ARC(60, 270, 54, -20, C.a) + T(165, 22, `× ${k}`, { s: 20, f: C.a }) + ARC(150, 360, 96, 20, C.b) + T(255, 138, `× ${k}`, { s: 20, f: C.b })), val: String(v) }; };
K.prop2 = (m, got, full) => {
  const { v, h } = m, left = h < 2, kn = left ? [v[2], v[3]] : [v[0], v[1]], g = gcd(kn[0], kn[1]), p = kn[0] / g, q = kn[1] / g, o = left ? [v[0], v[1]] : [v[2], v[3]], i = h % 2, k = i ? o[0] / p : o[1] / q, val = (i ? q : p) * k, sh = o.map((x, n) => n === i ? (full ? val : '□') : x);
  const box = (x, t, f, st) => B(x, 30, 112, 52, f, { r: 10, st: st || C.ink }) + T(x + 56, 66, t, { s: 25 });
  if (k === 1) return { say: `${kn[0]} : ${ul(kn[1])} ${ro(g)} 나누면 ${p} : ${yo(q)}. □가 있는 쪽과 같은 비예요.`, svg: svg(96, box(60, `${kn[0]} : ${kn[1]}`, C.pa) + AR(180, 244, 56) + T(212, 24, `÷ ${g}`, { s: 18, f: C.b }) + box(250, `${sh[0]} : ${sh[1]}`, full ? '#d8f2de' : C.pb)), val: String(val) };
  const s = (g > 1 ? box(8, `${kn[0]} : ${kn[1]}`, C.pa) + AR(124, 150, 56) + T(137, 24, `÷ ${g}`, { s: 18, f: C.b }) : '') + box(g > 1 ? 154 : 60, `${p} : ${q}`, C.hot) + AR(g > 1 ? 270 : 180, g > 1 ? 296 : 244, 56) + T(g > 1 ? 283 : 212, 24, `× ${k}`, { s: 18, f: C.b }) + box(g > 1 ? 300 : 250, `${sh[0]} : ${sh[1]}`, full ? '#d8f2de' : C.pb);
  return { say: `${g > 1 ? `${kn[0]} : ${ul(kn[1])} 간단히 하면 ${p} : ${yo(q)}. ` : ''}□가 있는 쪽은 ${p} : ${q}에 ${ul(k)} 곱한 비예요.`, svg: svg(96, s), val: String(val) };
};
K.propx = (m, got, full) => {
  const { a, b, c, d, out } = m, x = out ? a : b, y = out ? d : c, v = x * y, hi = out ? C.a : C.line, lo = out ? C.line : C.b;
  return { say: out ? `바깥쪽에 있는 ${wa(a)} ${i_(d)} 외항이에요. 두 수를 곱해요.` : `안쪽에 있는 ${wa(b)} ${i_(c)} 내항이에요. 두 수를 곱해요.`, svg: svg(150, four([a, b, c, d], [out ? C.a : C.line, out ? C.line : C.b, out ? C.line : C.b, out ? C.a : C.line]) + ARC(60, 360, 54, -22, hi) + T(210, 24, '외항', { s: 19, f: hi }) + ARC(150, 270, 94, 12, lo) + T(210, 128, '내항', { s: 19, f: lo }) + `<text x="345" y="134" font-size="20" font-weight="800" text-anchor="middle" fill="${C.ink}">${x} × ${y} = <tspan fill="${full ? C.ok : C.no}">${full ? v : '?'}</tspan></text>`), val: String(v) };
};
K.pror = (m, got, full) => {
  const { N, a, b, big } = m, n = a + b, k = N / n, w = Math.min(56, 400 / n), x0 = (W - w * n) / 2, hi = Math.max(a, b), lo = Math.min(a, b), v = (big ? hi : lo) * k, g = num(got); let s = '';
  for (let i = 0; i < n; i++) s += B(x0 + i * w, 30, w, 50, i < a ? C.pa : C.pb, { r: 0, st: C.ink }) + T(x0 + (i + .5) * w, 62, k, { s: 21 });
  const br = (x1, x2, t, f) => `<path d="M${r1(x1 + 3)} 88v9H${r1(x2 - 3)}v-9" fill="none" stroke="${f}" stroke-width="2.6"/>` + T((x1 + x2) / 2, 118, t, { s: 19, f }); s += T(W / 2, 20, `${N}개`, { s: 18, f: C.mute }) + br(x0, x0 + a * w, `${a}묶음`, C.a) + br(x0 + a * w, x0 + n * w, `${b}묶음`, C.b) + ANS(W / 2, 144, v + '개', full, 27);
  return { say: full ? `한 묶음이 ${k}개씩이라 ${big ? hi : lo}묶음은 ${v}개예요.` : g === N - v && a !== b ? `${big ? '더 적은' : '더 많은'} 쪽을 구했어요. ${big ? hi : lo}묶음 쪽을 봐요.` : g === N / 2 ? `똑같이 반으로 나누었어요. ${a} : ${un(b)} 한쪽이 ${a}묶음, 다른 쪽이 ${b}묶음이에요.` : `${a} + ${b} = ${n}, 모두 ${n}묶음으로 나누면 한 묶음이 ${k}개예요.`, svg: svg(164, s), val: String(v) };
};

/* ---------- 밖에서 쓰는 것 ---------- */
function WHY(p, got, full) { const f = K[p.m.t]; if (!f) throw new Error('why ' + p.m.t); const r = f(p.m, got == null ? null : String(got), !!full, p); r.say = r.say.replace(/ +/g, ' ').trim(); return r; }
WHY.kinds = Object.keys(K); WHY.tail = tail;
root.WHY = WHY;
if (typeof module !== 'undefined') module.exports = WHY;
})(typeof window !== 'undefined' ? window : globalThis);
