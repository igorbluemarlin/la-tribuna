// Progresión y colección: nivel de orador y títulos, árbol de habilidades, temporada mensual con su pase gratuito,
// afinidad con cada juez, mascotas que evolucionan y récords. Todo vive en el perfil del navegador.
// Regla de oro de los premios: cada umbral paga una sola vez (se anota lo pagado) y si se cruzan varios a la vez, se pagan todos.
import { dayKey, CATS } from './topics.js';
import { JUDGES } from './judges.js';

/* ---------- perfil ---------- */
// Completa en el sitio los apartados nuevos (perfiles antiguos o vacíos). Nunca sustituye objetos ya existentes.
export function ensure(prof) {
  const def = { xp: 0, lvl: 1, title: '', titles: [], skills: [], af: {}, afPaid: {}, petxp: {}, season: null, seasons: [], cards: [], recs: {}, duels: { w: 0, l: 0, d: 0 }, duelSeen: [], sfx: true, notif: false, notified: '' };
  for (const [k, v] of Object.entries(def)) if (prof[k] == null) prof[k] = JSON.parse(JSON.stringify(v));
  for (const c of START_CARDS) if (!prof.cards.includes(c)) prof.cards.push(c);
  seasonNow(prof);
  return prof;
}

/* ---------- nivel y títulos ---------- */
export const need = (lvl) => 120 + 40 * (lvl - 1); // XP para pasar del nivel lvl al siguiente
export const LEVEL_FP = 30;
export const TITLES = [[1, 'Becario de tertulia'], [3, 'Tertuliano en prácticas'], [5, 'Colaborador habitual'], [8, 'Columnista'], [11, 'Concejal'], [14, 'Alcalde'],
  [18, 'Diputado'], [22, 'Portavoz'], [26, 'Ministro'], [30, 'Vicepresidente'], [35, 'Presidente del Gobierno']];
export const levelTitle = (lvl) => TITLES.filter(([l]) => l <= lvl).pop()[1];
export function unlockedTitles(prof) { return [...TITLES.filter(([l]) => l <= prof.lvl).map(([, t]) => t), ...prof.titles]; }
export const titleOf = (prof) => (prof.title && unlockedTitles(prof).includes(prof.title)) ? prof.title : levelTitle(prof.lvl);
// Suma XP; devuelve las subidas de nivel con lo que trae cada una.
export function addXp(prof, n, out) {
  prof.xp += Math.max(0, Math.round(n));
  while (prof.xp >= need(prof.lvl)) {
    prof.xp -= need(prof.lvl); prof.lvl++;
    const t = TITLES.find(([l]) => l === prof.lvl), card = CARD_LEVELS.find(([l]) => l === prof.lvl);
    if (card && !prof.cards.includes(card[1])) prof.cards.push(card[1]);
    out.fp += LEVEL_FP;
    out.levels.push({ lvl: prof.lvl, title: t ? t[1] : '', card: card ? card[1] : '' });
  }
}

/* ---------- árbol de habilidades ---------- */
// Un punto por nivel subido. Tres ramas de tres escalones; cada escalón pide el anterior.
export const SKILLS = [
  { id: 'tiempo', br: 'Retórica', t: 1, cost: 1, nm: 'Pulmón de acero', d: '+15 segundos en cada uno de tus turnos.' },
  { id: 'mano', br: 'Retórica', t: 2, cost: 2, req: 'tiempo', nm: 'Repertorio', d: 'Robas 4 cartas de retórica en vez de 3.' },
  { id: 'estrella', br: 'Retórica', t: 3, cost: 3, req: 'mano', nm: 'Showman', d: 'El bonus de estilo paga un 50 % más.' },
  { id: 'dato2', br: 'Estrategia', t: 1, cost: 1, nm: 'Hemeroteca', d: 'Puedes pedir un segundo dato en cada debate.' },
  { id: 'obj2', br: 'Estrategia', t: 2, cost: 2, req: 'dato2', nm: 'Leguleyo', d: 'Si el moderador rechaza tu objeción, puedes protestar otra vez.' },
  { id: 'espia', br: 'Estrategia', t: 3, cost: 3, req: 'obj2', nm: 'Fontanero', d: 'Ves el humor de los cinco jueces antes de empezar (sin él, solo el de dos).' },
  { id: 'simpatia', br: 'Carisma', t: 1, cost: 1, nm: 'Don de gentes', d: 'Ganas un 50 % más de afinidad con los jueces.' },
  { id: 'mecenas', br: 'Carisma', t: 2, cost: 2, req: 'simpatia', nm: 'Mecenas', d: '+25 % de FP por victoria y por bonus de estilo.' },
  { id: 'domador', br: 'Carisma', t: 3, cost: 3, req: 'mecenas', nm: 'Domador', d: 'Tu mascota crece el doble de rápido.' }
];
export const RESPEC_FP = 200;
export const has = (prof, id) => prof.skills.includes(id);
export const pointsTotal = (prof) => prof.lvl - 1;
export const pointsFree = (prof) => pointsTotal(prof) - prof.skills.reduce((n, id) => n + (SKILLS.find((s) => s.id === id) || { cost: 0 }).cost, 0);
export function canLearn(prof, s) { return !has(prof, s.id) && (!s.req || has(prof, s.req)) && pointsFree(prof) >= s.cost; }
export function learn(prof, id) { const s = SKILLS.find((x) => x.id === id); if (!s || !canLearn(prof, s)) return false; prof.skills.push(id); return true; }

