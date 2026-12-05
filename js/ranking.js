// Ranking global con Supabase (opcional). Cada navegador entra como usuario anónimo
// y solo puede escribir su propia fila (ver supabase.sql).
import { CONFIG } from './config.js';

let sb = null, uid = null, initP = null;
export const enabled = () => !!(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);

export function init() { if (!initP) initP = doInit(); return initP; }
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
  if (!sb) return null;
  const { data, error } = await sb.from('jugadores').select('id,alias,rating,wins,losses,games').order('rating', { ascending: false }).limit(n);
  if (error) throw error;
  return data;
}

export async function save(p) {
  if (!enabled()) return;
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

export const me = () => uid;
