// Misiones diarias y semanales, y la racha de días jugados con su calendario.
// Todo se guarda en el perfil del navegador. Las misiones se sortean con semilla: las mismas para todos ese día.
import { dayKey, seeded } from './topics.js';
import { JUDGES } from './judges.js';

const W = (c) => c.win;
// Cada misión: n = cuántas veces, fp = premio, add(c) = cuánto suma este debate.
const DAILY = [
  { id: 'jugar', nm: 'Juega un debate', n: 1, fp: 30, add: () => 1 },
  { id: 'ganar', nm: 'Gana un debate', n: 1, fp: 40, add: (c) => W(c) ? 1 : 0 },
  { id: 'ganar2', nm: 'Gana dos debates', n: 2, fp: 70, add: (c) => W(c) ? 1 : 0 },
  { id: 'votos', nm: 'Consigue 8 votos del jurado', n: 8, fp: 50, add: (c) => c.pv },
  { id: 'tres', nm: 'Saca 3 votos o más en un debate', n: 1, fp: 40, add: (c) => c.pv >= 3 ? 1 : 0 },
  { id: 'objecion', nm: 'Gana una objeción', n: 1, fp: 50, add: (c) => c.obj && c.obj.ok ? 1 : 0 },
  { id: 'sindato', nm: 'Gana sin pedir ningún dato', n: 1, fp: 50, add: (c) => W(c) && !c.rec.usedDato ? 1 : 0 },
  { id: 'pregunta', nm: 'Convence al juez de la pregunta incómoda', n: 1, fp: 50, add: (c) => c.rec.qj && c.votes[c.rec.qj] === 'jugador' ? 1 : 0 },
  { id: 'reto', nm: 'Juega el reto diario', n: 1, fp: 40, add: (c) => c.mode === 'diario' ? 1 : 0 },
  { id: 'campana', nm: 'Juega un debate de la campaña', n: 1, fp: 40, add: (c) => c.mode === 'campana' ? 1 : 0 },
  { id: 'maestro', nm: 'Enfréntate al rival Maestro', n: 1, fp: 50, add: (c) => c.dif === 'maestro' || c.dif === 'jefe' ? 1 : 0 },
  ...JUDGES.map((j) => ({ id: 'conv-' + j.id, nm: `Convence a ${j.nm} (${j.perfil.toLowerCase()})`, n: 1, fp: 45, judge: j.id, add: (c) => c.votes[j.id] === 'jugador' ? 1 : 0 }))
];
const WEEKLY = [
  { id: 'w-jugar', nm: 'Juega 7 debates', n: 7, fp: 150, add: () => 1 },
  { id: 'w-ganar', nm: 'Gana 5 debates', n: 5, fp: 200, add: (c) => W(c) ? 1 : 0 },
  { id: 'w-votos', nm: 'Consigue 30 votos del jurado', n: 30, fp: 200, add: (c) => c.pv },
  { id: 'w-reto', nm: 'Juega 4 retos diarios', n: 4, fp: 200, add: (c) => c.mode === 'diario' ? 1 : 0 },
  { id: 'w-unanime', nm: 'Gana un debate 5–0', n: 1, fp: 250, add: (c) => c.pv === 5 && c.iv === 0 ? 1 : 0 },
  { id: 'w-dias', nm: 'Juega 4 días distintos', n: 4, fp: 200, add: (c, first) => first ? 1 : 0 }
];
export const ALL_DONE_FP = 60; // cofre por completar las tres misiones del día
export const FREEZE_FP = 120, FREEZE_MAX = 2;
// Premios de racha: al llegar a estos días seguidos.
export const STREAK_PRIZES = [[3, 40], [7, 120], [14, 200], [30, 400], [60, 600], [100, 1000]];

