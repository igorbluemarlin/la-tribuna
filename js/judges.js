// El jurado: diez perfiles de la sociedad española. En cada debate se sortean cinco
// (equilibrando izquierda y derecha), así nadie puede aprenderse a los jueces.
// bloque: 'izq' | 'der' | 'trans' (transversal), solo para equilibrar el sorteo.
export const JUDGES = [
  { id: 'prog', bloque: 'izq', nm: 'Carmen', ed: 41, ciudad: 'Vallecas, Madrid', oficio: 'Profesora de instituto', perfil: 'Progresista de izquierdas', color: '#e5484d',
    valora: 'Justicia social, igualdad, servicios públicos y protección de los más vulnerables.',
    voz: 'Hablas con pasión y te indigna la desigualdad.' },
  { id: 'lib', bloque: 'der', nm: 'Javier', ed: 35, ciudad: 'Barcelona', oficio: 'Consultor', perfil: 'Liberal de centro', color: '#f2a33a',
    valora: 'Datos, eficiencia económica, libertad individual y soluciones pragmáticas.',
    voz: 'Eres analítico, frío y pides cifras.' },
  { id: 'cons', bloque: 'der', nm: 'Pablo', ed: 20, ciudad: 'Valladolid', oficio: 'Estudiante de Farmacia', perfil: 'Conservador tradicional', color: '#4b8cf5',
    valora: 'Orden, familia, tradiciones, seguridad y prudencia ante los cambios.',
    voz: 'Eres educado, sensato y algo desconfiado de las modas.' },
  { id: 'pop', bloque: 'trans', nm: 'Toni', ed: 48, ciudad: 'Murcia', oficio: 'Transportista autónomo', perfil: 'Populista antisistema', color: '#b06ee0',
    valora: 'Sentido común, hablar claro y defender a la gente de a pie frente a las élites.',
    voz: 'Hablas campechano, directo y desconfías de los políticos.' },
  { id: 'jov', bloque: 'trans', nm: 'Igor', ed: 20, ciudad: 'Sevilla', oficio: 'Estudiante y camarero', perfil: 'Joven apolítico', color: '#35c27f',
    valora: 'Claridad, carisma, ejemplos concretos y que no le aburran.',
    voz: 'Hablas como un chico joven, informal y sincero.' },
  { id: 'eco', bloque: 'izq', nm: 'Nerea', ed: 31, ciudad: 'Valencia', oficio: 'Bióloga marina', perfil: 'Ecologista', color: '#9bd35a',
    valora: 'Medio ambiente, clima, salud pública y pensar en las generaciones futuras.',
    voz: 'Hablas con datos científicos y te preocupa el largo plazo.' },
  { id: 'soc', bloque: 'izq', nm: 'Fátima', ed: 38, ciudad: 'Badalona', oficio: 'Enfermera', perfil: 'Socialdemócrata moderada', color: '#f07ab0',
    valora: 'Consenso, estado del bienestar sostenible, sanidad pública y soluciones sin extremismos.',
    voz: 'Eres empática, práctica y desconfías de los discursos extremos.' },
  { id: 'pat', bloque: 'der', nm: 'Álvaro', ed: 46, ciudad: 'Madrid', oficio: 'Empresario de hostelería', perfil: 'Patriota centralista', color: '#8fa8c8',
    valora: 'Unidad de España, soberanía nacional, orden público y control de fronteras.',
    voz: 'Eres enérgico, directo y orgulloso de tu país.' },
  { id: 'per', bloque: 'trans', nm: 'Jordi', ed: 54, ciudad: 'Girona', oficio: 'Librero', perfil: 'Nacionalista periférico', color: '#f5d742',
    valora: 'Autogobierno, lenguas propias, descentralización y respeto a la diversidad de los territorios.',
    voz: 'Eres culto, irónico y desconfías del centralismo de Madrid.' },
  { id: 'rur', bloque: 'trans', nm: 'Rosario', ed: 66, ciudad: 'Soria', oficio: 'Agricultora jubilada', perfil: 'España vaciada', color: '#c98b4f',
    valora: 'Mundo rural, servicios en los pueblos, el trabajo duro y que no se olviden de quienes viven fuera de las capitales.',
    voz: 'Hablas con refranes, sencillez y sorna castellana.' }
];

