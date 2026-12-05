// Tu personaje: aspecto del orador, su mascota y la tienda de «fondos públicos» (FP).
// Todo es SVG en línea con colores literales (la tarjeta para compartir lo rasteriza) y se guarda en este navegador.
// Los símbolos de partido son genéricos e inventados: ninguno imita a un partido real (neutralidad).

export const LOOK0 = { skin: 's2', eyes: 'marron', face: 'sonrisa', hair: 'corto', hairC: 'castano', outfit: 'camisa', outfitC: 'granate', acc: 'nada', party: 'turquesa', logo: 'nada', pet: 'nada', siglas: '', atril: 'clasico', fondo: 'granate', focos: 'blanco', pancarta: 'nada' };

// [id, nombre, precio, color]. Precio 0 = gratis desde el principio; EXCL = exclusivo del pase de temporada (no se vende).
// Los id no se renombran nunca: las compras se guardan por id.
export const EXCL = -1;
export const CATALOG = [
  { k: 'skin', nm: 'Tono de piel', g: 'body', items: [['s1', 'Muy claro', 0, '#fbe0cb'], ['s2', 'Claro', 0, '#f2c39c'], ['s3', 'Medio', 0, '#dca47a'], ['s4', 'Moreno', 0, '#b37a52'], ['s5', 'Oscuro', 0, '#7a4a2e']] },
  { k: 'eyes', nm: 'Ojos', g: 'body', items: [['marron', 'Marrones', 0, '#6b3d22'], ['verde', 'Verdes', 0, '#3f8a4f'], ['azul', 'Azules', 0, '#3a78c9'], ['gris', 'Grises', 0, '#7c8794'], ['ambar', 'Ámbar', 60, '#d99a1e'], ['violeta', 'Violeta', 120, '#8a4fd6']] },
  { k: 'face', nm: 'Expresión', g: 'body', items: [['sonrisa', 'Sonrisa', 0], ['serio', 'Serio', 0], ['confiado', 'Confiado', 40], ['risa', 'Carcajada', 60], ['guino', 'Guiño', 90]] },
  { k: 'hair', nm: 'Peinado', g: 'body', items: [['corto', 'Corto', 0], ['raya', 'Raya al lado', 0], ['calvo', 'Entradas', 0], ['melena', 'Melena', 60], ['mono', 'Moño', 60], ['coleta', 'Coleta', 80], ['rizos', 'Rizos', 80], ['afro', 'Afro', 120], ['tupe', 'Tupé', 120], ['punk', 'Cresta', 150]] },
  { k: 'hairC', nm: 'Color de pelo', g: 'body', items: [['castano', 'Castaño', 0, '#5a3522'], ['negro', 'Negro', 0, '#231a1f'], ['canas', 'Canas', 0, '#dcd6ce'], ['rubio', 'Rubio', 40, '#e6c068'], ['pelirrojo', 'Pelirrojo', 40, '#c85a2c'], ['azul', 'Azul eléctrico', 150, '#3f7bf0'], ['rosa', 'Rosa chicle', 150, '#ef6fae']] },
  { k: 'outfit', nm: 'Atuendo', g: 'wear', items: [['camisa', 'Camisa', 0], ['jersey', 'Jersey', 60], ['sudadera', 'Sudadera', 90], ['traje', 'Traje', 100], ['chaleco', 'Chaleco', 120], ['cuero', 'Cazadora', 150], ['toga', 'Toga de gala', 300], ['capa', 'Capa de héroe', 400]] },
  { k: 'outfitC', nm: 'Color del atuendo', g: 'wear', items: [['granate', 'Granate', 0, '#8a2238'], ['marino', 'Marino', 0, '#24366a'], ['gris', 'Gris', 0, '#5d636d'], ['beige', 'Beige', 40, '#cdb48c'], ['verde', 'Verde botella', 40, '#22664a'], ['mostaza', 'Mostaza', 60, '#d39e2e'], ['blanco', 'Blanco roto', 60, '#eee6d8'], ['negro', 'Negro', 80, '#221c24']] },
  { k: 'acc', nm: 'Complemento', g: 'wear', items: [['nada', 'Ninguno', 0], ['chapa', 'Chapa', 40], ['corbata', 'Corbata', 50], ['gafas', 'Gafas', 60], ['panuelo', 'Pañuelo', 70], ['pajarita', 'Pajarita', 80], ['gorra', 'Gorra', 90], ['gafassol', 'Gafas de sol', 100], ['auris', 'Auriculares', 120], ['corona', 'Corona', 500], ['medalla', 'Medalla de temporada', EXCL]] },
  { k: 'party', nm: 'Color de partido', g: 'wear', items: [['turquesa', 'Turquesa', 0, '#2fd3c4'], ['morado', 'Morado', 80, '#8a4fd6'], ['naranja', 'Naranja', 80, '#f08a24'], ['verde', 'Verde', 80, '#3fae5a'], ['azul', 'Azul', 80, '#3f7bf0'], ['rojo', 'Rojo', 80, '#d8343a'], ['amarillo', 'Amarillo', 80, '#f2c633'], ['oro', 'Oro', 250, '#e8c25a']] },
  { k: 'logo', nm: 'Logo de partido', g: 'wear', items: [['nada', 'Sin logo', 0], ['estrella', 'Estrella', 100], ['sol', 'Sol', 100], ['hoja', 'Hoja', 100], ['rayo', 'Rayo', 120], ['ancla', 'Ancla', 120], ['llama', 'Llama', 150], ['buho', 'Búho', 200], ['columna', 'Columna', 200]] },
  { k: 'pet', nm: 'Mascota', g: 'pet', items: [['nada', 'Sin mascota', 0], ['gato', 'Gato', 150], ['perro', 'Perro', 150], ['conejo', 'Conejo', 180], ['pinguino', 'Pingüino', 220], ['zorro', 'Zorro', 260], ['dragon', 'Dragoncito', 450], ['buho', 'Búho sabio', EXCL]] },
  // Decorado del plató: se ve en el escenario de arriba, en todas las partidas.
  { k: 'atril', nm: 'Atril', g: 'stage', items: [['clasico', 'Clásico', 0, '#4a1220'], ['madera', 'Madera', 120, '#7a4a26'], ['marmol', 'Mármol', 200, '#d9d2c8'], ['oro', 'Oro', 350, '#c9a227'], ['neon', 'Neón', EXCL, '#1a1030']] },
  { k: 'fondo', nm: 'Fondo del plató', g: 'stage', items: [['granate', 'Granate', 0, '#3a0f1c'], ['noche', 'Noche', 100, '#0f1838'], ['bosque', 'Bosque', 100, '#0c2a1e'], ['atardecer', 'Atardecer', 150, '#3a1810'], ['violeta', 'Violeta', 150, '#1e0c36'], ['confeti', 'Fiesta de temporada', EXCL, '#300c2a']] },
  { k: 'focos', nm: 'Focos', g: 'stage', items: [['blanco', 'Blancos', 0, '#fff3d6'], ['dorado', 'Dorados', 80, '#ffd36a'], ['azul', 'Azules', 80, '#8fc3ff'], ['rosa', 'Rosas', 80, '#ff9ccf'], ['verde', 'Verdes', 80, '#9cffc8'], ['arcoiris', 'Arcoíris', EXCL, '#c89cff']] },
  { k: 'pancarta', nm: 'Pancarta del público', g: 'stage', items: [['nada', 'Ninguna', 0], ['siglas', 'Con tus siglas', 60], ['vamos', '¡Vamos!', 60], ['corazon', 'Corazón', 80], ['estrella', 'Estrella', 100]] }
];
// Fondo del plató: color de arriba y del centro del degradado.
export const FONDOS = { granate: ['#7a1a2e', '#3a0f1c'], noche: ['#26407a', '#0f1838'], bosque: ['#1d5a3e', '#0c2a1e'], atardecer: ['#b0521e', '#3a1810'], violeta: ['#5a2a8a', '#1e0c36'], confeti: ['#8a1a6a', '#300c2a'] };
// Colores de los tres focos.
export const focosColors = (id) => id === 'arcoiris' ? ['#ff9ccf', '#9cffc8', '#8fc3ff'] : [0, 1, 2].map(() => (item('focos', id) || [])[3] || '#fff3d6');

