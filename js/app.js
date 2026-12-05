import { CONFIG } from './config.js';
import { CATS, ANGLES, ALL, dailyMotion, nextMotion } from './topics.js';
import { JUDGES, drawPanel, portrait } from './judges.js';
import * as AI from './engine.js';
import * as Voice from './voice.js';
import * as Rank from './ranking.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtT = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const words = (t) => (t.trim().match(/\S+/g) || []).length;
const clip = (t, n) => { const w = t.trim().split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : t.trim(); };

const FMTS = {
  rapido: { nm: 'Rápido', r: [['Apertura', 90], ['Cierre', 60]] },
  normal: { nm: 'Normal', r: [['Apertura', 120], ['Réplica', 90], ['Cierre', 60]] },
  largo: { nm: 'Largo', r: [['Apertura', 120], ['Réplica', 90], ['Cruce', 60], ['Cierre', 60]] }
};
const GOALS = {
  Apertura: 'Presenta tu postura con claridad y tus dos o tres argumentos principales.',
  Réplica: 'Rebate los argumentos concretos del rival y refuerza los tuyos.',
  Cruce: 'Responde a la pregunta del rival si te la ha hecho, y lánzale una pregunta incisiva.',
  Cierre: 'Resume por qué has ganado, sin argumentos nuevos, y termina con una frase memorable.'
};
const DIFS = {
  aprendiz: { nm: 'Aprendiz', elo: 1000, temp: 1.0, st: 'Eres un debatiente novato: argumentos sencillos, uno de ellos flojo o con un fallo lógico evidente, sin datos y sin rebatir a fondo.' },
  tertuliano: { nm: 'Tertuliano', elo: 1300, temp: 0.85, st: 'Eres un tertuliano de televisión curtido: frases contundentes, algún dato aproximado, atacas los puntos débiles del rival y a veces cuelas alguna falacia.' },
  maestro: { nm: 'Maestro', elo: 1600, temp: 0.7, st: 'Eres campeón nacional de debate: estructura impecable, ejemplos concretos, refutas punto por punto lo que dijo el rival, anticipas objeciones y apelas a valores de públicos de ideologías distintas.' }
};

/* ---------- estado ---------- */
const P0 = { alias: '', rating: 1200, wins: 0, losses: 0, games: 0, streak: 0, best: 1200, hist: [], jz: {}, used: [], quality: 'ligero' };
let prof = { ...P0 };
try { prof = Object.assign({ ...P0 }, JSON.parse(localStorage.getItem('tribuna:perfil') || '{}')); } catch (e) {}
const saveLocal = () => { try { localStorage.setItem('tribuna:perfil', JSON.stringify(prof)); } catch (e) {} };

let det = null, kind = null, engine = null, warm = null, nanoFailed = false, ranking = null, rankMsg = 'Cargando…';
const S = { view: 'home', cfg: { cat: '', side: 'azar', fmt: 'normal', dif: 'tertuliano', voice: true }, topic: dailyMotion(), daily: true, side: null, info: null, infoBusy: false, err: '' };