// Sortea 5 jueces: izquierda y derecha nunca se descompensan en más de uno, y no repite el jurado anterior.
// Con rnd (generador con semilla) el sorteo es reproducible: así el reto diario tiene el mismo jurado para todos.
export function drawPanel(prev = [], rnd = Math.random) {
  const key = (p) => p.map((j) => j.id).sort().join();
  const shuffle = () => { const a = [...JUDGES]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  for (let i = 0; i < 200; i++) {
    const p = shuffle().slice(0, 5);
    const n = (b) => p.filter((j) => j.bloque === b).length;
    if (Math.abs(n('izq') - n('der')) <= 1 && n('izq') >= 1 && n('der') >= 1 && key(p) !== key(prev)) return JUDGES.filter((j) => p.includes(j));
  }
  return JUDGES.slice(0, 5);
}

const SKIN = { prog: '#e7b48f', lib: '#f1c6a2', cons: '#f3cfb4', pop: '#c98e63', jov: '#d9a27c', eco: '#f0c7a4', soc: '#b8805a', pat: '#eec09c', per: '#e9b893', rur: '#e6b796' };

// Retrato SVG de cada juez, con lámpara de voto encima.
export function portrait(j, size = '') {
  const s = SKIN[j.id], c = j.color;
  const hair = {
    prog: `<path d="M38 46c-6-20 8-32 22-32s28 10 24 32c-2-10-8-14-14-12-6-6-18-6-24 0-4-2-8 4-8 12z" fill="#2b1a17"/><circle cx="40" cy="34" r="7" fill="#2b1a17"/><circle cx="80" cy="34" r="7" fill="#2b1a17"/><circle cx="60" cy="22" r="9" fill="#2b1a17"/>`,
    lib: `<path d="M40 40c0-16 10-24 22-24 14 0 20 8 20 22-6-8-18-10-30-6-6 2-10 6-12 8z" fill="#5a3a24"/>`,
    cons: `<path d="M39 42c-2-18 8-26 21-26 14 0 23 8 21 24-4-8-10-12-18-12-8 0-18 4-24 14z" fill="#3a2618"/>`,
    pop: `<path d="M36 34c2-12 12-18 24-18s22 6 24 18z" fill="#3d3550"/><rect x="34" y="30" width="56" height="6" rx="3" fill="#2a2338"/><path d="M50 58c4 3 16 3 20 0" stroke="#3b2a20" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    jov: `<path d="M39 40c-3-16 6-26 21-26 16 0 24 10 21 26l-4-8-4 4-4-7-5 5-4-6-5 6-4-5-4 6-4-4z" fill="#6b3b1f"/>`,
    eco: `<path d="M37 44c-3-20 8-30 23-30s26 10 23 30c-1 14 1 30 3 38h-8c0-12 0-30-4-40-3-8-8-12-14-12s-11 4-14 12c-4 10-4 28-4 40h-8c2-8 4-24 3-38z" fill="#8a5a2b"/><path d="M42 36c6-10 26-12 36 0-8-4-28-4-36 0z" fill="#8a5a2b"/>`,
    soc: `<path d="M36 50c-5-24 8-36 24-36s29 12 24 36c-2-8-5-14-8-16-4-6-9-8-16-8s-12 2-16 8c-3 2-6 8-8 16z" fill="#24150f"/><circle cx="37" cy="38" r="6" fill="#24150f"/><circle cx="83" cy="38" r="6" fill="#24150f"/><circle cx="38" cy="50" r="5" fill="#24150f"/><circle cx="82" cy="50" r="5" fill="#24150f"/><circle cx="60" cy="18" r="8" fill="#24150f"/>`,
    pat: `<path d="M40 42c-1-17 9-26 21-26 13 0 21 8 19 24-3-9-12-14-22-13-8 1-14 6-18 15z" fill="#1e1a18"/><path d="M47 22c6-3 14-3 20 0" stroke="#4a403a" stroke-width="1.5" fill="none"/>`,
    per: `<path d="M40 46c-2-10 0-16 4-18v16zM80 46c2-10 0-16-4-18v16z" fill="#a7a39c"/><path d="M42 58c2 14 10 20 18 20s16-6 18-20c-4 6-10 8-18 8s-14-2-18-8z" fill="#a7a39c"/><path d="M50 60c4-3 16-3 20 0" stroke="#a7a39c" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    rur: `<circle cx="60" cy="19" r="8" fill="#e8e4de"/><path d="M39 46c-3-18 7-28 21-28s24 10 21 28c-3-10-11-16-21-16s-18 6-21 16z" fill="#e8e4de"/>`
  }[j.id];
  const extra = {
    prog: `<circle cx="52" cy="46" r="6" fill="none" stroke="#222" stroke-width="2"/><circle cx="68" cy="46" r="6" fill="none" stroke="#222" stroke-width="2"/><path d="M58 46h4" stroke="#222" stroke-width="2"/>`,
    lib: `<path d="M48 58c4 6 20 6 24 0v4c-4 6-20 6-24 0z" fill="#5a3a24" opacity=".55"/><path d="M52 88l8 10 8-10" fill="#fff"/>`,
    cons: `<path d="M50 88l10 8 10-8z" fill="#fff"/><path d="M57 94h6l-1 4 2 16h-8l2-16z" fill="#1d2f5e"/>`,
    pop: '',
    jov: '',
    eco: `<path d="M72 106c4-7 11-8 14-8 0 5-3 11-11 11z" fill="#2f7d32"/>`,
    soc: `<path d="M47 94c0 11 6 16 13 16s13-5 13-16" stroke="#e8e8e8" stroke-width="2.5" fill="none"/><circle cx="60" cy="112" r="3.5" fill="#e8e8e8"/>`,
    pat: `<path d="M50 88l10 8 10-8z" fill="#fff"/><path d="M57 94h6l-1 4 2 16h-8l2-16z" fill="#7a1a24"/><rect x="72" y="104" width="7" height="5" fill="#c60b1e"/><rect x="72" y="105.5" width="7" height="2" fill="#ffc400"/>`,
    per: `<circle cx="52" cy="47" r="5.5" fill="none" stroke="#3a3a3a" stroke-width="1.8"/><circle cx="68" cy="47" r="5.5" fill="none" stroke="#3a3a3a" stroke-width="1.8"/><path d="M57.5 47h5" stroke="#3a3a3a" stroke-width="1.8"/>`,
    rur: `<path d="M44 92l16 13 16-13-6 1-10 7-10-7z" fill="#5d3a70"/><path d="M48 42q4-2 8 0M64 42q4-2 8 0" stroke="#b08a70" stroke-width="1.2" fill="none"/>`
  }[j.id];
  return `<svg class="portrait ${size}" viewBox="0 0 120 132" role="img" aria-label="${j.nm}, ${j.perfil}">
  <circle class="lamp" data-lamp="${j.id}" cx="60" cy="7" r="6" fill="#4a1d27"/>
  <path d="M18 132c0-26 18-42 42-42s42 16 42 42z" fill="${c}"/>
  <path d="M60 90c-8 0-14 2-20 6l20 36 20-36c-6-4-12-6-20-6z" fill="rgba(0,0,0,.2)"/>
  <rect x="53" y="70" width="14" height="16" fill="${s}"/>
  <ellipse cx="60" cy="48" rx="20" ry="24" fill="${s}"/>
  <path d="M60 24a20 24 0 0 1 0 48" fill="rgba(0,0,0,.08)"/>
  <circle cx="52" cy="47" r="2.2" fill="#2a1a16"/><circle cx="68" cy="47" r="2.2" fill="#2a1a16"/>
  <path d="M54 61q6 4 12 0" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${hair}${extra}
</svg>`;
}

export const judge = (id) => JUDGES.find((j) => j.id === id);
