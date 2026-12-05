// Tu personaje: aspecto del orador en su atril y la tienda de «fondos públicos» (FP).
// Todo es SVG en línea y se guarda en este navegador: no carga nada extra.
// Los símbolos de partido son genéricos e inventados: ninguno imita a un partido real (neutralidad).

export const LOOK0 = { skin: 's2', hair: 'corto', hairC: 'castano', outfit: 'camisa', outfitC: 'granate', acc: 'nada', party: 'turquesa', logo: 'nada', siglas: '' };

// precio 0 = gratis desde el principio.
export const CATALOG = [
  { k: 'skin', nm: 'Tono de piel', items: [['s1', 'Muy claro', 0, '#f6d5bd'], ['s2', 'Claro', 0, '#e9b892'], ['s3', 'Medio', 0, '#d39a6e'], ['s4', 'Moreno', 0, '#a8714a'], ['s5', 'Oscuro', 0, '#6e4428']] },
  { k: 'hair', nm: 'Peinado', items: [['corto', 'Corto', 0], ['raya', 'Raya al lado', 0], ['calvo', 'Entradas', 0], ['melena', 'Melena', 60], ['mono', 'Moño', 60], ['rizos', 'Rizos', 80], ['tupe', 'Tupé', 120]] },
  { k: 'hairC', nm: 'Color de pelo', items: [['castano', 'Castaño', 0, '#3a2418'], ['negro', 'Negro', 0, '#17110e'], ['canas', 'Canas', 0, '#d9d4cc'], ['rubio', 'Rubio', 40, '#d8b25a'], ['pelirrojo', 'Pelirrojo', 40, '#b4502a'], ['azul', 'Azul eléctrico', 150, '#3f7bf0'], ['rosa', 'Rosa chicle', 150, '#ef6fae']] },
  { k: 'outfit', nm: 'Atuendo', items: [['camisa', 'Camisa', 0], ['jersey', 'Jersey', 60], ['traje', 'Traje', 100], ['chaleco', 'Chaleco', 120], ['cuero', 'Cazadora', 150], ['toga', 'Toga de gala', 300]] },
  { k: 'outfitC', nm: 'Color del atuendo', items: [['granate', 'Granate', 0, '#7a1a2e'], ['marino', 'Marino', 0, '#1f2f5a'], ['gris', 'Gris', 0, '#555a63'], ['beige', 'Beige', 40, '#c7b08a'], ['verde', 'Verde botella', 40, '#1f5a3a'], ['mostaza', 'Mostaza', 60, '#c9962b'], ['blanco', 'Blanco roto', 60, '#e9e1d4'], ['negro', 'Negro', 80, '#18151a']] },
  { k: 'acc', nm: 'Complemento', items: [['nada', 'Ninguno', 0], ['chapa', 'Chapa', 40], ['corbata', 'Corbata', 50], ['gafas', 'Gafas', 60], ['panuelo', 'Pañuelo', 70], ['pajarita', 'Pajarita', 80], ['auris', 'Auriculares', 120]] },
  { k: 'party', nm: 'Color de partido', items: [['turquesa', 'Turquesa', 0, '#2fd3c4'], ['morado', 'Morado', 80, '#8a4fd6'], ['naranja', 'Naranja', 80, '#f08a24'], ['verde', 'Verde', 80, '#3fae5a'], ['azul', 'Azul', 80, '#3f7bf0'], ['rojo', 'Rojo', 80, '#d8343a'], ['amarillo', 'Amarillo', 80, '#f2c633'], ['oro', 'Oro', 250, '#e8c25a']] },
  { k: 'logo', nm: 'Logo de partido', items: [['nada', 'Sin logo', 0], ['estrella', 'Estrella', 100], ['sol', 'Sol', 100], ['hoja', 'Hoja', 100], ['rayo', 'Rayo', 120], ['ancla', 'Ancla', 120], ['llama', 'Llama', 150], ['buho', 'Búho', 200], ['columna', 'Columna', 200]] }
];

const item = (k, id) => { const c = CATALOG.find((x) => x.k === k); return c && (c.items.find((i) => i[0] === id) || c.items[0]); };
export const price = (k, id) => item(k, id)[2];
export const owns = (prof, k, id) => price(k, id) === 0 || (prof.owned || []).includes(k + ':' + id);
const col = (k, id) => item(k, id)[3];

