import { CONFIG } from './config.js';
import { CATS, ANGLES, ALL, dailyMotion, nextMotion, dayKey, seeded, catOf } from './topics.js';
import { JUDGES, drawPanel, portrait, judge as J } from './judges.js';
import * as AI from './engine.js';
import * as Voice from './voice.js';
import * as Rank from './ranking.js';
import { ACHIEVEMENTS, TIERS, checkAchievements, settleTrophies, trophySvg } from './achievements.js';
import { ensure as ensureMis, onDebate, missionsHtml, calendarHtml, streakNow, streakRisk, flame, FREEZE_FP, FREEZE_MAX } from './missions.js';
import { CATALOG, LOOK0, avatarPod, avatarFull, petIcon, itemName, price, owns, payMilestones, nextMilestone, MILESTONE, MILESTONE_FP, WIN_FP } from './avatar.js';
import { drawCard, shareCard } from './share.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtT = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const words = (t) => (t.trim().match(/\S+/g) || []).length;
const clip = (t, n) => { const w = String(t).trim().split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : String(t).trim(); };
// Normaliza para comparar citas: sin tildes, sin signos, minúsculas.
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
// ¿La cita aparece de verdad en el texto? (comprueba sus primeras cinco palabras seguidas)
const quoted = (cita, text) => { const w = norm(cita).split(' ').filter(Boolean); return w.length >= 3 && norm(text).includes(w.slice(0, 5).join(' ')); };
const fdate = (ts) => new Date(ts).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
const URL0 = location.origin + location.pathname;

const FMTS = {
  rapido: { nm: 'Rápido', r: [['Apertura', 90], ['Cierre', 60]] },
  normal: { nm: 'Normal', r: [['Apertura', 120], ['Réplica', 90], ['Cierre', 60]] },
  largo: { nm: 'Largo', r: [['Apertura', 120], ['Réplica', 90], ['Cruce', 60], ['Cierre', 60]] }
};
const GOALS = {
  Apertura: 'Presenta tu postura con claridad y tus dos o tres argumentos principales.',
  Réplica: 'Rebate los argumentos concretos del rival y refuerza los tuyos.',
  Cruce: 'Responde a la pregunta del rival si te la ha hecho, y lánzale una pregunta incisiva.',
  Cierre: 'Resume por qué has ganado, sin argumentos nuevos, y termina con una frase memorable.',
  Respuesta: 'Responde a la pregunta del juez sin rodeos. Tienes 30 segundos.'
};
const DIFS = {
  aprendiz: { nm: 'Aprendiz', elo: 1000, temp: 1.0, st: 'Eres un debatiente novato: argumentos sencillos, uno de ellos flojo o con un fallo lógico evidente, sin datos y sin rebatir a fondo.' },
  tertuliano: { nm: 'Tertuliano', elo: 1300, temp: 0.85, st: 'Eres un tertuliano de televisión curtido: frases contundentes, algún dato aproximado, atacas los puntos débiles del rival y a veces cuelas alguna falacia.' },
  maestro: { nm: 'Maestro', elo: 1600, temp: 0.7, st: 'Eres campeón nacional de debate: estructura impecable, ejemplos concretos, refutas punto por punto lo que dijo el rival, anticipas objeciones y apelas a valores de públicos de ideologías distintas.' },
  jefe: { nm: 'El Catedrático', elo: 1800, temp: 0.65, st: 'Eres el jefe final: un catedrático de retórica implacable e irónico. Estructura impecable, ejemplos concretos, señalas cada contradicción del rival por su nombre, anticipas sus objeciones y cierras con una frase demoledora.' }
};
// Campaña: diez debates seguidos con dificultad creciente y el jefe final.
const CAMP = [['aprendiz', 'rapido'], ['aprendiz', 'rapido'], ['aprendiz', 'normal'], ['tertuliano', 'rapido'], ['tertuliano', 'normal'], ['tertuliano', 'normal'], ['maestro', 'normal'], ['maestro', 'normal'], ['maestro', 'largo'], ['jefe', 'largo']];
const FALLACIES = ['Ataque personal (ad hominem)', 'Hombre de paja', 'Falso dilema', 'Pendiente resbaladiza', 'Generalización apresurada', 'Apelación a la emoción', 'Falsa causa', 'Apelación a la autoridad', 'Apelación a la mayoría', 'Cambio de tema'];

/* ---------- estado ---------- */
const P0 = { alias: '', rating: 1200, wins: 0, losses: 0, games: 0, streak: 0, bestStreak: 0, best: 1200, hist: [], jz: {}, used: [], quality: 'ligero',
  fp: 0, fpMil: 0, owned: [], look: { ...LOOK0 }, ach: {}, achPaid: {}, mis: {}, racha: {}, daily: { last: '', streak: 0, res: null }, camp: { active: false, lvl: 1, lives: 3, best: 0, done: 0 }, frases: [] };
const fresh = () => JSON.parse(JSON.stringify(P0));
let prof = fresh();
try {
  const st = JSON.parse(localStorage.getItem('tribuna:perfil') || '{}') || {};
  prof = Object.assign(fresh(), st);
  // Perfiles antiguos: se completan los apartados nuevos sin compartir referencias con P0.
  for (const k of ['look', 'daily', 'camp']) prof[k] = Object.assign(fresh()[k], st[k] || {});
  for (const k of ['jz', 'ach', 'achPaid', 'mis', 'racha']) prof[k] = Object.assign({}, st[k] || {});
  for (const k of ['hist', 'used', 'owned', 'frases']) if (!Array.isArray(prof[k])) prof[k] = [];
  prof.bestStreak = Math.max(prof.bestStreak || 0, prof.streak || 0);
} catch (e) {}
const saveLocal = () => { try { localStorage.setItem('tribuna:perfil', JSON.stringify(prof)); } catch (e) {} };
// Hitos de ELO ya alcanzados antes de que existieran los fondos públicos: se pagan al cargar.
{ const f = payMilestones(prof); if (f) prof.fp += f; if (prof.wins > 0 && !prof.ach.primera) prof.ach.primera = Date.now(); prof.fp += settleTrophies(prof); saveLocal(); }

