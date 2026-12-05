// Logros. Cada uno se comprueba al terminar un debate con el contexto c:
// { win, pv, iv, votes:{idJuez:'jugador'|'ia'}, panel, dif, mode, prof, obj, rec }
// Cada logro es además un trofeo de la vitrina (tr = forma, tier = metal) y paga fondos públicos según su metal.
const yes = (c, id) => c.votes[id] === 'jugador';
export const ACHIEVEMENTS = [
  { id: 'primera', tr: 'copa', tier: 'bronce', nm: 'Primera victoria', d: 'Gana tu primer debate.', ok: (c) => c.win },
  { id: 'racha3', tr: 'llama', tier: 'plata', nm: 'En racha', d: 'Gana 3 debates seguidos.', ok: (c) => c.prof.streak >= 3 },
  { id: 'racha5', tr: 'llama', tier: 'oro', nm: 'Imparable', d: 'Gana 5 debates seguidos.', ok: (c) => c.prof.streak >= 5 },
  { id: 'unanime', tr: 'estrella', tier: 'oro', nm: 'Unanimidad', d: 'Gana 5–0.', ok: (c) => c.win && c.iv === 0 && c.pv === 5 },
  { id: 'minima', tr: 'medalla', tier: 'bronce', nm: 'Por la mínima', d: 'Gana 3–2.', ok: (c) => c.win && c.pv === 3 && c.iv === 2 },
  { id: 'rosacarmen', tr: 'placa', tier: 'plata', nm: 'Del pueblo al instituto', d: 'Convence a Rosario y a Carmen en el mismo debate.', ok: (c) => yes(c, 'rur') && yes(c, 'prog') },
  { id: 'puente', tr: 'laurel', tier: 'plata', nm: 'Tender puentes', d: 'Convence a todos los jueces de izquierda y de derecha del mismo jurado.', ok: (c) => { const L = c.panel.filter((j) => j.bloque !== 'trans'); return L.length > 0 && L.every((j) => yes(c, j.id)); } },
  { id: 'alvarojordi', tr: 'placa', tier: 'plata', nm: 'Concordia', d: 'Convence a Álvaro y a Jordi en el mismo debate.', ok: (c) => yes(c, 'pat') && yes(c, 'per') },
  { id: 'maestro', tr: 'copa', tier: 'oro', nm: 'Jaque al Maestro', d: 'Gana al rival Maestro.', ok: (c) => c.win && (c.dif === 'maestro' || c.dif === 'jefe') },
  { id: 'objecion', tr: 'mazo', tier: 'bronce', nm: '¡Protesto!', d: 'Gana una objeción.', ok: (c) => !!(c.obj && c.obj.ok) },
  { id: 'pregunta', tr: 'micro', tier: 'plata', nm: 'Sin pestañear', d: 'Convence al juez que te hizo la pregunta incómoda.', ok: (c) => !!(c.rec.qj && yes(c, c.rec.qj)) },
  { id: 'sinayuda', tr: 'medalla', tier: 'plata', nm: 'A pelo', d: 'Gana sin usar ningún comodín.', ok: (c) => c.win && !c.rec.usedDato && !c.obj },
  { id: 'diablo', tr: 'estrella', tier: 'plata', nm: 'Abogado del diablo', d: 'Gana la misma moción defendiendo las dos posturas.', ok: (c) => c.win && c.prof.hist.some((h, i) => i > 0 && h.win && h.mocion === c.rec.topic.mocion && h.postura !== c.rec.side) },
  { id: 'diez', tr: 'laurel', tier: 'oro', nm: 'Las diez Españas', d: 'Consigue al menos un voto de cada uno de los diez jueces.', ok: (c) => Object.keys(c.prof.jz).filter((k) => c.prof.jz[k].g > 0).length >= 10 },
  { id: 'reto1', tr: 'medalla', tier: 'bronce', nm: 'Madrugador', d: 'Juega tu primer reto diario.', ok: (c) => c.mode === 'diario' },
  { id: 'reto3', tr: 'llama', tier: 'bronce', nm: 'Fiel a la cita', d: 'Juega el reto diario 3 días seguidos.', ok: (c) => (c.prof.daily.streak || 0) >= 3 },
  { id: 'reto7', tr: 'micro', tier: 'oro', nm: 'Tertuliano fijo', d: 'Juega el reto diario 7 días seguidos.', ok: (c) => (c.prof.daily.streak || 0) >= 7 },
  { id: 'jefe', tr: 'corona', tier: 'oro', nm: 'Cátedra', d: 'Derrota al jefe final de la campaña.', ok: (c) => c.win && c.dif === 'jefe' },
  { id: 'campana', tr: 'copa', tier: 'platino', nm: 'Campaña completa', d: 'Termina los diez debates de la campaña.', ok: (c) => (c.prof.camp.done || 0) > 0 },
  { id: 'elo1400', tr: 'corona', tier: 'platino', nm: 'Orador de prestigio', d: 'Llega a 1400 de ELO.', ok: (c) => c.prof.rating >= 1400 },
  // Secretos: no se dice cómo se consiguen hasta que los ganas.
  { id: 'remontada', secret: true, tr: 'llama', tier: 'oro', nm: 'Remontada', d: 'Gana después de que los dos primeros jueces votaran a la IA.', ok: (c) => { const v = c.panel.map((j) => c.votes[j.id]).filter(Boolean); return c.win && v[0] === 'ia' && v[1] === 'ia'; } },
  { id: 'nocturno', secret: true, tr: 'estrella', tier: 'bronce', nm: 'Tertulia de madrugada', d: 'Termina un debate entre la una y las cinco de la mañana.', ok: (c) => c.win != null && new Date().getHours() >= 1 && new Date().getHours() < 5 },
  { id: 'zoo', secret: true, tr: 'medalla', tier: 'plata', nm: 'Arca de Noé', d: 'Ten tres mascotas.', ok: (c) => (c.prof.owned || []).filter((x) => x.startsWith('pet:')).length >= 3 },
  { id: 'estilista', secret: true, tr: 'placa', tier: 'oro', nm: 'Icono de estilo', d: 'Ten veinte objetos de la tienda.', ok: (c) => (c.prof.owned || []).length >= 20 },
  { id: 'fiel30', secret: true, tr: 'llama', tier: 'platino', nm: 'Treinta días de fuego', d: 'Llega a una racha de 30 días seguidos.', ok: (c) => ((c.prof.racha || {}).best || 0) >= 30 },
  { id: 'idolo', secret: true, tr: 'laurel', tier: 'oro', nm: 'Ídolo del jurado', d: 'Llega a Incondicional con un juez.', ok: (c) => Object.values(c.prof.af || {}).some((n) => n >= 50) },
  { id: 'duelista', secret: true, tr: 'mazo', tier: 'plata', nm: 'Duelista', d: 'Gana un duelo a un amigo.', ok: (c) => c.duel === 1 },
  { id: 'baraja', secret: true, tr: 'micro', tier: 'plata', nm: 'Jugada de cartas', d: 'Cumple dos cartas de retórica en el mismo debate.', ok: (c) => (c.cardsHit || 0) >= 2 },
  { id: 'leyenda', secret: true, tr: 'corona', tier: 'platino', nm: 'Mascota legendaria', d: 'Haz que una mascota llegue a Legendaria.', ok: (c) => Object.values(c.prof.petxp || {}).some((n) => n >= 600) },
  { id: 'showman', secret: true, tr: 'estrella', tier: 'oro', nm: 'Espectáculo total', d: 'Consigue tres bonus de estilo en un debate.', ok: (c) => (c.styleN || 0) >= 3 }
];