// Aritmética de fechas sobre las claves AAAA-MM-DD (en UTC a mediodía: sin líos de husos ni de cambio de hora).
const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
const shift = (k, n) => { const d = parse(k); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export function weekKey(k = dayKey()) { const wd = (parse(k).getUTCDay() + 6) % 7; return shift(k, -wd); } // lunes de esa semana

function pick(pool, seed, n) {
  const rnd = seeded(seed), a = [...pool];
  for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; }
  // como mucho una misión de «convence a…» al día
  const out = []; for (const m of a) { if (out.length === n) break; if (m.judge && out.some((x) => x.judge)) continue; out.push(m); }
  return out;
}
const def = (id) => DAILY.find((m) => m.id === id) || WEEKLY.find((m) => m.id === id);

// Prepara las misiones del día y de la semana (si han cambiado) y devuelve el estado.
export function ensure(prof) {
  const k = dayKey(), w = weekKey(k);
  const m = prof.mis = prof.mis || {};
  if (m.day !== k) { m.day = k; m.list = pick(DAILY, 'mis-' + k, 3).map((x) => ({ id: x.id, p: 0 })); m.chest = false; }
  if (m.week !== w) { m.week = w; m.wlist = pick(WEEKLY, 'sem-' + w, 3).map((x) => ({ id: x.id, p: 0 })); }
  // Se completa en el sitio (no se sustituye el objeto: hay funciones que guardan una referencia).
  const r = prof.racha = prof.racha || {};
  for (const [key, v] of Object.entries({ days: [], frozen: [], best: 0, freeze: 0, paid: 0 })) if (r[key] == null) r[key] = v;
  return m;
}
export const missionView = (st) => { const d = def(st.id); return { ...d, p: Math.min(st.p, d.n), done: st.p >= d.n }; };

/* ---------- racha ---------- */
// Días seguidos hasta hoy (o hasta ayer, si hoy aún no has jugado). Los días congelados cuentan como jugados.
// Si ayer quedó en blanco pero tienes un comodín, la racha sigue viva: ese día cuenta como salvado.
export function streakNow(prof) {
  ensure(prof);
  const r = prof.racha, today = dayKey(), y = shift(today, -1), yy = shift(today, -2);
  const real = (k) => r.days.includes(k) || r.frozen.includes(k);
  const saved = !real(today) && !real(y) && real(yy) && r.freeze > 0;
  const has = (k) => real(k) || (saved && k === y);
  let k = today;
  if (!has(k)) k = shift(k, -1);
  let n = 0; while (has(k)) { n++; k = shift(k, -1); }
  return n;
}
// Estado para el aviso: si hoy aún no has jugado y la racha corre peligro.
export function streakRisk(prof) {
  ensure(prof);
  const r = prof.racha, today = dayKey();
  if (r.days.includes(today)) return 'safe';
  return streakNow(prof) > 0 ? 'risk' : 'none';
}

// Al terminar un debate: suma a las misiones, marca el día y paga lo que toque.
// Devuelve { fp, lines:[texto] } para enseñarlo en el veredicto.
export function onDebate(prof, c) {
  const m = ensure(prof), r = prof.racha, today = dayKey(), lines = [], done = { d: 0, w: 0, chest: false };
  let fp = 0;
  const first = !r.days.includes(today);
  // racha: si ayer quedó en blanco pero anteayer jugaste, un comodín de racha la salva
  if (first) {
    const y = shift(today, -1), yy = shift(today, -2), has = (k) => r.days.includes(k) || r.frozen.includes(k);
    if (!has(y) && has(yy) && r.freeze > 0) { r.freeze--; r.frozen.push(y); lines.push('Tu comodín de racha ha salvado el día que no jugaste.'); }
    r.days.push(today);
    r.days = r.days.slice(-400); r.frozen = r.frozen.slice(-60);
  }
  const s = streakNow(prof); r.best = Math.max(r.best, s);
  for (const [d, p] of STREAK_PRIZES) if (s >= d && r.paid < d) { r.paid = d; fp += p; lines.push(`¡Racha de ${d} días! +${p} FP`); }
  if (s === 1 && r.paid > 1) r.paid = 0; // racha nueva: los premios vuelven a estar disponibles
  // misiones
  const step = (list, kind) => list.forEach((st) => {
    const d = def(st.id); if (!d || st.p >= d.n) return;
    st.p = Math.min(d.n, st.p + (d.add(c, first) || 0));
    if (st.p >= d.n) { fp += d.fp; done[kind]++; lines.push(`Misión cumplida: ${d.nm} · +${d.fp} FP`); }
  });
  step(m.list, 'd'); step(m.wlist, 'w');
  if (!m.chest && m.list.every((st) => st.p >= def(st.id).n)) { m.chest = true; done.chest = true; fp += ALL_DONE_FP; lines.push(`Cofre del día: tres misiones completadas · +${ALL_DONE_FP} FP`); }
  return { fp, lines, done };
}

