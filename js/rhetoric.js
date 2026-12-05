// Cartas de retórica, humor del juez, rivales con personalidad, bonus de estilo y duelos por enlace.
// Las comprobaciones son heurísticas sobre el texto (sin IA): rápidas, deterministas y explicables al jugador.
import { seeded } from './topics.js';

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const has = (t, list) => list.some((w) => (' ' + t + ' ').includes(' ' + w + ' ') || (w.endsWith('*') && (' ' + t).includes(' ' + w.slice(0, -1))));
const count = (s, ch) => (String(s).match(new RegExp('\\' + ch, 'g')) || []).length;

/* ---------- cartas de retórica ---------- */
// j: jueces a los que les gusta ('all' = todos). k: qué nota suben. test(t) mira el texto del jugador.
// t = { all: todo lo que dijo (normalizado), raw: texto original, cierre, apertura }
export const CARDS = [
  { id: 'anecdota', nm: 'Anécdota personal', how: 'Cuenta algo que te pasó o que viste («recuerdo cuando…», «mi abuela…»).', k: 'valores', j: ['pop', 'jov', 'rur', 'soc'],
    test: (t) => has(t.all, ['recuerdo', 'una vez', 'mi abuel*', 'mi madre', 'mi padre', 'mi herman*', 'conozco a', 'me paso', 'mi vecin*', 'cuando yo']) },
  { id: 'dato', nm: 'Dato demoledor', how: 'Usa al menos una cifra o un porcentaje.', k: 'fondo', j: ['lib', 'eco', 'cons'], test: (t) => /\d/.test(t.raw) },
  { id: 'pregunta', nm: 'Pregunta retórica', how: 'Lanza al menos dos preguntas al jurado.', k: 'forma', j: 'all', test: (t) => count(t.raw, '?') >= 2 },
  { id: 'tres', nm: 'Regla de tres', how: 'Enumera en tres partes («primero…, segundo…, tercero…» o «A, B y C»).', k: 'forma', j: 'all',
    test: (t) => (has(t.all, ['primero', 'en primer lugar']) && has(t.all, ['segundo', 'en segundo lugar'])) || /[a-záéíóúñ]+, [a-záéíóúñ ]{2,40}? y [a-záéíóúñ]+/i.test(t.raw) },
  { id: 'refuta', nm: 'Refutación directa', how: 'Contesta al rival por su nombre («mi rival dice…», «se equivoca…»).', k: 'fondo', j: 'all',
    test: (t) => has(t.all, ['mi rival', 'el rival', 'usted dice', 'ha dicho', 'se equivoca', 'es falso', 'mi oponente', 'la ia dice', 'dice que']) },
  { id: 'tierra', nm: 'Apelación a la tierra', how: 'Habla de pueblos, barrios o de tu tierra.', k: 'valores', j: ['rur', 'per', 'pat'],
    test: (t) => has(t.all, ['pueblo*', 'barrio*', 'mi tierra', 'el campo', 'comarca*', 'provincia*', 'nuestra tierra', 'mi ciudad']) },
  { id: 'cercania', nm: 'Cercanía', how: 'Habla al jurado de tú a tú: sus familias, sus hijos, su día a día.', k: 'valores', j: ['soc', 'prog', 'jov'],
    test: (t) => has(t.all, ['ustedes', 'vosotros', 'sus hijos', 'vuestros hijos', 'su familia', 'cualquiera de', 'como usted', 'en su casa']) },
  { id: 'golpe', nm: 'Golpe de efecto', how: 'Termina tu cierre con una exclamación.', k: 'forma', j: 'all', test: (t) => /!\s*$/.test(t.cierre) || count(t.cierre, '!') >= 2 },
  { id: 'cita', nm: 'Cita célebre', how: 'Cita a alguien («como dijo…», o una frase entre comillas).', k: 'fondo', j: ['cons', 'per', 'lib'],
    test: (t) => /[«"“][^»"”]{8,}[»"”]/.test(t.raw) || has(t.all, ['como dijo', 'como decia', 'decia mi', 'dijo una vez', 'escribio']) },
  { id: 'futuro', nm: 'Mirada al futuro', how: 'Habla del futuro y de las próximas generaciones.', k: 'valores', j: ['eco', 'jov', 'prog'],
    test: (t) => has(t.all, ['futuro', 'nuestros hijos', 'nuestros nietos', 'generaciones', 'dentro de', 'el dia de manana', 'proximos anos']) },
  { id: 'pasion', nm: 'Pasión', how: 'Pon energía: al menos dos exclamaciones.', k: 'forma', j: ['pop', 'jov', 'pat'], test: (t) => count(t.raw, '!') >= 2 },
  { id: 'espejo', nm: 'Concesión elegante', how: 'Reconoce algo al rival antes de rebatirlo («tiene razón en…, pero…»).', k: 'valores', j: 'all',
    test: (t) => has(t.all, ['tiene razon', 'reconozco', 'es cierto que', 'le concedo', 'admito que', 'en eso coincido']) }
];
export const card = (id) => CARDS.find((c) => c.id === id);
export function drawHand(owned, n) {
  const a = owned.filter(card); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; }
  return a.slice(0, n);
}
// Dibujo de la carta (para la mano y la colección). Colores literales.
const KCOL = { fondo: '#4b8cf5', forma: '#f2a33a', valores: '#35c27f' };
export function cardHtml(c, opts = {}) {
  const st = opts.locked ? ' locked' : opts.on ? ' on' : '';
  return `<${opts.btn ? 'button type="button"' : 'div'} class="rcard${st}" ${opts.btn ? `data-card="${c.id}" aria-pressed="${!!opts.on}"` : ''} style="--k:${KCOL[c.k]}">
   <span class="rk">+1 ${c.k}</span><b>${opts.locked ? '???' : c.nm}</b><span class="rh">${opts.locked ? (opts.lockTxt || 'Bloqueada') : c.how}</span>
   <small>${opts.locked ? '' : c.j === 'all' ? 'Con todo el jurado' : 'Con ' + c.j.length + ' jueces'}${opts.weak ? ' · <em>×2 contra este rival</em>' : ''}</small></${opts.btn ? 'button' : 'div'}>`;
}

/* ---------- humor del juez ---------- */
// Cada humor añade una línea al prompt del juez y un ajuste simétrico (vale igual para el jugador que para la IA).
export const MOODS = [
  { id: 'datos', nm: 'Con ganas de datos', ico: '📊', p: 'Hoy das más valor a las cifras y a los ejemplos concretos.', tip: '+1 de fondo a quien dé cifras.' },
  { id: 'prisa', nm: 'Con prisa', ico: '⏱', p: 'Hoy tienes prisa: premias ir al grano.', tip: '+1 de forma a quien hable menos.' },
  { id: 'sensible', nm: 'Sensible', ico: '💗', p: 'Hoy estás sensible: valoras que se hable de personas reales.', tip: '+1 de valores a quien hable de personas y familias.' },
  { id: 'grunon', nm: 'Gruñón', ico: '😤', p: 'Hoy estás de mal humor y eres más duro con las notas.', tip: 'Pone un punto menos en todo, a los dos.' },
  { id: 'risueno', nm: 'Risueño', ico: '😄', p: 'Hoy estás de buen humor y agradeces la energía.', tip: '+1 de forma a quien exclame más.' },
  { id: 'esceptico', nm: 'Escéptico', ico: '🧐', p: 'Hoy desconfías de todo y exiges pruebas.', tip: '−1 de fondo a quien no dé ninguna cifra.' }
];
export const mood = (id) => MOODS.find((m) => m.id === id);
export function drawMoods(panelIds, seed) {
  const rnd = seeded('humor-' + seed);
  const out = {}; panelIds.forEach((id) => { out[id] = MOODS[Math.floor(rnd() * MOODS.length)].id; });
  return out;
}
// Qué humores ves antes de empezar: dos (fijos por semilla) o los cinco con la habilidad Fontanero.
export function visibleMoods(panelIds, seed, all) { if (all) return panelIds; const rnd = seeded('ver-' + seed); return [...panelIds].sort(() => rnd() - .5).slice(0, 2); }

/* ---------- rivales con personalidad ---------- */
export const RIVALS = {
  tertuliana: { nm: 'La Tertuliana', st: 'Tu estilo: tertuliana de sobremesa, irónica, con frases hechas y anécdotas de la calle.', weak: 'dato', weakTxt: 'se queda sin respuesta ante las cifras' },
  tecnocrata: { nm: 'El Tecnócrata', st: 'Tu estilo: tecnócrata frío, todo son cifras, informes y eficiencia, nada de emociones.', weak: 'anecdota', weakTxt: 'no sabe qué hacer con las historias de la gente' },
  demagogo: { nm: 'El Demagogo', st: 'Tu estilo: demagogo, prometes mucho y apelas a las emociones y a "la gente".', weak: 'refuta', weakTxt: 'se desmonta si le rebates punto por punto' },
  filosofa: { nm: 'La Filósofa', st: 'Tu estilo: filósofa, citas a pensadores y haces preguntas profundas, a veces muy abstractas.', weak: 'tierra', weakTxt: 'flojea cuando bajas el debate a tierra' }
};
export const RIVAL_IDS = Object.keys(RIVALS);
export const pickRival = (seed) => RIVAL_IDS[Math.floor(seeded('rival-' + seed)() * RIVAL_IDS.length)];
// Complemento del robot de la IA según su personalidad (se dibuja encima del robot, viewBox 160×132).
export function rivalAcc(id) {
  const o = 'stroke="#2a1220" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  return {
    tertuliana: `<path d="M72 4Q80 -2 80 4Q80 -2 88 4Q86 10 80 6Q74 10 72 4Z" fill="#f07ab0" ${o}/><g fill="#fff6e8" ${o}><circle cx="62" cy="58" r="2.6"/><circle cx="70" cy="61" r="2.6"/><circle cx="80" cy="62" r="2.6"/><circle cx="90" cy="61" r="2.6"/><circle cx="98" cy="58" r="2.6"/></g>`,
    tecnocrata: `<g fill="none" stroke="#e9e3ee" stroke-width="2.2"><rect x="61" y="19" width="16" height="13" rx="2"/><rect x="83" y="19" width="16" height="13" rx="2"/><path d="M77 25H83"/></g><path d="M77 52H83L85 58L80 66L75 58Z" fill="#2f5fb3" ${o}/>`,
    demagogo: `<path d="M110 40L126 32V52L110 46Z" fill="#f2c233" ${o}/><rect x="104" y="40" width="7" height="7" rx="2" fill="#f2c233" ${o}/><path d="M128 36Q132 42 128 48M131 33Q137 42 131 51" stroke="#f2c233" stroke-width="1.6" fill="none"/><circle cx="68" cy="58" r="3.2" fill="#d8343a" ${o}/>`,
    filosofa: `<g fill="#6fbf5a" ${o}><ellipse cx="58" cy="12" rx="3" ry="6" transform="rotate(-50 58 12)"/><ellipse cx="66" cy="7" rx="3" ry="6" transform="rotate(-20 66 7)"/><ellipse cx="94" cy="7" rx="3" ry="6" transform="rotate(20 94 7)"/><ellipse cx="102" cy="12" rx="3" ry="6" transform="rotate(50 102 12)"/></g><path d="M66 62Q80 70 94 62" stroke="#e9e3ee" stroke-width="2" fill="none"/>`
  }[id] || '';
}