export const TIERS = {
  bronce: { nm: 'Bronce', fp: 50, c: ['#ffd2a8', '#c97a3e', '#6e3716'] },
  plata: { nm: 'Plata', fp: 100, c: ['#ffffff', '#c3cad6', '#646c7a'] },
  oro: { nm: 'Oro', fp: 200, c: ['#fff3b0', '#f2c233', '#9a620c'] },
  platino: { nm: 'Platino', fp: 300, c: ['#f2fdff', '#93dbe9', '#3b7f93'] }
};
ACHIEVEMENTS.forEach((a) => { a.fp = TIERS[a.tier].fp; });
export const LEGACY_FP = 50; // lo que pagaba cada logro antes de la vitrina

// Devuelve los logros nuevos, los marca en el perfil y anota lo pagado.
export function checkAchievements(c) {
  const got = [];
  for (const a of ACHIEVEMENTS) {
    if (c.prof.ach[a.id]) continue;
    try { if (a.ok(c)) { c.prof.ach[a.id] = Date.now(); c.prof.achPaid[a.id] = a.fp; got.push(a); } } catch (e) {}
  }
  return got;
}
// Logros conseguidos antes de que cada trofeo tuviera su premio: se completa la diferencia una sola vez.
export function settleTrophies(prof) {
  let fp = 0;
  for (const a of ACHIEVEMENTS) {
    if (!prof.ach[a.id]) continue;
    const paid = prof.achPaid[a.id] == null ? LEGACY_FP : prof.achPaid[a.id];
    if (a.fp > paid) fp += a.fp - paid;
    prof.achPaid[a.id] = Math.max(a.fp, paid);
  }
  return fp;
}

