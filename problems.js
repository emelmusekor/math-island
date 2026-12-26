/* 숫자 섬 탐험대 - 문제 생성기 (학년별) */
(function (root) {
'use strict';
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const lcm = (a, b) => a / gcd(a, b) * b;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cm = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// 정수 n 을 10^p 로 나눈 소수 문자열(끝의 0 제거)
const D = (n, p) => { let s = String(Math.abs(n)); while (s.length <= p) s = '0' + s; const i = s.slice(0, s.length - p); const f = s.slice(s.length - p).replace(/0+$/, ''); return (n < 0 ? '-' : '') + i + (f ? '.' + f : ''); };
// 기약 대분수 문자열
const mx = (n, d) => { const g = gcd(n, d); n /= g; d /= g; const w = Math.floor(n / d), r = n - w * d; if (r === 0) return String(w); return (w ? w + ' ' : '') + r + '/' + d; };
// 기약 분수(가분수 허용)
const pf = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; };
const MS = (w, n, d) => `${w} ${n}/${d}`;
const QR = (q, r, b) => (r >= 1 && r < b && q >= 0) ? `${q} … ${r}` : null;

function numNear(ans) {
  const m = /^(\d+)(?:\.(\d+))?$/.exec(ans); if (!m) return [];
  const p = m[2] ? m[2].length : 0; const n = parseInt(m[1] + (m[2] || ''), 10);
  const out = []; for (const k of [1, -1, 2, -2, 10, -10, 5, -5, 20, -20, 100, -100, 3, -3]) if (n + k >= 0) out.push(D(n + k, p));
  return out;
}
function mk(q, ans, dis, m) {
  ans = String(ans); const seen = new Set([ans]); const out = [];
  const add = a => { for (const d of a) { if (d == null) continue; const s = String(d); if (s && s !== 'NaN' && !/-/.test(s) && !seen.has(s)) { seen.add(s); out.push(s); if (out.length >= 3) return true; } } return false; };
  if (!add(shuffle(dis || []))) add(shuffle(numNear(ans)));
  if (out.length < 3) return null;
  return { q, a: ans, c: shuffle([ans].concat(out)), m };
}
const near = (n, ks) => ks.map(k => n + k).filter(v => v >= 0);

/* ---------- 3학년 ---------- */
const T = {};
T.add3 = lv => { const lo = [100, 150, 300][lv - 1], hi = [500, 899, 999][lv - 1]; const a = R(lo, hi), b = R(lo, hi), s = a + b; return mk(`${a} + ${b} = ?`, s, near(s, [10, -10, 100, -100, 1, -1]), { t: 'expr', e: `${a}+${b}` }); };
T.sub3 = lv => { const a = R([300, 400, 500][lv - 1], 999), b = R(100, a - [50, 80, 100][lv - 1]), s = a - b; return mk(`${a} − ${b} = ?`, s, near(s, [10, -10, 100, -100, 1, -1]), { t: 'expr', e: `${a}-${b}` }); };
T.mul3 = lv => {
  let a, b;
  if (lv === 1) { a = R(2, 9); b = R(2, 9); } else if (lv === 2) { a = R(11, 49); b = R(2, 9); } else { a = R(12, 39); b = R(11, 29); }
  const p = a * b; return mk(`${a} × ${b} = ?`, p, near(p, [a, -a, b, -b, 10, -10, 1, -1]), { t: 'expr', e: `${a}*${b}` });
};
T.div3 = lv => {
  if (lv === 1) { const b = R(2, 9), q = R(2, 9), a = b * q; return mk(`${a} ÷ ${b} = ?`, q, near(q, [1, -1, 2, -2, 10]), { t: 'expr', e: `${a}/${b}` }); }
  if (lv === 2) { const b = R(2, 9), q = R(Math.ceil(20 / b), Math.floor(99 / b)), a = b * q; return mk(`${a} ÷ ${b} = ?`, q, near(q, [1, -1, 2, -2, 10, -10]), { t: 'expr', e: `${a}/${b}` }); }
  const b = R(3, 9), q = R(Math.ceil(20 / b), Math.floor(90 / b)), r = R(1, b - 1), a = b * q + r; if (a > 99) return null;
  return mk(`몫과 나머지는?
${a} ÷ ${b}`, `${q} … ${r}`, [QR(q, r + 1, b), QR(q, r - 1, b), QR(q + 1, r, b), QR(q - 1, r, b), QR(q, b - r, b), QR(r, q, b)], { t: 'divr', a, b, q, r });
};
T.fcmp3 = lv => {
  let items;
  if (lv === 1) { const ds = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 4); items = ds.map(d => [1, d]); }
  else { const d = R(6, 12); items = shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 4).map(n => [n, d]); }
  const val = x => x[0] / x[1];
  const sorted = items.slice().sort((x, y) => val(y) - val(x));
  let ask = 'max', ans = sorted[0], qq = '가장 큰 분수는?';
  if (R(0, 1)) { ask = 'min'; ans = sorted[3]; qq = '가장 작은 분수는?'; }
  if (lv === 3 && R(0, 1)) { ask = 'second'; ans = sorted[1]; qq = '두 번째로 큰 분수는?'; }
  const f = x => `${x[0]}/${x[1]}`;
  return mk(qq, f(ans), items.filter(x => x !== ans).map(f), { t: 'fcmp', items, ask });
};
T.fof3 = lv => {
  const d = pick(lv === 1 ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, 8]), n = lv === 1 ? 1 : R(1, d - 1), tot = d * R(2, lv === 3 ? 9 : 6), a = n * tot / d;
  return mk(`사탕 ${tot}개의 ${n}/${d} 만큼은 몇 개?`, a, [tot / d + (n > 1 ? 0 : 1), tot - a, a + n, a + 2, tot / d * (n + 1)].filter(v => v >= 0), { t: 'fof', tot, n, d });
};
T.dec3 = lv => {
  if (lv === 1) { const k = R(11, 49); if (k % 10 === 0) return null; return mk(`0.1이 ${k}개이면?`, D(k, 1), [D(k, 2), D(k * 10, 1), D(k + 1, 1), D(k - 1, 1), D(k + 10, 1)], { t: 'dec01', k }); }
  if (lv === 2) { const k = R(11, 99); if (k % 10 === 0) return null; return mk(`${D(k, 1)}${/[013678]$/.test(D(k, 1)) ? '은' : '는'} 0.1이 몇 개?`, k, near(k, [10, -10, 1, -1, 9]), { t: 'dec01r', k }); }
  const s = shuffle(Array.from({ length: 80 }, (_, i) => i + 11).filter(v => v % 10)).slice(0, 4); const ask = R(0, 1) ? 'max' : 'min';
  const ans = ask === 'max' ? Math.max(...s) : Math.min(...s);
  return mk(ask === 'max' ? '가장 큰 소수는?' : '가장 작은 소수는?', D(ans, 1), s.filter(v => v !== ans).map(v => D(v, 1)), { t: 'dcmp', s, p: 1, ask });
};