/* ---------- análisis del texto y bonus ---------- */
export function textInfo(turns) {
  const p = turns.filter((t) => t.who === 'p' && t.text !== '(No intervino.)'), ia = turns.filter((t) => t.who === 'ia');
  const raw = p.map((t) => t.text).join(' '), iraw = ia.map((t) => t.text).join(' ');
  const cierre = (p.filter((t) => t.rd === 'Cierre').pop() || { text: '' }).text, apertura = (p.find((t) => t.rd === 'Apertura') || { text: '' }).text;
  return { raw, all: norm(raw), cierre, apertura, iraw, iall: norm(iraw), pw: (raw.match(/\S+/g) || []).length, iw: (iraw.match(/\S+/g) || []).length };
}
// Cartas que se han cumplido en el discurso del jugador.
export const cardsHit = (chosen, ti) => (chosen || []).filter((id) => { const c = card(id); try { return c && c.test(ti); } catch (e) { return false; } });
// Ajustes de un juez concreto: devuelve { fondo:[p,i], forma:[p,i], valores:[p,i], tags:[] }.
export function adjust(jid, ti, hit, rivalId, moodId) {
  const a = { fondo: [0, 0], forma: [0, 0], valores: [0, 0], tags: [] };
  for (const id of hit) {
    const c = card(id); if (c.j !== 'all' && !c.j.includes(jid)) continue;
    const n = rivalId && RIVALS[rivalId] && RIVALS[rivalId].weak === id ? 2 : 1;
    a[c.k][0] += n; a.tags.push(`+${n} ${c.k} por «${c.nm}»${n > 1 ? ' (punto débil del rival)' : ''}`);
  }
  const iti = { raw: ti.iraw };
  switch (moodId) {
    case 'datos': if (/\d/.test(ti.raw)) { a.fondo[0]++; a.tags.push('+1 fondo: tenía ganas de datos'); } if (/\d/.test(iti.raw)) a.fondo[1]++; break;
    case 'prisa': if (ti.pw && ti.pw < ti.iw) { a.forma[0]++; a.tags.push('+1 forma: fuiste al grano y tenía prisa'); } else if (ti.iw < ti.pw) a.forma[1]++; break;
    case 'sensible': { const w = ['personas', 'familias', 'gente', 'vecinos', 'ninos', 'mayores', 'trabajadores']; if (has(ti.all, w)) { a.valores[0]++; a.tags.push('+1 valores: hablaste de personas'); } if (has(ti.iall, w)) a.valores[1]++; break; }
    case 'grunon': for (const k of ['fondo', 'forma', 'valores']) { a[k][0]--; a[k][1]--; } a.tags.push('Gruñón: un punto menos en todo, a los dos'); break;
    case 'risueno': { const p = count(ti.raw, '!'), i = count(ti.iraw, '!'); if (p > i) { a.forma[0]++; a.tags.push('+1 forma: le gustó tu energía'); } else if (i > p) a.forma[1]++; break; }
    case 'esceptico': if (!/\d/.test(ti.raw)) { a.fondo[0]--; a.tags.push('−1 fondo: escéptico y sin cifras'); } if (!/\d/.test(ti.iraw)) a.fondo[1]--; break;
  }
  return a;
}

