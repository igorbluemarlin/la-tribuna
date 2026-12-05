// El jurado: cinco perfiles de la sociedad española.
export const JUDGES = [
  { id: 'prog', nm: 'Carmen', ed: 41, ciudad: 'Vallecas, Madrid', oficio: 'Profesora de instituto', perfil: 'Progresista de izquierdas', color: '#e5484d',
    valora: 'Justicia social, igualdad, servicios públicos y protección de los más vulnerables.',
    voz: 'Hablas con pasión y te indigna la desigualdad.' },
  { id: 'lib', nm: 'Javier', ed: 35, ciudad: 'Barcelona', oficio: 'Consultor', perfil: 'Liberal de centro', color: '#f2a33a',
    valora: 'Datos, eficiencia económica, libertad individual y soluciones pragmáticas.',
    voz: 'Eres analítico, frío y pides cifras.' },
  { id: 'cons', nm: 'Pablo', ed: 20, ciudad: 'Valladolid', oficio: 'Estudiante de Farmacia', perfil: 'Conservador tradicional', color: '#4b8cf5',
    valora: 'Orden, familia, tradiciones, seguridad y prudencia ante los cambios.',
    voz: 'Eres educado, sensato y algo desconfiado de las modas.' },
  { id: 'pop', nm: 'Toni', ed: 48, ciudad: 'Murcia', oficio: 'Transportista autónomo', perfil: 'Populista antisistema', color: '#b06ee0',
    valora: 'Sentido común, hablar claro y defender a la gente de a pie frente a las élites.',
    voz: 'Hablas campechano, directo y desconfías de los políticos.' },
  { id: 'jov', nm: 'Igor', ed: 20, ciudad: 'Sevilla', oficio: 'Estudiante y camarero', perfil: 'Joven apolítico', color: '#35c27f',
    valora: 'Claridad, carisma, ejemplos concretos y que no le aburran.',
    voz: 'Hablas como un chico joven, informal y sincero.' }
];

const SKIN = { prog: '#e7b48f', lib: '#f1c6a2', cons: '#f3cfb4', pop: '#c98e63', jov: '#d9a27c' };

// Retrato SVG de cada juez, con lámpara de voto encima.
export function portrait(j, size = '') {
  const s = SKIN[j.id], c = j.color;
  const hair = {
    prog: `<path d="M38 46c-6-20 8-32 22-32s28 10 24 32c-2-10-8-14-14-12-6-6-18-6-24 0-4-2-8 4-8 12z" fill="#2b1a17"/><circle cx="40" cy="34" r="7" fill="#2b1a17"/><circle cx="80" cy="34" r="7" fill="#2b1a17"/><circle cx="60" cy="22" r="9" fill="#2b1a17"/>`,
    lib: `<path d="M40 40c0-16 10-24 22-24 14 0 20 8 20 22-6-8-18-10-30-6-6 2-10 6-12 8z" fill="#5a3a24"/>`,
    cons: `<path d="M39 42c-2-18 8-26 21-26 14 0 23 8 21 24-4-8-10-12-18-12-8 0-18 4-24 14z" fill="#3a2618"/>`,
    pop: `<path d="M36 34c2-12 12-18 24-18s22 6 24 18z" fill="#3d3550"/><rect x="34" y="30" width="56" height="6" rx="3" fill="#2a2338"/><path d="M50 58c4 3 16 3 20 0" stroke="#3b2a20" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    jov: `<path d="M39 40c-3-16 6-26 21-26 16 0 24 10 21 26l-4-8-4 4-4-7-5 5-4-6-5 6-4-5-4 6-4-4z" fill="#6b3b1f"/>`
  }[j.id];
  const extra = {
    prog: `<circle cx="52" cy="46" r="6" fill="none" stroke="#222" stroke-width="2"/><circle cx="68" cy="46" r="6" fill="none" stroke="#222" stroke-width="2"/><path d="M58 46h4" stroke="#222" stroke-width="2"/>`,
    lib: `<path d="M48 58c4 6 20 6 24 0v4c-4 6-20 6-24 0z" fill="#5a3a24" opacity=".55"/><path d="M52 88l8 10 8-10" fill="#fff"/>`,
    cons: `<path d="M50 88l10 8 10-8z" fill="#fff"/><path d="M57 94h6l-1 4 2 16h-8l2-16z" fill="#1d2f5e"/>`,
    pop: '',
    jov: ''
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