let uid = 0;
const SHAPES = {
  copa: (f, k) => `<path d="M17 20C5 18 4 42 24 44" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round"/><path d="M63 20C75 18 76 42 56 44" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round"/><path d="M16 12H64C64 40 55 56 40 60C25 56 16 40 16 12Z" fill="${f}"/><path d="M36 58H44L47 72H33Z" fill="${f}"/><path d="M40 22l3 6.4 7 .9-5.1 4.9 1.3 6.9-6.2-3.4-6.2 3.4 1.3-6.9-5.1-4.9 7-.9z" fill="${k}" opacity=".55"/>`,
  medalla: (f, k) => `<path d="M24 4H36L44 30H32Z" fill="#c8344a"/><path d="M56 4H44L36 30H48Z" fill="#2f5fb3"/><circle cx="40" cy="46" r="21" fill="${f}"/><circle cx="40" cy="46" r="14.5" fill="none" stroke="${k}" stroke-width="2.4" opacity=".6"/><path d="M40 36l2.9 6 6.6.9-4.8 4.6 1.2 6.5L40 50.9 34.1 54l1.2-6.5-4.8-4.6 6.6-.9z" fill="${k}" opacity=".6"/><path d="M36 66H44L46 72H34Z" fill="${f}"/>`,
  estrella: (f, k) => `<path d="M40 4l10 20.6 22.6 3.2-16.4 15.9 3.9 22.5L40 55.6 19.9 66.2l3.9-22.5L7.4 27.8 30 24.6z" fill="${f}"/><path d="M36 62H44L47 72H33Z" fill="${f}"/><circle cx="40" cy="36" r="6" fill="${k}" opacity=".45"/>`,
  llama: (f, k) => `<path d="M40 4C54 20 62 32 62 46C62 60 52 68 40 68C28 68 18 60 18 46C18 35 24 28 29 22C29 33 33 38 37 38C33 27 35 15 40 4Z" fill="${f}"/><path d="M40 34C46 42 50 48 50 54C50 60 46 64 40 64C34 64 30 60 30 55C30 50 33 47 36 45C36 50 38 52 40 52C39 46 39 40 40 34Z" fill="${k}" opacity=".45"/><path d="M35 66H45L47 72H33Z" fill="${f}"/>`,
  placa: (f, k) => `<path d="M14 8H66V34C66 52 54 63 40 69C26 63 14 52 14 34Z" fill="${f}"/><path d="M21 15H59V34C59 47 51 55 40 60C29 55 21 47 21 34Z" fill="none" stroke="${k}" stroke-width="2.4" opacity=".6"/><path d="M30 30H50M30 38H50M33 46H47" stroke="${k}" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M36 67H44L46 72H34Z" fill="${f}"/>`,
  laurel: (f, k) => { const leaf = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="9" transform="rotate(${r} ${x} ${y})" fill="${f}"/>`; return `<path d="M26 64C10 54 8 26 22 10M54 64C70 54 72 26 58 10" fill="none" stroke="${f}" stroke-width="3.4" stroke-linecap="round"/>${leaf(14, 46, -25)}${leaf(12, 30, -5)}${leaf(18, 16, 20)}${leaf(24, 58, -55)}${leaf(66, 46, 25)}${leaf(68, 30, 5)}${leaf(62, 16, -20)}${leaf(56, 58, 55)}<circle cx="40" cy="38" r="15" fill="${f}"/><text x="40" y="44" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="17" fill="${k}" opacity=".7">10</text><path d="M35 66H45L47 72H33Z" fill="${f}"/>`; },
  mazo: (f, k) => `<rect x="12" y="10" width="40" height="20" rx="5" transform="rotate(-30 32 20)" fill="${f}"/><path d="M37 26L60 62" stroke="${f}" stroke-width="7" stroke-linecap="round"/><path d="M14 22L36 10" stroke="${k}" stroke-width="2.4" opacity=".5"/><rect x="22" y="64" width="36" height="8" rx="3" fill="${f}"/>`,
  micro: (f, k) => `<rect x="25" y="4" width="30" height="40" rx="15" fill="${f}"/><path d="M28 16H52M27 24H53M28 32H52" stroke="${k}" stroke-width="2.2" opacity=".55"/><path d="M20 30C20 44 28 52 40 52C52 52 60 44 60 30" fill="none" stroke="${f}" stroke-width="4" stroke-linecap="round"/><path d="M37 52H43V66H37Z" fill="${f}"/><path d="M30 66H50L52 72H28Z" fill="${f}"/>`,
  corona: (f, k) => `<path d="M12 58L16 16L29 36L40 8L51 36L64 16L68 58Z" fill="${f}"/><rect x="11" y="56" width="58" height="10" rx="3" fill="${f}"/><circle cx="40" cy="61" r="3.6" fill="#d8343a"/><circle cx="24" cy="61" r="2.8" fill="#3f7bf0"/><circle cx="56" cy="61" r="2.8" fill="#3fae5a"/><circle cx="40" cy="8" r="3.4" fill="${f}"/><path d="M34 66H46L48 72H32Z" fill="${f}"/>`
};
// Trofeo dibujado (viewBox 80×100). Sin conseguir: silueta apagada con interrogación.
export function trophySvg(a, on) {
  const id = 'tg' + (++uid), T = TIERS[a.tier];
  const f = on ? `url(#${id})` : '#3b1a26', k = on ? T.c[2] : '#5c2434';
  const grad = on ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.c[0]}"/><stop offset=".45" stop-color="${T.c[1]}"/><stop offset="1" stop-color="${T.c[2]}"/></linearGradient></defs>` : '';
  const shine = on ? '<path d="M24 20Q25 32 30 40" stroke="#ffffff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".5"/>' : '';
  let body = SHAPES[a.tr](f, k);
  if (!on) body = body.replace(/#(d8343a|3f7bf0|3fae5a|c8344a|2f5fb3)/g, '#4a1d2a');
  return `<svg viewBox="0 0 80 100" aria-hidden="true">${grad}${body}${shine}
   <rect x="14" y="72" width="52" height="24" rx="3" fill="${on ? '#3a1d16' : '#26101a'}"/><rect x="14" y="72" width="52" height="4" fill="${on ? '#4e2a1f' : '#2e1420'}"/><rect x="25" y="80" width="30" height="10" rx="1.5" fill="${on ? T.c[1] : '#3b1a26'}"/>
   ${on ? '' : '<text x="40" y="47" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="26" fill="#7a3448">?</text>'}</svg>`;
}