// Repeticiones: las últimas 20 partidas completas, aparte del perfil.
const DKEY = 'tribuna:debates';
const loadDebates = () => { try { const a = JSON.parse(localStorage.getItem(DKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
function storeDebate(rec) {
  const a = [rec, ...loadDebates()].slice(0, 20);
  while (a.length) { try { localStorage.setItem(DKEY, JSON.stringify(a)); return; } catch (e) { a.pop(); } }
}

let det = null, kind = null, engine = null, warm = null, nanoFailed = false, ranking = null, rankMsg = 'Cargando…', daily = null, dailyMsg = 'Cargando…';
const S = { view: 'home', mode: 'libre', cfg: { cat: '', side: 'azar', fmt: 'normal', dif: 'tertuliano', voice: true, preg: true }, topic: dailyMotion(), side: null, info: null, infoBusy: false, err: '', rankTab: 'reto', jk: { dato: false, obj: null } };

// Reto diario: misma moción, jurado, postura, rival y juez que pregunta para todo el mundo (semilla = fecha de Madrid).
function dailyCfg() {
  const key = dayKey(), rnd = seeded('reto-' + key);
  const panel = drawPanel([], rnd);
  return { key, topic: dailyMotion(key), panel, side: rnd() < .5 ? 'favor' : 'contra', dif: 'tertuliano', fmt: 'normal', qj: panel[Math.floor(rnd() * panel.length)].id };
}
const dailyDone = () => prof.daily.last === dayKey();
function rules() {
  if (S.mode === 'diario' && S.dcfg) return { dif: S.dcfg.dif, fmt: S.dcfg.fmt, preg: true };
  if (S.mode === 'campana') { const [dif, fmt] = CAMP[Math.min(prof.camp.lvl, 10) - 1]; return { dif, fmt, preg: true }; }
  return { dif: S.cfg.dif, fmt: S.cfg.fmt, preg: S.cfg.preg };
}
const MODE_NM = { libre: 'Debate libre', diario: 'Reto diario', campana: 'Campaña' };

/* ---------- plató ---------- */
function podSvg() {
  // La IA: un robot de tertulia con el mismo trazo cartoon que el jugador. Mismo atril (viewBox 160×132).
  const o = 'stroke="#2a1220" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  return `<svg viewBox="0 0 160 132" aria-hidden="true"><ellipse class="halo" cx="80" cy="124" rx="76" ry="8" fill="var(--ia)"/>
  <path d="M80 10V3" stroke="#2a1220" stroke-width="2.4"/><circle cx="80" cy="3" r="3.4" fill="var(--ia)" ${o}/>
  <path d="M48 70C48 56 61 50 80 50C99 50 112 56 112 70Z" fill="var(--ia)" ${o}/><path d="M66 56Q80 62 94 56" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".45"/>
  <rect x="74" y="44" width="12" height="9" fill="#4a4a5c" ${o}/>
  <rect x="49" y="21" width="8" height="16" rx="3" fill="#5a5a6e" ${o}/><rect x="103" y="21" width="8" height="16" rx="3" fill="#5a5a6e" ${o}/>
  <rect x="54" y="8" width="52" height="40" rx="14" fill="#ece6f2" ${o}/>
  <rect x="59" y="14" width="42" height="28" rx="9" fill="#17131f"/>
  <ellipse cx="70" cy="26" rx="5" ry="6.2" fill="var(--ia)"/><ellipse cx="90" cy="26" rx="5" ry="6.2" fill="var(--ia)"/>
  <circle cx="68.4" cy="23.8" r="1.8" fill="#ffffff"/><circle cx="88.4" cy="23.8" r="1.8" fill="#ffffff"/>
  <path d="M74 35Q80 39.5 86 35" stroke="var(--ia)" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M60 12Q66 9 74 9.5" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M36 66h88l-9 62H45z" fill="#4a1220" stroke="#2a1220" stroke-width="1.2"/><path d="M36 66h88l-2 9H38z" fill="var(--ia)"/><path d="M114 66l-9 62h10l9-62z" fill="rgba(0,0,0,.3)"/>
  <circle cx="61" cy="67" r="5" fill="#5a5a6e" ${o}/><circle cx="99" cy="67" r="5" fill="#5a5a6e" ${o}/>
</svg>`;
}
function drawBench() {
  $('bench').innerHTML = S.panel.map((j) => `<div class="judge" id="j-${j.id}">${portrait(j)}</div>`).join('');
  $('desk').innerHTML = S.panel.map((j) => `<div class="plate" style="--c:${j.color}"><span class="nm">${j.nm}</span><span class="pf">${esc(j.perfil)}</span></div>`).join('');
}
function drawCrowd() {
  let s = 7, out = '';
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let x = -10; x < 1010; x += 26 + rnd() * 10) out += `<use href="#head" x="${x}" y="${18 + rnd() * 14}" width="${34 + rnd() * 8}" height="52" fill="${rnd() > .5 ? '#0e0207' : '#160409'}"/>`;
  $('crowd').innerHTML = out;
}
function pods(on) {
  const inGame = ['debate', 'judging', 'verdict'].includes(S.view);
  const d = DIFS[(inGame && S.curDif) || rules().dif], sd = S.side;
  $('pod-you').className = 'pod you' + (on === 'p' ? ' on' : '');
  $('pod-you').innerHTML = `${avatarPod(prof.look)}<div class="who">${esc(prof.alias || 'Tú')}${on === 'p' ? '<span class="bars"><i></i><i></i><i></i></span>' : ''}</div><div class="sub">${sd ? (sd === 'favor' ? 'A favor' : 'En contra') : 'Tu atril'}</div>`;
  $('pod-ia').className = 'pod ia' + (on === 'ia' ? ' on' : '');
  $('pod-ia').innerHTML = `${podSvg()}<div class="who">IA${on === 'ia' ? '<span class="bars"><i></i><i></i><i></i></span>' : ''}</div><div class="sub">${esc(d.nm)}${sd ? ' · ' + (sd === 'favor' ? 'en contra' : 'a favor') : ''}</div>`;
}
function lamps(votes, thinking) {
  S.panel.forEach((j) => {
    const el = $('j-' + j.id); if (!el) return;
    el.classList.toggle('thinking', !!(thinking && thinking.includes(j.id)));
    const v = votes && votes[j.id];
    el.querySelector('[data-lamp]').setAttribute('fill', v === 'jugador' ? '#2fd3c4' : v === 'ia' ? '#ff5a3d' : thinking && thinking.includes(j.id) ? '#ffcf5a' : '#4a1d27');
  });
}
function screen(html) { $('screen').innerHTML = html; }
function eloChip() { $('elo').innerHTML = `ELO <b>${prof.rating}</b>`; $('fpchip').innerHTML = `<b>${prof.fp}</b> FP`; }

/* ---------- inicio ---------- */
function home() {
  S.view = 'home'; S.side = null; stopAll();
  $('home-extra').hidden = false; $('app').innerHTML = '';
  const dc = dailyCfg(), done = dailyDone(), r = prof.daily.res, c = prof.camp;
  S.panel = dc.panel; drawBench();
  pods(null); lamps(null, null);
  const campBtn = c.active ? `Seguir campaña · ${c.lvl}/10` : 'Campaña';
  const dailyRes = r ? `Reto de hoy: ${r.votos}–${r.total - r.votos}` : 'Reto de hoy: abandonado';
  screen(`<h1 class="hook">Convence al jurado. <span>Gana a la IA.</span></h1>
   <p class="sub">Defiende una moción contra una IA ante cinco jueces que no piensan como tú. Gratis y sin registro.</p>
   ${streakChip()}
   <div class="chyron"><span class="tab">Reto de hoy</span><span class="txt">${esc(dc.topic.mocion)}</span></div>
   <p class="hint">El mismo jurado y la misma moción para todos · defiendes ${dc.side === 'favor' ? 'a favor' : 'en contra'} · rival Tertuliano${prof.daily.streak > 1 ? ` · racha de ${prof.daily.streak} días` : ''}</p>
   <div class="row">${done ? `<button class="btn big" id="free">Debate libre</button><a class="btn ghost" href="#ranking" id="dailyrank">${dailyRes} · ver ranking</a>`
     : `<button class="btn big" id="daily">Jugar el reto de hoy</button><button class="btn ghost" id="free">Debate libre</button>`}<button class="btn ghost" id="camp">${campBtn}</button></div>
   <div class="hint" id="engine-pill">${pillText()}</div>`);
  if ($('daily')) $('daily').onclick = () => toSetup('diario');
  $('free').onclick = () => toSetup('libre', nextMotion(prof.used) || ALL[Math.floor(Math.random() * ALL.length)]);
  $('camp').onclick = () => toSetup('campana', nextMotion(prof.used) || ALL[Math.floor(Math.random() * ALL.length)]);
  if ($('dailyrank')) $('dailyrank').onclick = () => { S.rankTab = 'reto'; renderRank(); };
  renderJurado(); renderRank(); renderMissions();
}
function pillText() {
  if (!det) return 'Comprobando si tu navegador puede ejecutar la IA…';
  if (engine) return `<span class="ok">IA lista:</span> ${esc(engine.nombre)}`;
  if (kind === 'nano') return det.nano === 'available' ? 'Tu Chrome trae Gemini Nano: listo para jugar, gratis y sin conexión.' : 'Tu Chrome puede descargar Gemini Nano (una vez) para jugar gratis.';
  if (kind === 'webllm') return `Jugarás con un modelo abierto en tu navegador (descarga de unos ${CONFIG.WEBLLM_MODELS[prof.quality].gb} GB la primera vez).`;
  return `Este dispositivo no puede ejecutar la IA localmente. <a href="${esc(CONFIG.CLAUDE_URL)}" target="_blank" rel="noopener">Juega a la versión con Claude</a>.`;
}
// Misiones y racha (portada).
function renderMissions() {
  ensureMis(prof);
  $('mis').innerHTML = missionsHtml(prof);
  $('racha').innerHTML = calendarHtml(prof);
  $('buyfreeze').onclick = () => {
    if (prof.racha.freeze >= FREEZE_MAX || prof.fp < FREEZE_FP) return;
    prof.fp -= FREEZE_FP; prof.racha.freeze++; saveLocal(); eloChip(); renderMissions();
  };
}
function streakChip() {
  const s = streakNow(prof), risk = streakRisk(prof);
  return `<a class="streakchip${risk === 'risk' ? ' risk' : ''}" href="#misiones">${flame(s ? 'on' : '')}<b>${s}</b> ${s === 1 ? 'día' : 'días'} de racha${risk === 'risk' ? ' · ¡juega hoy para no perderla!' : ''} · misiones</a>`;
}
function renderJurado() {
  $('jgrid').innerHTML = JUDGES.map((j) => {
    const z = prof.jz[j.id] || { g: 0, t: 0 }, p = z.t ? Math.round(z.g / z.t * 100) : 0;
    return `<article class="jcard" style="--c:${j.color}">${portrait(j)}<div class="bio"><h3>${j.nm}, ${j.ed}</h3><div class="ideo">${esc(j.perfil)}</div><div class="meta">${esc(j.oficio)} · ${esc(j.ciudad)}</div><p>${esc(j.valora)}</p></div>
     <div class="pct">${z.t ? `<b>${p} %</b> te ha votado` : 'Aún no te ha juzgado'}<div class="meter"><i style="width:${p}%"></i></div></div></article>`;
  }).join('');
}
function fpBox() {
  const nm = nextMilestone(prof), pct = Math.max(0, Math.min(100, Math.round((prof.best - (nm - MILESTONE)) / MILESTONE * 100)));
  return `<div class="fpbox"><div class="fpnum"><b>${prof.fp}</b><span>fondos públicos</span></div>
   <div class="prog"><i style="width:${pct}%"></i></div><p class="hint">Tu récord de ELO es ${prof.best}. Al llegar a <b>${nm}</b> cobras +${MILESTONE_FP} FP. Cada trofeo también paga. Gástalos en tu personaje, su ropa, su mascota y el logo de tu partido.</p>
   <div class="row" style="margin-top:10px"><a class="btn" href="#tienda">Ir a la tienda</a><a class="btn ghost" href="#armario">Mi avatar y armario</a><a class="btn ghost" href="#trofeos">Sala de trofeos</a></div></div>`;
}
function renderRank() {
  const me = Rank.me(), tab = S.rankTab;
  const tabs = `<div class="seg rtabs" role="group"><button type="button" data-rt="reto" aria-pressed="${tab === 'reto'}">Reto de hoy</button><button type="button" data-rt="global" aria-pressed="${tab === 'global'}">Global</button></div>`;
  let body;
  if (!Rank.enabled()) body = '<p class="hint">El ranking global aún no está activado en esta web. Tu progreso se guarda en este navegador.</p>';
  else if (tab === 'reto') body = `<p class="hint" style="margin-top:12px">Moción de hoy: ${esc(dailyMotion().mocion)}. Gana quien sume más votos; a igualdad, más puntos de los jueces.</p>` + (!daily ? `<p class="hint">${esc(dailyMsg)}</p>`
    : !daily.length ? '<p class="hint">Nadie ha terminado aún el reto de hoy. Juégalo y ponte el primero.</p>'
    : `<div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Orador</th><th class="n">Votos</th><th class="n">Puntos</th></tr></thead><tbody>${daily.map((r, i) => `<tr class="${r.id === me ? 'me' : ''}"><td>${i + 1}</td><td>${esc(r.alias)}</td><td class="n">${esc(r.votos)}/5</td><td class="n">${esc(r.puntos)}</td></tr>`).join('')}</tbody></table></div>`);
  else body = !ranking ? `<p class="hint">${esc(rankMsg)}</p>`
    : !ranking.length ? '<p class="hint">Nadie ha terminado aún un debate. La primera victoria te pone arriba del todo.</p>'
    : `<div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Orador</th><th class="n">ELO</th><th class="n">V–D</th></tr></thead><tbody>${ranking.map((r, i) => `<tr class="${r.id === me ? 'me' : ''}"><td>${i + 1}</td><td>${esc(r.alias)}</td><td class="n">${esc(r.rating)}</td><td class="n">${esc(r.wins)}–${esc(r.losses)}</td></tr>`).join('')}</tbody></table></div>`;
  $('rank').innerHTML = (Rank.enabled() ? tabs : '') + body + fpBox();
  document.querySelectorAll('[data-rt]').forEach((b) => b.onclick = () => { S.rankTab = b.dataset.rt; renderRank(); });
  const stored = new Set(loadDebates().map((d) => d.id));
  $('ficha').innerHTML = `<div class="stats"><div><b>${prof.rating}</b>ELO</div><div><b>${prof.wins}–${prof.losses}</b>Victorias–derrotas</div><div><b>${prof.best}</b>Mejor ELO</div></div>
   <label class="f" for="alias">Tu nombre de orador</label><input type="text" id="alias" maxlength="24" placeholder="Por ejemplo, Castelar_2026" value="${esc(prof.alias)}">
   ${prof.hist.length ? `<h3 style="margin-top:20px">Últimos debates</h3><table><tbody>${prof.hist.slice(0, 6).map((h) => `<tr><td>${esc(h.mocion)}<div class="hint">${h.mode && h.mode !== 'libre' ? esc(MODE_NM[h.mode]) + ' · ' : ''}${esc(h.dif)} · ${h.postura === 'favor' ? 'a favor' : 'en contra'} · ${esc(h.votos)}${h.rid && stored.has(h.rid) ? ` · <a href="#repeticion/${esc(h.rid)}">Repetición</a>` : ''}</div></td><td class="n" style="color:${h.win ? 'var(--you)' : 'var(--ia)'}">${h.win ? 'Victoria' : 'Derrota'}<br>${h.delta > 0 ? '+' : ''}${h.delta}</td></tr>`).join('')}</tbody></table>` : '<p class="hint" style="margin-top:12px">Tu primer debate aparecerá aquí.</p>'}`;
  $('alias').onchange = (e) => { prof.alias = e.target.value.trim().slice(0, 24); saveLocal(); pods(null); syncRank(); };
}
async function syncRank() {
  if (!Rank.enabled() || !prof.games) return;
  try { await Rank.save(prof); ranking = await Rank.top(); } catch (e) { rankMsg = 'No se pudo actualizar el ranking.'; }
  if (S.view === 'home') renderRank();
}
function loadDaily() {
  if (!Rank.enabled()) return Promise.resolve();
  return Rank.topDaily(dayKey()).then((r) => { daily = r; }).catch(() => { daily = null; dailyMsg = 'El ranking del reto diario aún no está activado en el servidor. Tu resultado se guarda igualmente en tu ficha.'; })
    .finally(() => { if (S.view === 'home') renderRank(); });
}

/* ---------- motor ---------- */
function enginePanel(after) {
  $('home-extra').hidden = true; S.view = 'engine';
  const k = kind, m = CONFIG.WEBLLM_MODELS[prof.quality];
  if (!k) {
    $('app').innerHTML = `<div class="panel"><h2>Tu dispositivo no puede ejecutar la IA aquí</h2><p>La IA gratuita necesita Chrome o Edge de escritorio con Gemini Nano, o un navegador con WebGPU. Los móviles y los ordenadores modestos todavía no pueden.</p>
     <p>Puedes jugar a la versión con Claude, que usa tu propia cuenta de Claude:</p><div class="row"><a class="btn" href="${esc(CONFIG.CLAUDE_URL)}" target="_blank" rel="noopener">Abrir la versión con Claude</a><button class="btn ghost" id="back">Volver</button></div></div>`;
    $('back').onclick = home; return;
  }
  $('app').innerHTML = `<div class="panel"><h2>Preparar la IA</h2>
   ${k === 'nano' ? `<p>Vas a jugar con <b>Gemini Nano</b>, la IA integrada en Chrome. ${det.nano === 'available' ? 'Ya está en tu ordenador.' : 'Chrome la descargará una sola vez; después funciona sin conexión.'} No cuesta nada y tus debates no salen de tu equipo.</p>`
     : `<p>${nanoFailed ? 'Gemini Nano no responde ahora mismo en tu Chrome (a veces se arregla reiniciando Chrome), así que usaremos' : 'Tu navegador no trae Gemini Nano, así que usaremos'} <b>${esc(m.nombre)}</b>, un modelo abierto que corre en tu tarjeta gráfica con WebGPU. Se descarga una vez (unos ${m.gb} GB) y queda guardado en el navegador.</p>
       <label class="f">Calidad</label><div class="seg"><button data-q="ligero" aria-pressed="${prof.quality === 'ligero'}">Ligero · ${CONFIG.WEBLLM_MODELS.ligero.gb} GB</button><button data-q="calidad" aria-pressed="${prof.quality === 'calidad'}">Más listo · ${CONFIG.WEBLLM_MODELS.calidad.gb} GB</button></div>`}
   <div class="prog" id="pbar"><i style="width:0%"></i></div><div class="hint" id="ptext">Pulsa el botón para empezar.</div>
   <div class="row"><button class="btn" id="prep">Preparar IA</button><button class="btn ghost" id="back">Volver</button></div><p class="err" id="perr"></p></div>`;
  document.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => { prof.quality = b.dataset.q; saveLocal(); enginePanel(after); });
  $('back').onclick = home;
  $('prep').onclick = async () => {
    $('prep').disabled = true; $('perr').textContent = '';
    try {
      engine = await AI.prepare(k, { quality: prof.quality, f16: det.f16, avail: det.nano, onProgress: (p, txt) => { $('pbar').firstElementChild.style.width = Math.round((p || 0) * 100) + '%'; $('ptext').textContent = (txt || 'Descargando') + ' · ' + Math.round((p || 0) * 100) + ' %'; } });
      after();
    } catch (e) {
      $('prep').disabled = false;
      if (k === 'nano' && AI.canWebLLM(det)) {
        kind = 'webllm'; enginePanel(after);
        $('perr').textContent = 'Gemini Nano no ha podido arrancar en tu Chrome. Puedes jugar con el modelo abierto.';
        return;
      }
      $('perr').innerHTML = `No se pudo preparar la IA (${esc(e && e.message || e)}). Comprueba el espacio libre en disco o <a href="${esc(CONFIG.CLAUDE_URL)}" target="_blank" rel="noopener">juega a la versión con Claude</a>.`;
    }
  };
}
function needEngine(then) {
  if (engine) return then();
  if (!det || warm) {
    $('home-extra').hidden = true; S.view = 'engine';
    $('app').innerHTML = '<div class="panel"><h2>Preparando la IA…</h2><p class="hint">Un momento: estamos arrancando la IA de tu navegador.</p><div class="prog busy"><i style="width:100%"></i></div></div>';
    return Promise.all([detP, warm]).then(() => { if (S.view === 'engine') needEngine(then); });
  }
  enginePanel(then);
}

/* ---------- preparación ---------- */
function newPanel() { S.panel = drawPanel(S.panel); drawBench(); }
function toSetup(mode, topic) {
  needEngine(() => {
    S.mode = mode; S.err = '';
    if (mode === 'diario') {
      if (dailyDone()) return home();
      S.dcfg = dailyCfg(); S.topic = S.dcfg.topic; S.panel = S.dcfg.panel; drawBench(); S.side = S.dcfg.side; S.info = null;
    } else {
      if (mode === 'campana' && !prof.camp.active) { Object.assign(prof.camp, { active: true, lvl: 1, lives: 3 }); saveLocal(); }
      if (topic) { S.topic = topic; S.info = null; }
      newPanel(); S.side = S.cfg.side === 'azar' ? (Math.random() < .5 ? 'favor' : 'contra') : S.cfg.side;
    }
    setup(); if (!S.info) enrich();
  });
}
function seg(name, opts, val) { return `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-seg="${name}" data-v="${v}" aria-pressed="${v === val}">${t}</button>`).join('')}</div>`; }
function ladder() {
  const c = prof.camp;
  return `<div class="ladder" aria-label="Debate ${c.lvl} de 10">${CAMP.map(([d], i) => `<span class="${i + 1 < c.lvl ? 'done' : i + 1 === c.lvl ? 'now' : ''}${i === 9 ? ' boss' : ''}" title="${esc(DIFS[d].nm)}">${i === 9 ? 'Jefe' : i + 1}</span>`).join('')}</div>
   <p class="hint">Vidas: <b class="lives">${'●'.repeat(c.lives)}${'○'.repeat(Math.max(0, 3 - c.lives))}</b> · Cada derrota cuesta una vida; sin vidas, la campaña vuelve a empezar.</p>`;
}
function setup() {
  S.view = 'setup'; $('home-extra').hidden = true; stopAll(); pods(null); lamps(null, null);
  const c = S.cfg, t = S.topic, i = S.info, R = rules();
  const tag = S.mode === 'diario' ? 'Reto diario' : S.mode === 'campana' ? `Campaña · debate ${prof.camp.lvl} de 10` : t.cat;
  screen(`<div class="tag">${esc(tag)}</div><div class="mo">${esc(t.mocion)}</div><div class="hint">Defiendes: <b style="color:var(--you)">${S.side === 'favor' ? 'A FAVOR' : 'EN CONTRA'}</b></div>`);
  const motionPick = `<label class="f" for="cat">Otra moción de…</label><div class="row" style="margin-top:0"><select id="cat" style="flex:1 1 200px"><option value="">Cualquier categoría</option>${CATS.map((x) => `<option ${x === c.cat ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select><button class="btn ghost" id="next">Cambiar</button><button class="btn ghost" id="invent">Que la invente la IA</button></div>`;
  const left = S.mode === 'diario'
    ? `<h2>Reto diario</h2><p>Hoy todo el mundo debate la misma moción, con la misma postura, el mismo rival y el mismo jurado. Tienes un solo intento: si abandonas, el reto de hoy cuenta como jugado.</p>
       <dl class="facts"><dt>Tu postura</dt><dd>${S.side === 'favor' ? 'A favor' : 'En contra'}</dd><dt>Formato</dt><dd>Normal, con pregunta del jurado</dd><dt>Rival</dt><dd>Tertuliano</dd><dt>Pregunta</dt><dd>${esc(J(S.dcfg.qj).nm)}</dd></dl>`
    : S.mode === 'campana'
    ? `<h2>Campaña</h2>${ladder()}<p class="hint">Rival: <b>${esc(DIFS[R.dif].nm)}</b> · Formato ${FMTS[R.fmt].nm}${R.dif === 'jefe' ? ' · <b style="color:var(--gold)">Jefe final</b>' : ''}</p>
       <label class="f">Tu postura</label>${seg('side', [['favor', 'A favor'], ['contra', 'En contra']], S.side)}${motionPick}`
    : `<h2>Prepara el debate</h2>
       <label class="f">Tu postura</label>${seg('side', [['favor', 'A favor'], ['contra', 'En contra']], S.side)}
       <label class="f">Formato</label>${seg('fmt', Object.entries(FMTS).map(([k, v]) => [k, v.nm + ' · ' + Math.round(v.r.reduce((a, r) => a + r[1], 0) * 2 / 60) + ' min']), c.fmt)}
       <label class="f">Rival</label>${seg('dif', Object.entries(DIFS).filter(([k]) => k !== 'jefe').map(([k, v]) => [k, v.nm]), c.dif)}
       ${motionPick}
       <label class="f"><input type="checkbox" id="preg" ${c.preg ? 'checked' : ''}> Turno de preguntas: un juez te pregunta en directo (30 s)</label>`;
  $('app').innerHTML = `<div class="panel cols"><div>${left}
    <label class="f"><input type="checkbox" id="voice" ${c.voice ? 'checked' : ''} ${Voice.canSpeak ? '' : 'disabled'}> La IA habla en voz alta</label>
    <p class="hint" style="margin-top:14px">Comodines, uno de cada por debate: <b>Pedir dato</b> durante tu turno y <b>Objeción</b> antes de hablar, si crees que la IA ha cometido una falacia.</p>
    <div class="row"><button class="btn you" id="go">Empezar debate</button><button class="btn ghost" id="back">Volver</button></div><p class="err">${esc(S.err)}</p>
  </div><div>
    <h2>Contexto</h2>
    ${S.infoBusy ? '<p class="hint">La IA está preparando el contexto y las ideas…</p><div class="prog busy"><i></i></div>' : i ? `<p>${esc(i.contexto)}</p><details open><summary>Ideas para preparar</summary><div class="ideas"><div><b style="color:var(--you)">A favor</b><ul>${(i.favor || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><b style="color:var(--ia)">En contra</b><ul>${(i.contra || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div></details>` : ''}
    <p class="hint" style="margin-top:14px">Los datos que dé la IA pueden ser aproximados: el jurado valora cómo argumentas, no que cites cifras exactas.</p>
  </div></div>`;
  document.querySelectorAll('[data-seg]').forEach((b) => b.onclick = () => { const k = b.dataset.seg; if (k === 'side') S.side = b.dataset.v; else S.cfg[k] = b.dataset.v; setup(); });
  if ($('cat')) {
    $('cat').onchange = (e) => { S.cfg.cat = e.target.value; };
    $('next').onclick = () => { const n = nextMotion(prof.used, S.cfg.cat); if (n) { S.topic = n; S.info = null; S.err = ''; setup(); enrich(); } else { S.err = 'Has jugado todas las mociones de esta categoría. Pide una a la IA.'; setup(); } };
    $('invent').onclick = invent;
  }
  if ($('preg')) $('preg').onchange = (e) => { S.cfg.preg = e.target.checked; };
  $('voice').onchange = (e) => { S.cfg.voice = e.target.checked; };
  $('go').onclick = startDebate; $('back').onclick = home;
}
const INFO_SCHEMA = { type: 'object', properties: { contexto: { type: 'string' }, favor: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 }, contra: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 } }, required: ['contexto', 'favor', 'contra'] };
async function enrich() {
  const t = S.topic; S.infoBusy = true; if (S.view === 'setup') setup();
  try {
    const r = AI.parseJSON(await engine.generate('Eres un documentalista neutral de un programa de debate español. Respondes en español de España, solo en JSON.',
      `Moción: "${t.mocion}"\nEscribe "contexto" (dos frases neutrales sobre la situación en España; si das cifras, márcalas como aproximadas), tres ideas breves "favor" y tres "contra" (máximo 12 palabras cada una).`, { schema: INFO_SCHEMA, maxTokens: 400, temperature: .6 }));
    if (S.topic === t) S.info = r;
  } catch (e) { S.info = null; }
  S.infoBusy = false; if (S.view === 'setup' && S.topic === t) setup();
}
const MOTION_SCHEMA = { type: 'object', properties: { mocion: { type: 'string' }, contexto: { type: 'string' }, favor: { type: 'array', items: { type: 'string' } }, contra: { type: 'array', items: { type: 'string' } } }, required: ['mocion', 'contexto', 'favor', 'contra'] };
async function invent() {
  const cat = S.cfg.cat || CATS[Math.floor(Math.random() * CATS.length)], ang = ANGLES[Math.floor(Math.random() * ANGLES.length)];
  const ej = ALL.filter((x) => x.cat === cat).slice(0, 4).map((x) => '- ' + x.mocion).join('\n');
  S.infoBusy = true; S.err = ''; setup();
  try {
    const r = AI.parseJSON(await engine.generate('Eres el guionista de un concurso de debate en España. Respondes en español de España, solo en JSON.',
      `Inventa UNA moción NUEVA de la categoría "${cat}" con el enfoque "${ang}". Debe ser actual, concreta, debatible de verdad por ambos lados, sin nombrar partidos ni políticos, de menos de 22 palabras y empezar por "España debería" o "Se debería". Ejemplos de estilo (NO los repitas):\n${ej}\nNo repitas ninguna de estas: ${prof.used.slice(-25).join(' | ')}\nIncluye "contexto" (dos frases neutrales), tres ideas "favor" y tres "contra".`, { schema: MOTION_SCHEMA, maxTokens: 450, temperature: 1 }));
    if (!r || !r.mocion) throw new Error('vacía');
    S.topic = { cat, mocion: r.mocion.trim() }; S.info = { contexto: r.contexto, favor: (r.favor || []).slice(0, 3), contra: (r.contra || []).slice(0, 3) };
  } catch (e) { S.err = 'La IA no ha conseguido inventar una moción. Prueba otra vez o elige una del banco.'; }
  S.infoBusy = false; if (S.view === 'setup') setup();
}

/* ---------- debate ---------- */
let timer = null, secs = 0, mic = null, abortCtl = null, playTok = 0;
function stopAll() { clearInterval(timer); timer = null; mic && mic.stop(); mic = null; playTok++; Voice.hush(); abortCtl && abortCtl.abort(); abortCtl = null; }
function startDebate() {
  const R = rules(), sched = [];
  FMTS[R.fmt].r.forEach(([rd, sec]) => (S.side === 'favor' ? ['p', 'ia'] : ['ia', 'p']).forEach((w) => sched.push({ who: w, rd, sec })));
  // Turno de preguntas: tras la primera intervención del jugador, un juez le pregunta y tiene 30 s.
  if (R.preg) { const k = sched.findIndex((s) => s.who === 'p'); sched.splice(k + 1, 0, { who: 'q', rd: 'Pregunta' }, { who: 'p', rd: 'Respuesta', sec: 30 }); }
  const qj = S.mode === 'diario' ? S.dcfg.qj : S.panel[Math.floor(Math.random() * S.panel.length)].id;
  Object.assign(S, { view: 'debate', sched, step: 0, turns: [], verdict: null, err: '', jk: { dato: false, obj: null }, qj: R.preg ? qj : null, curDif: R.dif, curFmt: R.fmt });
  if (!prof.used.includes(S.topic.mocion)) { prof.used.push(S.topic.mocion); prof.used = prof.used.slice(-400); }
  // El reto se marca como jugado al empezar: abandonar no da otro intento.
  if (S.mode === 'diario') {
    const y = dayKey(new Date(Date.now() - 864e5));
    prof.daily.streak = prof.daily.last === y ? (prof.daily.streak || 0) + 1 : 1;
    prof.daily.last = dayKey(); prof.daily.res = null;
  }
  saveLocal();
  next();
}
const tlabel = (t, lab) => t.who === 'j' ? `JUEZ ${(J(t.jid) || {}).nm || ''} (pregunta a ${lab.p})`.toUpperCase() : t.who === 'm' ? 'MODERADOR' : lab[t.who];
function transcript(lab = { p: 'JUGADOR', ia: 'IA' }, num = false) {
  // Las ventanas de contexto pequeñas (unos 4.000 tokens) obligan a recortar: lo reciente entero, lo antiguo resumido.
  const n = S.turns.length;
  return S.turns.map((t, i) => `${num ? (i + 1) + '. ' : ''}[${t.rd}] ${tlabel(t, lab)}: ${clip(t.text, n - i <= 3 || t.who === 'j' || t.who === 'm' ? 170 : 60)}`).join('\n');
}
function msgHtml(t) {
  if (t.who === 'j') { const j = J(t.jid) || {}; return `<div class="msg jq" style="--c:${j.color}"><div class="h">${esc(j.nm)} · pregunta del jurado</div>${esc(t.text)}</div>`; }
  if (t.who === 'm') return `<div class="msg mod"><div class="h">Moderador · objeción</div>${esc(t.text)}</div>`;
  return `<div class="msg ${t.who === 'ia' ? 'ia' : ''}"><div class="h">${t.who === 'p' ? esc(prof.alias || 'Tú') : 'IA'} · ${esc(t.rd)}</div>${esc(t.text)}</div>`;
}
function debateView(extra) {
  $('app').innerHTML = `<div class="panel"><div class="steps">${S.sched.map((s, i) => `<span class="${i < S.step ? 'done' : i === S.step ? 'now' : ''}">${s.rd} · ${s.who === 'p' ? 'Tú' : s.who === 'q' ? 'Jurado' : 'IA'}</span>`).join('')}</div>
   <div class="log">${S.turns.map(msgHtml).join('')}</div>
   <div id="act">${extra || ''}</div><div class="row"><button class="btn ghost" id="quit">Abandonar</button></div></div>`;
  $('quit').onclick = () => { stopAll(); home(); };
}
function scr(cur, clk) {
  const who = cur.who === 'p' ? 'tu turno' : cur.who === 'q' ? 'pregunta del jurado' : 'turno de la IA';
  screen(`<div class="tag">${cur.rd} · ${who}</div><div class="mo">${esc(S.topic.mocion)}</div>${clk != null ? `<div class="clk ${clk <= 15 ? 'low' : ''}">${fmtT(clk)}</div>` : ''}`);
}
function next() {
  if (S.step >= S.sched.length) return judge();
  const cur = S.sched[S.step];
  scr(cur, cur.who === 'p' ? cur.sec : null);
  if (cur.who === 'ia') iaTurn(cur); else if (cur.who === 'q') questionTurn(cur); else playerReady(cur);
}
async function iaTurn(cur) {
  pods('ia');
  debateView(`<div class="msg ia"><div class="h">IA · ${cur.rd}</div><span id="stream">Preparando su intervención…</span></div>`);
  const d = DIFS[S.curDif], iaSide = S.side === 'favor' ? 'EN CONTRA' : 'A FAVOR', max = Math.round(Math.min(cur.sec * 1.3, 160));
  abortCtl = new AbortController();
  const sys = `Eres un orador en un concurso de debate televisado en España. ${d.st} Hablas en español de España, en primera persona, como un discurso hablado: sin títulos, sin listas, sin markdown, sin acotaciones.`;
  const usr = `Moción: "${S.topic.mocion}". Tú defiendes ${iaSide} de esta moción${iaSide === 'EN CONTRA' ? ': argumenta que NO se debería hacer' : ': argumenta que SÍ se debería hacer'}. Nunca defiendas la postura contraria.\nRonda: ${cur.rd}. Objetivo: ${GOALS[cur.rd]}\nLo dicho hasta ahora:\n${transcript() || '(eres el primero en hablar)'}\n\nEscribe SOLO tu intervención, de ${Math.round(max * .6)} a ${max} palabras, dirigiéndote al jurado.`;
  let text = '';
  try {
    text = (await engine.generate(sys, usr, { maxTokens: max * 2 + 40, temperature: d.temp, signal: abortCtl.signal, onText: (t) => { text = t; const el = $('stream'); if (el) el.textContent = t; } })).trim();
  } catch (e) {
    if (S.view !== 'debate') return;
    debateView(`<p class="err">La IA no ha podido responder (${esc(e && e.message || e)}).</p><button class="btn" id="retry">Reintentar</button>`);
    $('retry').onclick = () => iaTurn(cur); pods(null); return;
  }
  if (S.view !== 'debate') return;
  text = text.replace(/[*#_]+/g, '') || 'Me remito a lo dicho: la propuesta no se sostiene.';
  S.turns.push({ who: 'ia', rd: cur.rd, text }); S.step++;
  if (S.cfg.voice) Voice.speak(text, () => { if (S.view === 'debate') pods(null); });
  else pods(null);
  next();
}

/* ---------- turno de preguntas ---------- */
const Q_SCHEMA = { type: 'object', properties: { pregunta: { type: 'string' } }, required: ['pregunta'] };
const cannedQ = (j) => `¿Y qué le diría usted a alguien como yo, ${j.oficio.toLowerCase()} en ${j.ciudad}, que sería quien notara primero las consecuencias?`;
async function questionTurn() {
  const j = J(S.qj) || S.panel[0], mine = S.turns.filter((t) => t.who === 'p'), last = mine[mine.length - 1];
  pods(null); lamps(null, [j.id]);
  debateView(`<div class="qbox" style="--c:${j.color}">${portrait(j)}<div><div class="h">${j.nm} · ${esc(j.perfil)}</div><p class="hint">Está pensando una pregunta incómoda…</p></div></div>`);
  const sys = `Eres ${j.nm}, ${j.ed} años, ${j.oficio.toLowerCase()} de ${j.ciudad}. Ideología: ${j.perfil}. Valoras: ${j.valora} ${j.voz} Eres jurado de un debate televisado y te toca preguntar en directo. Respondes en español de España, solo en JSON.`;
  const usr = `Moción: "${S.topic.mocion}". El jugador defiende ${S.side === 'favor' ? 'A FAVOR' : 'EN CONTRA'}. Ha dicho: "${clip(last ? last.text : '', 120)}"\nHazle UNA pregunta incómoda y concreta, de máximo 25 palabras, desde tu forma de ver el mundo, que ponga a prueba su postura. Trátale de usted. Devuelve {"pregunta": "…"}.`;
  let q = '';
  abortCtl = new AbortController();
  try { const r = AI.parseJSON(await engine.generate(sys, usr, { schema: Q_SCHEMA, maxTokens: 120, temperature: .8, signal: abortCtl.signal })); q = r ? String(r.pregunta || '').replace(/[*#_]+/g, '').trim() : ''; } catch (e) {}
  if (S.view !== 'debate') return;
  // Si la IA falla, el juez hace una pregunta de reserva: el debate no se detiene.
  if (words(q) < 4) q = cannedQ(j);
  S.turns.push({ who: 'j', jid: j.id, rd: 'Pregunta', text: clip(q, 40) }); S.step++;
  lamps(null, null);
  if (S.cfg.voice) Voice.speak(`${j.nm} pregunta: ${q}`);
  next();
}

/* ---------- comodines ---------- */
const OBJ_SCHEMA = { type: 'object', properties: { hay: { type: 'boolean' }, cita: { type: 'string' }, explicacion: { type: 'string' } }, required: ['hay', 'cita', 'explicacion'] };
const DATO_SCHEMA = { type: 'object', properties: { dato: { type: 'string' } }, required: ['dato'] };
function objectionUI() {
  const o = S.jk.obj;
  if (o) return `<div class="joker done"><b>Objeción ${o.ok ? 'aceptada' : 'rechazada'}</b> · ${esc(o.fal)}${o.ok ? `<p>«${esc(o.cita)}». Cada juez te suma 1 punto de fondo.</p>` : `<p class="hint">${esc(o.exp || 'El moderador no ve esa falacia en la intervención.')}</p>`}</div>`;
  const last = S.turns[S.turns.length - 1];
  if (!last || last.who !== 'ia') return '';
  return `<div class="joker" id="objbox"><b>Comodín · Objeción</b><p class="hint">¿La IA ha cometido una falacia en su última intervención? Márcala. Si el moderador te da la razón, cada juez te suma 1 punto de fondo. Solo una por debate.</p>
   <div class="row" style="margin-top:6px"><select id="fal" style="flex:1 1 220px"><option value="">Elige la falacia…</option>${FALLACIES.map((f) => `<option>${esc(f)}</option>`).join('')}</select><button class="btn ghost" id="protest">¡Protesto!</button></div><p class="hint" id="objout"></p></div>`;
}
async function protest(cur) {
  const fal = $('fal').value;
  if (!fal) { $('objout').textContent = 'Elige primero una falacia.'; return; }
  $('protest').disabled = true; $('objout').textContent = 'El moderador revisa la intervención…';
  const idx = S.turns.length - 1, txt = S.turns[idx].text;
  let r = null;
  try {
    r = AI.parseJSON(await engine.generate('Eres el moderador neutral y estricto de un debate televisado. Respondes en español de España, solo en JSON.',
      `Intervención de la IA:\n"${clip(txt, 200)}"\n\nEl jugador protesta: dice que comete la falacia «${fal}». ¿Es cierto? Sé estricto: "hay": true solo si la falacia es clara. Si la hay, copia en "cita" el fragmento LITERAL (de 5 a 20 palabras) donde se comete; si no, deja "cita" vacía. Explica tu decisión en "explicacion" (máximo 25 palabras).`,
      { schema: OBJ_SCHEMA, maxTokens: 220, temperature: .2 }));
  } catch (e) {}
  if (S.view !== 'debate') return;
  if (!r || typeof r.hay !== 'boolean') { $('protest').disabled = false; $('objout').textContent = 'El moderador no ha podido revisar la objeción. El comodín no se gasta: inténtalo otra vez.'; return; }
  // Solo cuenta si la cita existe de verdad en la intervención: así un modelo complaciente no regala puntos.
  const ok = r.hay === true && quoted(r.cita, txt);
  S.jk.obj = { fal, ok, exp: clip(String(r.explicacion || ''), 30), cita: ok ? clip(String(r.cita), 25) : '', turn: idx };
  if (ok) S.turns.push({ who: 'm', rd: 'Objeción', text: `Objeción aceptada: la IA ha incurrido en «${fal}» al decir «${S.jk.obj.cita}».` });
  playerReady(cur);
}
async function askDato() {
  S.jk.dato = true; $('dato').remove();
  const box = $('datobox'); box.innerHTML = '<p class="hint">Buscando un dato…</p>';
  let d = '';
  try {
    const r = AI.parseJSON(await engine.generate('Eres un documentalista de un programa de debate español. Respondes en español de España, solo en JSON.',
      `Moción: "${S.topic.mocion}". El jugador defiende ${S.side === 'favor' ? 'A FAVOR' : 'EN CONTRA'}. Dale UN dato o cifra sobre España (o una comparación con Europa) que apoye su postura, en una sola frase de máximo 30 palabras. Si no estás seguro de la cifra exacta, da una aproximación y di "aproximadamente". Devuelve {"dato": "…"}.`,
      { schema: DATO_SCHEMA, maxTokens: 120, temperature: .4 }));
    d = r ? String(r.dato || '').replace(/[*#_]+/g, '').trim() : '';
  } catch (e) {}
  const b = $('datobox'); if (S.view !== 'debate' || !b) return;
  if (!d) { S.jk.dato = false; b.innerHTML = '<p class="hint">La IA no ha encontrado un dato. El comodín no se ha gastado.</p>'; return; }
  S.jk.datoText = d;
  b.innerHTML = `<div class="joker"><b>Dato</b> <span class="hint">(aproximado: la IA puede equivocarse)</span><p>${esc(d)}</p><button class="btn ghost" id="usedato">Añadir a mi intervención</button></div>`;
  $('usedato').onclick = () => { const ta = $('speech'); if (ta) ta.value = (ta.value ? ta.value.trimEnd() + ' ' : '') + d; $('usedato').remove(); };
}

function playerReady(cur) {
  const q = cur.rd === 'Respuesta' ? S.turns.filter((t) => t.who === 'j').pop() : null, qj = q && J(q.jid);
  debateView(`${q ? `<div class="qbox" style="--c:${qj.color}">${portrait(qj)}<div><div class="h">${esc(qj.nm)} te pregunta</div><p class="qtext">${esc(q.text)}</p></div></div>` : ''}
   <h3>Tu ${cur.rd.toLowerCase()} · ${fmtT(cur.sec)}</h3><p class="hint">${GOALS[cur.rd]}</p>
   ${objectionUI()}
   <div class="row"><button class="btn you" id="begin">${q ? 'Responder' : 'Empezar a hablar'}</button>${Voice.speaking() ? '<button class="btn ghost" id="hush">Silenciar</button>' : ''}</div>`);
  $('begin').onclick = () => playerTurn(cur);
  if ($('protest')) $('protest').onclick = () => protest(cur);
  if ($('hush')) $('hush').onclick = () => { Voice.hush(); pods(null); $('hush').remove(); };
}
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function playerTurn(cur) {
  Voice.hush(); pods('p'); secs = cur.sec;
  const q = cur.rd === 'Respuesta' ? S.turns.filter((t) => t.who === 'j').pop() : null;
  debateView(`${q ? `<div class="qbox small" style="--c:${J(q.jid).color}"><div><div class="h">${esc(J(q.jid).nm)} te pregunta</div><p class="qtext">${esc(q.text)}</p></div></div>` : ''}<h3>Tu ${cur.rd.toLowerCase()}</h3><p class="hint">${GOALS[cur.rd]}</p>
   <label class="f" for="speech">Tu intervención${Voice.canListen ? ' (habla o escribe; puedes corregir la transcripción)' : ''}</label>
   <textarea id="speech" placeholder="${q ? 'Respondo con claridad…' : 'Señorías del jurado…'}"></textarea><div class="live" id="live"></div>
   <div id="datobox"></div>
   <div class="row">${Voice.canListen ? `<button class="mic" id="mic">${MIC}<span>Hablar</span></button>` : ''}<button class="btn you" id="done">Terminar turno</button>${!S.jk.dato ? '<button class="btn ghost" id="dato">Comodín · Pedir dato</button>' : ''}</div>`);
  const setMic = (on) => { const m = $('mic'); if (m) { m.classList.toggle('rec', on); m.lastElementChild.textContent = on ? 'Pausar micro' : 'Hablar'; } };
  const startMic = () => {
    mic = Voice.listen({
      onPartial: (t) => { const l = $('live'); if (l) l.textContent = t; },
      onFinal: (t) => { const ta = $('speech'); if (ta) { ta.value = (ta.value ? ta.value.trimEnd() + ' ' : '') + t; ta.scrollTop = ta.scrollHeight; } const l = $('live'); if (l) l.textContent = ''; },
      onState: (s) => { if (s === 'denied') { const l = $('live'); if (l) { l.textContent = 'Micrófono no permitido: escribe tu intervención.'; l.dataset.note = '1'; } mic = null; } setMic(s === 'listening'); }
    });
  };
  if (Voice.canListen) { $('mic').onclick = () => { if (mic) { mic.stop(); mic = null; setMic(false); } else startMic(); }; startMic(); } else $('speech').focus();
  $('done').onclick = () => endPlayer(cur);
  if ($('dato')) $('dato').onclick = askDato;
  scr(cur, secs); clearInterval(timer);
  timer = setInterval(() => { secs--; scr(cur, Math.max(secs, 0)); if (secs <= 0) endPlayer(cur); }, 1000);
}
function endPlayer(cur) {
  clearInterval(timer); timer = null;
  const ta = $('speech'), live = $('live');
  const text = ((ta ? ta.value : '') + ' ' + (live && !live.dataset.note ? live.textContent : '')).trim();
  mic && mic.stop(); mic = null;
  S.turns.push({ who: 'p', rd: cur.rd, text: text || '(No intervino.)' }); S.step++; pods(null); next();
}

/* ---------- jurado ---------- */
// Los jueces ven a "ORADOR A" y "ORADOR B" (asignados al azar en cada partida), para que el modelo
// no favorezca a nadie por la etiqueta "jugador" o "IA".
const JUDGE_SCHEMA = { type: 'object', properties: {
  comentario: { type: 'string' },
  fondo_a: { type: 'integer', minimum: 1, maximum: 10 }, fondo_b: { type: 'integer', minimum: 1, maximum: 10 },
  forma_a: { type: 'integer', minimum: 1, maximum: 10 }, forma_b: { type: 'integer', minimum: 1, maximum: 10 },
  valores_a: { type: 'integer', minimum: 1, maximum: 10 }, valores_b: { type: 'integer', minimum: 1, maximum: 10 },
  voto: { type: 'string', enum: ['A', 'B'] } },
  required: ['comentario', 'fondo_a', 'fondo_b', 'forma_a', 'forma_b', 'valores_a', 'valores_b', 'voto'] };
const REPORT_SCHEMA = { type: 'object', properties: { mejor: { type: 'string' }, debil: { type: 'string' }, falacias: { type: 'array', items: { type: 'string' } }, consejo: { type: 'string' }, frase: { type: 'string' } }, required: ['mejor', 'debil', 'falacias', 'consejo'] };
const n10 = (v) => Math.max(1, Math.min(10, Math.round(+v || 1)));

async function judge() {
  // No se silencia la voz: el cierre de la IA sigue sonando mientras el jurado delibera.
  S.view = 'judging'; clearInterval(timer); timer = null; mic && mic.stop(); mic = null; pods(null);
  screen(`<div class="tag">El jurado delibera</div><div class="mo">${esc(S.topic.mocion)}</div>`);
  const res = {}, votes = {}, N = S.turns.length;
  // La respuesta de 30 s no cuenta para la regla de "casi no ha hablado".
  const pTurns = S.turns.filter((t) => t.who === 'p'), core = pTurns.filter((t) => t.rd !== 'Respuesta');
  const empty = core.filter((t) => words(t.text) < 8 || t.text === '(No intervino.)').length;
  const expected = S.sched.filter((s) => s.who === 'p' && s.rd !== 'Respuesta').reduce((a, s) => a + s.sec, 0) * 2.2;
  const effort = Math.min(1, core.reduce((a, t) => a + words(t.text), 0) / expected);
  const schema = { ...JUDGE_SCHEMA, properties: { ...JUDGE_SCHEMA.properties, turno: { type: 'integer', minimum: 1, maximum: Math.max(1, N) } } };
  const drawVerdict = (busyId) => {
    lamps(votes, busyId ? [busyId] : null);
    const pv = Object.values(votes).filter((v) => v === 'jugador').length, iv = Object.values(votes).length - pv;
    $('app').innerHTML = `<div class="panel"><h2>${busyId ? 'El jurado delibera' : 'Veredicto'}</h2><div class="tally">${S.panel.map((j) => `<i style="background:${votes[j.id] === 'jugador' ? 'var(--you)' : votes[j.id] === 'ia' ? 'var(--ia)' : ''}"></i>`).join('')}</div><p class="hint">Tú ${pv} · IA ${iv}</p>
     <div class="jcards">${S.panel.map((j) => jcard(j, res[j.id], j.id === busyId)).join('')}</div></div>`;
  };
  const pIsA = Math.random() < .5, lab = pIsA ? { p: 'ORADOR A', ia: 'ORADOR B' } : { p: 'ORADOR B', ia: 'ORADOR A' };
  const pk = pIsA ? 'a' : 'b', ik = pIsA ? 'b' : 'a';
  const sideOf = (w) => ((w === 'p') === (S.side === 'favor') ? 'A FAVOR' : 'EN CONTRA');
  const objOk = !!(S.jk.obj && S.jk.obj.ok);
  for (const j of S.panel) {
    drawVerdict(j.id);
    const sys = `Eres ${j.nm}, ${j.ed} años, ${j.oficio.toLowerCase()} de ${j.ciudad}. Ideología: ${j.perfil}. Valoras: ${j.valora} ${j.voz} Eres jurado de un concurso de debate. Juzgas con tu sensibilidad pero con honradez: puedes votar a quien defiende lo contrario de lo que piensas si te ha convencido más. Respondes en español de España, solo en JSON.`;
    const usr = `Moción: "${S.topic.mocion}".\nORADOR A defiende ${sideOf(pIsA ? 'p' : 'ia')}. ORADOR B defiende ${sideOf(pIsA ? 'ia' : 'p')}.\nDebate, con las intervenciones numeradas (puede haber erratas de transcripción de voz: ignóralas):\n${transcript(lab, true)}\n\nPrimero escribe "comentario": TU opinión personal como juez, en una o dos frases en primera persona y con tu forma de hablar, diciendo qué te convenció y qué no. No repitas los discursos.\nDespués puntúa de 1 a 10 a cada orador: fondo (lógica, ejemplos, refutación), forma (claridad, retórica, estructura) y valores (conexión con lo que te importa a TI). Sé exigente y usa toda la escala: no pongas la misma nota a los dos salvo empate real. Una intervención vacía o "(No intervino.)" vale 1. Vota "A" o "B" según quién te convenció más. Por último, "turno": el número de la intervención (de 1 a ${N}) que más pesó en tu voto.`;
    let r = null;
    const ok = (o) => o && (o.voto === 'A' || o.voto === 'B');
    try { r = AI.parseJSON(await engine.generate(sys, usr, { schema, maxTokens: 300, temperature: .6 })); } catch (e) {}
    if (S.view !== 'judging') return;
    if (!ok(r)) {
      try { r = AI.parseJSON(await engine.generate(sys, usr + `\nResponde SOLO con este JSON: {"comentario":"…","fondo_a":n,"fondo_b":n,"forma_a":n,"forma_b":n,"valores_a":n,"valores_b":n,"voto":"A" o "B","turno":n}`, { maxTokens: 340, temperature: .5 })); } catch (e) {}
      if (S.view !== 'judging') return;
    }
    if (!ok(r)) { res[j.id] = { abst: true }; continue; }
    const who = (l) => ((l === 'A') === pIsA ? 'el jugador' : 'la IA');
    let com = String(r.comentario || '')
      .replace(/\b(?:el |al |del |la )?(?:orador|ORADOR|Orador|oradora|señor|señora|Señor|Señora|participante|debatiente|ponente) ([AB])\b/g, (m, l) => (/^al /.test(m) ? 'a ' : /^del /.test(m) ? 'de ' : '') + who(l))
      .replace(/\b(de|a|por|que|con|y|o) ([AB])\b/g, (m, pre, l) => pre + ' ' + who(l))
      .replace(/\bB\b/g, who('B'))
      .replace(/\b(El|el|La|la) el jugador\b/g, (m, a) => (a[0] === a[0].toUpperCase() ? 'El' : 'el') + ' jugador')
      .replace(/\b(El|el|La|la) la IA\b/g, (m, a) => (a[0] === a[0].toUpperCase() ? 'La' : 'la') + ' IA')
      .replace(/\bde el\b/g, 'del').replace(/\ba el\b/g, 'al');
    com = (com.match(/[^.!?]+[.!?]+/g) || [com]).slice(0, 2).join(' ').trim();
    const x = { ...r, voto: (r.voto === 'A') === pIsA ? 'jugador' : 'ia', comentario: clip(com, 55) };
    const sc = { fondo: [n10(x['fondo_' + pk]), n10(x['fondo_' + ik])], forma: [n10(x['forma_' + pk]), n10(x['forma_' + ik])], valores: [n10(x['valores_' + pk]), n10(x['valores_' + ik])] };
    // Objeción aceptada: +1 de fondo al jugador con cada juez.
    if (objOk) sc.fondo[0] = Math.min(10, sc.fondo[0] + 1);
    const silent = effort < .06 || empty * 2 >= core.length;
    if (silent) { sc.fondo[0] = Math.min(sc.fondo[0], 2); sc.forma[0] = Math.min(sc.forma[0], 2); }
    const sp = sc.fondo[0] + sc.forma[0] + sc.valores[0], si = sc.fondo[1] + sc.forma[1] + sc.valores[1];
    let v = x.voto;
    if (Math.abs(sp - si) >= 4) v = sp > si ? 'jugador' : 'ia';
    if (silent) v = 'ia';
    const tn = Math.round(+r.turno);
    res[j.id] = { sc, v, com: (x.comentario || (v === 'jugador' ? 'Me has convencido más.' : 'Hoy me ha convencido más la IA.')).trim(), turno: tn >= 1 && tn <= N ? tn : null, bonus: objOk };
    votes[j.id] = v;
  }
  drawVerdict(null);
  if (!Object.keys(votes).length) {
    $('app').innerHTML = `<div class="panel"><h2>El jurado no ha podido deliberar</h2><p>La IA no ha conseguido emitir los veredictos. La partida no cuenta para tu ELO.</p><div class="row"><button class="btn" id="retry">Volver a pedir el veredicto</button><button class="btn ghost" id="inicio">Inicio</button></div></div>`;
    $('retry').onclick = judge; $('inicio').onclick = home; lamps(null, null); return;
  }
  let rep = null;
  try {
    rep = AI.parseJSON(await engine.generate('Eres un entrenador de oratoria y debate exigente pero constructivo. Respondes en español de España, solo en JSON.',
      `Moción: "${S.topic.mocion}". Intervenciones del JUGADOR:\n${pTurns.map((t) => `[${t.rd}] ${clip(t.text, 200)}`).join('\n')}\n\nDevuelve: "mejor" (lo MEJOR que hizo: un elogio concreto, nunca una crítica), "debil" (su mayor debilidad), "falacias" (falacias o errores lógicos concretos que cometió; lista vacía si ninguno), "consejo" (un consejo práctico de oratoria) y "frase" (su mejor frase, copiada LITERALMENTE de sus intervenciones, máximo 25 palabras). Cada campo, máximo 30 palabras.`,
      { schema: REPORT_SCHEMA, maxTokens: 400, temperature: .5 }));
  } catch (e) {}
  if (S.view !== 'judging') return;
  finish(res, votes, rep || {});
}
function jcard(j, r, busy) {
  const bar = (a, b) => `<div class="duo"><i style="width:${a * 10}%;background:var(--you)"></i><i style="width:${b * 10}%;background:var(--ia)"></i></div>`;
  return `<article class="jc ${(!r && !busy) || (r && r.abst) ? 'wait' : ''}" style="--c:${j.color}"><div class="hd">${portrait(j)}<div><b>${j.nm}</b><div class="hint">${esc(j.perfil)}</div></div></div>
   ${r && r.abst ? '<div class="v hint">Se abstiene: no ha podido emitir su voto.</div>' : r ? `<div class="v" style="color:${r.v === 'jugador' ? 'var(--you)' : 'var(--ia)'}">Vota a ${r.v === 'jugador' ? 'ti' : 'la IA'}</div>
    <div class="sc">${['fondo', 'forma', 'valores'].map((k) => `<span>${k[0].toUpperCase() + k.slice(1)}</span><b>${r.sc[k][0]}–${r.sc[k][1]}</b>${bar(r.sc[k][0], r.sc[k][1])}`).join('')}</div>${r.bonus ? '<div class="hint">Incluye +1 de fondo por tu objeción.</div>' : ''}<q>${esc(r.com)}</q>`
    : `<div class="hint">${busy ? 'Deliberando…' : 'Esperando turno'}</div>`}</article>`;
}
function pickQuote(res, win) {
  const want = win ? 'jugador' : 'ia';
  const j = S.panel.find((x) => res[x.id] && !res[x.id].abst && res[x.id].v === want && res[x.id].com) || S.panel.find((x) => res[x.id] && res[x.id].com);
  return j ? { text: clip(res[j.id].com, 28), nm: j.nm, color: j.color } : null;
}
function finish(res, votes, rep) {
  // Gana quien tenga más votos de los emitidos; con empate (por abstenciones) gana la IA.
  const pv = Object.values(votes).filter((v) => v === 'jugador').length, iv = Object.values(votes).length - pv, win = pv > iv, dk = S.curDif, d = DIFS[dk];
  const E = 1 / (1 + 10 ** ((d.elo - prof.rating) / 400)), K = prof.games < 10 ? 40 : 24;
  const delta = Math.round(K * ((win ? 1 : 0) - E));
  prof.rating += delta; prof.games++; win ? prof.wins++ : prof.losses++;
  prof.streak = win ? Math.max(1, prof.streak + 1) : Math.min(-1, prof.streak - 1);
  prof.bestStreak = Math.max(prof.bestStreak || 0, prof.streak);
  prof.best = Math.max(prof.best, prof.rating);
  S.panel.forEach((j) => {
    if (!votes[j.id]) return;
    const z = prof.jz[j.id] || { g: 0, t: 0 }, sc = res[j.id].sc;
    z.t++; if (votes[j.id] === 'jugador') z.g++;
    z.s = Array.isArray(z.s) ? z.s : [0, 0, 0]; z.n = (z.n || 0) + 1;
    z.s[0] += sc.fondo[0]; z.s[1] += sc.forma[0]; z.s[2] += sc.valores[0];
    prof.jz[j.id] = z;
  });
  const pText = S.turns.filter((t) => t.who === 'p').map((t) => t.text).join(' ');
  let frase = rep.frase ? String(rep.frase).trim().replace(/^[«"“']+|[»"”']+$/g, '') : '';
  if (frase && !quoted(frase, pText)) frase = '';
  if (frase) { prof.frases.unshift({ t: clip(frase, 30), mocion: S.topic.mocion, win, fecha: Date.now() }); prof.frases = prof.frases.slice(0, 20); }
  const cat = S.topic.cat || catOf(S.topic.mocion);
  const rid = Date.now().toString(36);
  const rec = { id: rid, fecha: Date.now(), mode: S.mode, dkey: S.mode === 'diario' ? S.dcfg.key : '', topic: S.topic, cat, side: S.side, dif: dk, fmt: S.curFmt, alias: prof.alias,
    panel: S.panel.map((j) => j.id), turns: S.turns, res, votes, rep: { ...rep, frase }, pv, iv, win, delta, rating: prof.rating, obj: S.jk.obj, qj: S.qj, usedDato: S.jk.dato };
  prof.hist.unshift({ mocion: S.topic.mocion, cat, mode: S.mode, rid, postura: S.side, dif: d.nm, win, votos: pv + '–' + iv, delta, fecha: Date.now() }); prof.hist = prof.hist.slice(0, 60);
  // Reto diario: votos y suma de puntos de los jueces (máximo 150) para el ranking del día.
  let puntos = 0;
  Object.keys(votes).forEach((id) => { const s = res[id].sc; puntos += s.fondo[0] + s.forma[0] + s.valores[0]; });
  if (S.mode === 'diario') {
    prof.daily.res = { votos: pv, total: pv + iv, puntos };
    Rank.saveDaily({ fecha: S.dcfg.key, alias: prof.alias, votos: pv, puntos }).then(loadDaily).catch(() => {});
  }
  // Campaña
  let campMsg = '', fpGain = 0;
  if (S.mode === 'campana') {
    const c = prof.camp, lvl = c.lvl;
    if (win) {
      c.best = Math.max(c.best, lvl); c.lvl++;
      if (c.lvl > 10) { c.done++; c.active = false; c.lvl = 1; c.lives = 3; fpGain += 300; campMsg = '¡Campaña completada! Has derrotado al Catedrático. +300 FP.'; }
      else campMsg = `Superas el debate ${lvl} de 10. ${c.lvl === 10 ? 'Te espera el jefe final.' : ''}`;
    } else {
      c.lives--;
      if (c.lives <= 0) { campMsg = `Sin vidas: la campaña termina en el debate ${lvl}. Tu récord: ${c.best} de 10.`; c.active = false; c.lvl = 1; c.lives = 3; }
      else campMsg = `Pierdes una vida. Te ${c.lives === 1 ? 'queda 1' : 'quedan ' + c.lives}.`;
    }
  }
  if (win) fpGain += WIN_FP;
  fpGain += payMilestones(prof);
  const actx = { win, pv, iv, votes, panel: S.panel, dif: dk, mode: S.mode, prof, obj: S.jk.obj, rec };
  const got = checkAchievements(actx);
  const md = onDebate(prof, actx);
  fpGain += got.reduce((n, a) => n + a.fp, 0) + md.fp; prof.fp += fpGain;
  saveLocal(); storeDebate(rec); eloChip(); syncRank();
  S.view = 'verdict';
  lamps(votes, null);
  screen(`<div class="tag">Veredicto · ${pv} a ${iv}</div><div class="mo">${esc(S.topic.mocion)}</div><div class="clk" style="color:${win ? 'var(--you)' : 'var(--ia)'}">${win ? 'Ganas tú' : 'Gana la IA'}</div>`);
  const pre = S.mode === 'diario' ? `En el reto diario de La Tribuna he` : 'He';
  const share = `${pre} ${win ? 'ganado' : 'perdido'} ${pv}–${iv} defendiendo ${S.side === 'favor' ? 'a favor de' : 'en contra de'} «${S.topic.mocion}» contra la IA (${d.nm}). ELO ${prof.rating}. ¿Te atreves?`;
  const list = (v) => esc(clip(Array.isArray(v) ? v.slice(0, 3).join(', ') : String(v || '—'), 45));
  const o = S.jk.obj;
  const nextBtns = S.mode === 'campana'
    ? (prof.camp.active ? `<button class="btn" id="campnext">Siguiente debate · ${prof.camp.lvl}/10</button>` : '<button class="btn" id="campnext">Nueva campaña</button>')
    : S.mode === 'diario' ? '<button class="btn" id="dailyrank">Ranking del reto</button><button class="btn ghost" id="again">Debate libre</button>'
    : '<button class="btn" id="again">Nueva moción</button><button class="btn ghost" id="swap">Revancha cambiando de postura</button>';
  $('app').innerHTML = `<div class="panel"><div class="result" style="color:${win ? 'var(--you)' : 'var(--ia)'}">${win ? 'Has ganado' : 'Gana la IA'} ${pv}–${iv}</div>
   <p style="margin-top:10px">ELO ${delta >= 0 ? '+' : ''}${delta} → <b>${prof.rating}</b> · Rival ${esc(d.nm)}${prof.streak > 1 ? ` · Racha de ${prof.streak} victorias` : ''}${fpGain ? ` · <b class="fpg">+${fpGain} FP</b>` : ''}</p>
   ${campMsg ? `<p class="camp-msg">${esc(campMsg)}</p>` : ''}
   ${md.lines.length ? `<ul class="mdone">${md.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}<p class="hint">${flame('tiny on')} Racha de ${streakNow(prof)} ${streakNow(prof) === 1 ? 'día' : 'días'} · <a href="#misiones" id="tomis">ver misiones</a></p>
   ${got.length ? `<div class="achs">${got.map((a) => `<div class="ach on new withcup"><span class="cup">${trophySvg(a, true)}</span><div><b>${esc(a.nm)}</b><span>${esc(a.d)}</span><small>Trofeo de ${TIERS[a.tier].nm.toLowerCase()} · +${a.fp} FP</small></div></div>`).join('')}</div>` : ''}
   ${o ? `<p class="hint">Objeción (${esc(o.fal)}): ${o.ok ? 'aceptada, +1 de fondo con cada juez.' : 'rechazada.'}</p>` : ''}
   <div class="jcards">${S.panel.map((j) => jcard(j, res[j.id], false)).join('')}</div></div>
  <div class="panel cols"><div><h2>Informe de oratoria</h2>
   <p><b>Tu mejor momento:</b> ${list(rep.mejor)}</p><p><b>Tu punto débil:</b> ${list(rep.debil)}</p>
   <p><b>Falacias detectadas:</b> ${rep.falacias && rep.falacias.length ? list(rep.falacias) : 'Ninguna destacable.'}</p><p><b>Consejo:</b> ${list(rep.consejo)}</p>
   ${frase ? `<p><b>Tu mejor frase:</b> «${esc(clip(frase, 30))}»</p>` : ''}
   <div class="row"><button class="btn ghost" id="replay">Ver la repetición</button></div></div>
   <div><h3>Comparte tu veredicto</h3><div id="card" class="card"></div>
    <div class="row"><button class="btn" id="sharecard">Compartir imagen</button><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(share + ' ' + URL0)}">WhatsApp</a><a class="btn ghost" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(share)}&url=${encodeURIComponent(URL0)}">X</a><button class="btn ghost" id="share">Copiar texto</button></div><p class="hint" id="copied"></p>
    <h3 style="margin-top:22px">Siguiente</h3><div class="row">${nextBtns}<button class="btn ghost" id="inicio">Inicio</button></div></div></div>`;
  const cardData = { win, pv, iv, tally: S.panel.map((j) => ({ color: j.color, v: votes[j.id] })), mocion: S.topic.mocion, quote: pickQuote(res, win), elo: prof.rating, delta, alias: prof.alias || 'Yo', tag: S.mode === 'diario' ? 'Reto ' + fdate(Date.now()) : MODE_NM[S.mode], avatar: avatarPod(prof.look, { halo: false }) };
  let card = null;
  const cardP = drawCard(cardData).then((c) => { card = c; const box = $('card'); if (box) { const img = new Image(); img.alt = 'Tarjeta con tu veredicto'; img.src = c.toDataURL('image/png'); box.appendChild(img); } return c; }).catch(() => null);
  $('sharecard').onclick = async () => {
    const c = card || await cardP; if (!c) { $('copied').textContent = 'No se ha podido crear la imagen.'; return; }
    const r = await shareCard(c, share, URL0);
    $('copied').textContent = r === 'downloaded' ? 'Imagen descargada. Adjúntala en WhatsApp o X junto al texto.' : r === 'shared' ? '¡Compartido!' : '';
  };
  $('share').onclick = async () => { try { await navigator.clipboard.writeText(share + ' ' + URL0); $('copied').textContent = 'Copiado. Pégalo donde quieras.'; } catch (e) { $('copied').textContent = share + ' ' + URL0; } };
  $('replay').onclick = () => { location.hash = '#repeticion/' + rid; };
  if ($('again')) $('again').onclick = () => toSetup('libre', nextMotion(prof.used, S.cfg.cat) || S.topic);
  if ($('swap')) $('swap').onclick = () => { newPanel(); S.side = S.side === 'favor' ? 'contra' : 'favor'; startDebate(); };
  if ($('campnext')) $('campnext').onclick = () => toSetup('campana', nextMotion(prof.used) || S.topic);
  if ($('dailyrank')) $('dailyrank').onclick = () => { S.rankTab = 'reto'; home(); $('ranking').scrollIntoView(); };
  $('inicio').onclick = home;
  if ($('tomis')) $('tomis').onclick = (e) => { e.preventDefault(); home(); $('misiones').scrollIntoView(); };
  window.scrollTo({ top: 0 });
}

/* ---------- páginas: repetición, sala de trofeos y tienda ---------- */
const PAGES = ['replay', 'trophies', 'shop', 'closet'];
function page(name) { stopAll(); const moved = S.view !== name; S.view = name; S.side = null; $('home-extra').hidden = true; if (moved) window.scrollTo({ top: 0 }); }
function leave() { history.replaceState(null, '', location.pathname + location.search); home(); window.scrollTo({ top: 0 }); }
function bindLeave() { document.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { if (b.dataset.go === 'home') leave(); else location.hash = b.dataset.go; }); }

function replay(id) {
  const rec = loadDebates().find((r) => r.id === id);
  page('replay');
  if (!rec) {
    pods(null);
    screen('<div class="tag">Repetición</div><div class="mo">Repetición no disponible</div>');
    $('app').innerHTML = '<div class="panel"><h2>No encontramos esa repetición</h2><p>Las repeticiones se guardan en este navegador: las de tus últimos 20 debates.</p><div class="row"><button class="btn" data-go="#trofeos">Sala de trofeos</button><button class="btn ghost" data-go="home">Inicio</button></div></div>';
    return bindLeave();
  }
  const panel = rec.panel.map(J).filter(Boolean);
  S.panel = panel; drawBench(); S.side = rec.side; S.curDif = rec.dif; pods(null); lamps(rec.votes, null);
  screen(`<div class="tag">Repetición · ${esc(MODE_NM[rec.mode] || 'Debate')} · ${fdate(rec.fecha)}</div><div class="mo">${esc(rec.topic.mocion)}</div><div class="hint">Defendías ${rec.side === 'favor' ? 'a favor' : 'en contra'} · rival ${esc((DIFS[rec.dif] || {}).nm || rec.dif)} · <b style="color:${rec.win ? 'var(--you)' : 'var(--ia)'}">${rec.win ? 'Victoria' : 'Derrota'} ${rec.pv}–${rec.iv}</b></div>`);
  const notes = {}, fin = [];
  panel.forEach((j) => { const r = rec.res[j.id]; if (!r || r.abst) return; const k = r.turno ? r.turno - 1 : -1; if (k >= 0 && k < rec.turns.length) (notes[k] = notes[k] || []).push(j); else fin.push(j); });
  const note = (j) => { const r = rec.res[j.id]; return `<aside class="note" style="--c:${j.color}"><div><b>${j.nm}</b> · <span style="color:${r.v === 'jugador' ? 'var(--you)' : 'var(--ia)'}">vota a ${r.v === 'jugador' ? 'ti' : 'la IA'}</span></div><q>${esc(r.com)}</q></aside>`; };
  const alias = prof.alias;
  prof.alias = rec.alias || alias; // la repetición muestra el nombre con el que jugaste
  const rows = rec.turns.map((t, i) => `<div class="rrow" id="rt-${i}"><div class="rmsg">${msgHtml(t)}${Voice.canSpeak ? `<button class="play" data-i="${i}" type="button">Escuchar</button>` : ''}</div><div class="margin">${(notes[i] || []).map(note).join('')}</div></div>`).join('');
  prof.alias = alias;
  const rep = rec.rep || {}, list = (v) => esc(clip(Array.isArray(v) ? v.slice(0, 3).join(', ') : String(v || '—'), 45));
  $('app').innerHTML = `<div class="panel"><div class="row" style="margin-top:0">${Voice.canSpeak ? '<button class="btn" id="playall">Escuchar el debate</button><button class="btn ghost" id="stopplay" hidden>Parar</button>' : ''}<button class="btn ghost" data-go="#trofeos">Sala de trofeos</button><button class="btn ghost" data-go="home">Inicio</button></div>
   <p class="hint" style="margin-top:14px">Al margen, la nota de cada juez junto a la intervención que más pesó en su voto.</p>
   <div class="replay">${rows}</div>
   ${fin.length ? `<h3 style="margin-top:20px">Notas finales del jurado</h3><div class="margin wide">${fin.map(note).join('')}</div>` : ''}</div>
  <div class="panel"><h2>Veredicto ${rec.pv}–${rec.iv}</h2>${rec.obj ? `<p class="hint">Objeción (${esc(rec.obj.fal)}): ${rec.obj.ok ? 'aceptada' : 'rechazada'}.</p>` : ''}<div class="jcards">${panel.map((j) => jcard(j, rec.res[j.id], false)).join('')}</div>
   ${rep.mejor ? `<h3 style="margin-top:24px">Informe de oratoria</h3><p><b>Tu mejor momento:</b> ${list(rep.mejor)}</p><p><b>Tu punto débil:</b> ${list(rep.debil)}</p><p><b>Consejo:</b> ${list(rep.consejo)}</p>${rep.frase ? `<p><b>Tu mejor frase:</b> «${esc(rep.frase)}»</p>` : ''}` : ''}</div>`;
  bindLeave();
  if (!Voice.canSpeak) return;
  const spoken = (t) => t.who === 'j' ? `${(J(t.jid) || {}).nm} pregunta: ${t.text}` : t.who === 'm' ? t.text : t.text;
  const stopUI = () => { document.querySelectorAll('.rrow.now').forEach((e) => e.classList.remove('now')); const s = $('stopplay'); if (s) s.hidden = true; };
  const play = (k, all) => {
    const tok = ++playTok;
    const step = (i) => {
      if (tok !== playTok || S.view !== 'replay' || i >= rec.turns.length) return stopUI();
      document.querySelectorAll('.rrow.now').forEach((e) => e.classList.remove('now'));
      const row = $('rt-' + i); if (row) { row.classList.add('now'); row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      $('stopplay').hidden = false;
      Voice.speak(spoken(rec.turns[i]), () => { if (all) step(i + 1); else if (tok === playTok) stopUI(); });
    };
    step(k);
  };
  $('playall').onclick = () => play(0, true);
  $('stopplay').onclick = () => { playTok++; Voice.hush(); stopUI(); };
  document.querySelectorAll('.play').forEach((b) => b.onclick = () => play(+b.dataset.i, false));
}

function trophies() {
  page('trophies'); pods(null); lamps(null, null);
  const nAch = ACHIEVEMENTS.filter((a) => prof.ach[a.id]).length, debs = loadDebates();
  const cobrado = ACHIEVEMENTS.filter((a) => prof.ach[a.id]).reduce((n, a) => n + a.fp, 0), pend = ACHIEVEMENTS.filter((a) => !prof.ach[a.id]).reduce((n, a) => n + a.fp, 0);
  screen(`<div class="tag">Sala de trofeos</div><div class="mo">${esc(prof.alias || 'Tu ficha de orador')}</div><div class="hint">${nAch} de ${ACHIEVEMENTS.length} trofeos · ELO ${prof.rating} · ${prof.fp} FP</div>`);
  const cats = {};
  prof.hist.forEach((h) => { const c = h.cat || catOf(h.mocion) || 'Inventadas por la IA'; const x = cats[c] = cats[c] || { w: 0, l: 0 }; h.win ? x.w++ : x.l++; });
  const catRows = Object.entries(cats).sort((a, b) => (b[1].w + b[1].l) - (a[1].w + a[1].l));
  const avg = (z, k) => z && z.n && Array.isArray(z.s) ? (z.s[k] / z.n).toFixed(1) : '—';
  const order = { platino: 0, oro: 1, plata: 2, bronce: 3 };
  const list = ACHIEVEMENTS.slice().sort((a, b) => (!!prof.ach[b.id] - !!prof.ach[a.id]) || (order[a.tier] - order[b.tier]));
  const vit = list.map((a) => { const on = !!prof.ach[a.id]; return `<div class="tro${on ? ' on' : ''} t-${a.tier}"><span class="cup">${trophySvg(a, on)}</span><b>${esc(a.nm)}</b><span class="d">${esc(a.d)}</span><small>${on ? `${TIERS[a.tier].nm} · ${fdate(prof.ach[a.id])} · +${a.fp} FP cobrados` : `${TIERS[a.tier].nm} · premio +${a.fp} FP`}</small></div>`; }).join('');
  $('app').innerHTML = `<div class="panel"><div class="stats six"><div><b>${prof.rating}</b>ELO</div><div><b>${prof.best}</b>Mejor ELO</div><div><b>${prof.wins}–${prof.losses}</b>Victorias–derrotas</div><div><b>${prof.bestStreak || 0}</b>Mejor racha</div><div><b>${prof.daily.streak || 0}</b>Días de reto seguidos</div><div><b>${prof.camp.best || 0}/10</b>Récord de campaña</div></div>
   <div class="row"><button class="btn" data-go="#tienda">Tienda · ${prof.fp} FP</button><button class="btn ghost" data-go="#armario">Mi avatar y armario</button><button class="btn ghost" data-go="home">Inicio</button></div></div>
  <div class="panel"><h2>La vitrina</h2>
   <p class="hint">${nAch} de ${ACHIEVEMENTS.length} trofeos. Cada trofeo paga fondos públicos al ganarlo: bronce ${TIERS.bronce.fp}, plata ${TIERS.plata.fp}, oro ${TIERS.oro.fp} y platino ${TIERS.platino.fp} FP. Llevas cobrados <b class="fpg">${cobrado} FP</b> en trofeos y quedan ${pend} FP por ganar.</p>
   <div class="vitrina"><div class="shelves">${vit}</div></div></div>
  <div class="panel cols"><div><h2>Por juez</h2><div style="overflow-x:auto"><table class="tj"><thead><tr><th>Juez</th><th class="n">Te vota</th><th class="n">Fondo</th><th class="n">Forma</th><th class="n">Valores</th></tr></thead><tbody>
    ${JUDGES.map((j) => { const z = prof.jz[j.id], p = z && z.t ? Math.round(z.g / z.t * 100) : null; return `<tr style="--c:${j.color}"><td><span class="dot"></span><b>${j.nm}</b><div class="hint">${esc(j.perfil)}</div></td><td class="n">${p == null ? '—' : `${p} %<div class="hint">${z.g}/${z.t}</div>`}</td><td class="n">${avg(z, 0)}</td><td class="n">${avg(z, 1)}</td><td class="n">${avg(z, 2)}</td></tr>`; }).join('')}
   </tbody></table></div><p class="hint">Notas medias que te pone cada juez (sobre 10).</p></div>
   <div><h2>Por categoría</h2>${catRows.length ? `<table><tbody>${catRows.map(([c, x]) => { const p = Math.round(x.w / (x.w + x.l) * 100); return `<tr><td>${esc(c)}<div class="meter"><i style="width:${p}%;background:var(--you)"></i></div></td><td class="n">${x.w}–${x.l}<div class="hint">${p} %</div></td></tr>`; }).join('')}</tbody></table>` : '<p class="hint">Juega tu primer debate para ver tus categorías fuertes.</p>'}</div></div>
  <div class="panel cols"><div><h2>Tus mejores frases</h2>${prof.frases.length ? `<div class="frases">${prof.frases.slice(0, 8).map((f) => `<blockquote><q>${esc(f.t)}</q><cite>${esc(clip(f.mocion, 14))} · ${f.win ? 'victoria' : 'derrota'} · ${fdate(f.fecha)}</cite></blockquote>`).join('')}</div>` : '<p class="hint">Tras cada debate, el entrenador elige tu mejor frase. Aparecerán aquí.</p>'}</div>
   <div><h2>Repeticiones</h2>${debs.length ? `<table><tbody>${debs.map((r) => `<tr><td><a href="#repeticion/${esc(r.id)}">${esc(clip(r.topic.mocion, 14))}</a><div class="hint">${esc(MODE_NM[r.mode] || '')} · ${fdate(r.fecha)}</div></td><td class="n" style="color:${r.win ? 'var(--you)' : 'var(--ia)'}">${r.pv}–${r.iv}</td></tr>`).join('')}</tbody></table>` : '<p class="hint">Tus debates terminados se podrán volver a leer y escuchar aquí.</p>'}</div></div>`;
  bindLeave();
}

/* ---------- tienda, avatar y armario ----------
   Se pintan una vez al entrar; al pulsar un objeto solo se actualizan la vista previa y los botones,
   así la página no salta ni pierde la posición. */
const lookWith = (t) => ({ ...LOOK0, ...prof.look, ...(t ? { [t.k]: t.id } : {}) });
// El color y el logo del partido van en el atril: al tocarlos, la vista previa enseña el atril.
const previewSvg = (look, k) => k === 'party' || k === 'logo' ? avatarPod(look, { halo: false }) : avatarFull(look);
function itemBtn(k, [id, nm, p, color]) {
  const vis = k === 'pet' ? petIcon(id) : color ? `<i class="sw" style="background:${color}"></i>` : '';
  return `<button type="button" class="item" data-k="${k}" data-id="${id}">${vis}<span>${esc(nm)}</span><small></small></button>`;
}
function syncItems(root, t) {
  root.querySelectorAll('.item').forEach((b) => {
    const k = b.dataset.k, id = b.dataset.id, own = owns(prof, k, id), on = prof.look[k] === id || (!prof.look[k] && LOOK0[k] === id), tr = !!(t && t.k === k && t.id === id);
    b.className = 'item' + (on ? ' on' : '') + (tr ? ' try' : '') + (own ? '' : ' locked');
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('small').textContent = on ? 'Puesto' : own ? 'Tuyo' : price(k, id) + ' FP';
  });
}
function equip(k, id) { prof.look[k] = id; saveLocal(); pods(null); }

function shop() {
  page('shop'); pods(null); S.lastK = null;
  const nm = nextMilestone(prof), pct = Math.max(0, Math.min(100, Math.round((prof.best - (nm - MILESTONE)) / MILESTONE * 100)));
  const groups = [['body', 'Tu cara y tu pelo'], ['wear', 'Ropa, complementos y partido'], ['pet', 'Mascotas']];
  $('app').innerHTML = `<div class="panel shop"><div class="preview"><div class="pv" id="pv"></div><div><div class="who">${esc(prof.alias || 'Tú')}</div><div id="buybox"></div></div></div>
   <div><h2>Tienda</h2>
    <p class="hint">Cómo se ganan los fondos públicos: +${MILESTONE_FP} FP cada vez que tu récord de ELO supera un hito de ${MILESTONE} puntos, +${WIN_FP} FP por victoria y cada trofeo de la vitrina paga entre ${TIERS.bronce.fp} y ${TIERS.platino.fp} FP. Todo se guarda en este navegador.</p>
    <div class="prog"><i style="width:${pct}%"></i></div><p class="hint">Récord ${prof.best} · siguiente hito ${nm}</p>
    ${groups.map(([g, gn]) => `<h3 class="grp">${gn}</h3>${CATALOG.filter((c) => c.g === g).map((c) => `${c.k === 'pet' ? '' : `<h4>${esc(c.nm)}</h4>`}<div class="items${c.k === 'pet' ? ' pets' : ''}">${c.items.map((it) => itemBtn(c.k, it)).join('')}</div>`).join('')}`).join('')}
    <p class="hint" style="margin-top:14px">Los logos son símbolos genéricos: ninguno representa a un partido real.</p>
    <div class="row"><button class="btn ghost" data-go="#armario">Mi avatar y armario</button><button class="btn ghost" data-go="#trofeos">Sala de trofeos</button><button class="btn ghost" data-go="home">Inicio</button></div></div></div>`;
  const root = $('app');
  const patch = () => {
    const t = S.try;
    $('pv').innerHTML = previewSvg(lookWith(t), S.lastK);
    screen(`<div class="tag">Fondos públicos</div><div class="mo">Tienes ${prof.fp} FP</div><div class="hint">Próximo hito: ELO ${nm} → +${MILESTONE_FP} FP</div>`);
    let buy = '<p class="hint">Pulsa un objeto para probártelo.</p>';
    if (t && !owns(prof, t.k, t.id)) {
      const p = price(t.k, t.id), c = CATALOG.find((x) => x.k === t.k);
      buy = `<div class="buy"><div><b>${esc(itemName(t.k, t.id))}</b> · ${esc(c.nm.toLowerCase())}</div><div class="row" style="margin-top:8px"><button class="btn" data-act="buy" ${prof.fp < p ? 'disabled' : ''}>Comprar por ${p} FP</button><button class="btn ghost" data-act="untry">Quitar</button></div>${prof.fp < p ? `<p class="hint">Te faltan ${p - prof.fp} FP.</p>` : ''}</div>`;
    }
    $('buybox').innerHTML = buy;
    syncItems(root, t); eloChip();
  };
  root.querySelectorAll('.item').forEach((b) => b.onclick = () => {
    const k = b.dataset.k, id = b.dataset.id; S.lastK = k;
    if (owns(prof, k, id)) { S.try = null; equip(k, id); } else S.try = { k, id };
    patch();
  });
  $('buybox').onclick = (e) => {
    const act = e.target.closest('[data-act]'); if (!act) return;
    const t = S.try; if (!t) return;
    if (act.dataset.act === 'buy') {
      const p = price(t.k, t.id); if (prof.fp < p) return;
      prof.fp -= p; prof.owned.push(t.k + ':' + t.id); S.try = null; equip(t.k, t.id);
    } else S.try = null;
    patch();
  };
  patch(); bindLeave();
}

function closet() {
  page('closet'); pods(null); lamps(null, null); S.lastK = null;
  const paid = CATALOG.flatMap((c) => c.items.filter((i) => i[2] > 0).map((i) => c.k + ':' + i[0]));
  const mine = paid.filter((x) => prof.owned.includes(x)).length;
  const groups = [['body', 'Tu cara y tu pelo'], ['wear', 'Ropa, complementos y partido'], ['pet', 'Mascotas']];
  const shelf = (c) => {
    const have = c.items.filter((it) => owns(prof, c.k, it[0])), miss = c.items.length - have.length;
    return `<h4>${esc(c.nm)}</h4><div class="items${c.k === 'pet' ? ' pets' : ''}">${have.map((it) => itemBtn(c.k, it)).join('')}${miss ? `<a class="more" href="#tienda">+${miss} en la tienda</a>` : ''}</div>`;
  };
  $('app').innerHTML = `<div class="panel showcase"><div class="stagebox"><div class="pv" id="pv"></div></div>
   <div><div class="kicker">Mi avatar</div><h2>${esc(prof.alias || 'Tu orador')}</h2><dl class="facts" id="facts"></dl>
    <label class="f" for="alias2">Tu nombre de orador</label><input type="text" id="alias2" maxlength="24" placeholder="Por ejemplo, Castelar_2026" value="${esc(prof.alias)}">
    <label class="f" for="siglas">Siglas de tu partido (hasta 5 letras, gratis)</label><input type="text" id="siglas" maxlength="5" value="${esc(prof.look.siglas || '')}" placeholder="Por ejemplo, PDT">
    <div class="row"><button class="btn" data-go="#tienda">Tienda · ${prof.fp} FP</button><button class="btn ghost" data-go="#trofeos">Sala de trofeos</button><button class="btn ghost" data-go="home">Inicio</button></div></div></div>
  <div class="panel closet"><h2>Tu armario</h2><p class="hint">Todo lo que tienes: ${mine} de ${paid.length} objetos de la tienda, más lo básico. Pulsa algo para ponértelo; se guarda al momento.</p>
   ${groups.map(([g, gn]) => `<h3 class="grp">${gn}</h3>${CATALOG.filter((c) => c.g === g).map(shelf).join('')}`).join('')}</div>`;
  screen(`<div class="tag">Mi avatar</div><div class="mo">${esc(prof.alias || 'Tu orador')}</div><div class="hint">${mine} de ${paid.length} objetos · ${prof.fp} FP</div>`);
  const root = $('app');
  const patch = () => {
    const L = lookWith(null), nmOf = (k) => esc(itemName(k, L[k]));
    $('pv').innerHTML = previewSvg(L, S.lastK);
    $('facts').innerHTML = `<dt>Mascota</dt><dd>${L.pet === 'nada' ? 'Ninguna todavía · <a href="#tienda">adopta una</a>' : nmOf('pet')}</dd><dt>Atuendo</dt><dd>${nmOf('outfit')} ${nmOf('outfitC').toLowerCase()}</dd><dt>Complemento</dt><dd>${nmOf('acc')}</dd><dt>Partido</dt><dd>${esc(L.siglas || 'Sin siglas')} · ${nmOf('party').toLowerCase()}${L.logo !== 'nada' ? ' · logo ' + nmOf('logo').toLowerCase() : ''}</dd>`;
    syncItems(root, null);
  };
  root.querySelectorAll('.item').forEach((b) => b.onclick = () => { S.lastK = b.dataset.k; equip(b.dataset.k, b.dataset.id); patch(); });
  $('siglas').onchange = (e) => { S.lastK = 'logo'; prof.look.siglas = e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/g, '').slice(0, 5).toUpperCase(); e.target.value = prof.look.siglas; saveLocal(); pods(null); patch(); };
  $('alias2').onchange = (e) => { prof.alias = e.target.value.trim().slice(0, 24); saveLocal(); pods(null); syncRank(); root.querySelector('.showcase h2').textContent = prof.alias || 'Tu orador'; };
  patch(); bindLeave();
}

function route() {
  const h = decodeURIComponent(location.hash || '');
  const isPage = h === '#trofeos' || h === '#tienda' || h === '#armario' || h.startsWith('#repeticion/');
  if (isPage && ['debate', 'judging'].includes(S.view) && !confirm('Si sales ahora, abandonas el debate. ¿Salir?')) { history.replaceState(null, '', location.pathname + location.search); return; }
  if (h === '#trofeos') return trophies();
  if (h === '#tienda') { S.try = null; return shop(); }
  if (h === '#armario') return closet();
  if (h.startsWith('#repeticion/')) return replay(h.slice(12));
  // Enlaces del menú (#jurado, #ranking, #como) desde una página: volver al inicio y bajar a la sección.
  if (PAGES.includes(S.view)) { home(); let el = null; try { el = h && document.querySelector(h); } catch (e) {} if (el) el.scrollIntoView(); }
}

/* ---------- arranque ---------- */
$('home-link').onclick = (e) => { e.preventDefault(); leave(); };
window.addEventListener('hashchange', route);
drawCrowd(); eloChip(); home();
if (/^#(trofeos|tienda|armario|repeticion\/)/.test(location.hash)) route();
const detP = AI.detect().then((d) => {
  det = d; kind = AI.choose(d);
  if (S.view === 'home') { const p = $('engine-pill'); if (p) p.innerHTML = pillText(); }
  if (kind === 'nano' && d.nano === 'available') {
    warm = AI.prepare('nano', { avail: 'available' })
      .then((e) => { if (!engine) engine = e; })
      .catch(() => { if (AI.canWebLLM(det)) { kind = 'webllm'; nanoFailed = true; } })
      .finally(() => { warm = null; });
  }
}).catch(() => { det = { nano: 'none' }; });
if (Rank.enabled()) Rank.top().then((r) => { ranking = r; if (S.view === 'home') renderRank(); }).catch(() => { rankMsg = 'No se pudo conectar con el ranking.'; if (S.view === 'home') renderRank(); });
loadDaily();