/* ---------- vistas ---------- */
const flame = (cls = '') => `<svg class="flame ${cls}" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1c5 6 9 10 9 16a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 5-1-5 0-9 2-12z" fill="currentColor"/><path d="M12 13c2 3 4 5 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1 .5 2 1.5 2-.5-2 0-4 .5-6z" fill="#ffe7a0"/></svg>`;
export { flame };

export function missionsHtml(prof) {
  const m = ensure(prof);
  const row = (st) => { const v = missionView(st), pct = Math.round(v.p / v.n * 100); return `<li class="mis${v.done ? ' done' : ''}"><div class="mtop"><b>${v.nm}</b><span class="mfp">${v.done ? 'Cobrado' : '+' + v.fp + ' FP'}</span></div><div class="mbar"><i style="width:${pct}%"></i></div><small>${v.p} / ${v.n}</small></li>`; };
  const nDone = m.list.filter((st) => missionView(st).done).length;
  return `<div class="mhead"><b>Hoy</b><span>${nDone} de 3 · ${m.chest ? 'cofre abierto' : `completa las tres y abre el cofre: +${ALL_DONE_FP} FP`}</span></div>
   <ul class="mlist">${m.list.map(row).join('')}</ul>
   <div class="mhead"><b>Esta semana</b><span>se renuevan el lunes</span></div>
   <ul class="mlist">${m.wlist.map(row).join('')}</ul>`;
}

export function calendarHtml(prof) {
  ensure(prof);
  const r = prof.racha, today = dayKey(), s = streakNow(prof), risk = streakRisk(prof);
  const start = shift(weekKey(today), -28); // cinco semanas, de lunes a domingo
  const cells = [];
  for (let i = 0; i < 35; i++) {
    const k = shift(start, i), fut = k > today;
    const st = r.days.includes(k) ? 'on' : r.frozen.includes(k) ? 'ice' : fut ? 'fut' : 'off';
    cells.push(`<span class="cd ${st}${k === today ? ' today' : ''}" title="${k}">${st === 'on' ? flame() : st === 'ice' ? '❄' : parse(k).getUTCDate()}</span>`);
  }
  const next = STREAK_PRIZES.find(([d]) => d > s);
  return `<div class="rhead">${flame(s ? 'big on' : 'big')}<div><b>${s}</b><span>${s === 1 ? 'día seguido' : 'días seguidos'}</span></div></div>
   <p class="hint">${risk === 'risk' ? `<b class="warn">¡Tu racha corre peligro!</b> Juega un debate hoy para mantenerla.` : risk === 'safe' ? 'Hoy ya has jugado: racha a salvo.' : 'Juega un debate hoy para empezar una racha.'}
   Récord: ${r.best} días.${next ? ` Al llegar a ${next[0]} días cobras +${next[1]} FP.` : ''}</p>
   <div class="cal"><span class="cw">L</span><span class="cw">M</span><span class="cw">X</span><span class="cw">J</span><span class="cw">V</span><span class="cw">S</span><span class="cw">D</span>${cells.join('')}</div>
   <div class="freeze"><div><b>Comodines de racha: ${r.freeze} / ${FREEZE_MAX}</b><p class="hint">Si un día no juegas, se gasta uno solo y la racha sigue.</p></div>
   <button class="btn ghost" id="buyfreeze" ${r.freeze >= FREEZE_MAX || prof.fp < FREEZE_FP ? 'disabled' : ''}>Comprar · ${FREEZE_FP} FP</button></div>`;
}