/* ---------- cartas de retórica (catálogo y colección) ---------- */
// Las condiciones y efectos viven en rhetoric.js; aquí solo qué cartas tienes y cómo se consiguen.
export const START_CARDS = ['anecdota', 'dato', 'pregunta', 'tres', 'refuta'];
export const CARD_LEVELS = [[3, 'tierra'], [5, 'cercania'], [7, 'golpe'], [9, 'cita']];
export const PASS_CARDS = ['futuro', 'pasion', 'espejo'];

/* ---------- temporada mensual y pase gratuito ---------- */
export const PASS_LEVELS = 20, PASS_SP = 60;
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function seasonInfo(key = dayKey().slice(0, 7)) {
  const [y, m] = key.split('-').map(Number);
  const theme = CATS[(y * 12 + m - 1) % CATS.length];
  const end = new Date(Date.UTC(y, m, 1)); // primer día del mes siguiente
  return { key, nm: `Temporada de ${MES[m - 1]}`, mes: MES[m - 1], year: y, theme, end };
}
// Premios del pase, nivel a nivel. Los objetos exclusivos no se venden en la tienda.
export const PASS = [
  null,
  { fp: 30 }, { card: 'futuro' }, { fp: 40 }, { title: 'Promesa de la temporada' }, { fp: 50 },
  { card: 'pasion' }, { fp: 50 }, { item: 'acc:medalla' }, { fp: 60 }, { item: 'atril:neon' },
  { fp: 60 }, { card: 'espejo' }, { fp: 70 }, { item: 'fondo:confeti' }, { title: 'Estrella de la temporada' },
  { fp: 80 }, { item: 'focos:arcoiris' }, { fp: 90 }, { fp: 100 }, { item: 'pet:buho', trophy: true }
];
export const DUP_FP = 100; // si ya tenías el objeto o la carta del pase, cobras esto
export function seasonNow(prof) {
  const k = dayKey().slice(0, 7);
  let s = prof.season;
  if (!s || s.key !== k) {
    s = prof.season = { key: k, sp: 0, claimed: 0, debates: 0, wins: 0, votes: 0 };
  }
  return s;
}
export const passLevel = (s) => Math.min(PASS_LEVELS, Math.floor(s.sp / PASS_SP));
// Suma puntos de temporada y cobra los niveles del pase alcanzados. out recoge lo ganado.
export function addSp(prof, n, out) {
  const s = seasonNow(prof);
  s.sp += Math.max(0, Math.round(n));
  while (s.claimed < passLevel(s)) {
    s.claimed++;
    const r = PASS[s.claimed], got = { lvl: s.claimed, txt: '' };
    if (r.fp) { out.fp += r.fp; got.txt = `+${r.fp} FP`; }
    if (r.card) { if (prof.cards.includes(r.card)) { out.fp += DUP_FP / 2; got.txt = `carta repetida: +${DUP_FP / 2} FP`; } else { prof.cards.push(r.card); got.txt = 'nueva carta de retórica'; got.card = r.card; } }
    if (r.title) { if (!prof.titles.includes(r.title)) prof.titles.push(r.title); got.txt = `título «${r.title}»`; }
    if (r.item) { if (prof.owned.includes(r.item)) { out.fp += DUP_FP; got.txt = `objeto repetido: +${DUP_FP} FP`; } else { prof.owned.push(r.item); got.txt = 'objeto exclusivo'; got.item = r.item; } }
    if (r.trophy) { got.txt += ' y trofeo de temporada'; if (!prof.seasons.some((x) => x.key === s.key)) prof.seasons.push({ key: s.key, nm: seasonInfo(s.key).nm, fecha: Date.now() }); }
    out.pass.push(got);
  }
}

