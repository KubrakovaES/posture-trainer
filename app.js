// ---------- Хранилище ----------
const KEY = 'posture-v1';
let S = JSON.parse(localStorage.getItem(KEY) || 'null') || {};
S = Object.assign({ xp: 0, days: {}, total: 0, badges: [], quotes: [], sec: 0 }, S);
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const dk = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => S.days[dk()] || (S.days[dk()] = { done: [], lv: [] });
const baseDone = key => { const x = S.days[key]; return !!(x && x.lv.includes(0)); };
function streak() { let n = 0, d = new Date(); if (!baseDone(dk(d))) d = addDays(d, -1); while (baseDone(dk(d))) { n++; d = addDays(d, -1); } return n; }
function bestStreak() { const keys = Object.keys(S.days).filter(baseDone).sort(); let best = 0, run = 0, prev = null;
  keys.forEach(k => { const d = new Date(k + 'T12:00'); run = prev && dk(addDays(prev, 1)) === k ? run + 1 : 1; best = Math.max(best, run); prev = d; }); return best; }
const baseDays = () => Object.keys(S.days).filter(baseDone).length;
function lastBaseGap() { // сколько дней назад был последний базовый (без сегодня)
  for (let i = 1; i < 400; i++) if (baseDone(dk(addDays(new Date(), -i)))) return i; return null; }

// ---------- Случайный набор дня ----------
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function daySet(l) {
  const r = rng(hash(dk() + ':' + l)), pool = LEVELS[l].ex;
  const fixed = pool.filter(e => e.fixed), rest = shuffle(pool.filter(e => !e.fixed), r);
  const pick = fixed.concat(rest.slice(0, PER_DAY - fixed.length));
  // фиксированное «подбородок назад» — всегда первым, остальное перемешано
  const first = pick.filter(e => e.id === 'tuck');
  return first.concat(shuffle(pick.filter(e => e.id !== 'tuck'), r));
}
let SETS = [0, 1, 2].map(daySet);

