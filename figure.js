// Отрисовка анимированной фигурки (SVG)
const LEN = { torso: 44, neck: 8, head: 10, ua: 19, fa: 17, th: 25, sh: 25 };
const BASE = { x: 100, y: 101, t: 0, n: 0, b: 0, f: 1, view: 'side', aL1: 0, aL2: 0, aR1: 0, aR2: 0,
  lL1: 0, lL2: 0, lR1: 0, lR2: 0, turn: 0, hn: 0, floor: 155, prop: '', wx: 62, glow: 0 };
const C = { skin: '#f4cdb6', skinD: '#e3b29a', shirt: '#14a3a0', shirtD: '#0d7f7d', leg: '#24406b', legB: '#5f7ea8',
  hair: '#5a3a2a', ink: '#17323a', shoe: '#f2f7f8', prop: '#cfe3e6' };
const rad = d => d * Math.PI / 180;
const ep = (p, l, a) => [p[0] + l * Math.sin(rad(a)), p[1] + l * Math.cos(rad(a))];
const pt = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);

function drawFigure(svg, p) {
  const front = p.view === 'front' || p.view === 'top';
  const hip = [p.x, p.y];
  const top = [p.x + LEN.torso * Math.sin(rad(p.t)), p.y - LEN.torso * Math.cos(rad(p.t))];
  const na = p.t + p.n;
  const nk = [top[0] + LEN.neck * Math.sin(rad(na)), top[1] - LEN.neck * Math.cos(rad(na))];
  const hc = [nk[0] + (LEN.head - 1) * Math.sin(rad(na)), nk[1] - (LEN.head - 1) * Math.cos(rad(na))];
  const mid = [(hip[0] + top[0]) / 2, (hip[1] + top[1]) / 2];
  const perp = [Math.cos(rad(p.t)), Math.sin(rad(p.t))];
  const cp = [mid[0] + perp[0] * p.b, mid[1] + perp[1] * p.b];
  let s = '';
  // фон / реквизит
  if (p.view === 'top') {
    s += `<rect x="55" y="8" width="90" height="158" rx="14" fill="#bfe6e2"/><text x="100" y="164" font-size="8" text-anchor="middle" fill="#5b7a80">вид сверху</text>`;
  } else {
    s += `<line x1="0" y1="${p.floor}" x2="200" y2="${p.floor}" stroke="#b9d7db" stroke-width="2"/>`;
    if (p.prop.includes('mat')) s += `<rect x="18" y="${p.floor - 3}" width="164" height="5" rx="2.5" fill="#8fd3cc"/>`;
    if (!p.prop.includes('mat') && p.t < 30 && p.t > -30) s += `<ellipse cx="${p.x}" cy="${p.floor}" rx="22" ry="3" fill="#0f3a4022"/>`;
  }
  if (p.prop.includes('wall')) s += `<rect x="${p.wx}" y="14" width="7" height="${p.floor - 14}" rx="2" fill="${C.prop}"/>`;
  if (p.prop.includes('door')) s += `<rect x="134" y="12" width="8" height="${p.floor - 12}" rx="2" fill="${C.prop}"/><rect x="134" y="12" width="40" height="7" rx="2" fill="${C.prop}"/>`;
  if (p.prop.includes('chair')) s += `<path d="M66 ${p.y + 4}H112M72 ${p.y + 4}V${p.floor}M106 ${p.y + 4}V${p.floor}M68 ${p.y + 4}V${p.y - 34}" stroke="#b6cfd3" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  if (p.prop.includes('box')) s += `<rect x="18" y="${p.floor - 30}" width="34" height="30" rx="4" fill="${C.prop}"/>`;
  if (p.prop.includes('pillow')) s += `<ellipse cx="${p.x + 12}" cy="${p.floor - 4}" rx="16" ry="5" fill="#f3e3b5"/>`;
  if (p.prop.includes('strap')) { const kn = ep(hip, LEN.th, p.lR1), ft = ep(kn, LEN.sh, p.lR2), sh = [top[0], top[1] + 4], el = ep(sh, LEN.ua, p.aR1), hd = ep(el, LEN.fa, p.aR2);
    s += `<line x1="${hd[0]}" y1="${hd[1]}" x2="${ft[0]}" y2="${ft[1]}" stroke="#e6a919" stroke-width="2"/>`; }

  const sh = side => front ? [top[0] + side * 12 * Math.cos(rad(p.t)), top[1] + 5 + side * 12 * Math.sin(rad(p.t))] : [top[0] - 1, top[1] + 4];
  const hp = side => front ? [hip[0] + side * 6, hip[1]] : hip;
  const seg = (a, b, w, c) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const leg = (side, a1, a2, col) => {
    const o = hp(side), k = ep(o, LEN.th, a1), f = ep(k, LEN.sh, a2);
    let r = seg(o, k, 10, col) + seg(k, f, 8.5, col);
    if (front) r += `<ellipse cx="${f[0] + side * 2}" cy="${f[1] + 2}" rx="5" ry="3.2" fill="${C.shoe}" stroke="${C.ink}" stroke-width="1.3"/>`;
    else { const d = [Math.sin(rad(a2)), Math.cos(rad(a2))], fd = [d[1] * p.f, -d[0] * p.f];
      const toe = [f[0] + fd[0] * 7, f[1] + fd[1] * 7];
      r += seg([f[0] - fd[0], f[1] - fd[1]], toe, 6, C.ink) + seg([f[0] - fd[0], f[1] - fd[1]], toe, 3.5, C.shoe); }
    return r;
  };
  const arm = (side, a1, a2, col, sk) => {
    const o = sh(side), e = ep(o, LEN.ua, a1), w = ep(e, LEN.fa, a2);
    return seg(o, e, 8, col) + seg(e, w, 6.5, sk) + `<circle cx="${w[0].toFixed(1)}" cy="${w[1].toFixed(1)}" r="3.6" fill="${sk}"/>`;
  };
  // задние конечности
  s += leg(-1, p.lL1, p.lL2, front ? C.leg : C.legB);
  if (!front) s += arm(-1, p.aL1, p.aL2, C.shirtD, C.skinD);
  // туловище
  s += `<path d="M${pt(hip)} Q${pt(cp)} ${pt(top)}" fill="none" stroke="${C.leg}" stroke-width="${front ? 20 : 15}" stroke-linecap="round" stroke-dasharray="0 0"/>`;
  const up = [hip[0] + (cp[0] - hip[0]) * 0.55, hip[1] + (cp[1] - hip[1]) * 0.55];
  s += `<path d="M${pt(up)} Q${pt(cp)} ${pt(top)}" fill="none" stroke="${C.shirt}" stroke-width="${front ? 21 : 16}" stroke-linecap="round"/>`;
  if (front) s += seg(sh(-1), sh(1), 9, C.shirt);
  s += leg(1, p.lR1, p.lR2, C.leg);
  // шея и голова
  s += seg(top, nk, 6, C.skin);
  if (p.glow) s += `<circle cx="${top[0]}" cy="${top[1]}" r="6" fill="#e6a91955"><animate attributeName="r" values="4;8;4" dur="1.6s" repeatCount="indefinite"/></circle>`;
  s += `<circle cx="${top[0].toFixed(1)}" cy="${top[1].toFixed(1)}" r="2.6" fill="#e6a919"/>`;
  const R = LEN.head; const ha = na + p.hn;
  if (front) {
    s += `<g transform="rotate(${ha.toFixed(1)} ${hc[0].toFixed(1)} ${hc[1].toFixed(1)})">`;
    s += `<circle cx="${hc[0]}" cy="${hc[1] - 6}" r="5" fill="${C.hair}"/>`;
    s += `<circle cx="${hc[0]}" cy="${hc[1]}" r="${R}" fill="${C.skin}"/>`;
    s += `<path d="M${hc[0] - R} ${hc[1] - 1} A${R} ${R} 0 0 1 ${hc[0] + R} ${hc[1] - 1} Q${hc[0]} ${hc[1] - 7} ${hc[0] - R} ${hc[1] - 1}Z" fill="${C.hair}"/>`;
    const tx = p.turn;
    s += `<circle cx="${hc[0] - 3.6 + tx}" cy="${hc[1] + 1}" r="1.3" fill="${C.ink}"/><circle cx="${hc[0] + 3.6 + tx}" cy="${hc[1] + 1}" r="1.3" fill="${C.ink}"/>`;
    s += `<path d="M${hc[0] - 2.6 + tx} ${hc[1] + 4.6} Q${hc[0] + tx} ${hc[1] + 6.6} ${hc[0] + 2.6 + tx} ${hc[1] + 4.6}" stroke="${C.ink}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="${hc[0] - 6 + tx}" cy="${hc[1] + 4}" r="1.6" fill="#f29a8a66"/><circle cx="${hc[0] + 6 + tx}" cy="${hc[1] + 4}" r="1.6" fill="#f29a8a66"/>`;
    s += `</g>`;
  } else {
    // направление лица
    const fx = Math.cos(rad(ha)) * p.f, fy = Math.sin(rad(ha)) * p.f; // вперёд
    const ux = Math.sin(rad(ha)), uy = -Math.cos(rad(ha)); // вверх по голове
    const bun = [hc[0] - fx * 8 + ux * 3, hc[1] - fy * 8 + uy * 3];
    s += `<circle cx="${bun[0].toFixed(1)}" cy="${bun[1].toFixed(1)}" r="4.6" fill="${C.hair}"/>`;
    s += `<circle cx="${hc[0].toFixed(1)}" cy="${hc[1].toFixed(1)}" r="${R}" fill="${C.skin}"/>`;
    // волосы — шапочка сзади-сверху
    const a0 = Math.atan2(uy, ux), side = p.f;
    const h1 = [hc[0] + R * Math.cos(a0 + side * 0.5), hc[1] + R * Math.sin(a0 + side * 0.5)];
    const h2 = [hc[0] + R * Math.cos(a0 - side * 1.9), hc[1] + R * Math.sin(a0 - side * 1.9)];
    s += `<path d="M${pt(h1)} A${R} ${R} 0 0 ${side > 0 ? 0 : 1} ${pt(h2)} Q${pt(hc)} ${pt(h1)}Z" fill="${C.hair}"/>`;
    const eye = [hc[0] + fx * 5 + ux * 1.5, hc[1] + fy * 5 + uy * 1.5];
    s += `<circle cx="${eye[0].toFixed(1)}" cy="${eye[1].toFixed(1)}" r="1.4" fill="${C.ink}"/>`;
    const nose = [hc[0] + fx * 10.3 - ux * 0.5, hc[1] + fy * 10.3 - uy * 0.5];
    s += `<circle cx="${nose[0].toFixed(1)}" cy="${nose[1].toFixed(1)}" r="1.6" fill="${C.skin}"/>`;
    const m1 = [hc[0] + fx * 6 - ux * 4, hc[1] + fy * 6 - uy * 4], m2 = [hc[0] + fx * 8.4 - ux * 3.4, hc[1] + fy * 8.4 - uy * 3.4];
    s += seg(m1, m2, 1.1, C.ink);
    const ck = [hc[0] + fx * 3.5 - ux * 2.5, hc[1] + fy * 3.5 - uy * 2.5];
    s += `<circle cx="${ck[0].toFixed(1)}" cy="${ck[1].toFixed(1)}" r="1.8" fill="#f29a8a55"/>`;
  }
  // передние руки
  if (front) { s += arm(-1, p.aL1, p.aL2, C.shirt, C.skin); s += arm(1, p.aR1, p.aR2, C.shirt, C.skin); }
  else s += arm(1, p.aR1, p.aR2, C.shirt, C.skin);
  svg.innerHTML = s;
}

const lerpPose = (a, b, k) => { const o = {}; for (const key in a) o[key] = typeof a[key] === 'number' ? a[key] + (b[key] - a[key]) * k : (k < 0.5 ? a[key] : b[key]); return o; };
let _anim = null;
function playFigure(svg, frames, per, onLabel) {
  cancelAnimationFrame(_anim);
  const F = frames.map(f => Object.assign({}, BASE, f));
  const t0 = performance.now(); let lastLab = null;
  const step = now => {
    const ph = (Math.max(0, now - t0) / per) % F.length, i = Math.floor(ph), r = ph - i;
    const hold = F[i].hold ?? 0.35;
    const k = r < hold ? 0 : (1 - Math.cos(Math.PI * (r - hold) / (1 - hold))) / 2;
    drawFigure(svg, lerpPose(F[i], F[(i + 1) % F.length], k));
    const lab = r < hold ? (F[i].lab || '') : (F[(i + 1) % F.length].lab || '');
    if (onLabel && lab !== lastLab) { lastLab = lab; onLabel(lab); }
    _anim = requestAnimationFrame(step);
  };
  _anim = requestAnimationFrame(step);
}
function stopFigure() { cancelAnimationFrame(_anim); }
