// Ranking global con Supabase (opcional). Leer el ranking es una petición ligera sin cuenta;
// solo al guardar una partida se carga el SDK y el navegador entra como usuario anónimo
// (así no se crea un usuario por cada visita). Cada usuario solo puede escribir su fila (ver supabase.sql).
import { CONFIG } from './config.js';

let sb = null, uid = null, initP = null;
export const enabled = () => !!(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
// Las partidas de prueba (?mock) nunca cuentan para el ranking global.
const MOCK = new URLSearchParams(location.search).has('mock');

// Id del usuario anónimo si este navegador ya guardó alguna partida (sesión guardada por supabase-js).
function storedUid() {
  try {
    const ref = new URL(CONFIG.SUPABASE_URL).hostname.split('.')[0];
    const s = JSON.parse(localStorage.getItem(`sb-${ref}-auth-token`) || 'null');
    return (s && s.user && s.user.id) || null;
  } catch (e) { return null; }
}

export function init() { if (!initP) initP = doInit().catch((e) => { initP = null; throw e; }); return initP; }
async function doInit() {
  if (!enabled()) return null;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm');
  sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  let { data } = await sb.auth.getSession();
  if (!data.session) {
    const r = await sb.auth.signInAnonymously();
    if (r.error) throw r.error;
    data = { session: r.data.session };
  }
  uid = data.session.user.id;
  return uid;
}

export async function top(n = 50) {
  if (!enabled()) return null;
  const r = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/jugadores?select=id,alias,rating,wins,losses,games&order=rating.desc&limit=${n}`,
    { headers: { apikey: CONFIG.SUPABASE_ANON_KEY } });
  if (!r.ok) throw new Error('ranking ' + r.status);
  return r.json();
}

export async function save(p) {
  if (!enabled() || MOCK) return;
  await init();
  if (!sb || !uid) return;
  const row = { id: uid, alias: (p.alias || 'Anónimo').slice(0, 24), rating: p.rating, wins: p.wins, losses: p.losses, games: p.games };
  // update primero e insert si no existe: un upsert dispararía la regla de alta en cada partida.
  const u = await sb.from('jugadores').update(row).eq('id', uid).select('id');
  if (u.error) throw u.error;
  if (!u.data || !u.data.length) {
    const i = await sb.from('jugadores').insert(row);
    if (i.error) throw i.error;
  }
}

export const me = () => uid || storedUid();

// Ranking del reto diario: una fila por jugador y día (solo se puede insertar, no corregir).
// Si la tabla aún no existe en Supabase (no se ha ejecutado el bloque nuevo de supabase.sql), falla sin afectar al ranking global.
export async function topDaily(fecha, n = 50) {
  if (!enabled()) return null;
  const r = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/reto_diario?select=id,alias,votos,puntos&fecha=eq.${encodeURIComponent(fecha)}&order=votos.desc,puntos.desc,created_at.asc&limit=${n}`,
    { headers: { apikey: CONFIG.SUPABASE_ANON_KEY } });
  if (!r.ok) throw new Error('reto ' + r.status);
  return r.json();
}
export async function saveDaily(p) {
  if (!enabled() || MOCK) return;
  await init();
  if (!sb || !uid) return;
  const i = await sb.from('reto_diario').insert({ fecha: p.fecha, id: uid, alias: (p.alias || 'Anónimo').slice(0, 24), votos: p.votos, puntos: p.puntos });
  if (i.error && i.error.code !== '23505') throw i.error; // 23505 = ya jugado hoy
}