const item = (k, id) => { const c = CATALOG.find((x) => x.k === k); return c && (c.items.find((i) => i[0] === id) || c.items[0]); };
export const price = (k, id) => item(k, id)[2];
export const owns = (prof, k, id) => price(k, id) === 0 || (prof.owned || []).includes(k + ':' + id);
export const isExcl = (k, id) => price(k, id) < 0;
export const itemName = (k, id) => item(k, id)[1];
// Un color también puede venir ya en hexadecimal (los jueces usan colores propios, fuera del catálogo).
const col = (k, id) => typeof id === 'string' && id[0] === '#' ? id : item(k, id)[3];
export const swatch = (k, id) => col(k, id);

// Fondos públicos: cada 50 puntos de ELO récord por encima de 1200, +100 FP (una sola vez por hito).
export const MILESTONE = 50, MILESTONE_FP = 100, WIN_FP = 15, ACH_FP = 50;
export function nextMilestone(prof) { return 1200 + MILESTONE * ((prof.fpMil || 0) + 1); }
export function payMilestones(prof) {
  let fp = 0;
  while (prof.best >= nextMilestone(prof)) { prof.fpMil = (prof.fpMil || 0) + 1; fp += MILESTONE_FP; }
  return fp;
}

/* ---------- color ---------- */
const hx = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (h, to, t) => { const a = hx(h), b = hx(to); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dark = (h, t = 0.22) => mix(h, '#2a0c1c', t), lite = (h, t = 0.35) => mix(h, '#ffffff', t);
const O = '#2a1220'; // trazo de contorno
const ST = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const flip = (s) => `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;

/* ---------- personaje (espacio 200×260, cuerpo entero estilo cartoon) ---------- */
const FACE = 'M54 86C54 52 74 36 100 36C126 36 146 52 146 86C146 116 126 136 100 136C74 136 54 116 54 86Z';

function hairParts(id, c) {
  const d = dark(c, 0.28), l = lite(c, 0.45);
  const shine = (p) => `<path d="${p}" stroke="${l}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;
  const cloud = (pts, r) => pts.map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="${(k || 1) * r}" fill="${c}" ${ST}/>`).join('') + pts.map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="${(k || 1) * r - 3}" fill="${c}"/>`).join('');
  const cap = `M50 90C44 46 70 24 100 24C130 24 156 46 150 90C146 72 140 62 132 58C116 68 86 68 70 58C62 64 54 74 50 90Z`;
  switch (id) {
    case 'corto': return { front: `<path d="${cap}" fill="${c}" ${ST}/><path d="M70 58C74 64 80 66 86 66M104 66C112 66 120 64 128 58" stroke="${d}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${shine('M72 40Q90 30 110 33')}` };
    case 'raya': return { front: `<path d="M50 92C42 46 70 22 102 22C134 22 158 46 150 92C146 70 136 58 124 52C104 66 78 70 60 62C56 70 52 80 50 92Z" fill="${c}" ${ST}/><path d="M66 56C82 44 104 38 124 50" stroke="${d}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${shine('M84 32Q104 26 122 34')}` };
    case 'calvo': return { front: `<path d="M50 96C46 74 52 60 62 54L66 76C58 80 54 88 54 98Z" fill="${c}" ${ST}/>${flip(`<path d="M50 96C46 74 52 60 62 54L66 76C58 80 54 88 54 98Z" fill="${c}" ${ST}/>`)}<path d="M92 36Q100 30 108 36" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M78 46Q90 40 98 42" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".35"/>` };
    case 'melena': return {
      back: `<path d="M46 92C38 48 66 22 100 22C134 22 162 48 154 92L160 168C150 178 130 178 122 168L118 128H82L78 168C70 178 50 178 40 168Z" fill="${d}" ${ST}/>`,
      front: `<path d="M50 92C44 48 70 26 100 26C130 26 156 48 150 92C142 72 134 62 126 58C118 70 106 72 100 62C94 72 80 72 74 60C66 64 56 76 50 92Z" fill="${c}" ${ST}/><path d="M52 80C44 104 46 128 58 142L64 98Z" fill="${c}" ${ST}/>${flip(`<path d="M52 80C44 104 46 128 58 142L64 98Z" fill="${c}" ${ST}/>`)}${shine('M70 40Q88 30 108 32')}` };
    case 'mono': return {
      back: `<circle cx="100" cy="18" r="17" fill="${c}" ${ST}/><path d="M90 10Q100 4 110 10" stroke="${l}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>`,
      front: `<path d="${cap}" fill="${c}" ${ST}/><rect x="88" y="27" width="24" height="7" rx="3.5" fill="#e14b6a" ${ST}/>${shine('M66 48Q76 38 88 36')}` };
    case 'coleta': return {
      back: `<path d="M134 54C170 56 180 104 166 150C162 126 154 108 140 96Z" fill="${c}" ${ST}/><path d="M152 76C162 92 164 112 162 128" stroke="${d}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      front: `<path d="M50 92C42 46 70 22 102 22C134 22 158 46 150 92C146 70 136 58 124 52C104 66 78 70 60 62C56 70 52 80 50 92Z" fill="${c}" ${ST}/><rect x="136" y="48" width="12" height="16" rx="4" transform="rotate(25 142 56)" fill="#e14b6a" ${ST}/>${shine('M76 36Q96 28 116 32')}` };
    case 'rizos': return { front: cloud([[56, 82], [54, 62], [64, 44], [80, 32], [100, 27], [120, 32], [136, 44], [146, 62], [144, 82], [76, 50, .8], [100, 44, .8], [124, 50, .8]], 13) + shine('M84 30Q96 24 108 26') };
    case 'afro': return {
      back: cloud([[100, 56, 1.25], [56, 62], [52, 90], [146, 62], [148, 90], [70, 34], [100, 24], [130, 34]], 22),
      front: `<path d="M50 86C52 44 76 28 100 28C124 28 148 44 150 86C140 70 122 62 100 64C78 62 60 70 50 86Z" fill="${c}"/><path d="M58 72Q66 64 74 66M126 66Q134 64 142 72" stroke="${d}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${shine('M74 22Q92 12 112 16')}` };
    case 'tupe': return { front: `<path d="${cap}" fill="${c}" ${ST}/><path d="M62 62C54 30 86 8 122 16C146 22 152 42 140 52C130 38 110 36 96 48C86 56 74 62 62 62Z" fill="${c}" ${ST}/>${shine('M86 22Q108 14 128 22')}` };
    case 'punk': return { front: `<path d="M54 82C52 64 58 52 66 46L64 86Z" fill="${d}" ${ST}/>${flip(`<path d="M54 82C52 64 58 52 66 46L64 86Z" fill="${d}" ${ST}/>`)}<path d="M76 58L72 20L88 34L100 4L112 34L128 20L124 58C112 52 88 52 76 58Z" fill="${c}" ${ST}/>${shine('M98 14L94 32')}` };
    default: return {};
  }
}