/* ---------- 4학년 ---------- */
T.big4 = lv => {
  const len = 6 + lv; let dg; do { dg = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len); } while (dg[0] === 0);
  const idx = R(1, len - 1); if (dg[idx] === 0) return null; const n = parseInt(dg.join(''), 10), pw = len - 1 - idx, d = dg[idx], v = d * Math.pow(10, pw);
  return mk(`${cm(n)}에서 숫자 ${d}의 값은?`, cm(v), [cm(v * 10), cm(v / 10 >= 1 ? v / 10 : v * 100), cm(v * 100), cm(Math.max(d, 1) * Math.pow(10, Math.max(pw - 2, 0))) ], { t: 'place', n, d, pw });
};
T.bigadd4 = lv => {
  if (lv === 1 && R(0, 2) === 0) { const a = R(11, 999) * 10000; return mk(`${cm(a)}의 10배는?`, cm(a * 10), [cm(a * 100), cm(a / 10), cm(a * 1000), cm(a + 10)], { t: 'x10', a }); }
  const u = lv === 1 ? 10000 : 100000, a = R(100, 999) * u * (lv === 3 ? 10 : 1), b = R(1, 9) * u; const s = a + b;
  return mk(`${cm(a)} 보다 ${cm(b)} 큰 수는?`, cm(s), [cm(a + b * 10), cm(a + b / 10), cm(a - b), cm(s + u), cm(s - u)], { t: 'expr', e: `${a}+${b}` });
};
T.bigcmp4 = lv => {
  const len = 6 + lv; const base = String(R(1, 9)) + Array.from({ length: len - 1 }, () => R(0, 9)).join('');
  const set = new Set([base]); let guard = 0;
  while (set.size < 4 && guard++ < 50) { const k = R(1, 3); const arr = base.split(''); arr[k] = String((+arr[k] + R(1, 9)) % 10); set.add(arr.join('')); }
  if (set.size < 4) return null; const s = [...set].map(Number); const ask = R(0, 1) ? 'max' : 'min';
  const ans = ask === 'max' ? Math.max(...s) : Math.min(...s);
  return mk(ask === 'max' ? '가장 큰 수는?' : '가장 작은 수는?', cm(ans), s.filter(v => v !== ans).map(cm), { t: 'ncmp', s, ask });
};
T.mul4 = lv => {
  const a = lv === 1 ? R(101, 399) : lv === 2 ? R(200, 699) : R(300, 999), b = lv === 1 ? R(11, 30) : lv === 2 ? R(21, 59) : R(31, 99), p = a * b;
  return mk(`${a} × ${b} = ?`, cm(p), [cm(p + 10 * b), cm(p - 10 * b), cm(p + 100), cm(p - 100), cm(p + a), cm(p - a), cm(p + 1000)], { t: 'expr', e: `${a}*${b}` });
};
T.div4 = lv => {
  if (lv === 1) { const b = R(11, 30), q = R(3, 9), a = b * q; return mk(`${a} ÷ ${b} = ?`, q, near(q, [1, -1, 2, -2, 10]), { t: 'expr', e: `${a}/${b}` }); }
  if (lv === 2) { const b = R(11, 49), q = R(2, 15), r = R(1, b - 1), a = b * q + r; return mk(`몫과 나머지는?
${a} ÷ ${b}`, `${q} … ${r}`, [QR(q, r + 1, b), QR(q, r - 1, b), QR(q + 1, r, b), QR(q - 1, r, b), QR(q, b - r, b), QR(q + 10, r, b)], { t: 'divr', a, b, q, r }); }
  const b = R(12, 40), q = R(10, Math.floor(999 / b)), a = b * q; return mk(`${a} ÷ ${b} = ?`, q, near(q, [1, -1, 10, -10, 2, -2]), { t: 'expr', e: `${a}/${b}` });
};
T.divchk4 = lv => {
  const b = R(11, 60), q = R(2, 20), r = R(1, b - 1), a = b * q + r;
  return mk(`나누는 수 ${b}, 몫 ${q}, 나머지 ${r}일 때 나누어지는 수는?`, a, [b * q, b * q - r, b + q + r, a + 10, a - 10, b * q + r + b].filter(v => v !== a), { t: 'divchk', b, q, r });
};
const MSs = (w, n, d) => (n < 1 || n >= d || w < 0) ? null : (w ? `${w} ${n}/${d}` : `${n}/${d}`);
T.fadd4 = lv => {
  const d = R(5, 13);
  if (lv === 1) {
    if (R(0, 1)) { const a = R(1, d - 2), b = R(1, d - 1 - a), n = a + b; if (gcd(n, d) !== 1) return null; return mk(`${a}/${d} + ${b}/${d} = ?`, `${n}/${d}`, [`${n}/${2 * d}`, MSs(0, n + 1, d), MSs(0, n - 1, d), a * b < d ? `${a * b}/${d}` : null, MSs(0, n + 2, d), MSs(0, n - 2, d), `${n}/${d + 1}`], { t: 'fr', op: '+', x: [0, a, d], y: [0, b, d] }); }
    const a = R(2, d - 1), b = R(1, a - 1), n = a - b; if (gcd(n, d) !== 1) return null;
    return mk(`${a}/${d} − ${b}/${d} = ?`, `${n}/${d}`, [MSs(0, n + 1, d), MSs(0, n + 2, d), `${a + b}/${d}`, `${n}/${d + 1}`, MSs(0, n - 1, d)], { t: 'fr', op: '-', x: [0, a, d], y: [0, b, d] });
  }
  if (lv === 2) {
    if (R(0, 2) === 0) { const a = R(1, d - 1), n = d - a; if (gcd(n, d) !== 1) return null; return mk(`1 − ${a}/${d} = ?`, `${n}/${d}`, [`${a}/${d}`, MSs(0, n + 1, d), MSs(0, n - 1, d), `${n}/${d + 1}`], { t: 'fr', op: '-', x: [1, 0, d], y: [0, a, d] }); }
    const a = R(2, d - 1), b = R(d - a + 1, d - 1), r = a + b - d; if (r < 1 || gcd(r, d) !== 1) return null;
    return mk(`${a}/${d} + ${b}/${d} = ?`, MS(1, r, d), [MSs(1, r + 1, d), MSs(1, r - 1, d), `${a + b}/${2 * d}`, MSs(2, r, d), MSs(1, d - r, d)], { t: 'fr', op: '+', x: [0, a, d], y: [0, b, d] });
  }
  const w1 = R(2, 5), w2 = R(1, 4), n1 = R(1, d - 1), n2 = R(1, d - 1), A = w1 * d + n1, B = w2 * d + n2;
  if (R(0, 1)) { const S = A + B, w = Math.floor(S / d), r = S % d; if (r && gcd(r, d) !== 1) return null; const ans = r ? MS(w, r, d) : String(w);
    const sm = n1 + n2 >= d ? n1 + n2 - d : n1 + n2;
    return mk(`${MS(w1, n1, d)} + ${MS(w2, n2, d)} = ?`, ans, [r ? MSs(w + 1, r, d) : String(w + 1), r ? MSs(w, r + 1, d) : MSs(w - 1, d - 1, d), MSs(w1 + w2, sm, d), r ? MSs(w - 1, r, d) : String(w - 1), r ? MSs(w, r - 1, d) : null], { t: 'fr', op: '+', x: [w1, n1, d], y: [w2, n2, d] }); }
  if (A <= B) return null; const S = A - B, w = Math.floor(S / d), r = S % d; if (r && gcd(r, d) !== 1) return null; const ans = r ? (w ? MS(w, r, d) : `${r}/${d}`) : String(w);
  return mk(`${MS(w1, n1, d)} − ${MS(w2, n2, d)} = ?`, ans, [r ? MSs(w + 1, r, d) : String(w + 1), r ? MSs(w, d - r, d) : String(w + 2), MSs(w1 - w2, Math.abs(n1 - n2), d), r ? MSs(w - 1, r, d) : String(Math.max(w - 1, 0)), r ? MSs(w, r + 1, d) : null], { t: 'fr', op: '-', x: [w1, n1, d], y: [w2, n2, d] });
};
T.fconv4 = lv => {
  const d = R(3, 9), w = R(1, 6), r = R(1, d - 1); if (gcd(r, d) !== 1) return null; const n = w * d + r;
  if (R(0, 1)) return mk(`대분수로 나타내면?\n${n}/${d}`, MS(w, r, d), [r + 1 < d ? MS(w, r + 1, d) : null, MS(w + 1, r, d), MS(w, d - r, d), r > 1 ? MS(w, r - 1, d) : null, w > 1 ? MS(w - 1, r, d) : null], { t: 'conv', n, d, w, r });
  return mk(`가분수로 나타내면?\n${MS(w, r, d)}`, `${n}/${d}`, [`${w + r}/${d}`, `${w * d - r}/${d}`, `${n + 1}/${d}`, `${n - 1}/${d}`, w * r > d ? `${w * r}/${d}` : null].filter(s => s && s !== `${d}/${d}`), { t: 'conv', n, d, w, r });
};
T.dadd4 = lv => {
  if (lv === 1) { const a = R(11, 99), b = R(11, 99), add = R(0, 1); if (add) return mk(`${D(a, 1)} + ${D(b, 1)} = ?`, D(a + b, 1), [D(a + b + 1, 1), D(a + b - 1, 1), D(a + b + 10, 1), D(a + b - 10, 1), D(a + b, 2)], { t: 'dec', op: '+', a, pa: 1, b, pb: 1 });
    if (a <= b) return null; return mk(`${D(a, 1)} − ${D(b, 1)} = ?`, D(a - b, 1), [D(a - b + 1, 1), D(a - b - 1, 1), D(a - b + 10, 1), D(a + b, 1), D(a - b, 2)], { t: 'dec', op: '-', a, pa: 1, b, pb: 1 }); }
  if (lv === 2) { const a = R(101, 999), b = R(101, 999), add = R(0, 1);
    if (add) return mk(`${D(a, 2)} + ${D(b, 2)} = ?`, D(a + b, 2), [D(a + b + 1, 2), D(a + b - 1, 2), D(a + b + 10, 2), D(a + b - 10, 2), D(a + b + 100, 2)], { t: 'dec', op: '+', a, pa: 2, b, pb: 2 });
    if (a <= b) return null; return mk(`${D(a, 2)} − ${D(b, 2)} = ?`, D(a - b, 2), [D(a - b + 1, 2), D(a - b - 1, 2), D(a - b + 10, 2), D(a + b, 2), D(a - b + 100, 2)], { t: 'dec', op: '-', a, pa: 2, b, pb: 2 }); }
  const a = R(11, 99), b = R(101, 599), add = R(0, 1), A = a * 10;
  if (add) return mk(`${D(a, 1)} + ${D(b, 2)} = ?`, D(A + b, 2), [D(A + b + 1, 2), D(A + b - 1, 2), D(A + b + 10, 2), D(a + b, 2), D(A + b - 10, 2)], { t: 'dec', op: '+', a, pa: 1, b, pb: 2 });
  if (A <= b) return null; return mk(`${D(a, 1)} − ${D(b, 2)} = ?`, D(A - b, 2), [D(A - b + 1, 2), D(A - b - 1, 2), D(A - b + 10, 2), D(Math.abs(a - b), 2), D(A + b, 2)], { t: 'dec', op: '-', a, pa: 1, b, pb: 2 });
};
T.dcmp4 = lv => {
  const base = R(120, 900); const s = shuffle(Array.from({ length: 41 }, (_, i) => base + i)).slice(0, 4); const ask = R(0, 1) ? 'max' : 'min';
  const ans = ask === 'max' ? Math.max(...s) : Math.min(...s);
  return mk(ask === 'max' ? '가장 큰 수는?' : '가장 작은 수는?', D(ans, 2), s.filter(v => v !== ans).map(v => D(v, 2)), { t: 'dcmp', s, p: 2, ask });
};