// Fondos públicos: cada 50 puntos de ELO récord por encima de 1200, +100 FP (una sola vez por hito).
export const MILESTONE = 50, MILESTONE_FP = 100, WIN_FP = 15, ACH_FP = 50;
export function nextMilestone(prof) { return 1200 + MILESTONE * ((prof.fpMil || 0) + 1); }
// Devuelve los FP ganados por hitos nuevos y los anota.
export function payMilestones(prof) {
  let fp = 0;
  while (prof.best >= nextMilestone(prof)) { prof.fpMil = (prof.fpMil || 0) + 1; fp += MILESTONE_FP; }
  return fp;
}

function hairSvg(id, c) {
  return {
    corto: `<path d="M64 24c1-13 30-15 32 0-6-7-26-7-32 0z" fill="${c}"/>`,
    raya: `<path d="M63 27c-1-14 8-20 17-20s18 6 17 20c-3-7-9-11-15-11-2 3-6 5-11 5-4 0-6 3-8 6z" fill="${c}"/>`,
    calvo: `<path d="M64.5 30c0-4 .5-7 2-9v10zM95.5 30c0-4-.5-7-2-9v10z" fill="${c}"/>`,
    melena: `<path d="M62 30c-3-16 6-24 18-24s21 8 18 24l2 14h-6l-2-16c-4-6-8-9-12-9s-8 3-12 9l-2 16h-6z" fill="${c}"/>`,
    mono: `<circle cx="80" cy="7" r="6.5" fill="${c}"/><path d="M64 26c1-14 30-16 32 0-6-8-26-8-32 0z" fill="${c}"/>`,
    rizos: `<g fill="${c}"><circle cx="67" cy="18" r="5"/><circle cx="74" cy="12" r="5.5"/><circle cx="82" cy="11" r="5.5"/><circle cx="89" cy="14" r="5"/><circle cx="94" cy="20" r="4.5"/><circle cx="65" cy="25" r="4"/><circle cx="95" cy="27" r="3.6"/></g>`,
    tupe: `<path d="M64 24c-1-12 8-19 20-19 9 0 15 6 12 17-3-5-8-6-14-6-7 0-13 3-18 8z" fill="${c}"/><path d="M72 9c4-6 16-7 22-1-6-2-14-2-22 1z" fill="${c}"/>`
  }[id] || '';
}
function outfitSvg(id, c) {
  const body = (fill) => `<path d="M52 72c0-16 12-28 28-28s28 12 28 28z" fill="${fill}"/>`;
  return {
    camisa: body(c) + '<path d="M72 45l8 9 8-9-4-1-4 4-4-4z" fill="#f4efe6"/>',
    jersey: body(c) + `<path d="M70 46q10 7 20 0" stroke="rgba(0,0,0,.25)" stroke-width="3" fill="none"/>`,
    traje: body(c) + '<path d="M73 45l7 15 7-15z" fill="#f4efe6"/><path d="M73 45l7 15-9-6zM87 45l-7 15 9-6z" fill="rgba(0,0,0,.28)"/>',
    chaleco: body('#f1ece3') + `<path d="M58 60c2-8 8-13 15-15l7 16 7-16c7 2 13 7 15 15l2 12H56z" fill="${c}"/>`,
    cuero: body(c) + '<path d="M80 50v22" stroke="#cfc6b8" stroke-width="1.6"/><path d="M72 45l8 6 8-6-2 6-6 3-6-3z" fill="rgba(0,0,0,.35)"/>',
    toga: body('#141114') + '<path d="M74 45h12l-2 9 3 6-7 3-7-3 3-6z" fill="#f4efe6"/>'
  }[id] || body(c);
}
function accSvg(id, party) {
  return {
    chapa: `<circle cx="93" cy="58" r="4" fill="${party}" stroke="#fff3e8" stroke-width="1.2"/>`,
    corbata: '<path d="M78 52h4l1 3-1.5 12h-3L77 55z" fill="#9b1c2c"/>',
    gafas: '<g fill="none" stroke="#1d1d22" stroke-width="1.6"><circle cx="74" cy="27" r="4.2"/><circle cx="86" cy="27" r="4.2"/><path d="M78.2 27h3.6"/></g>',
    panuelo: `<path d="M64 58l4-4 4 4z" fill="${party}"/>`,
    pajarita: '<path d="M73 49l7 3-7 3zM87 49l-7 3 7 3z" fill="#16141a"/><circle cx="80" cy="52" r="1.6" fill="#16141a"/>',
    auris: '<path d="M63 28c0-12 7-19 17-19s17 7 17 19" stroke="#22222a" stroke-width="3" fill="none"/><rect x="60" y="24" width="6" height="10" rx="3" fill="#22222a"/><rect x="94" y="24" width="6" height="10" rx="3" fill="#22222a"/>'
  }[id] || '';
}
function logoSvg(id, c) {
  return {
    estrella: `<path d="M80 86l3.5 7.2 7.9 1.1-5.7 5.6 1.3 7.9-7-3.7-7 3.7 1.3-7.9-5.7-5.6 7.9-1.1z" fill="${c}"/>`,
    sol: `<circle cx="80" cy="97" r="6" fill="${c}"/><g stroke="${c}" stroke-width="2.4" stroke-linecap="round"><path d="M80 84v4M80 106v4M67 97h4M89 97h4M71 88l3 3M86 103l3 3M89 88l-3 3M74 103l-3 3"/></g>`,
    hoja: `<path d="M70 106c0-14 9-21 20-21 0 13-7 21-20 21z" fill="${c}"/><path d="M71 105l13-13" stroke="#4a1220" stroke-width="1.5"/>`,
    rayo: `<path d="M83 84l-11 15h7l-3 11 11-16h-7z" fill="${c}"/>`,
    ancla: `<g stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"><circle cx="80" cy="87" r="2.6"/><path d="M80 90v19M74 94h12M70 101c2 6 6 8 10 8s8-2 10-8"/></g>`,
    llama: `<path d="M80 84c5 6 9 10 9 16a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 5 3 5-1-5 0-9 2-13z" fill="${c}"/>`,
    buho: `<path d="M71 92l3-6 3 4h6l3-4 3 6v8a9 9 0 0 1-18 0z" fill="${c}"/><circle cx="76" cy="96" r="2.6" fill="#4a1220"/><circle cx="84" cy="96" r="2.6" fill="#4a1220"/><path d="M79 100l1 2 1-2z" fill="#4a1220"/>`,
    columna: `<g fill="${c}"><rect x="70" y="85" width="20" height="3"/><rect x="72" y="88" width="4" height="16"/><rect x="78" y="88" width="4" height="16"/><rect x="84" y="88" width="4" height="16"/><rect x="69" y="104" width="22" height="4"/></g>`
  }[id] || '';
}