/* ---------- plató ---------- */
function podSvg(you) {
  const c = you ? 'var(--you)' : 'var(--ia)';
  const head = you
    ? '<circle cx="80" cy="26" r="16" fill="#e9b892"/><path d="M64 22c2-12 30-14 32 0-6-6-26-6-32 0z" fill="#2b1a17"/>'
    : '<rect x="62" y="10" width="36" height="32" rx="10" fill="#2b2b36"/><rect x="68" y="20" width="24" height="8" rx="4" fill="var(--ia)"/><path d="M80 10V2" stroke="#2b2b36" stroke-width="3"/><circle cx="80" cy="2" r="3" fill="var(--ia)"/>';
  return `<svg viewBox="0 0 160 132" aria-hidden="true"><ellipse class="halo" cx="80" cy="124" rx="76" ry="8" fill="${c}"/>${head}<path d="M52 72c0-16 12-28 28-28s28 12 28 28z" fill="${c}"/><path d="M36 66h88l-9 62H45z" fill="#4a1220"/><path d="M36 66h88l-2 9H38z" fill="${c}"/><path d="M114 66l-9 62h10l9-62z" fill="rgba(0,0,0,.3)"/><rect x="74" y="56" width="12" height="4" rx="2" fill="#ddd"/></svg>`;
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
  const d = DIFS[S.cfg.dif], sd = S.side;
  $('pod-you').className = 'pod you' + (on === 'p' ? ' on' : '');
  $('pod-you').innerHTML = `${podSvg(true)}<div class="who">${esc(prof.alias || 'Tú')}${on === 'p' ? '<span class="bars"><i></i><i></i><i></i></span>' : ''}</div><div class="sub">${sd ? (sd === 'favor' ? 'A favor' : 'En contra') : 'Tu atril'}</div>`;
  $('pod-ia').className = 'pod ia' + (on === 'ia' ? ' on' : '');
  $('pod-ia').innerHTML = `${podSvg(false)}<div class="who">IA${on === 'ia' ? '<span class="bars"><i></i><i></i><i></i></span>' : ''}</div><div class="sub">${esc(d.nm)}${sd ? ' · ' + (sd === 'favor' ? 'en contra' : 'a favor') : ''}</div>`;
}
function lamps(votes, thinking) {
  S.panel.forEach((j) => {
    $('j-' + j.id).classList.toggle('thinking', !!(thinking && thinking.includes(j.id)));
    const v = votes && votes[j.id];
    document.querySelector(`#j-${j.id} [data-lamp]`).setAttribute('fill', v === 'jugador' ? '#2fd3c4' : v === 'ia' ? '#ff5a3d' : thinking && thinking.includes(j.id) ? '#ffcf5a' : '#4a1d27');
  });
}
function screen(html) { $('screen').innerHTML = html; }
function eloChip() { $('elo').innerHTML = `ELO <b>${prof.rating}</b>`; }

/* ---------- inicio ---------- */
function home() {
  S.view = 'home'; S.side = null; stopAll();
  $('home-extra').hidden = false; $('app').innerHTML = '';
  pods(null); lamps(null, null);
  const t = S.topic;
  screen(`<h1 class="hook">Convence al jurado. <span>Gana a la IA.</span></h1>
   <p class="sub">Defiende una moción contra una IA ante cinco jueces que no piensan como tú. Gratis y sin registro.</p>
   <div class="chyron"><span class="tab">${S.daily ? 'Moción del día' : esc(t.cat)}</span><span class="txt">${esc(t.mocion)}</span></div>
   <div class="row"><button class="btn big" id="play">Debatir esta moción</button><button class="btn ghost" id="other">Otra moción</button></div>
   <div class="hint" id="engine-pill">${pillText()}</div>`);
  $('play').onclick = () => toSetup();
  $('other').onclick = () => { const n = nextMotion(prof.used); if (n) { S.topic = n; S.daily = false; S.info = null; } home(); };
  renderJurado(); renderRank();
}
function pillText() {
  if (!det) return 'Comprobando si tu navegador puede ejecutar la IA…';
  if (engine) return `<span class="ok">IA lista:</span> ${esc(engine.nombre)}`;
  if (kind === 'nano') return det.nano === 'available' ? 'Tu Chrome trae Gemini Nano: listo para jugar, gratis y sin conexión.' : 'Tu Chrome puede descargar Gemini Nano (una vez) para jugar gratis.';
  if (kind === 'webllm') return `Jugarás con un modelo abierto en tu navegador (descarga de unos ${CONFIG.WEBLLM_MODELS[prof.quality].gb} GB la primera vez).`;
  return `Este dispositivo no puede ejecutar la IA localmente. <a href="${esc(CONFIG.CLAUDE_URL)}" target="_blank" rel="noopener">Juega a la versión con Claude</a>.`;
}
function renderJurado() {
  $('jgrid').innerHTML = JUDGES.map((j) => {
    const z = prof.jz[j.id] || { g: 0, t: 0 }, p = z.t ? Math.round(z.g / z.t * 100) : 0;
    return `<article class="jcard" style="--c:${j.color}">${portrait(j)}<div class="bio"><h3>${j.nm}, ${j.ed}</h3><div class="ideo">${esc(j.perfil)}</div><div class="meta">${esc(j.oficio)} · ${esc(j.ciudad)}</div><p>${esc(j.valora)}</p></div>
     <div class="pct">${z.t ? `<b>${p} %</b> te ha votado` : 'Aún no te ha juzgado'}<div class="meter"><i style="width:${p}%"></i></div></div></article>`;
  }).join('');
}
function renderRank() {
  const me = Rank.me();
  $('rank').innerHTML = !Rank.enabled() ? '<p class="hint">El ranking global aún no está activado en esta web. Tu progreso se guarda en este navegador.</p>'
    : !ranking ? `<p class="hint">${esc(rankMsg)}</p>`
    : !ranking.length ? '<p class="hint">Nadie ha terminado aún un debate. La primera victoria te pone arriba del todo.</p>'
    : `<div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Orador</th><th class="n">ELO</th><th class="n">V–D</th></tr></thead><tbody>${ranking.map((r, i) => `<tr class="${r.id === me ? 'me' : ''}"><td>${i + 1}</td><td>${esc(r.alias)}</td><td class="n">${esc(r.rating)}</td><td class="n">${esc(r.wins)}–${esc(r.losses)}</td></tr>`).join('')}</tbody></table></div>`;
  $('ficha').innerHTML = `<div class="stats"><div><b>${prof.rating}</b>ELO</div><div><b>${prof.wins}–${prof.losses}</b>Victorias–derrotas</div><div><b>${prof.best}</b>Mejor ELO</div></div>
   <label class="f" for="alias">Tu nombre de orador</label><input type="text" id="alias" maxlength="24" placeholder="Por ejemplo, Castelar_2026" value="${esc(prof.alias)}">
   ${prof.hist.length ? `<h3 style="margin-top:20px">Últimos debates</h3><table><tbody>${prof.hist.slice(0, 6).map((h) => `<tr><td>${esc(h.mocion)}<div class="hint">${esc(h.dif)} · ${h.postura === 'favor' ? 'a favor' : 'en contra'} · ${esc(h.votos)}</div></td><td class="n" style="color:${h.win ? 'var(--you)' : 'var(--ia)'}">${h.win ? 'Victoria' : 'Derrota'}<br>${h.delta > 0 ? '+' : ''}${h.delta}</td></tr>`).join('')}</tbody></table>` : '<p class="hint" style="margin-top:12px">Tu primer debate aparecerá aquí.</p>'}`;
  $('alias').onchange = (e) => { prof.alias = e.target.value.trim().slice(0, 24); saveLocal(); pods(null); syncRank(); };
}
async function syncRank() {
  if (!Rank.enabled() || !prof.games) return;
  try { await Rank.save(prof); ranking = await Rank.top(); } catch (e) { rankMsg = 'No se pudo actualizar el ranking.'; }
  if (S.view === 'home') renderRank();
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
        // Gemini Nano ha fallado: se ofrece el modelo abierto antes que mandar a Claude.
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
  // Mientras se detecta el navegador o Gemini Nano arranca en segundo plano, se espera aquí en vez de pedir otro clic.
  if (!det || warm) {
    $('home-extra').hidden = true; S.view = 'engine';
    $('app').innerHTML = '<div class="panel"><h2>Preparando la IA…</h2><p class="hint">Un momento: estamos arrancando la IA de tu navegador.</p><div class="prog busy"><i style="width:100%"></i></div></div>';
    return Promise.all([detP, warm]).then(() => { if (S.view === 'engine') needEngine(then); });
  }
  enginePanel(then);
}