/* ---------- afinidad con cada juez ---------- */
export const AF_LEVELS = [[0, 'Desconocido'], [5, 'Conocido'], [15, 'Simpatizante'], [30, 'Aliado'], [50, 'Incondicional']];
export const AF_FP = [0, 0, 40, 80, 150];
export const afLevel = (n) => { let i = 0; AF_LEVELS.forEach(([t], k) => { if (n >= t) i = k; }); return i; };
// Tres confidencias por juez: se desbloquean al subir de afinidad.
export const STORIES = {
  prog: ['Da clase de Historia en un instituto de Vallecas desde hace quince años.', 'Cada septiembre compra con su sueldo el material que a algunos alumnos les falta.', 'Su primer alumno que llegó a la universidad ahora es profesor en su mismo instituto.'],
  lib: ['Viaja tanto por trabajo que conoce mejor el AVE que su barrio.', 'Lleva una hoja de cálculo con todo lo que gasta, hasta los cafés.', 'Montó una empresa a los 24; quebró y dice que fue lo mejor que le pasó.'],
  cons: ['Canta en el coro de su parroquia en Valladolid.', 'Es el primero de su familia que va a la universidad.', 'Los domingos come con sus abuelos, sin falta, aunque tenga examen el lunes.'],
  pop: ['Ha recorrido más de un millón de kilómetros con su camión.', 'En la cabina lleva una foto de sus hijas y una radio que no apaga nunca.', 'Votó a cuatro partidos distintos y dice que ninguno le ha llamado nunca para preguntar.'],
  jov: ['Pone cañas en Triana y estudia de madrugada.', 'Su sueño es abrir un bar con conciertos en directo.', 'Se enganchó a los debates por un vídeo de dos minutos y ahora no se pierde uno.'],
  eco: ['Ha buceado en todas las reservas marinas del Mediterráneo español.', 'Va a trabajar en bici aunque llueva.', 'Lleva un registro de las praderas de posidonia desde que era becaria.'],
  soc: ['Hace turnos de noche en urgencias en Badalona.', 'Aprendió catalán, castellano, árabe y algo de urdu en la sala de espera.', 'Dice que la política se entiende mejor a las cuatro de la mañana en un hospital.'],
  pat: ['Tiene dos restaurantes en Madrid y empezó fregando platos.', 'Lleva la bandera en la pulsera y la receta del cocido de su madre en la cabeza.', 'Da trabajo a cocineros de seis países distintos y presume de ello.'],
  per: ['Su librería de Girona tiene más de cien años y era de su abuelo.', 'Lee en catalán, castellano, francés y occitano.', 'Organiza un club de lectura donde se discute de todo, menos de fútbol.'],
  rur: ['Cultivó cereal en Soria durante cuarenta años.', 'En su pueblo quedan diecinueve vecinos en invierno y doscientos en agosto.', 'Aprendió a usar el móvil para hablar con sus nietos de Barcelona.']
};
// Suma afinidad tras un debate y paga los umbrales nuevos. out recoge lo ganado.
export function addAffinity(prof, votes, res, out) {
  const mult = has(prof, 'simpatia') ? 1.5 : 1;
  for (const id of Object.keys(votes)) {
    const r = res[id]; if (!r || r.abst) continue;
    const before = afLevel(prof.af[id] || 0);
    const gain = Math.round(((votes[id] === 'jugador' ? 3 : 1) + (r.sc && r.sc.valores[0] >= 8 ? 1 : 0)) * mult);
    prof.af[id] = (prof.af[id] || 0) + gain;
    const now = afLevel(prof.af[id]), paid = prof.afPaid[id] || 0;
    for (let l = Math.max(paid, before) + 1; l <= now; l++) {
      const j = JUDGES.find((x) => x.id === id);
      out.fp += AF_FP[l];
      if (l === 3) prof.titles.includes('Aliado de ' + j.nm) || prof.titles.push('Aliado de ' + j.nm);
      if (l === 4) prof.titles.includes('Ídolo de ' + j.nm) || prof.titles.push('Ídolo de ' + j.nm);
      out.af.push({ id, nm: j.nm, lvl: l, lvlNm: AF_LEVELS[l][1], fp: AF_FP[l] });
    }
    prof.afPaid[id] = Math.max(paid, now);
  }
}

/* ---------- mascotas que evolucionan ---------- */
export const PET_STAGES = [[0, 'Cría'], [80, 'Joven'], [250, 'Adulta'], [600, 'Legendaria']];
export const petStage = (xp) => { let i = 0; PET_STAGES.forEach(([t], k) => { if ((xp || 0) >= t) i = k; }); return i; };
export function addPetXp(prof, pet, win, out) {
  if (!pet || pet === 'nada') return;
  const before = petStage(prof.petxp[pet]);
  prof.petxp[pet] = (prof.petxp[pet] || 0) + (10 + (win ? 10 : 0)) * (has(prof, 'domador') ? 2 : 1);
  const now = petStage(prof.petxp[pet]);
  if (now > before) out.pet = { pet, stage: now, nm: PET_STAGES[now][1] };
}

/* ---------- récords ---------- */
export function updateRecords(prof, d) {
  const r = prof.recs;
  r.maxVotes = Math.max(r.maxVotes || 0, d.pv);
  r.maxPts = Math.max(r.maxPts || 0, d.puntos);
  if (d.win && d.iv === 0 && d.pv === 5) r.unanimes = (r.unanimes || 0) + 1;
  r.maxStyle = Math.max(r.maxStyle || 0, d.styleN || 0);
  r.cards = (r.cards || 0) + (d.cardsHit || 0);
}