/* ---------- 5학년 ---------- */
const evalE = s => Function('"use strict";return (' + s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-') + ')')();
function naiveLR(s) { // 괄호 없는 식의 왼쪽부터 계산 값
  const tk = s.split(' '); let v = +tk[0]; for (let i = 1; i < tk.length; i += 2) { const o = tk[i], n = +tk[i + 1]; v = o === '+' ? v + n : o === '−' ? v - n : o === '×' ? v * n : v / n; } return v;
}
T.mix5 = lv => {
  const a = R(2, 30), b = R(2, 9), c = R(2, 9), d = R(2, 9), x = R(2, 12);
  const L1 = [
    () => `${a} + ${b} × ${c}`, () => `${R(2, 9) * b} × ${c} − ${R(1, 9)}`.replace(/^(\d+) × (\d+) − (\d+)$/, (m, p, q, r) => `${p} × ${q} − ${r}`),
    () => `${b * c + R(1, 40)} − ${b} × ${c}`, () => `${a} + ${x * c} ÷ ${c}`, () => `${x * c} ÷ ${c} + ${b} × ${d}`, () => `${a + 30} − ${x * c} ÷ ${c}`];
  const L2 = [
    () => `(${a} + ${b}) × ${c}`, () => `${d} × (${b + R(2, 15)} − ${b})`, () => `${a} + ${b} × ${c} − ${R(1, 9)}`, () => `${x * c} ÷ ${c} + ${a} × ${d}`,
    () => `(${a + b} − ${b}) × ${c} + ${d}`, () => `${a} × ${b} − ${x * d} ÷ ${d}`, () => `(${a} + ${x * c} ÷ ${c}) × ${d}`];
  const L3 = [
    () => `${d * R(1, 5)} × (${b} + ${c}) ÷ ${d}`, () => `(${a + 20} − ${b}) × ${c} + ${x * d} ÷ ${d}`, () => `${a} + (${b} + ${c}) × ${d} − ${R(1, 9)}`,
    () => `${x * d} ÷ ${d} × (${a} + ${b})`, () => `(${a} + ${b}) × (${c} − ${R(1, c - 1)}) + ${d}`, () => `${a * 3} − (${b} + ${c}) × ${d} ÷ ${d}`, () => `${x * d} ÷ (${R(1, 3)} + ${R(1, 2)}) `];
  for (let t = 0; t < 40; t++) {
    const e = pick([L1, L2, L3][lv - 1])().trim(); let v; try { v = evalE(e); } catch (er) { continue; }
    if (!Number.isInteger(v) || v < 0 || /÷ \(/.test(e)) continue; // 괄호 나눗셈은 사용하지 않음
    const dis = near(v, [1, -1, 10, -10, 2, -2, 5]); if (!/\(/.test(e)) { const nl = naiveLR(e); if (Number.isInteger(nl) && nl >= 0 && nl !== v) dis.unshift(nl); }
    return mk(`${e} = ?`, v, dis, { t: 'expr', e: e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-') });
  }
  return null;
};
const divisors = n => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };
T.dvs5 = lv => {
  if (lv === 1) { const n = R(12, 48), dv = divisors(n); if (dv.length < 6) return null; let nd; let g = 0; do { nd = R(3, n - 1); } while (n % nd === 0 && g++ < 30); if (n % nd === 0) return null;
    return mk(`${n}의 약수가 아닌 것은?`, nd, shuffle(dv.filter(v => v > 1 && v < n)).slice(0, 3), { t: 'notdiv', n, nd }); }
  if (lv === 2) { const n = R(12, 60), k = divisors(n).length; return mk(`${n}의 약수는 모두 몇 개?`, k, near(k, [1, -1, 2, -2, 3]).filter(v => v > 1), { t: 'ndiv', n }); }
  const n = R(6, 40), s = divisors(n).reduce((x, y) => x + y, 0); return mk(`${n}의 약수를 모두 더하면?`, s, [s - n, s - 1, s + 1, s + n, s - 2].filter(v => v > 0), { t: 'sumdiv', n });
};
T.mlt5 = lv => {
  if (lv === 1) { const a = R(3, 9), ks = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3), k = R(2, 12), off = pick([-2, -1, 1, 2]); const bad = k * a + off; if (bad % a === 0 || bad < 2) return null;
    return mk(`${a}의 배수가 아닌 것은?`, bad, ks.map(v => v * a), { t: 'notmul', a, bad }); }
  if (lv === 2) { const a = R(4, 12), x = R(20, 90), v = (Math.floor(x / a) + 1) * a; return mk(`${a}의 배수 중 ${x}보다 큰 가장 작은 수는?`, v, [v - a, v + a, x + 1, v - 1, v + 1], { t: 'nextmul', a, x }); }
  const a = R(3, 15), k = Math.floor(99 / a) - Math.floor(9 / a); return mk(`${a}의 배수 중 두 자리 수는 모두 몇 개?`, k, near(k, [1, -1, 2, -2, 3]).filter(v => v > 0), { t: 'cntmul', a });
};
T.gl5 = lv => {
  const pairs = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 4], [5, 6], [3, 7], [2, 7], [4, 7]]; const [m, n] = pick(pairs); const sw = R(0, 1); const g = R(2, lv === 1 ? 6 : 9);
  const a = g * (sw ? n : m), b = g * (sw ? m : n); const G = g, L = g * m * n;
  const kind = lv === 1 ? 'g' : lv === 2 ? 'l' : pick(['g', 'l']);
  if (kind === 'g') return mk(`${a}, ${b}의 최대공약수는?`, G, [L, G * 2, a * b, G + 1, Math.max(G - 1, 1)].filter(v => v !== G), { t: 'gcd', a, b });
  return mk(`${a}, ${b}의 최소공배수는?`, L, [G, a * b === L ? L + G : a * b, L + G, L - G, L * 2].filter(v => v > 0), { t: 'lcm', a, b });
};
T.red5 = lv => {
  const q = R(2, lv === 1 ? 8 : 12), p = R(1, q - 1); if (gcd(p, q) !== 1) return null; const k = R(2, lv === 1 ? 4 : lv === 2 ? 8 : 12), n = p * k, d = q * k;
  const dis = [p + 1 < q ? `${p + 1}/${q}` : `${p}/${q + 2}`, `${p}/${q + 1}`, p > 1 ? `${p - 1}/${q}` : `${p + 1}/${q + 2}`]; for (const j of divisors(k)) if (j > 1 && j < k) dis.unshift(`${p * j}/${q * j}`);
  if (q * k > 99) return null;
  return mk(`${n}/${d}의 기약분수는?`, `${p}/${q}`, dis.filter(s => s !== `${p}/${q}`), { t: 'red', n, d });
};
T.cden5 = lv => {
  const b = R(2, 9), d = R(2, 9); if (b === d || gcd(b, d) === 1 && b * d > 40) return null; const a = R(1, b - 1), c = R(1, d - 1); const L = lcm(b, d);
  if (L === b || L === d) return null; const x = a * L / b, y = c * L / d;
  return mk(`최소공배수로 통분하면?\n${a}/${b}, ${c}/${d}`, `${x}/${L}, ${y}/${L}`, [`${a}/${L}, ${c}/${L}`, `${y}/${L}, ${x}/${L}`, `${x + 1}/${L}, ${y}/${L}`, `${x}/${L}, ${y + 1}/${L}`, `${a * d}/${L}, ${c * b}/${L}`], { t: 'cden', a, b, c, d });
};
T.fcmp5 = lv => {
  const items = []; let g = 0; while (items.length < 4 && g++ < 200) { const d = R(2, 12), n = R(1, d - 1); if (items.every(x => x[0] * d !== n * x[1] && `${x[0]}/${x[1]}` !== `${n}/${d}`)) items.push([n, d]); }
  if (items.length < 4) return null; const val = x => x[0] / x[1]; const srt = items.slice().sort((x, y) => val(y) - val(x));
  const ask = R(0, 1) ? 'max' : 'min'; const ans = ask === 'max' ? srt[0] : srt[3]; const f = x => `${x[0]}/${x[1]}`;
  return mk(ask === 'max' ? '가장 큰 분수는?' : '가장 작은 분수는?', f(ans), items.filter(x => x !== ans).map(f), { t: 'fcmp', items, ask });
};
T.fadd5 = lv => {
  let b, d, a, c, w1 = 0, w2 = 0, op = '+';
  if (lv === 1) { b = R(2, 6); d = b * R(2, 3); if (R(0, 1)) [b, d] = [d, b]; a = R(1, b - 1); c = R(1, d - 1); op = R(0, 1) ? '+' : '-'; }
  else { b = R(2, 9); d = R(2, 9); if (b === d) return null; a = R(1, b - 1); c = R(1, d - 1); op = R(0, 1) ? '+' : '-'; if (lv === 3) { w1 = R(1, 4); w2 = R(1, 3); } }
  const A = w1 * b + a, C = w2 * d + c; const N1 = A * d, N2 = C * b, den = b * d;
  let num; if (op === '+') num = N1 + N2; else { num = N1 - N2; if (num <= 0) return null; }
  const ans = mx(num, den); const s1 = w1 ? MS(w1, a, b) : `${a}/${b}`, s2 = w2 ? MS(w2, c, d) : `${c}/${d}`;
  const wrong = op === '+' ? mx(A + C, b + d) : mx(Math.max(A - C, 1), b + d);
  return mk(`${s1} ${op === '+' ? '+' : '−'} ${s2} = ?`, ans, [wrong, mx(num + den / gcd(num, den) * 0 + 1, den), mx(Math.max(num - 1, 1), den), mx(num + den, den), mx(num, den + 1)], { t: 'fr', op, x: [w1, a, b], y: [w2, c, d] });
};
T.fmul5 = lv => {
  if (lv === 1) { const b = R(2, 9), a = R(1, b - 1), n = R(2, 9); if (gcd(a, b) !== 1) return null; return mk(`${a}/${b} × ${n} = ?`, mx(a * n, b), [mx(a, b * n), mx(a * n + 1, b), mx(a * n, b + 1), mx(a + n, b), mx(a * n, b * 2)], { t: 'fmul', x: [0, a, b], y: [0, n, 1] }); }
  if (lv === 2) { const b = R(2, 9), d = R(2, 9), a = R(1, b - 1), c = R(1, d - 1); return mk(`${a}/${b} × ${c}/${d} = ?`, mx(a * c, b * d), [mx(a + c, b * d), mx(a * c, b + d), mx(a * d, b * c), mx(a * c + 1, b * d), mx(a * c, b * d + 1)], { t: 'fmul', x: [0, a, b], y: [0, c, d] }); }
  const w = R(1, 3), b = R(2, 6), a = R(1, b - 1), d = R(2, 9), c = R(1, d - 1), A = w * b + a; if (R(0, 1)) { const n = R(2, 8);
    return mk(`${MS(w, a, b)} × ${n} = ?`, mx(A * n, b), [mx(w * n + a, b), mx(A * n + 1, b), mx(A * n, b + 1), mx(A + n, b), mx(w * n + a * n + 1, b)], { t: 'fmul', x: [w, a, b], y: [0, n, 1] }); }
  return mk(`${MS(w, a, b)} × ${c}/${d} = ?`, mx(A * c, b * d), [mx(A * c + 1, b * d), mx(A * c, b * d + 1), mx(w * c + a * c, b * d), mx(A + c, b * d), mx(A * d, b * c)], { t: 'fmul', x: [w, a, b], y: [0, c, d] });
};
T.dmul5 = lv => {
  const pick3 = () => lv === 1 ? 'a' : lv === 2 ? pick(['b', 'c']) : pick(['d', 'e']);
  const k = pick3();
  if (k === 'a') { const a = R(2, 99), n = R(2, 9); if (a % 10 === 0) return null; return mk(`${D(a, 1)} × ${n} = ?`, D(a * n, 1), [D(a * n, 2), D(a * n, 0), D(a * n + 1, 1), D(a * n - 1, 1), D(a * n + 10, 1)], { t: 'dmul', a, pa: 1, b: n, pb: 0 }); }
  if (k === 'b') { const a = R(11, 99), p = pick([10, 100, 1000]); if (a % 10 === 0) return null; const v = a * p; return mk(`${D(a, 1)} × ${p} = ?`, D(a * p, 1), [D(a * p, 1) + '0', D(a, 1 + String(p).length - 1 + 1), D(a * p * 10, 1), D(a * p / 10 >= 1 ? a * p / 10 : a, 1)], { t: 'dmul', a, pa: 1, b: p, pb: 0 }); }
  if (k === 'c') { const a = R(2, 9), b = R(2, 9); return mk(`${D(a, 1)} × ${D(b, 1)} = ?`, D(a * b, 2), [D(a * b, 1), D(a * b, 3), D(a * b + 1, 2), D(a * b - 1, 2), D(a * b + 10, 2)], { t: 'dmul', a, pa: 1, b, pb: 1 }); }
  if (k === 'd') { const a = R(11, 59), b = R(11, 59); if (a % 10 === 0 || b % 10 === 0) return null; return mk(`${D(a, 1)} × ${D(b, 1)} = ?`, D(a * b, 2), [D(a * b, 1), D(a * b, 3), D(a * b + 10, 2), D(a * b - 10, 2), D(a * b + 1, 2)], { t: 'dmul', a, pa: 1, b, pb: 1 }); }
  const a = R(101, 399), n = R(2, 9); if (a % 10 === 0) return null; return mk(`${D(a, 2)} × ${n} = ?`, D(a * n, 2), [D(a * n, 1), D(a * n, 3), D(a * n + 1, 2), D(a * n - 1, 2), D(a * n + 10, 2)], { t: 'dmul', a, pa: 2, b: n, pb: 0 });
};