// Atril del jugador con su personaje. Mismas medidas que el atril original (viewBox 160×132).
export function avatarPod(look = {}, opts = {}) {
  const L = { ...LOOK0, ...look };
  const skin = col('skin', L.skin), hc = col('hairC', L.hairC), oc = col('outfitC', L.outfitC), party = col('party', L.party);
  const sig = String(L.siglas || '').replace(/[<>&"']/g, '').slice(0, 5).toUpperCase();
  const logo = logoSvg(L.logo, party);
  const halo = opts.halo === false ? '' : '<ellipse class="halo" cx="80" cy="124" rx="76" ry="8" fill="var(--you)"/>';
  return `<svg viewBox="0 0 160 132" aria-hidden="true">${halo}
  ${outfitSvg(L.outfit, oc)}
  <rect x="75" y="38" width="10" height="8" fill="${skin}"/>
  <circle cx="80" cy="26" r="16" fill="${skin}"/>
  <circle cx="74" cy="27" r="1.6" fill="#2a1a16"/><circle cx="86" cy="27" r="1.6" fill="#2a1a16"/><path d="M75.5 33q4.5 3 9 0" stroke="#7a3b2e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  ${hairSvg(L.hair, hc)}${accSvg(L.acc, party)}
  <path d="M36 66h88l-9 62H45z" fill="#4a1220"/><path d="M36 66h88l-2 9H38z" fill="${party}"/><path d="M114 66l-9 62h10l9-62z" fill="rgba(0,0,0,.3)"/>
  <rect x="74" y="56" width="12" height="4" rx="2" fill="#ddd"/>
  ${logo ? logo : ''}${sig ? `<text x="80" y="${logo ? 121 : 104}" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="800" font-size="${logo ? 10 : 16}" fill="${party}" letter-spacing="1">${sig}</text>` : ''}
</svg>`;
}
export const swatch = (k, id) => col(k, id);