// Bonus de estilo: no cambian los votos, pagan FP y XP.
export const STYLE_FP = 10, STYLE_XP = 15;
export function styleBonus(ti, turns, ctx) {
  const out = [];
  const p = turns.filter((t) => t.who === 'p');
  if (/!\s*$/.test(ti.cierre.trim()) && (ti.cierre.match(/\S+/g) || []).length >= 12) out.push({ id: 'cierre', nm: 'Cierre memorable' });
  if (ctx.ansLeft != null && ctx.ansLeft >= 12 && (((p.find((t) => t.rd === 'Respuesta') || {}).text || '').match(/\S+/g) || []).length >= 10) out.push({ id: 'relampago', nm: 'Respuesta relámpago' });
  const iw = ti.iall.split(' ');
  for (let i = 0; i + 5 <= iw.length; i++) { if ((' ' + ti.all + ' ').includes(' ' + iw.slice(i, i + 5).join(' ') + ' ')) { out.push({ id: 'citarival', nm: 'Cita al rival' }); break; } }
  const mul = (' ' + ti.all + ' ').match(/ (eh|em|ehh|mmm|o sea|pues nada|bueno pues) /g) || [];
  if (ti.pw >= 60 && mul.length <= 1) out.push({ id: 'muletillas', nm: 'Sin muletillas' });
  if (count(ti.apertura, '?') >= 1) out.push({ id: 'alaire', nm: 'Pregunta al aire' });
  if (ctx.effort >= .8) out.push({ id: 'incansable', nm: 'Orador incansable' });
  return out;
}

/* ---------- duelo por enlace ---------- */
// El enlace lleva todo lo necesario para repetir el mismo debate: moción, jurado, rival, humores y el resultado del retador.
export function encodeDuel(o) {
  const b = new TextEncoder().encode(JSON.stringify(o));
  let s = ''; b.forEach((x) => { s += String.fromCharCode(x); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeDuel(str) {
  try {
    const s = atob(String(str).replace(/-/g, '+').replace(/_/g, '/'));
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0))));
    if (!o || typeof o.m !== 'string' || !Array.isArray(o.p) || o.p.length !== 5) return null;
    return o;
  } catch (e) { return null; }
}
// Quién gana un duelo: más votos; a igualdad, más puntos de los jueces; si no, empate.
export const duelOutcome = (a, b) => a.pv !== b.pv ? (a.pv > b.pv ? 1 : -1) : a.pts !== b.pts ? (a.pts > b.pts ? 1 : -1) : 0;
