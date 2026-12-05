import { figure, LOOK0 } from './avatar.js';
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

// Aspecto de cada juez con el mismo dibujo cartoon que el jugador (figure de avatar.js).
// La ropa lleva el color propio de cada juez; los colores pueden ir en hexadecimal.
const LOOKS = {
  prog: { skin: '#e7b48f', hair: 'rizos', hairC: '#2b1a17', eyes: 'marron', face: 'sonrisa', outfit: 'jersey', acc: 'gafas' },
  lib: { skin: '#f1c6a2', hair: 'raya', hairC: '#5a3a24', eyes: 'verde', face: 'confiado', outfit: 'camisa', beard: 'sombra' },
  cons: { skin: '#f3cfb4', hair: 'corto', hairC: '#3a2618', eyes: 'azul', face: 'sonrisa', outfit: 'traje', acc: 'corbata' },
  pop: { skin: '#c98e63', hair: 'corto', hairC: '#3b2a20', eyes: 'marron', face: 'confiado', outfit: 'cuero', acc: 'gorra', party: '#3d3550', beard: 'bigote' },
  jov: { skin: '#d9a27c', hair: 'tupe', hairC: '#6b3b1f', eyes: 'marron', face: 'risa', outfit: 'sudadera', acc: 'auris', party: '#35c27f' },
  eco: { skin: '#f0c7a4', hair: 'melena', hairC: '#8a5a2b', eyes: 'verde', face: 'sonrisa', outfit: 'jersey',
    extra: '<path d="M116 170c6-10 16-12 21-12 0 8-5 16-17 16z" fill="#2f7d32" stroke="#2a1220" stroke-width="2.4" stroke-linejoin="round"/>' },
  soc: { skin: '#b8805a', hair: 'afro', hairC: '#24150f', eyes: 'marron', face: 'sonrisa', outfit: 'camisa',
    extra: '<path d="M82 148c0 16 8 24 18 24s18-8 18-24" stroke="#f2f2f2" stroke-width="3" fill="none"/><circle cx="100" cy="174" r="5" fill="#f2f2f2" stroke="#2a1220" stroke-width="2"/>' },
  pat: { skin: '#eec09c', hair: 'raya', hairC: '#1e1a18', eyes: 'marron', face: 'serio', outfit: 'traje', acc: 'corbata',
    extra: '<rect x="118" y="162" width="14" height="10" rx="1.5" fill="#c60b1e" stroke="#2a1220" stroke-width="2"/><rect x="119" y="165" width="12" height="4" fill="#ffc400"/>' },
  per: { skin: '#e9b893', hair: 'calvo', hairC: '#a7a39c', eyes: 'gris', face: 'confiado', outfit: 'jersey', acc: 'gafas', beard: 'barba' },
  rur: { skin: '#e6b796', hair: 'mono', hairC: '#e8e4de', eyes: 'gris', face: 'sonrisa', outfit: 'chaleco',
    extra: '<path d="M84 146L100 162L116 146L108 150L100 156L92 150Z" fill="#5d3a70" stroke="#2a1220" stroke-width="2" stroke-linejoin="round"/>' }
};

// Retrato SVG de cada juez (busto), con lámpara de voto encima.
export function portrait(j, size = '') {
  const L = { ...LOOK0, outfitC: j.color, ...LOOKS[j.id] };
  return `<svg class="portrait ${size}" viewBox="0 0 120 132" role="img" aria-label="${j.nm}, ${j.perfil}">
  <circle class="lamp" data-lamp="${j.id}" cx="60" cy="7" r="6" fill="#4a1d27" stroke="#2a1220" stroke-width="1.5"/>
  <g transform="translate(-12 3) scale(.72)">${figure(L)}</g>
</svg>`;
}

export const judge = (id) => JUDGES.find((j) => j.id === id);
