// Logros. Cada uno se comprueba al terminar un debate con el contexto c:
// { win, pv, iv, votes:{idJuez:'jugador'|'ia'}, panel, dif, mode, prof, obj, rec }
const yes = (c, id) => c.votes[id] === 'jugador';
export const ACHIEVEMENTS = [
  { id: 'primera', nm: 'Primera victoria', d: 'Gana tu primer debate.', ok: (c) => c.win },
  { id: 'racha3', nm: 'En racha', d: 'Gana 3 debates seguidos.', ok: (c) => c.prof.streak >= 3 },
  { id: 'racha5', nm: 'Imparable', d: 'Gana 5 debates seguidos.', ok: (c) => c.prof.streak >= 5 },
  { id: 'unanime', nm: 'Unanimidad', d: 'Gana 5–0.', ok: (c) => c.win && c.iv === 0 && c.pv === 5 },
  { id: 'minima', nm: 'Por la mínima', d: 'Gana 3–2.', ok: (c) => c.win && c.pv === 3 && c.iv === 2 },
  { id: 'rosacarmen', nm: 'Del pueblo al instituto', d: 'Convence a Rosario y a Carmen en el mismo debate.', ok: (c) => yes(c, 'rur') && yes(c, 'prog') },
  { id: 'puente', nm: 'Tender puentes', d: 'Convence a todos los jueces de izquierda y de derecha del mismo jurado.', ok: (c) => { const L = c.panel.filter((j) => j.bloque !== 'trans'); return L.length > 0 && L.every((j) => yes(c, j.id)); } },
  { id: 'alvarojordi', nm: 'Concordia', d: 'Convence a Álvaro y a Jordi en el mismo debate.', ok: (c) => yes(c, 'pat') && yes(c, 'per') },
  { id: 'maestro', nm: 'Jaque al Maestro', d: 'Gana al rival Maestro.', ok: (c) => c.win && (c.dif === 'maestro' || c.dif === 'jefe') },
  { id: 'objecion', nm: '¡Protesto!', d: 'Gana una objeción.', ok: (c) => !!(c.obj && c.obj.ok) },
  { id: 'pregunta', nm: 'Sin pestañear', d: 'Convence al juez que te hizo la pregunta incómoda.', ok: (c) => !!(c.rec.qj && yes(c, c.rec.qj)) },
  { id: 'sinayuda', nm: 'A pelo', d: 'Gana sin usar ningún comodín.', ok: (c) => c.win && !c.rec.usedDato && !c.obj },
  { id: 'diablo', nm: 'Abogado del diablo', d: 'Gana la misma moción defendiendo las dos posturas.', ok: (c) => c.win && c.prof.hist.some((h, i) => i > 0 && h.win && h.mocion === c.rec.topic.mocion && h.postura !== c.rec.side) },
  { id: 'diez', nm: 'Las diez Españas', d: 'Consigue al menos un voto de cada uno de los diez jueces.', ok: (c) => Object.keys(c.prof.jz).filter((k) => c.prof.jz[k].g > 0).length >= 10 },
  { id: 'reto1', nm: 'Madrugador', d: 'Juega tu primer reto diario.', ok: (c) => c.mode === 'diario' },
  { id: 'reto3', nm: 'Fiel a la cita', d: 'Juega el reto diario 3 días seguidos.', ok: (c) => (c.prof.daily.streak || 0) >= 3 },
  { id: 'reto7', nm: 'Tertuliano fijo', d: 'Juega el reto diario 7 días seguidos.', ok: (c) => (c.prof.daily.streak || 0) >= 7 },
  { id: 'jefe', nm: 'Cátedra', d: 'Derrota al jefe final de la campaña.', ok: (c) => c.win && c.dif === 'jefe' },
  { id: 'campana', nm: 'Campaña completa', d: 'Termina los diez debates de la campaña.', ok: (c) => (c.prof.camp.done || 0) > 0 },
  { id: 'elo1400', nm: 'Orador de prestigio', d: 'Llega a 1400 de ELO.', ok: (c) => c.prof.rating >= 1400 }
];

// Devuelve los logros nuevos y los marca en el perfil.
export function checkAchievements(c) {
  const got = [];
  for (const a of ACHIEVEMENTS) {
    if (c.prof.ach[a.id]) continue;
    try { if (a.ok(c)) { c.prof.ach[a.id] = Date.now(); got.push(a); } } catch (e) {}
  }
  return got;
}