/* ---------- 6학년 ---------- */
T.fdiv6 = lv => {
  if (lv === 1) { const b = R(3, 9), a = R(1, b - 1), n = R(2, 6); return mk(`${a}/${b} ÷ ${n} = ?`, mx(a, b * n), [mx(a * n, b), mx(a, b + n), mx(a + 1, b * n), mx(a * n, b * n + 1), mx(b, a * n)], { t: 'fdiv', x: [0, a, b], y: [0, n, 1] }); }
  if (lv === 2) { const d = R(4, 12), a = R(1, d - 1), c = R(1, d - 1); if (a === c) return null; return mk(`${a}/${d} ÷ ${c}/${d} = ?`, mx(a, c), [mx(a * c, d * d), mx(c, a), mx(a, d * c), mx(a + 1, c), mx(a, c + 1)], { t: 'fdiv', x: [0, a, d], y: [0, c, d] }); }
  if (R(0, 3) === 0) { const n = R(2, 9), c = R(1, 8), d = R(c + 1, 9); return mk(`${n} ÷ ${c}/${d} = ?`, mx(n * d, c), [mx(n * c, d), mx(n, c * d), mx(n * d + 1, c), mx(n * d, c + 1)], { t: 'fdiv', x: [0, n, 1], y: [0, c, d] }); }
  const b = R(3, 9), d = R(3, 9), a = R(1, b - 1), c = R(1, d - 1); if (b === d) return null; return mk(`${a}/${b} ÷ ${c}/${d} = ?`, mx(a * d, b * c), [mx(a * c, b * d), mx(b * c, a * d), mx(a * d, b * d), mx(a * d + 1, b * c), mx(a * d, b * c + 1)], { t: 'fdiv', x: [0, a, b], y: [0, c, d] });
};
T.ddiv6 = lv => {
  if (lv === 1) { const b = R(2, 9), q = R(11, 99); if (q % 10 === 0) return null; const dv = b * q; return mk(`${D(dv, 1)} ÷ ${b} = ?`, D(q, 1), [D(q, 2), D(q, 0), D(q + 1, 1), D(q - 1, 1), D(q + 10, 1)], { t: 'ddiv', a: dv, pa: 1, b, pb: 0 }); }
  if (lv === 2) { const bi = pick([2, 4, 5, 8]), N = R(2, 30); if ((10 * N) % bi) return null; const q = 10 * N / bi; return mk(`${N} ÷ ${D(bi, 1)} = ?`, q, near(q, [1, -1, 10, -10, 5]).concat([D(q, 1)]), { t: 'ddiv', a: N, pa: 0, b: bi, pb: 1 }); }
  const bi = R(2, 9), qi = R(2, 99), pq = R(0, 1); if (qi % 10 === 0 && pq) return null; const dv = bi * qi; const p = 1 + pq;
  return mk(`${D(dv, p)} ÷ ${D(bi, 1)} = ?`, D(qi, pq), [D(qi, pq + 1), D(qi * 10, pq), D(qi + 1, pq), D(qi - 1, pq), D(qi + 10, pq)], { t: 'ddiv', a: dv, pa: p, b: bi, pb: 1 });
};
T.ratio6 = lv => {
  if (lv === 1) { const q = R(2, 9), p = R(1, 9); if (p === q || gcd(p, q) !== 1) return null; const k = R(2, 9); return mk(`간단한 자연수의 비로 나타내면?\n${p * k} : ${q * k}`, `${p} : ${q}`, [`${q} : ${p}`, `${p} : ${q + 1}`, `${p + 1} : ${q}`, `${p * k} : ${q}`, `${p} : ${q * k}`], { t: 'ratio', a: p * k, b: q * k }); }
  if (lv === 2) { const b = R(2, 25), a = R(1, b - 1); if (b > 12 && ![20, 25].includes(b)) return null; if (R(0, 1) && [2, 4, 5, 8, 10, 20, 25].includes(b)) { const v = a * 1000 / b; if (!Number.isInteger(v)) return null; return mk(`비율을 소수로 나타내면?\n${a} : ${b}`, D(v, 3), [D(v + 10, 3), D(v + 25, 3), D(v * 10, 3), D(Math.max(v - 25, 1), 3), D(v * 100, 3)].filter(s => s !== D(v, 3)), { t: 'ratiod', a, b }); }
    return mk(`비율을 분수로 나타내면?\n${a} : ${b}`, pf(a, b), [pf(b, a), pf(a + 1, b), pf(a, b + 1), pf(b - a, b), pf(a, a + b)], { t: 'ratiof', a, b }); }
  const sub = R(0, 2);
  if (sub === 0) { const b = pick([20, 25, 40, 50, 80, 100, 200]), a = R(1, b - 1); if (a % 2 === 0 && b % 4 !== 0) { /* ok */ } const v = a * 1000 / b; if (!Number.isInteger(v)) return null; return mk(`비교하는 양 ${a}, 기준량 ${b}일 때 비율을 소수로 나타내면?`, D(v, 3), [D(v + 10, 3), D(v + 50, 3), D(v * 10, 3), D(Math.max(v - 50, 5), 3), D(v + 5, 3)].filter(s => s !== D(v, 3)), { t: 'ratiod', a, b }); }
  const std = pick([20, 40, 50, 80, 100, 200]), r2 = pick([5, 10, 20, 25, 40, 50, 60, 75]); if ((std * r2) % 100) return null; const cmp = std * r2 / 100;
  if (sub === 1) return mk(`기준량 ${std}, 비율 ${D(r2, 2)}일 때 비교하는 양은?`, cmp, [std - cmp, std + cmp, cmp * 2, Math.round(std * r2 / 10) , cmp + 5].filter(v => v > 0 && v !== cmp), { t: 'cmpq', std, r2 });
  return mk(`비교하는 양 ${cmp}, 비율 ${D(r2, 2)}일 때 기준량은?`, std, [cmp + std, std * 2, Math.round(cmp / (r2 / 1000)), std + 10, Math.max(std - 10, 1)].filter(v => v > 0 && v !== std), { t: 'stdq', cmp, r2 });
};
T.pct6 = lv => {
  if (lv === 1) { const b = pick([2, 4, 5, 10, 20, 25, 50]), a = R(1, b - 1), v = a * 100 / b; if (!Number.isInteger(v)) return null; return mk(`백분율로 나타내면?\n${a}/${b}`, `${v}%`, [`${v * 10}%`, `${Math.max(v - 5, 1)}%`, `${v + 5}%`, `${Math.round(v / 10) || 1}%`, `${b - a}%`].filter(s => s !== `${v}%`), { t: 'pct', a, b }); }
  if (lv === 2) { if (R(0, 1)) { const p = R(1, 99); if (p % 10 === 0 && R(0, 1)) return null; return mk(`소수로 나타내면?\n${p}%`, D(p, 2), [D(p, 1), D(p, 3), D(p * 10, 2) , D(p + 1, 2), D(p - 1, 2)], { t: 'pctd', p }); }
    const v = R(1, 99); return mk(`백분율로 나타내면?\n${D(v, 2)}`, `${v}%`, [`${v * 10}%`, `${Math.max(Math.round(v / 10), 1)}%`, `${v + 10}%`, `${Math.max(v - 10, 1)}%`, `${v + 1}%`], { t: 'pctp', v }); }
  if (R(0, 1)) { const b = R(1, 20) * 20, p = R(1, 19) * 5, v = b * p / 100; return mk(`${b}의 ${p}%는?`, v, [b * p / 10, b - v, v + 10, v * 2, b + v, Math.max(v - 5, 1)].filter(x => x !== v), { t: 'pctof', b, p }); }
  const b = pick([20, 40, 50, 80, 200, 250, 400]), p = R(1, 19) * 5, v = b * p / 100; if (!Number.isInteger(v) || v === 0) return null;
  return mk(`기준량 ${b}, 비교하는 양 ${v}일 때 백분율은?`, `${p}%`, [`${p * 2}%`, `${Math.max(p - 5, 5)}%`, `${p + 5}%`, `${Math.round(p / 5)}%`, `${100 - p}%`].filter(s => s !== `${p}%`), { t: 'pctrev', b, v });
};
T.prop6 = lv => {
  if (lv === 1) { const a = R(1, 6), b = R(2, 9), k = R(2, 6); if (a === b) return null; return mk(`□에 알맞은 수는?\n${a} : ${b} = ${a * k} : □`, b * k, near(b * k, [k, -k, 1, -1, b, a]), { t: 'prop1', a, b, c: a * k }); }
  if (lv === 2) { const [m, n] = pick([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [4, 5], [1, 4], [1, 5]]), k1 = R(1, 5), k2 = R(2, 9); if (k1 === k2) return null; const v = [m * k1, n * k1, m * k2, n * k2]; const h = R(0, 3); const sh = v.map((x, i) => i === h ? '□' : x); const ans = v[h];
    return mk(`□에 알맞은 수는?\n${sh[0]} : ${sh[1]} = ${sh[2]} : ${sh[3]}`, ans, near(ans, [1, -1, 2, -2, 3, 5]).filter(x => x > 0), { t: 'prop2', v, h }); }
  const [m, n] = pick([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5]]), k1 = R(1, 4), k2 = R(2, 7); if (k1 === k2) return null; const a = m * k1, b = n * k1, c = m * k2, d = n * k2; const out = R(0, 1);
  return mk(`${a} : ${b} = ${c} : ${d}에서 ${out ? '외항' : '내항'}의 곱은?`, out ? a * d : b * c, [a * b, c * d, a + d, a * c, b * d, b * c + a * d].filter(x => x !== a * d), { t: 'propx', a, b, c, d, out });
};
T.pror6 = lv => {
  const [a, b] = pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [1, 4], [3, 7]]), k = R(2, lv === 1 ? 8 : 12), N = (a + b) * k, big = R(0, 1) && lv > 1 ? 0 : 1; const hi = Math.max(a, b), lo = Math.min(a, b);
  const ans = big ? N * hi / (a + b) : N * lo / (a + b);
  return mk(`사탕 ${N}개를 ${a} : ${b}의 비로 나누면 ${big ? '더 많은' : '더 적은'} 쪽은 몇 개?`, ans, [N - ans, N / 2, N * (big ? lo : hi) / (a + b) , ans + k, Math.max(ans - k, 1)].filter(x => x !== ans), { t: 'pror', N, a, b, big });
};
T.dfr6 = lv => {
  if (R(0, 1)) { const d = pick([2, 4, 5, 8, 10, 20, 25, 40, 50]), n = R(1, d - 1); if (gcd(n, d) !== 1) return null; const v = n * 1000 / d; return mk(`소수로 나타내면?\n${n}/${d}`, D(v, 3), [D(v * 10, 3), D(Math.round(v / 10), 3), D(v + 25, 3), D(v + 5, 3), D(Math.max(v - 25, 1), 3), D(v * 100, 3)].filter(s => s !== D(v, 3)), { t: 'frdec', n, d }); }
  const p = pick([1, 2, 2, 3]), v = R(1, Math.pow(10, p) * 2 - 1); if (v % 10 === 0) return null; const den = Math.pow(10, p); const ans = mx(v, den);
  return mk(`기약분수로 나타내면?\n${D(v, p)}`, ans, [pf(v, den * 10), mx(v + 1, den), mx(v, den / 10 >= 1 ? den / 10 : den * 10), mx(Math.max(v - 1, 1), den), mx(den, v)].filter(s => s !== ans), { t: 'decfr', v, p });
};