// ---------- Росток ----------
const STAGES = [[0, 'Семечко'], [1, 'Росток'], [3, 'Побег'], [7, 'Стебелёк с бутоном'], [14, 'Подросток'], [21, 'Цветок'], [30, 'Цветущий'], [60, 'Дерево осанки']];
const stageName = d => { let n = STAGES[0][1]; STAGES.forEach(s => { if (d >= s[0]) n = s[1]; }); return n; };
function plantSVG(d, mood, w) {
  const g = Math.min(d, 40) / 40, H = 30 + 82 * Math.pow(g, .75), lean = Math.max(0, 1 - Math.min(d, 21) / 21);
  const bx = 70, by = 120, tx = bx + 24 * lean, ty = by - H + 10 * lean, cx = bx + 30 * lean, cy = by - H * .55;
  const P = t => { const u = 1 - t; return [u * u * bx + 2 * u * t * cx + t * t * tx, u * u * by + 2 * u * t * cy + t * t * ty]; };
  let s = `<svg viewBox="0 -24 140 190" width="${w || 150}" aria-label="Росток">`;
  if (d >= 60) s += `<circle cx="${tx}" cy="${ty}" r="34" fill="#e6a91922"/>`;
  s += `<path d="M${bx} ${by} Q${cx} ${cy} ${tx} ${ty}" stroke="#3aa35b" stroke-width="${3 + 3 * g}" fill="none" stroke-linecap="round"/>`;
  const nl = Math.min(Math.ceil(d / 2), 10);
  for (let i = 0; i < nl; i++) { const t = .15 + .7 * (i / Math.max(1, nl)), p = P(t), side = i % 2 ? 1 : -1, sz = 7 + 6 * g;
    s += `<ellipse cx="${p[0] + side * sz * .8}" cy="${p[1]}" rx="${sz}" ry="${sz * .45}" fill="${i % 3 ? '#4cbf6b' : '#36a957'}" transform="rotate(${side * -28} ${p[0] + side * sz * .8} ${p[1]})"/>`; }
  if (d === 0) s += `<ellipse cx="${bx}" cy="${by - 4}" rx="7" ry="5" fill="#a9743f"/><path d="M${bx} ${by - 8} q2 -8 7 -9" stroke="#4cbf6b" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  else if (d < 7) s += `<ellipse cx="${tx - 5}" cy="${ty}" rx="7" ry="3.5" fill="#5fd07c" transform="rotate(-30 ${tx - 5} ${ty})"/><ellipse cx="${tx + 5}" cy="${ty}" rx="7" ry="3.5" fill="#5fd07c" transform="rotate(30 ${tx + 5} ${ty})"/>`;
  else if (d < 21) { const r = d < 14 ? 6 : 8; s += `<ellipse cx="${tx}" cy="${ty - r * .6}" rx="${r * .75}" ry="${r}" fill="#ef8fa8"/><path d="M${tx - r * .8} ${ty} q${r * .8} ${r * .7} ${r * 1.6} 0" fill="#3aa35b"/>`; }
  else { const pr = d >= 30 ? 9 : 7.5; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; s += `<ellipse cx="${tx + Math.cos(a) * pr}" cy="${ty + Math.sin(a) * pr}" rx="${pr * .75}" ry="${pr * .5}" fill="${d >= 30 ? '#f37fa0' : '#f6a3b8'}" transform="rotate(${k * 60} ${tx + Math.cos(a) * pr} ${ty + Math.sin(a) * pr})"/>`; }
    s += `<circle cx="${tx}" cy="${ty}" r="${pr * .6}" fill="#f6c343"/>`; }
  if (d >= 60) for (let k = 0; k < 5; k++) s += `<circle cx="${tx - 30 + k * 15}" cy="${ty - 26 + (k % 2) * 8}" r="2" fill="#e6a919"><animate attributeName="opacity" values="0;1;0" dur="${1.4 + k * .3}s" repeatCount="indefinite"/></circle>`;
  // горшок с лицом
  s += `<path d="M38 118 H102 L95 162 H45 Z" fill="#14a3a0"/><rect x="34" y="112" width="72" height="12" rx="5" fill="#2563a8"/>`;
  const ey = 138;
  if (mood === 'sleepy') s += `<path d="M56 ${ey} q4 3 8 0 M76 ${ey} q4 3 8 0" stroke="#12343b" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M66 150 h8" stroke="#12343b" stroke-width="2" stroke-linecap="round"/><text x="92" y="108" font-size="11" fill="#5b7a80" font-family="Nunito">z</text>`;
  else s += `<circle cx="60" cy="${ey}" r="3" fill="#12343b"/><circle cx="80" cy="${ey}" r="3" fill="#12343b"/><circle cx="61" cy="${ey - 1}" r="1" fill="#fff"/><circle cx="81" cy="${ey - 1}" r="1" fill="#fff"/>`;
  if (mood === 'happy') s += `<path d="M62 147 q8 8 16 0" stroke="#12343b" stroke-width="2.4" fill="#fff" stroke-linecap="round"/><circle cx="52" cy="146" r="3.5" fill="#f29a8a" opacity=".6"/><circle cx="88" cy="146" r="3.5" fill="#f29a8a" opacity=".6"/>`;
  else if (mood === 'wait') s += `<path d="M64 149 q6 4 12 0" stroke="#12343b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  return s + '</svg>';
}

// ---------- Фразы (по психологии момента) ----------
function quote(ctx, salt) {
  const list = QUOTES[ctx]; if (!list) return null;
  const q = list[hash(dk() + ctx + (salt || '')) % list.length];
  if (!S.quotes.includes(q)) { S.quotes.push(q); save(); }
  return q;
}
function homeMessage() {
  const t = today(), done = t.lv.includes(0), bd = baseDays(), gap = lastBaseGap(), hr = new Date().getHours(), st = streak();
  if (done) {
    if ([7, 21, 30, 66, 100].includes(bd) && t.lv.length) { const m = { 7: 0, 21: 1, 30: 2 }; return { q: m[bd] != null ? QUOTES.milestone[m[bd]] : quote('milestone'), save: 1 }; }
    if (hash(dk() + 'r') % 3 === 0) return { q: quote('random') };
    return { s: t.lv.length === 3 ? 'Все три уровня! Я расту и выпрямляюсь благодаря тебе.' : 'Спасибо! Сегодня я подрос. Хочешь ещё 10 минут бонуса?' };
  }
  if (!Object.keys(S.days).some(k => S.days[k].done.length)) return { q: quote('first') };
  if (gap === 2) return { q: quote('comeback') };
  if (gap && gap > 2) return { q: quote('longbreak') };
  if (bd >= 1 && bd <= 4) return { q: quote('novelty') };
  if (bd >= 8 && bd <= 16 && hash(dk() + 'p') % 2 === 0) return { q: quote('plateau') };
  if (hr >= 19) return { q: quote('evening') };
  if (new Date().getDay() === 1) return { q: quote('monday') };
  if (hash(dk() + 'x') % 4 === 0) return { q: quote('random') };
  return { s: st ? `Серия ${st} дн. Полей меня базовым уровнем — 10 минут.` : 'Полей меня базовым уровнем — всего 10 минут.' };
}

// ---------- Звания, награды ----------
const RANKS = [[0, 'Новичок'], [100, 'Росток'], [300, 'Прямая шея'], [700, 'Ровная спина'], [1500, 'Гибкий позвоночник'], [3000, 'Королевская осанка'], [6000, 'Легенда осанки']];
const BADGES = [['first', 'Первая тренировка', () => S.total >= 1], ['s3', '3 дня подряд', () => streak() >= 3], ['s7', 'Неделя без пропусков', () => streak() >= 7],
  ['s21', '21 день — привычка', () => streak() >= 21], ['s30', 'Месяц подряд', () => streak() >= 30], ['back', 'Вернулась после пропуска', () => S.comeback],
  ['all3', 'Все 3 уровня за день', () => today().lv.length === 3], ['e100', '100 упражнений', () => S.total >= 100], ['x1000', '1000 баллов', () => S.xp >= 1000],
  ['q10', '10 фраз в коллекции', () => S.quotes.length >= 10]];
const rankIdx = () => { let r = 0; RANKS.forEach((x, i) => { if (S.xp >= x[0]) r = i; }); return r; };

// ---------- Экраны ----------
const $ = id => document.getElementById(id);
function show(id) { document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id)); scrollTo(0, 0); }
function mood() { const t = today(); if (t.lv.includes(0)) return 'happy'; const g = lastBaseGap(); return g && g > 1 && !t.done.length ? 'sleepy' : 'wait'; }
function renderHome(grow) {
  const t = today(), bd = baseDays();
  $('plantBox').innerHTML = plantSVG(bd, mood());
  if (grow) { const sv = $('plantBox').firstChild; sv.classList.add('grow'); }
  const m = homeMessage(); const b = $('bubble'); b.textContent = m.q || m.s; b.classList.toggle('q', !!m.q);
  $('pname').innerHTML = `<b>${stageName(bd)}</b> · дней с базой: ${bd}`;
  $('sStreak').textContent = streak(); $('sXp').textContent = S.xp; $('sToday').textContent = t.done.length;
  const ri = rankIdx(); $('rank').textContent = RANKS[ri][1]; const nx = RANKS[ri + 1];
  $('nextRank').textContent = nx ? `До звания «${nx[1]}»: ${nx[0] - S.xp} баллов` : 'Высшее звание!';
  $('rankBar').style.width = nx ? ((S.xp - RANKS[ri][0]) / (nx[0] - RANKS[ri][0]) * 100) + '%' : '100%';
  $('levels').innerHTML = LEVELS.map((L, i) => { const set = SETS[i], d = set.filter(e => t.done.includes(e.id)).length, ok = t.lv.includes(i);
    const mins = Math.round(set.reduce((a, e) => a + e.sec + 10, 0) / 60);
    return `<button class="lvl l${i + 1} ${ok ? 'done' : ''}" data-l="${i}"><div class="n">${ok ? '✓' : i + 1}</div><div><b>${L.name} · ${mins} мин</b><br><small>${L.sub}</small></div><div class="r">${d}/${set.length}</div></button>`; }).join('');
  document.querySelectorAll('.lvl').forEach(b => b.onclick = () => start(+b.dataset.l));
}
function renderProg() {
  const bd = baseDays();
  $('plantBig').innerHTML = plantSVG(bd, mood(), 200);
  const nxt = STAGES.find(s => s[0] > bd);
  $('pname2').innerHTML = `<b>${stageName(bd)}</b>` + (nxt ? ` · до стадии «${nxt[1]}» — ${nxt[0] - bd} дн.` : '');
  $('pDays').textContent = bd; $('pBest').textContent = bestStreak(); $('pEx').textContent = S.total; $('pMin').textContent = Math.round(S.sec / 60); $('pXp').textContent = S.xp;
  let w = 0; for (let i = 0; i < 7; i++) if (baseDone(dk(addDays(new Date(), -i)))) w++; $('pWeek').textContent = w;
  let ch = '', mx = 1; const vals = []; for (let i = 29; i >= 0; i--) { const x = S.days[dk(addDays(new Date(), -i))]; const v = x ? x.done.length : 0; vals.push(v); mx = Math.max(mx, v); }
  vals.forEach(v => ch += `<i class="${v ? 'v' : ''}" style="height:${Math.max(3, v / mx * 100)}%" title="${v}"></i>`); $('chart').innerHTML = ch;
  const c = [], st = addDays(new Date(), -27); for (let i = 0; i < 28; i++) { const d = addDays(st, i), x = S.days[dk(d)], n = x ? x.lv.length : 0; c.push(`<div class="${n ? 'l' + n : ''} ${i === 27 ? 'today' : ''}">${d.getDate()}</div>`); }
  $('cal').innerHTML = c.join('');
  $('badges').innerHTML = BADGES.map(b => `<span class="badge ${S.badges.includes(b[0]) ? 'on' : ''}">${S.badges.includes(b[0]) ? '★ ' : ''}${b[1]}</span>`).join('');
  const ri = rankIdx(); $('ranks').innerHTML = RANKS.map((r, i) => `<div class="${i <= ri ? 'on' : ''} ${i === ri ? 'cur' : ''}"><span>${r[1]}</span><span>${r[0]}</span></div>`).join('');
  const all = Object.values(QUOTES).flat(); $('qCount').textContent = `${S.quotes.length} из ${all.length}`;
  $('quotes').innerHTML = S.quotes.slice().reverse().map(q => `<div>«${q}»</div>`).join('') + (S.quotes.length < all.length ? `<div class="lock">Ещё ${all.length - S.quotes.length} фраз ждут своего момента…</div>` : '');
}
$('progBtn').onclick = () => { renderProg(); show('prog'); };
$('back2').onclick = () => { renderHome(); show('home'); };

// ---------- Тренировка ----------
let cur = { l: 0, i: 0 }, tm = null, left = 0;
function start(l) { SETS = [0, 1, 2].map(daySet); const t = today(), set = SETS[l]; let i = set.findIndex(e => !t.done.includes(e.id)); if (i < 0) i = 0; cur = { l, i }; show('work'); showEx(); }
function showEx() {
  stopT(); const set = SETS[cur.l], e = set[cur.i], t = today();
  $('dots').innerHTML = set.map((x, j) => `<i class="${t.done.includes(x.id) ? 'ok' : ''} ${j === cur.i ? 'cur' : ''}"></i>`).join('');
  $('exName').textContent = e.n; $('exReps').textContent = e.r; $('exWhy').textContent = e.why;
  $('exTips').innerHTML = e.tips.map(x => `<li>${x}</li>`).join('') + (e.warn ? `<li class="warn">${e.warn}</li>` : '');
  left = e.sec; $('timer').textContent = fmt(left); $('tBtn').textContent = '▶ Таймер';
  $('doneBtn').textContent = t.done.includes(e.id) ? 'Уже сделано — дальше' : 'Сделала! +10';
  const doneN = set.filter(x => t.done.includes(x.id)).length, m = $('mid');
  let q = null; if (doneN === Math.floor(set.length / 2)) q = quote('middle', cur.l); else if (doneN === set.length - 1) q = quote('last', cur.l);
  m.style.display = q ? 'block' : 'none'; if (q) { m.textContent = q; m.style.animation = 'none'; m.offsetWidth; m.style.animation = ''; }
  const low = e.fr.every(f => (f.y || 101) >= 125 || Math.abs(f.t || 0) >= 50);
  $('fig').setAttribute('viewBox', low ? '0 66 200 98' : '0 8 200 156');
  playFigure($('fig'), e.fr, e.per, lab => { const ph = $('phase'); ph.textContent = lab; ph.style.opacity = lab ? 1 : 0; });
}
const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function stopT() { clearInterval(tm); tm = null; }
$('tBtn').onclick = () => {
  if (tm) { stopT(); $('tBtn').textContent = '▶ Таймер'; return; }
  $('tBtn').textContent = '❚❚ Пауза';
  tm = setInterval(() => { left--; $('timer').textContent = fmt(Math.max(0, left)); if (left <= 3 && left > 0) beep(660, .08);
    if (left <= 0) { stopT(); beep(880, .3); navigator.vibrate && navigator.vibrate(300); $('tBtn').textContent = '▶ Ещё раз'; left = SETS[cur.l][cur.i].sec; toast('Время! Жми «Сделала»'); } }, 1000);
};
$('skip').onclick = () => next();
$('back').onclick = () => { stopT(); stopFigure(); renderHome(); show('home'); };
$('doneBtn').onclick = () => {
  const set = SETS[cur.l], e = set[cur.i], t = today();
  if (!t.done.includes(e.id)) {
    const wasGap = lastBaseGap(); if (!t.done.length && wasGap && wasGap > 1) S.comeback = true;
    t.done.push(e.id); S.total++; S.sec += e.sec;
    const combo = set.filter(x => t.done.includes(x.id)).length; const pts = 10 + (combo >= 5 ? 5 : 0); S.xp += pts;
    toast(`+${pts} баллов${combo >= 5 ? ' · комбо!' : ''}`); beep(990, .12);
    if (!t.lv.includes(cur.l) && set.every(x => t.done.includes(x.id))) {
      t.lv.push(cur.l);
      let bonus = 50 + Math.min(50, streak() * 5), surprise = '';
      if (hash(dk() + 'gift' + cur.l) % 10 < 3) { bonus *= 2; surprise = ' Сюрприз: бонус удвоен!'; }
      S.xp += bonus; save(); checkBadges();
      const bd = baseDays();
      $('oPlant').innerHTML = plantSVG(bd, 'happy', 120); $('oPlant').firstChild.classList.add('grow');
      over(cur.l === 0 ? 'Базовый минимум выполнен!' : `Уровень «${LEVELS[cur.l].name}» пройден!`,
        `+${bonus} баллов.${surprise} Серия: ${streak()} дн. ` + (cur.l === 0 ? `Росток подрос — теперь он «${stageName(bd)}».` : '') + (cur.l < 2 ? ' Ещё 10 минут?' : ''));
      confetti(); return;
    }
    save(); checkBadges();
  }
  next();
};
function next() { const set = SETS[cur.l], t = today(); let j = -1;
  for (let k = 1; k <= set.length; k++) { const x = (cur.i + k) % set.length; if (!t.done.includes(set[x].id)) { j = x; break; } }
  if (j < 0) { $('back').onclick(); return; } cur.i = j; showEx(); scrollTo(0, 0); }
function checkBadges() { BADGES.forEach(b => { if (!S.badges.includes(b[0]) && b[2]()) { S.badges.push(b[0]); setTimeout(() => toast('Новая награда: ' + b[1]), 1700); } }); save(); }
function over(t, p) { $('oT').textContent = t; $('oP').textContent = p; $('over').style.display = 'grid'; }
$('oBtn').onclick = () => { $('over').style.display = 'none'; stopT(); stopFigure(); renderHome(true); show('home'); };
function toast(m) { const e = $('toast'); e.textContent = m; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), 1700); }
let ac; function beep(f, d) { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = .08; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) { } }
function confetti() { const c = $('cf'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const ps = Array.from({ length: 150 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * 220, v: 2 + Math.random() * 4, s: 4 + Math.random() * 6, c: ['#0f9b9b', '#2563a8', '#e6a919', '#9fdcd6', '#f37fa0'][Math.random() * 5 | 0], w: Math.random() * 6 }));
  let n = 0; (function f() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.y += p.v; p.x += Math.sin((n + p.w * 20) / 15); x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.s * .6); }); if (++n < 190) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height); })(); }
// если день сменился, пока вкладка открыта
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('home').classList.contains('on')) { SETS = [0, 1, 2].map(daySet); renderHome(); } });
renderHome();