function faceFeatures(L, skin) {
  const ec = col('eyes', L.eyes), f = L.face;
  const eye = (cx, cy, wink) => wink
    ? `<path d="M${cx - 11} ${cy + 1}Q${cx} ${cy - 9} ${cx + 11} ${cy + 1}" stroke="${O}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="${cx}" cy="${cy}" rx="10.5" ry="12.5" fill="#ffffff" stroke="${O}" stroke-width="2.4"/>
       <ellipse cx="${cx}" cy="${cy + 1.5}" rx="7.6" ry="9.6" fill="${ec}"/><ellipse cx="${cx}" cy="${cy + 6}" rx="5.6" ry="4" fill="${lite(ec, 0.4)}" opacity=".8"/>
       <ellipse cx="${cx}" cy="${cy + 1.5}" rx="3.8" ry="5" fill="#1a0d14"/>
       <circle cx="${cx - 3.2}" cy="${cy - 3.5}" r="3.1" fill="#ffffff"/><circle cx="${cx + 3.4}" cy="${cy + 5}" r="1.5" fill="#ffffff"/>
       <path d="M${cx - 12} ${cy - 5}Q${cx} ${cy - 17} ${cx + 12} ${cy - 5}" stroke="${O}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  const bc = dark(col('hairC', L.hairC), 0.15);
  const brow = (cx, tilt) => `<path d="M${cx - 9} ${76 + tilt}Q${cx} ${70} ${cx + 9} ${76 - tilt}" stroke="${bc}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;
  const brows = f === 'serio' ? brow(80, -3) + brow(120, 3) : f === 'confiado' ? brow(80, 0) + `<path d="M111 72Q120 64 129 70" stroke="${bc}" stroke-width="3.8" fill="none" stroke-linecap="round"/>` : brow(80, 1) + brow(120, -1);
  const mouth = {
    sonrisa: `<path d="M89 113Q100 123 111 113" stroke="${O}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    serio: `<path d="M92 116Q100 114 108 116" stroke="${O}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    confiado: `<path d="M91 116Q103 120 112 110" stroke="${O}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    risa: `<path d="M87 110Q100 112 113 110Q111 128 100 128Q89 128 87 110Z" fill="#7a2232" ${ST}/><path d="M92 122Q100 117 108 122Q104 127 100 127Q96 127 92 122Z" fill="#ec6f7f"/>`,
    guino: `<path d="M89 112Q101 124 112 111" stroke="${O}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
  }[f] || '';
  return `${brows}${eye(80, 94, f === 'guino')}${eye(120, 94, false)}
   <ellipse cx="68" cy="110" rx="8" ry="4.6" fill="#ff6f86" opacity=".38"/><ellipse cx="132" cy="110" rx="8" ry="4.6" fill="#ff6f86" opacity=".38"/>
   <path d="M97 104Q100 107 103 104" stroke="${dark(skin, 0.35)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>${mouth}`;
}

function outfitParts(id, c) {
  const d = dark(c, 0.25), l = lite(c, 0.25), W = '#f6efe4';
  const torso = (fill) => `<path d="M60 208C58 172 70 146 100 146C130 146 142 172 140 208Z" fill="${fill}" ${ST}/>`;
  const arm = (fill) => `<path d="M70 152C56 156 48 174 47 198L62 200C62 182 66 170 74 164Z" fill="${fill}" ${ST}/>`;
  const arms = (fill) => arm(fill) + flip(arm(fill));
  const o = {
    camisa: { body: torso(c) + `<path d="M84 146L100 162L116 146L108 143L100 152L92 143Z" fill="${W}" ${ST}/><circle cx="100" cy="174" r="2.4" fill="${W}"/><circle cx="100" cy="188" r="2.4" fill="${W}"/>`, arm: c },
    jersey: { body: torso(c) + `<path d="M82 150Q100 164 118 150" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M64 182H136" stroke="${l}" stroke-width="7" opacity=".55"/><path d="M62 196H138" stroke="${l}" stroke-width="4" opacity=".4"/>`, arm: c },
    sudadera: { back: `<path d="M68 152C70 132 130 132 132 152Z" fill="${d}" ${ST}/>`, body: torso(c) + `<path d="M76 190H124L120 206H80Z" fill="${d}" ${ST}/><path d="M94 150V170M106 150V170" stroke="${W}" stroke-width="2.6" stroke-linecap="round"/><circle cx="94" cy="171" r="2.4" fill="${W}"/><circle cx="106" cy="171" r="2.4" fill="${W}"/>`, arm: c },
    traje: { body: torso(c) + `<path d="M86 146L100 180L114 146Z" fill="${W}" ${ST}/><path d="M86 146L100 180L82 170L76 154Z" fill="${d}" ${ST}/>${flip(`<path d="M86 146L100 180L82 170L76 154Z" fill="${d}" ${ST}/>`)}<circle cx="100" cy="192" r="3" fill="${O}"/>`, arm: c },
    chaleco: { body: torso(W) + `<path d="M64 206C64 176 72 158 86 150L100 178L114 150C128 158 136 176 136 206Z" fill="${c}" ${ST}/><circle cx="100" cy="190" r="2.4" fill="${O}"/><circle cx="100" cy="200" r="2.4" fill="${O}"/>`, arm: W },
    cuero: { body: torso(c) + `<path d="M100 156V206" stroke="#d9d0c2" stroke-width="2.6"/><path d="M84 146L100 158L116 146L120 160L100 164L80 160Z" fill="${d}" ${ST}/><path d="M70 170L84 176" stroke="${l}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`, arm: c },
    toga: { body: torso('#1f1820') + `<path d="M88 146H112L108 158L114 168L100 176L86 168L92 158Z" fill="${W}" ${ST}/><path d="M66 180L134 180" stroke="${c}" stroke-width="5" opacity=".9"/>`, arm: '#1f1820' },
    capa: { back: `<path d="M68 150L40 238H160L132 150Z" fill="${d}" ${ST}/>`, body: torso(c) + `<path d="M78 150Q100 166 122 150" stroke="#f2c233" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M90 176L100 168L110 176L100 192Z" fill="#f2c233" ${ST}/>`, arm: c }
  }[id] || { body: torso(c), arm: c };
  return { back: o.back || '', body: o.body, arms: arms(o.arm) };
}

function accParts(id, party) {
  return {
    chapa: { body: `<circle cx="122" cy="172" r="6.5" fill="${party}" ${ST}/><circle cx="120" cy="170" r="2" fill="#ffffff" opacity=".7"/>` },
    corbata: { body: `<path d="M95 150H105L107 157L104 188L100 194L96 188L93 157Z" fill="#b3263a" ${ST}/><path d="M95 157H105" stroke="${O}" stroke-width="2"/>` },
    panuelo: { body: `<path d="M72 168L78 160L84 168Z" fill="${party}" ${ST}/>` },
    pajarita: { body: `<path d="M86 144L100 150L86 157ZM114 144L100 150L114 157Z" fill="#1d1820" ${ST}/><circle cx="100" cy="150" r="3.4" fill="#1d1820"/>` },
    gafas: { face: `<g fill="#ffffff" fill-opacity=".14" stroke="#1d1d22" stroke-width="3.2"><circle cx="80" cy="95" r="15"/><circle cx="120" cy="95" r="15"/></g><path d="M95 93Q100 89 105 93M65 92L55 88M135 92L145 88" stroke="#1d1d22" stroke-width="3.2" fill="none" stroke-linecap="round"/>` },
    gafassol: { face: `<path d="M64 86H96Q96 106 82 106Q66 106 64 86ZM104 86H136Q134 106 118 106Q104 106 104 86Z" fill="#17131c" ${ST}/><path d="M96 88H104M64 88L54 84M136 88L146 84" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M70 90L78 90M110 90L118 90" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>` },
    auris: { top: `<path d="M48 90C42 28 158 28 152 90" stroke="#2a2a33" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="38" y="76" width="18" height="30" rx="9" fill="#2a2a33" ${ST}/><rect x="144" y="76" width="18" height="30" rx="9" fill="#2a2a33" ${ST}/><circle cx="47" cy="91" r="4" fill="${party}"/><circle cx="153" cy="91" r="4" fill="${party}"/>` },
    gorra: { top: `<path d="M50 74C50 26 150 26 150 74Z" fill="${party}" ${ST}/><path d="M98 66C128 60 162 64 172 74C150 80 120 78 98 74Z" fill="${dark(party, 0.25)}" ${ST}/><circle cx="100" cy="34" r="4" fill="${dark(party, 0.25)}"/><path d="M70 50Q84 38 100 38" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".35"/>` },
    medalla: { body: `<path d="M110 148L116 166L122 148" fill="#2f5fb3" ${ST}/><circle cx="116" cy="172" r="8" fill="#f2c233" ${ST}/><path d="M116 167l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#9a620c"/>` },
    corona: { top: `<path d="M68 46L72 16L86 32L100 8L114 32L128 16L132 46Z" fill="#f2c233" ${ST}/><rect x="66" y="42" width="68" height="10" rx="3" fill="#e0a91e" ${ST}/><circle cx="100" cy="47" r="3.4" fill="#d8343a"/><circle cx="82" cy="47" r="2.6" fill="#3f7bf0"/><circle cx="118" cy="47" r="2.6" fill="#3fae5a"/><path d="M78 26L80 38" stroke="#fff6c8" stroke-width="2.6" stroke-linecap="round"/>` }
  }[id] || {};
}

// Barba y bigote (de momento solo para los jueces). 'under' va bajo la boca y 'over' encima.
function beardSvg(id, c, layer) {
  if (!id) return '';
  const jaw = 'M58 100C60 128 80 142 100 142C120 142 140 128 142 100C136 114 124 120 112 120Q100 114 88 120C76 120 64 114 58 100Z';
  const tache = `<path d="M85 109Q93 101 100 107Q107 101 115 109Q108 114 100 110Q92 114 85 109Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
  if (layer === 'under') return id === 'barba' ? `<path d="${jaw}" fill="${c}" ${ST}/>` : id === 'sombra' ? `<path d="${jaw}" fill="${c}" opacity=".28"/>` : '';
  return id === 'barba' || id === 'bigote' ? tache : '';
}

// Cuerpo entero, en el espacio 200×260.
export function figure(L) {
  const skin = col('skin', L.skin), sd = dark(skin, 0.18), hc = col('hairC', L.hairC), oc = col('outfitC', L.outfitC), party = col('party', L.party);
  const H = hairParts(L.hair, hc), C = outfitParts(L.outfit, oc), A = accParts(L.acc, party);
  const pants = L.outfit === 'traje' ? dark(oc, 0.35) : '#2e2840';
  const hidesHair = L.acc === 'gorra';
  return `<ellipse cx="100" cy="252" rx="54" ry="7" fill="#000000" opacity=".28"/>
  ${C.back}
  <path d="M68 200H98L96 242H72Z" fill="${pants}" ${ST}/><path d="M102 200H132L128 242H104Z" fill="${pants}" ${ST}/>
  <path d="M66 246C66 238 72 236 84 236C96 236 98 240 98 246Z" fill="#1d141c" ${ST}/><path d="M102 246C102 240 104 236 116 236C128 236 134 238 134 246Z" fill="#1d141c" ${ST}/>
  ${hidesHair && L.hair === 'mono' ? '' : H.back || ''}
  <path d="M90 126H110V150H90Z" fill="${sd}" ${ST}/>
  ${C.body}${A.body || ''}${L.extra || ''}${C.arms}
  <circle cx="54" cy="204" r="9" fill="${skin}" ${ST}/><circle cx="146" cy="204" r="9" fill="${skin}" ${ST}/>
  <ellipse cx="54" cy="94" rx="9" ry="12" fill="${skin}" ${ST}/><ellipse cx="146" cy="94" rx="9" ry="12" fill="${skin}" ${ST}/>
  <path d="M55 89Q58 94 55 99M145 89Q142 94 145 99" stroke="${sd}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="${FACE}" fill="${skin}" ${ST}/>
  <path d="M60 104C66 124 82 134 100 134C118 134 134 124 140 104C134 120 118 128 100 128C82 128 66 120 60 104Z" fill="${sd}" opacity=".45"/>
  ${beardSvg(L.beard, hc, 'under')}${faceFeatures(L, skin)}${beardSvg(L.beard, hc, 'over')}
  ${hidesHair && L.hair !== 'calvo' ? '' : H.front || ''}${A.face || ''}${A.top || ''}`;
}

/* ---------- mascotas (espacio 100×100, apoyadas en y≈92) ---------- */
const peye = (x, y, r = 5) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="#1a0d14"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.45}" r="${r * 0.42}" fill="#ffffff"/>`;
const PST = `stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
// Etapas: 0 cría (más pequeña), 1 joven (pañuelo), 2 adulta (pañuelo y medalla), 3 legendaria (aura dorada, chispas y corona).
export function petSvg(id, st = 0) {
  const base = petBase(id); if (!base) return '';
  const s = st === 0 ? .82 : 1;
  const aura = st >= 3 ? '<ellipse cx="50" cy="56" rx="44" ry="40" fill="#ffd84a" opacity=".22"/><ellipse cx="50" cy="56" rx="34" ry="31" fill="#ffd84a" opacity=".2"/>' : '';
  const scarf = st >= 1 ? `<path d="M32 62Q50 72 68 62L64 70Q50 76 36 70Z" fill="#d8343a" ${PST}/><path d="M58 68L66 80L56 76Z" fill="#d8343a" ${PST}/>` : '';
  const medal = st >= 2 ? `<circle cx="50" cy="75" r="5.5" fill="#f2c233" ${PST}/><path d="M50 72l1 2.2 2.4.3-1.8 1.7.4 2.4-2-1.1-2 1.1.4-2.4-1.8-1.7 2.4-.3z" fill="#9a620c"/>` : '';
  const crown = st >= 3 ? `<path d="M38 22L40 8L46 16L50 4L54 16L60 8L62 22Z" fill="#f2c233" ${PST}/>` : '';
  const spark = (x, y, r) => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="#fff6c8"/>`;
  const sparks = st >= 3 ? `<g class="sparks">${spark(10, 30, 6)}${spark(90, 22, 5)}${spark(88, 70, 4)}${spark(14, 72, 4)}</g>` : '';
  return `${aura}<g transform="translate(50 94) scale(${s}) translate(-50 -94)">${base}${scarf}${medal}${crown}</g>${sparks}`;
}
function petBase(id) {
  const sh = '<ellipse cx="50" cy="94" rx="30" ry="4.5" fill="#000000" opacity=".28"/>';
  const blush = '<ellipse cx="34" cy="56" rx="5" ry="3" fill="#ff6f86" opacity=".45"/><ellipse cx="66" cy="56" rx="5" ry="3" fill="#ff6f86" opacity=".45"/>';
  switch (id) {
    case 'gato': return sh + `<path d="M74 80C92 78 94 56 84 50" stroke="${O}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M74 80C92 78 94 56 84 50" stroke="#f2a14a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="50" cy="76" rx="24" ry="17" fill="#f2a14a" ${PST}/><ellipse cx="50" cy="80" rx="13" ry="10" fill="#fde6c8"/>
      <path d="M28 36L30 14L44 28ZM72 36L70 14L56 28Z" fill="#f2a14a" ${PST}/><path d="M32 30L33 20L40 27ZM68 30L67 20L60 27Z" fill="#ff9fb0"/>
      <ellipse cx="50" cy="46" rx="25" ry="21" fill="#f2a14a" ${PST}/><path d="M44 27L46 34M50 26V33M56 27L54 34" stroke="#c9752a" stroke-width="2.6" stroke-linecap="round"/>
      ${peye(40, 46)}${peye(60, 46)}${blush}<path d="M47 54L50 57L53 54Z" fill="#e8607a"/><path d="M50 57Q46 61 43 58M50 57Q54 61 57 58" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M26 52L16 50M26 56L16 58M74 52L84 50M74 56L84 58" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="40" cy="90" rx="7" ry="4.5" fill="#fde6c8" ${PST}/><ellipse cx="60" cy="90" rx="7" ry="4.5" fill="#fde6c8" ${PST}/>`;
    case 'perro': return sh + `<path d="M74 74Q90 66 86 54" stroke="${O}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M74 74Q90 66 86 54" stroke="#d9a066" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="50" cy="76" rx="24" ry="17" fill="#d9a066" ${PST}/><ellipse cx="50" cy="80" rx="12" ry="10" fill="#f7e3c4"/>
      <ellipse cx="50" cy="46" rx="25" ry="22" fill="#d9a066" ${PST}/><path d="M28 34C16 36 14 56 22 64C30 60 30 46 32 38Z" fill="#8a5530" ${PST}/><path d="M72 34C84 36 86 56 78 64C70 60 70 46 68 38Z" fill="#8a5530" ${PST}/>
      <ellipse cx="50" cy="57" rx="13" ry="9" fill="#f7e3c4" ${PST}/>${peye(40, 44)}${peye(60, 44)}${blush}
      <ellipse cx="50" cy="52" rx="5" ry="3.6" fill="#1a0d14"/><path d="M50 56V59M44 59Q50 64 56 59" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M47 61Q50 70 53 61Z" fill="#ec6f7f" ${PST}/>
      <ellipse cx="40" cy="90" rx="7" ry="4.5" fill="#f7e3c4" ${PST}/><ellipse cx="60" cy="90" rx="7" ry="4.5" fill="#f7e3c4" ${PST}/>`;
    case 'conejo': return sh + `<circle cx="74" cy="80" r="7" fill="#ffffff" ${PST}/>
      <path d="M36 32C30 8 34 -2 40 0C48 2 48 20 46 32Z" fill="#f6f0ea" ${PST}/><path d="M64 32C70 8 66 -2 60 0C52 2 52 20 54 32Z" fill="#f6f0ea" ${PST}/><path d="M39 26C37 12 39 6 41 6C44 8 44 18 43 26ZM61 26C63 12 61 6 59 6C56 8 56 18 57 26Z" fill="#ffadbf"/>
      <ellipse cx="50" cy="76" rx="23" ry="17" fill="#f6f0ea" ${PST}/><ellipse cx="50" cy="48" rx="24" ry="20" fill="#f6f0ea" ${PST}/>
      ${peye(40, 48)}${peye(60, 48)}${blush}<path d="M47 55L50 58L53 55Z" fill="#ff8fa6"/><path d="M50 58Q47 62 44 60M50 58Q53 62 56 60" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M48 62H52V66H48Z" fill="#ffffff" stroke="${O}" stroke-width="1.4"/>
      <ellipse cx="40" cy="90" rx="7" ry="4.5" fill="#ffffff" ${PST}/><ellipse cx="60" cy="90" rx="7" ry="4.5" fill="#ffffff" ${PST}/>`;
    case 'pinguino': return sh + `<path d="M28 62C18 70 18 80 24 84L32 74Z" fill="#26304a" ${PST}/><path d="M72 62C82 70 82 80 76 84L68 74Z" fill="#26304a" ${PST}/>
      <path d="M50 14C72 14 80 40 78 64C76 84 66 92 50 92C34 92 24 84 22 64C20 40 28 14 50 14Z" fill="#26304a" ${PST}/>
      <path d="M50 30C64 30 70 50 68 66C66 82 60 88 50 88C40 88 34 82 32 66C30 50 36 30 50 30Z" fill="#fbf7f0"/>
      ${peye(41, 40, 4.6)}${peye(59, 40, 4.6)}<ellipse cx="34" cy="50" rx="5" ry="3" fill="#ff6f86" opacity=".45"/><ellipse cx="66" cy="50" rx="5" ry="3" fill="#ff6f86" opacity=".45"/>
      <path d="M44 48H56L50 56Z" fill="#f59a2c" ${PST}/><ellipse cx="40" cy="93" rx="8" ry="4" fill="#f59a2c" ${PST}/><ellipse cx="60" cy="93" rx="8" ry="4" fill="#f59a2c" ${PST}/>
      <path d="M38 22Q46 16 54 18" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".35"/>`;
    case 'zorro': return sh + `<path d="M70 82C96 84 100 56 86 44C88 60 80 70 66 72Z" fill="#e8692e" ${PST}/><path d="M86 44C94 50 96 58 94 64C90 60 88 54 86 44Z" fill="#fbf7f0"/>
      <ellipse cx="48" cy="76" rx="23" ry="17" fill="#e8692e" ${PST}/><ellipse cx="48" cy="80" rx="12" ry="10" fill="#fbf7f0"/>
      <path d="M26 36L24 10L44 26ZM70 36L72 10L52 26Z" fill="#e8692e" ${PST}/><path d="M30 30L29 17L39 26ZM66 30L67 17L57 26Z" fill="#3a1a14"/>
      <path d="M22 40C22 28 34 24 48 24C62 24 74 28 74 40C74 54 62 64 48 66C34 64 22 54 22 40Z" fill="#e8692e" ${PST}/><path d="M24 46C30 52 40 52 48 64C56 52 66 52 72 46C70 58 60 66 48 66C36 66 26 58 24 46Z" fill="#fbf7f0"/>
      ${peye(38, 42, 4.6)}${peye(58, 42, 4.6)}<ellipse cx="48" cy="58" rx="4" ry="3" fill="#1a0d14"/>
      <ellipse cx="38" cy="90" rx="7" ry="4.5" fill="#3a1a14" ${PST}/><ellipse cx="58" cy="90" rx="7" ry="4.5" fill="#3a1a14" ${PST}/>`;
    case 'dragon': return sh + `<path d="M70 80C90 84 98 70 94 60L88 66L86 58C84 70 78 74 70 74Z" fill="#3fae7a" ${PST}/>
      <path d="M28 62C10 50 8 36 14 30C18 40 24 42 30 44C26 36 28 30 32 28C34 40 36 50 34 60Z" fill="#7be0b0" ${PST}/>
      <path d="M72 62C90 50 92 36 86 30C82 40 76 42 70 44C74 36 72 30 68 28C66 40 64 50 66 60Z" fill="#7be0b0" ${PST}/>
      <ellipse cx="50" cy="76" rx="22" ry="17" fill="#3fae7a" ${PST}/><ellipse cx="50" cy="80" rx="12" ry="11" fill="#f6d77a" ${PST}/><path d="M42 76H58M42 82H58" stroke="#d9b24a" stroke-width="2"/>
      <path d="M34 28L30 12L42 24ZM66 28L70 12L58 24Z" fill="#f6d77a" ${PST}/>
      <ellipse cx="50" cy="44" rx="24" ry="20" fill="#3fae7a" ${PST}/><path d="M44 26L50 20L56 26" fill="#2c8a5e" ${PST}/>
      ${peye(40, 44, 5.4)}${peye(60, 44, 5.4)}${blush}<path d="M44 57Q50 61 56 57" stroke="${O}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="46" cy="53" r="1.4" fill="#1a0d14"/><circle cx="54" cy="53" r="1.4" fill="#1a0d14"/>
      <ellipse cx="40" cy="91" rx="7" ry="4.5" fill="#3fae7a" ${PST}/><ellipse cx="60" cy="91" rx="7" ry="4.5" fill="#3fae7a" ${PST}/>`;
    case 'buho': return sh + `<path d="M28 70C14 64 14 50 22 44L30 60Z" fill="#7a5236" ${PST}/><path d="M72 70C86 64 86 50 78 44L70 60Z" fill="#7a5236" ${PST}/>
      <path d="M50 18C72 18 80 40 78 62C76 84 66 92 50 92C34 92 24 84 22 62C20 40 28 18 50 18Z" fill="#a8774e" ${PST}/>
      <path d="M30 22L26 8L40 18ZM70 22L74 8L60 18Z" fill="#a8774e" ${PST}/><ellipse cx="50" cy="72" rx="16" ry="16" fill="#e9d2b0"/><path d="M42 66l3 3 3-3M52 66l3 3 3-3M46 76l3 3 3-3" stroke="#a8774e" stroke-width="1.8" fill="none"/>
      <circle cx="39" cy="44" r="12" fill="#fff6e4" ${PST}/><circle cx="61" cy="44" r="12" fill="#fff6e4" ${PST}/>${peye(39, 44, 6)}${peye(61, 44, 6)}
      <path d="M45 54H55L50 62Z" fill="#f59a2c" ${PST}/><ellipse cx="40" cy="92" rx="7" ry="3.6" fill="#f59a2c" ${PST}/><ellipse cx="60" cy="92" rx="7" ry="3.6" fill="#f59a2c" ${PST}/>
      <path d="M28 32L40 36M72 32L60 36" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;
    default: return '';
  }
}

/* ---------- logos de partido (en el atril, zona x70–90, y84–121) ---------- */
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

// Atril del jugador con su personaje y su mascota. Mismas medidas que el atril original (viewBox 160×132).
export function avatarPod(look = {}, opts = {}) {
  const L = { ...LOOK0, ...look };
  const skin = col('skin', L.skin), party = col('party', L.party);
  const sig = String(L.siglas || '').replace(/[<>&"']/g, '').slice(0, 5).toUpperCase();
  const logo = logoSvg(L.logo, party);
  const halo = opts.halo === false ? '' : '<ellipse class="halo" cx="80" cy="124" rx="76" ry="8" fill="var(--you)"/>';
  const pet = L.pet && L.pet !== 'nada' ? `<g transform="translate(116 90) scale(.42)"><g class="petbob">${petSvg(L.pet, L.petSt || 0)}</g></g>` : '';
  const wood = col('atril', L.atril || 'clasico');
  const grain = L.atril === 'madera' ? '<path d="M50 84Q80 80 112 86M52 98Q78 94 110 100M54 112Q80 108 108 114" stroke="#5a3418" stroke-width="1.4" fill="none"/>'
    : L.atril === 'marmol' ? '<path d="M44 90Q60 84 70 96T102 104M60 118Q76 110 98 122" stroke="#a89f94" stroke-width="1.2" fill="none"/>'
    : L.atril === 'oro' ? '<path d="M46 80L54 124M106 80L100 124" stroke="#fff3b0" stroke-width="2" opacity=".5"/>'
    : L.atril === 'neon' ? `<path d="M36 66h88l-9 62H45z" fill="none" stroke="${party}" stroke-width="2.4" opacity=".9"/><path d="M40 72h80" stroke="#ff4fd8" stroke-width="1.6" opacity=".8"/>` : '';
  return `<svg viewBox="0 0 160 132" aria-hidden="true">${halo}
  <g transform="translate(40 -1) scale(.4)">${figure(L)}</g>
  <path d="M36 66h88l-9 62H45z" fill="${wood}" stroke="${O}" stroke-width="1.2"/>${grain}<path d="M36 66h88l-2 9H38z" fill="${party}"/><path d="M114 66l-9 62h10l9-62z" fill="rgba(0,0,0,.3)"/>
  <circle cx="61" cy="67" r="5" fill="${skin}" stroke="${O}" stroke-width="1.3"/><circle cx="99" cy="67" r="5" fill="${skin}" stroke="${O}" stroke-width="1.3"/>
  ${logo}${sig ? `<text x="80" y="${logo ? 121 : 104}" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="800" font-size="${logo ? 10 : 16}" fill="${party}" letter-spacing="1">${sig}</text>` : ''}
  ${pet}</svg>`;
}

// Personaje de cuerpo entero con su mascota al lado (escaparate, armario y tienda).
export function avatarFull(look = {}) {
  const L = { ...LOOK0, ...look };
  const pet = L.pet && L.pet !== 'nada' ? `<g transform="translate(186 168) scale(.9)"><g class="petbob">${petSvg(L.pet, L.petSt || 0)}</g></g>` : '';
  return `<svg viewBox="0 0 290 262" aria-hidden="true"><g transform="translate(${pet ? 0 : 45} 0)">${figure(L)}</g>${pet}</svg>`;
}

// Miniatura para los botones de la tienda.
export function petIcon(id, st = 0) { return id === 'nada' ? '' : `<svg class="ico" viewBox="0 0 100 100" aria-hidden="true">${petSvg(id, st)}</svg>`; }

// Pancarta en el público (viewBox del público: 1000×70).
export function pancartaSvg(look = {}) {
  const L = { ...LOOK0, ...look }, c = col('party', L.party);
  const sig = String(L.siglas || '').replace(/[<>&"']/g, '').slice(0, 5).toUpperCase() || 'YO';
  const txt = { siglas: sig, vamos: '¡VAMOS!', corazon: '♥', estrella: '★' }[L.pancarta];
  if (!txt) return '';
  return `<g class="pancarta" transform="translate(150 6) rotate(-4)"><path d="M10 50V14M90 50V14" stroke="#c9b28a" stroke-width="3"/><rect x="0" y="0" width="100" height="30" rx="3" fill="#fff3e8" stroke="${c}" stroke-width="3"/>
   <text x="50" y="22" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="${txt.length > 3 ? 19 : 24}" fill="${c}">${txt}</text></g>`;
}

// Maqueta del plató para la tienda y el armario: fondo, focos, atril y pancarta.
export function stageSvg(look = {}) {
  const L = { ...LOOK0, ...look }, [top, mid] = FONDOS[L.fondo] || FONDOS.granate, fc = focosColors(L.focos);
  const id = 'st' + Math.random().toString(36).slice(2, 7);
  const cone = (x1, x2, x3, i) => `<path d="M${x1} 0L${x2} 200H${x3}Z" fill="url(#${id}c${i})"/>`;
  const conf = L.fondo === 'confeti' ? Array.from({ length: 26 }, (_, i) => `<rect x="${(i * 37) % 300}" y="${(i * 53) % 150}" width="5" height="3" fill="${['#ffcf5a', '#2fd3c4', '#ff5a3d', '#b06ee0'][i % 4]}" transform="rotate(${i * 29} ${(i * 37) % 300} ${(i * 53) % 150})" opacity=".8"/>`).join('') : '';
  return `<svg viewBox="0 0 300 200" aria-hidden="true"><defs><radialGradient id="${id}g" cx=".5" cy="0" r="1.1"><stop offset="0" stop-color="${top}"/><stop offset=".48" stop-color="${mid}"/><stop offset="1" stop-color="#12030a"/></radialGradient>
   ${fc.map((c, i) => `<linearGradient id="${id}c${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')}</defs>
   <rect width="300" height="200" fill="url(#${id}g)"/>${conf}${cone(50, 10, 110, 0)}${cone(250, 190, 290, 1)}${cone(150, 110, 190, 2)}
   <g transform="translate(90 40) scale(.75)">${avatarPod(L, { halo: false })}</g>
   <g transform="translate(-50 148) scale(.45)">${pancartaSvg(L)}</g>
   <path d="M0 186Q40 172 80 186T160 186T240 186T300 186V200H0Z" fill="#0e0207"/></svg>`;
}