/* ---------- 학년별 섬(스테이지) ---------- */
const S = (k, p, b) => ({ k, p, b: !!b });
const GR = {
  3: [
    S('세 자리 덧셈', [['add3', 1]]), S('세 자리 뺄셈', [['sub3', 1]]), S('덧셈과 뺄셈', [['add3', 1], ['sub3', 1]]), S('곱셈구구', [['mul3', 1]]),
    S('집게 대왕', [['add3', 2], ['sub3', 2], ['mul3', 1]], 1),
    S('두 자리 × 한 자리', [['mul3', 1], ['mul3', 2]]), S('나눗셈 첫걸음', [['div3', 1]]), S('곱셈과 나눗셈', [['mul3', 1], ['div3', 1]]), S('두 자리 ÷ 한 자리', [['mul3', 2], ['div3', 2]]),
    S('넝쿨 골렘', [['mul3', 2], ['div3', 2], ['add3', 2], ['sub3', 2]], 1),
    S('분수 비교', [['fcmp3', 1]]), S('분수와 전체', [['fcmp3', 2], ['fof3', 1]]), S('소수 0.1', [['dec3', 1]]), S('분수와 소수', [['fof3', 2], ['dec3', 2], ['fcmp3', 2]]),
    S('불꽃 도마뱀', [['fcmp3', 3], ['fof3', 2], ['dec3', 2], ['div3', 2]], 1),
    S('두 자리 × 두 자리', [['mul3', 3]]), S('몫이 두 자리', [['div3', 2], ['mul3', 2]]), S('나머지가 있는 나눗셈', [['div3', 3]]), S('섬 종합', [['mul3', 3], ['div3', 3], ['add3', 3], ['sub3', 3]]),
    S('얼음 용', [['mul3', 3], ['div3', 3], ['add3', 3], ['fcmp3', 3], ['fof3', 3], ['dec3', 3]], 1)],
  4: [
    S('큰 수 자릿값', [['big4', 1]]), S('큰 수 비교', [['bigcmp4', 1], ['big4', 1]]), S('큰 수 더하기', [['bigadd4', 1]]), S('큰 수 종합', [['big4', 2], ['bigadd4', 2]]),
    S('집게 대왕', [['big4', 2], ['bigcmp4', 2], ['bigadd4', 2]], 1),
    S('세 자리 × 두 자리', [['mul4', 1]]), S('곱셈 도전', [['mul4', 2]]), S('나눗셈 ①', [['div4', 1]]), S('곱셈과 나눗셈', [['mul4', 2], ['div4', 1]]),
    S('넝쿨 골렘', [['mul4', 2], ['mul4', 3], ['div4', 1]], 1),
    S('나머지 나눗셈', [['div4', 2]]), S('나눗셈 검산', [['div4', 2], ['divchk4', 1]]), S('분수의 덧셈', [['fadd4', 1]]), S('대분수 변신', [['fadd4', 2], ['fconv4', 1]]),
    S('불꽃 도마뱀', [['div4', 2], ['fadd4', 2], ['fconv4', 1], ['mul4', 2]], 1),
    S('대분수 계산', [['fadd4', 3]]), S('소수 덧셈', [['dadd4', 1]]), S('소수 두 자리', [['dadd4', 2], ['dcmp4', 1]]), S('섬 종합', [['dadd4', 3], ['fadd4', 3], ['div4', 3]]),
    S('얼음 용', [['mul4', 3], ['div4', 3], ['fadd4', 3], ['dadd4', 3], ['bigadd4', 3], ['fconv4', 1]], 1)],
  5: [
    S('식의 계산 ①', [['mix5', 1]]), S('식의 계산 ②', [['mix5', 1], ['mix5', 2]]), S('괄호가 있는 식', [['mix5', 2]]), S('약수 찾기', [['dvs5', 1]]),
    S('집게 대왕', [['mix5', 2], ['dvs5', 1], ['mlt5', 1]], 1),
    S('배수 찾기', [['mlt5', 1], ['mlt5', 2]]), S('약수와 배수', [['dvs5', 2], ['mlt5', 2]]), S('최대공약수', [['gl5', 1]]), S('최소공배수', [['gl5', 2]]),
    S('넝쿨 골렘', [['gl5', 1], ['gl5', 2], ['dvs5', 2], ['mlt5', 3]], 1),
    S('약분', [['red5', 1]]), S('통분', [['cden5', 1], ['red5', 1]]), S('분수 크기 비교', [['fcmp5', 1]]), S('분수의 덧셈', [['fadd5', 1]]),
    S('불꽃 도마뱀', [['red5', 2], ['fcmp5', 1], ['fadd5', 1], ['gl5', 2]], 1),
    S('분수 덧셈 뺄셈', [['fadd5', 2]]), S('분수 × 자연수', [['fmul5', 1]]), S('분수 × 분수', [['fmul5', 2]]), S('소수의 곱셈', [['dmul5', 1], ['dmul5', 2]]),
    S('얼음 용', [['fadd5', 3], ['fmul5', 3], ['dmul5', 3], ['mix5', 3], ['gl5', 3]], 1)],
  6: [
    S('분수 ÷ 자연수', [['fdiv6', 1]]), S('분수 ÷ 분수 ①', [['fdiv6', 2]]), S('분수의 나눗셈', [['fdiv6', 1], ['fdiv6', 2]]), S('분모가 다른 나눗셈', [['fdiv6', 3]]),
    S('집게 대왕', [['fdiv6', 2], ['fdiv6', 3]], 1),
    S('소수 ÷ 자연수', [['ddiv6', 1]]), S('자연수 ÷ 소수', [['ddiv6', 2]]), S('소수의 나눗셈', [['ddiv6', 1], ['ddiv6', 2]]), S('소수 ÷ 소수', [['ddiv6', 3]]),
    S('넝쿨 골렘', [['ddiv6', 2], ['ddiv6', 3], ['fdiv6', 3]], 1),
    S('비 간단히', [['ratio6', 1]]), S('비율', [['ratio6', 2]]), S('기준량과 비교하는 양', [['ratio6', 3]]), S('분수와 소수', [['dfr6', 1], ['ratio6', 2]]),
    S('불꽃 도마뱀', [['ratio6', 3], ['dfr6', 1], ['fdiv6', 3], ['ddiv6', 3]], 1),
    S('백분율 ①', [['pct6', 1]]), S('백분율 ②', [['pct6', 2]]), S('백분율 계산', [['pct6', 3]]), S('비례식', [['prop6', 1], ['prop6', 2], ['pror6', 1]]),
    S('얼음 용', [['prop6', 2], ['prop6', 3], ['pror6', 2], ['pct6', 3], ['ratio6', 3]], 1)]
};

function gen(topic, lv) {
  const f = T[topic]; if (!f) throw new Error('topic ' + topic);
  lv = Math.max(1, Math.min(3, lv | 0 || 1));
  for (let i = 0; i < 400; i++) { const p = f(lv); if (p && p.c.length === 4) return p; }
  throw new Error('gen fail ' + topic + ' ' + lv);
}
// 스테이지용: 보스는 한 단계 어려운 문제도 섞음
function stageProblem(grade, idx, boss) {
  const st = GR[grade][idx]; const e = pick(st.p); let lv = e[1]; if (boss && R(0, 2) === 0) lv = Math.min(3, lv + 1);
  return gen(e[0], lv);
}
root.MG = { gen, stageProblem, GR, T, util: { gcd } };
if (typeof module !== 'undefined') module.exports = root.MG;
})(typeof window !== 'undefined' ? window : globalThis);