/* ---------- preparación ---------- */
function newPanel() { S.panel = drawPanel(S.panel); drawBench(); }
function toSetup() { needEngine(() => { newPanel(); S.side = S.cfg.side === 'azar' ? (Math.random() < .5 ? 'favor' : 'contra') : S.cfg.side; setup(); enrich(); }); }
function seg(name, opts, val) { return `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-seg="${name}" data-v="${v}" aria-pressed="${v === val}">${t}</button>`).join('')}</div>`; }
function setup() {
  S.view = 'setup'; $('home-extra').hidden = true; stopAll(); pods(null); lamps(null, null);
  const c = S.cfg, t = S.topic, i = S.info;
  screen(`<div class="tag">${esc(t.cat)}</div><div class="mo">${esc(t.mocion)}</div><div class="hint">Defiendes: <b style="color:var(--you)">${S.side === 'favor' ? 'A FAVOR' : 'EN CONTRA'}</b></div>`);
  $('app').innerHTML = `<div class="panel cols"><div>
    <h2>Prepara el debate</h2>
    <label class="f">Tu postura</label>${seg('side', [['favor', 'A favor'], ['contra', 'En contra']], S.side)}
    <label class="f">Formato</label>${seg('fmt', Object.entries(FMTS).map(([k, v]) => [k, v.nm + ' · ' + Math.round(v.r.reduce((a, r) => a + r[1], 0) * 2 / 60) + ' min']), c.fmt)}
    <label class="f">Rival</label>${seg('dif', Object.entries(DIFS).map(([k, v]) => [k, v.nm]), c.dif)}
    <label class="f" for="cat">Otra moción de…</label><div class="row" style="margin-top:0"><select id="cat" style="flex:1 1 200px"><option value="">Cualquier categoría</option>${CATS.map((x) => `<option ${x === c.cat ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select><button class="btn ghost" id="next">Cambiar</button><button class="btn ghost" id="invent">Que la invente la IA</button></div>
    <label class="f"><input type="checkbox" id="voice" ${c.voice ? 'checked' : ''} ${Voice.canSpeak ? '' : 'disabled'}> La IA habla en voz alta</label>
    <div class="row"><button class="btn you" id="go">Empezar debate</button><button class="btn ghost" id="back">Volver</button></div><p class="err">${esc(S.err)}</p>
  </div><div>
    <h2>Contexto</h2>
    ${S.infoBusy ? '<p class="hint">La IA está preparando el contexto y las ideas…</p><div class="prog busy"><i></i></div>' : i ? `<p>${esc(i.contexto)}</p><details open><summary>Ideas para preparar</summary><div class="ideas"><div><b style="color:var(--you)">A favor</b><ul>${(i.favor || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><b style="color:var(--ia)">En contra</b><ul>${(i.contra || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div></details>` : ''}
    <p class="hint" style="margin-top:14px">Los datos que dé la IA pueden ser aproximados: el jurado valora cómo argumentas, no que cites cifras exactas.</p>
  </div></div>`;
  document.querySelectorAll('[data-seg]').forEach((b) => b.onclick = () => { const k = b.dataset.seg; if (k === 'side') S.side = b.dataset.v; else S.cfg[k] = b.dataset.v; setup(); });
  $('cat').onchange = (e) => { S.cfg.cat = e.target.value; };
  $('next').onclick = () => { const n = nextMotion(prof.used, S.cfg.cat); if (n) { S.topic = n; S.daily = false; S.info = null; setup(); enrich(); } else { S.err = 'Has jugado todas las mociones de esta categoría. Pide una a la IA.'; setup(); } };
  $('invent').onclick = invent;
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
    S.topic = { cat, mocion: r.mocion.trim() }; S.daily = false; S.info = { contexto: r.contexto, favor: (r.favor || []).slice(0, 3), contra: (r.contra || []).slice(0, 3) };
  } catch (e) { S.err = 'La IA no ha conseguido inventar una moción. Prueba otra vez o elige una del banco.'; }
  S.infoBusy = false; setup();
}

/* ---------- debate ---------- */
let timer = null, secs = 0, mic = null, abortCtl = null;
function stopAll() { clearInterval(timer); timer = null; mic && mic.stop(); mic = null; Voice.hush(); abortCtl && abortCtl.abort(); abortCtl = null; }
function startDebate() {
  const sched = [];
  FMTS[S.cfg.fmt].r.forEach(([rd, sec]) => (S.side === 'favor' ? ['p', 'ia'] : ['ia', 'p']).forEach((w) => sched.push({ who: w, rd, sec })));
  Object.assign(S, { view: 'debate', sched, step: 0, turns: [], verdict: null, err: '' });
  if (!prof.used.includes(S.topic.mocion)) { prof.used.push(S.topic.mocion); prof.used = prof.used.slice(-400); saveLocal(); }
  next();
}
function transcript(lab = { p: 'JUGADOR', ia: 'IA' }) {
  // Las ventanas de contexto pequeñas (unos 4.000 tokens) obligan a recortar: lo reciente entero, lo antiguo resumido.
  const n = S.turns.length;
  return S.turns.map((t, i) => `[${t.rd}] ${lab[t.who]}: ${clip(t.text, n - i <= 3 ? 170 : 60)}`).join('\n');
}
function debateView(extra) {
  $('app').innerHTML = `<div class="panel"><div class="steps">${S.sched.map((s, i) => `<span class="${i < S.step ? 'done' : i === S.step ? 'now' : ''}">${s.rd} · ${s.who === 'p' ? 'Tú' : 'IA'}</span>`).join('')}</div>
   <div class="log">${S.turns.map((t) => `<div class="msg ${t.who === 'ia' ? 'ia' : ''}"><div class="h">${t.who === 'p' ? esc(prof.alias || 'Tú') : 'IA'} · ${t.rd}</div>${esc(t.text)}</div>`).join('')}</div>
   <div id="act">${extra || ''}</div><div class="row"><button class="btn ghost" id="quit">Abandonar</button></div></div>`;
  $('quit').onclick = () => { stopAll(); home(); };
}
function scr(cur, clk) {
  screen(`<div class="tag">${cur.rd} · ${cur.who === 'p' ? 'tu turno' : 'turno de la IA'}</div><div class="mo">${esc(S.topic.mocion)}</div>${clk != null ? `<div class="clk ${clk <= 15 ? 'low' : ''}">${fmtT(clk)}</div>` : ''}`);
}
function next() {
  if (S.step >= S.sched.length) return judge();
  const cur = S.sched[S.step];
  scr(cur, cur.who === 'p' ? cur.sec : null);
  cur.who === 'ia' ? iaTurn(cur) : playerReady(cur);
}
async function iaTurn(cur) {
  pods('ia');
  debateView(`<div class="msg ia"><div class="h">IA · ${cur.rd}</div><span id="stream">Preparando su intervención…</span></div>`);
  const d = DIFS[S.cfg.dif], iaSide = S.side === 'favor' ? 'EN CONTRA' : 'A FAVOR', max = Math.round(Math.min(cur.sec * 1.3, 160));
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
function playerReady(cur) {
  debateView(`<h3>Tu ${cur.rd.toLowerCase()} · ${fmtT(cur.sec)}</h3><p class="hint">${GOALS[cur.rd]}</p>
   <div class="row"><button class="btn you" id="begin">Empezar a hablar</button>${Voice.speaking() ? '<button class="btn ghost" id="hush">Silenciar a la IA</button>' : ''}</div>`);
  $('begin').onclick = () => playerTurn(cur);
  if ($('hush')) $('hush').onclick = () => { Voice.hush(); pods(null); $('hush').remove(); };
}
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function playerTurn(cur) {
  Voice.hush(); pods('p'); secs = cur.sec;
  debateView(`<h3>Tu ${cur.rd.toLowerCase()}</h3><p class="hint">${GOALS[cur.rd]}</p>
   <label class="f" for="speech">Tu intervención${Voice.canListen ? ' (habla o escribe; puedes corregir la transcripción)' : ''}</label>
   <textarea id="speech" placeholder="Señorías del jurado…"></textarea><div class="live" id="live"></div>
   <div class="row">${Voice.canListen ? `<button class="mic" id="mic">${MIC}<span>Hablar</span></button>` : ''}<button class="btn you" id="done">Terminar turno</button></div>`);
  const setMic = (on) => { const m = $('mic'); if (m) { m.classList.toggle('rec', on); m.lastElementChild.textContent = on ? 'Pausar micro' : 'Hablar'; } };
  const startMic = () => {
    mic = Voice.listen({
      onPartial: (t) => { const l = $('live'); if (l) l.textContent = t; },
      onFinal: (t) => { const ta = $('speech'); if (ta) { ta.value = (ta.value ? ta.value.trimEnd() + ' ' : '') + t; ta.scrollTop = ta.scrollHeight; } const l = $('live'); if (l) l.textContent = ''; },
      onState: (s) => { if (s === 'denied') { $('live').textContent = 'Micrófono no permitido: escribe tu intervención.'; mic = null; } setMic(s === 'listening'); }
    });
  };
  if (Voice.canListen) { $('mic').onclick = () => { if (mic) { mic.stop(); mic = null; setMic(false); } else startMic(); }; startMic(); } else $('speech').focus();
  $('done').onclick = () => endPlayer(cur);
  scr(cur, secs); clearInterval(timer);
  timer = setInterval(() => { secs--; scr(cur, Math.max(secs, 0)); if (secs <= 0) endPlayer(cur); }, 1000);
}
function endPlayer(cur) {
  clearInterval(timer); timer = null;
  const ta = $('speech'), live = $('live');
  let text = ((ta ? ta.value : '') + ' ' + (live ? live.textContent : '')).trim();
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
const REPORT_SCHEMA = { type: 'object', properties: { mejor: { type: 'string' }, debil: { type: 'string' }, falacias: { type: 'array', items: { type: 'string' } }, consejo: { type: 'string' } }, required: ['mejor', 'debil', 'falacias', 'consejo'] };
const n10 = (v) => Math.max(1, Math.min(10, Math.round(+v || 1)));

async function judge() {
  // No se silencia la voz: el cierre de la IA sigue sonando mientras el jurado delibera.
  S.view = 'judging'; clearInterval(timer); timer = null; mic && mic.stop(); mic = null; pods(null);
  screen(`<div class="tag">El jurado delibera</div><div class="mo">${esc(S.topic.mocion)}</div>`);
  const res = {}, votes = {};
  const pTurns = S.turns.filter((t) => t.who === 'p'), empty = pTurns.filter((t) => words(t.text) < 8 || t.text === '(No intervino.)').length;
  const expected = S.sched.filter((s) => s.who === 'p').reduce((a, s) => a + s.sec, 0) * 2.2;
  const effort = Math.min(1, pTurns.reduce((a, t) => a + words(t.text), 0) / expected);
  const drawVerdict = (busyId) => {
    lamps(votes, busyId ? [busyId] : null);
    const pv = Object.values(votes).filter((v) => v === 'jugador').length, iv = Object.values(votes).length - pv;
    $('app').innerHTML = `<div class="panel"><h2>${busyId ? 'El jurado delibera' : 'Veredicto'}</h2><div class="tally">${S.panel.map((j) => `<i style="background:${votes[j.id] === 'jugador' ? 'var(--you)' : votes[j.id] === 'ia' ? 'var(--ia)' : ''}"></i>`).join('')}</div><p class="hint">Tú ${pv} · IA ${iv}</p>
     <div class="jcards">${S.panel.map((j) => jcard(j, res[j.id], j.id === busyId)).join('')}</div></div>`;
  };
  const pIsA = Math.random() < .5, lab = pIsA ? { p: 'ORADOR A', ia: 'ORADOR B' } : { p: 'ORADOR B', ia: 'ORADOR A' };
  const pk = pIsA ? 'a' : 'b', ik = pIsA ? 'b' : 'a';
  const sideOf = (w) => ((w === 'p') === (S.side === 'favor') ? 'A FAVOR' : 'EN CONTRA');
  for (const j of S.panel) {
    drawVerdict(j.id);
    const sys = `Eres ${j.nm}, ${j.ed} años, ${j.oficio.toLowerCase()} de ${j.ciudad}. Ideología: ${j.perfil}. Valoras: ${j.valora} ${j.voz} Eres jurado de un concurso de debate. Juzgas con tu sensibilidad pero con honradez: puedes votar a quien defiende lo contrario de lo que piensas si te ha convencido más. Respondes en español de España, solo en JSON.`;
    const usr = `Moción: "${S.topic.mocion}".\nORADOR A defiende ${sideOf(pIsA ? 'p' : 'ia')}. ORADOR B defiende ${sideOf(pIsA ? 'ia' : 'p')}.\nDebate (puede haber erratas de transcripción de voz: ignóralas):\n${transcript(lab)}\n\nPrimero escribe "comentario": TU opinión personal como juez, en una o dos frases en primera persona y con tu forma de hablar, diciendo qué te convenció y qué no. No repitas los discursos.\nDespués puntúa de 1 a 10 a cada orador: fondo (lógica, ejemplos, refutación), forma (claridad, retórica, estructura) y valores (conexión con lo que te importa a TI). Sé exigente y usa toda la escala: no pongas la misma nota a los dos salvo empate real. Una intervención vacía o "(No intervino.)" vale 1. Vota "A" o "B" según quién te convenció más.`;
    let r = null;
    const ok = (o) => o && (o.voto === 'A' || o.voto === 'B');
    try { r = AI.parseJSON(await engine.generate(sys, usr, { schema: JUDGE_SCHEMA, maxTokens: 280, temperature: .6 })); } catch (e) {}
    // Segundo intento sin esquema (algunos motores rechazan la restricción) pidiendo el JSON en texto.
    if (!ok(r)) {
      try { r = AI.parseJSON(await engine.generate(sys, usr + `\nResponde SOLO con este JSON: {"comentario":"…","fondo_a":n,"fondo_b":n,"forma_a":n,"forma_b":n,"valores_a":n,"valores_b":n,"voto":"A" o "B"}`, { maxTokens: 320, temperature: .5 })); } catch (e) {}
    }
    // Si el juez no ha podido pronunciarse, se abstiene: un fallo nunca cuenta como voto.
    if (!ok(r)) { res[j.id] = { abst: true }; continue; }
    // Devolver los nombres reales en el comentario ("el orador B" → "la IA") y recortarlo a dos frases.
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
    // Reglas fijas para que un modelo pequeño no dé veredictos absurdos.
    // Casi sin hablar (menos del 6 % de lo que cabe en el tiempo, o la mitad de turnos vacíos) = no se puede ganar.
    const silent = effort < .06 || empty * 2 >= pTurns.length;
    if (silent) { sc.fondo[0] = Math.min(sc.fondo[0], 2); sc.forma[0] = Math.min(sc.forma[0], 2); }
    const sp = sc.fondo[0] + sc.forma[0] + sc.valores[0], si = sc.fondo[1] + sc.forma[1] + sc.valores[1];
    let v = x.voto;
    if (Math.abs(sp - si) >= 4) v = sp > si ? 'jugador' : 'ia';
    if (silent) v = 'ia';
    res[j.id] = { sc, v, com: (x.comentario || (v === 'jugador' ? 'Me has convencido más.' : 'Hoy me ha convencido más la IA.')).trim() };
    votes[j.id] = v;
  }
  drawVerdict(null);
  if (!Object.keys(votes).length) {
    // Ningún juez ha podido votar: no se cuenta la partida.
    $('app').innerHTML = `<div class="panel"><h2>El jurado no ha podido deliberar</h2><p>La IA no ha conseguido emitir los veredictos. La partida no cuenta para tu ELO.</p><div class="row"><button class="btn" id="retry">Volver a pedir el veredicto</button><button class="btn ghost" id="inicio">Inicio</button></div></div>`;
    $('retry').onclick = judge; $('inicio').onclick = home; lamps(null, null); return;
  }
  let rep = null;
  try {
    rep = AI.parseJSON(await engine.generate('Eres un entrenador de oratoria y debate exigente pero constructivo. Respondes en español de España, solo en JSON.',
      `Moción: "${S.topic.mocion}". Intervenciones del JUGADOR:\n${pTurns.map((t) => `[${t.rd}] ${clip(t.text, 220)}`).join('\n')}\n\nDevuelve: "mejor" (lo MEJOR que hizo: un elogio concreto, nunca una crítica), "debil" (su mayor debilidad), "falacias" (falacias o errores lógicos concretos que cometió; lista vacía si ninguno) y "consejo" (un consejo práctico de oratoria). Cada campo, máximo 30 palabras.`,
      { schema: REPORT_SCHEMA, maxTokens: 350, temperature: .5 }));
  } catch (e) {}
  finish(res, votes, rep || {});
}
function jcard(j, r, busy) {
  const bar = (a, b) => `<div class="duo"><i style="width:${a * 10}%;background:var(--you)"></i><i style="width:${b * 10}%;background:var(--ia)"></i></div>`;
  return `<article class="jc ${(!r && !busy) || (r && r.abst) ? 'wait' : ''}" style="--c:${j.color}"><div class="hd">${portrait(j)}<div><b>${j.nm}</b><div class="hint">${esc(j.perfil)}</div></div></div>
   ${r && r.abst ? '<div class="v hint">Se abstiene: no ha podido emitir su voto.</div>' : r ? `<div class="v" style="color:${r.v === 'jugador' ? 'var(--you)' : 'var(--ia)'}">Vota a ${r.v === 'jugador' ? 'ti' : 'la IA'}</div>
    <div class="sc">${['fondo', 'forma', 'valores'].map((k) => `<span>${k[0].toUpperCase() + k.slice(1)}</span><b>${r.sc[k][0]}–${r.sc[k][1]}</b>${bar(r.sc[k][0], r.sc[k][1])}`).join('')}</div><q>${esc(r.com)}</q>`
    : `<div class="hint">${busy ? 'Deliberando…' : 'Esperando turno'}</div>`}</article>`;
}
function finish(res, votes, rep) {
  // Gana quien tenga más votos de los emitidos; con empate (por abstenciones) gana la IA.
  const pv = Object.values(votes).filter((v) => v === 'jugador').length, iv = Object.values(votes).length - pv, win = pv > iv, d = DIFS[S.cfg.dif];
  const E = 1 / (1 + 10 ** ((d.elo - prof.rating) / 400)), K = prof.games < 10 ? 40 : 24;
  const delta = Math.round(K * ((win ? 1 : 0) - E));
  prof.rating += delta; prof.games++; win ? prof.wins++ : prof.losses++;
  prof.streak = win ? Math.max(1, prof.streak + 1) : Math.min(-1, prof.streak - 1);
  prof.best = Math.max(prof.best, prof.rating);
  S.panel.forEach((j) => { if (!votes[j.id]) return; const z = prof.jz[j.id] || { g: 0, t: 0 }; z.t++; if (votes[j.id] === 'jugador') z.g++; prof.jz[j.id] = z; });
  prof.hist.unshift({ mocion: S.topic.mocion, postura: S.side, dif: d.nm, win, votos: pv + '–' + iv, delta, fecha: Date.now() }); prof.hist = prof.hist.slice(0, 30);
  saveLocal(); eloChip(); syncRank();
  S.view = 'verdict';
  lamps(votes, null);
  screen(`<div class="tag">Veredicto · ${pv} a ${iv}</div><div class="mo">${esc(S.topic.mocion)}</div><div class="clk" style="color:${win ? 'var(--you)' : 'var(--ia)'}">${win ? 'Ganas tú' : 'Gana la IA'}</div>`);
  const share = `He ${win ? 'ganado' : 'perdido'} ${pv}–${iv} en La Tribuna defendiendo ${S.side === 'favor' ? 'a favor de' : 'en contra de'} «${S.topic.mocion}» contra la IA (${d.nm}). ELO ${prof.rating}. ¿Te atreves? ${location.origin + location.pathname}`;
  const list = (v) => esc(clip(Array.isArray(v) ? v.slice(0, 3).join(', ') : String(v || '—'), 45));
  $('app').innerHTML = `<div class="panel"><div class="result" style="color:${win ? 'var(--you)' : 'var(--ia)'}">${win ? 'Has ganado' : 'Gana la IA'} ${pv}–${iv}</div>
   <p style="margin-top:10px">ELO ${delta >= 0 ? '+' : ''}${delta} → <b>${prof.rating}</b> · Rival ${esc(d.nm)}${prof.streak > 1 ? ` · Racha de ${prof.streak} victorias` : ''}</p>
   <div class="jcards">${S.panel.map((j) => jcard(j, res[j.id], false)).join('')}</div></div>
  <div class="panel cols"><div><h2>Informe de oratoria</h2>
   <p><b>Tu mejor momento:</b> ${list(rep.mejor)}</p><p><b>Tu punto débil:</b> ${list(rep.debil)}</p>
   <p><b>Falacias detectadas:</b> ${rep.falacias && rep.falacias.length ? list(rep.falacias) : 'Ninguna destacable.'}</p><p><b>Consejo:</b> ${list(rep.consejo)}</p></div>
   <div><h3>Siguiente</h3><div class="row"><button class="btn" id="again">Nueva moción</button><button class="btn ghost" id="swap">Revancha cambiando de postura</button><button class="btn ghost" id="share">Copiar resultado</button><button class="btn ghost" id="inicio">Inicio</button></div><p class="hint" id="copied"></p></div></div>`;
  $('again').onclick = () => { const n = nextMotion(prof.used, S.cfg.cat); if (n) { S.topic = n; S.daily = false; S.info = null; } toSetup(); };
  $('swap').onclick = () => { newPanel(); S.side = S.side === 'favor' ? 'contra' : 'favor'; startDebate(); };
  $('share').onclick = async () => { try { await navigator.clipboard.writeText(share); $('copied').textContent = 'Copiado. Pégalo donde quieras.'; } catch (e) { $('copied').textContent = share; } };
  $('inicio').onclick = home;
  window.scrollTo({ top: 0 });
}

/* ---------- arranque ---------- */
$('home-link').onclick = (e) => { e.preventDefault(); home(); window.scrollTo({ top: 0 }); };
S.panel = drawPanel(); drawBench(); drawCrowd(); eloChip(); home();
const detP = AI.detect().then((d) => {
  det = d; kind = AI.choose(d);
  if (S.view === 'home') { const p = $('engine-pill'); if (p) p.innerHTML = pillText(); }
  // Gemini Nano ya instalado: se arranca y se prueba en segundo plano, así "Jugar" empieza al instante.
  if (kind === 'nano' && d.nano === 'available') {
    warm = AI.prepare('nano', { avail: 'available' })
      .then((e) => { if (!engine) engine = e; })
      .catch(() => { if (AI.canWebLLM(det)) { kind = 'webllm'; nanoFailed = true; } })
      .finally(() => { warm = null; });
  }
}).catch(() => { det = { nano: 'none' }; });
if (Rank.enabled()) Rank.top().then((r) => { ranking = r; if (S.view === 'home') renderRank(); }).catch(() => { rankMsg = 'No se pudo conectar con el ranking.'; if (S.view === 'home') renderRank(); });
