// Pequeños toques: confeti, sonidos de plató (sintetizados con WebAudio, sin archivos), avisos en pantalla y notificaciones.
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- confeti ---------- */
export function confetti(n = 140, colors = ['#2fd3c4', '#ffcf5a', '#ff5a3d', '#b06ee0', '#35c27f', '#fff3e8']) {
  if (calm()) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
  const W = innerWidth, H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.scale(dpr, dpr);
  document.body.appendChild(c);
  const ps = Array.from({ length: n }, () => ({ x: W * (.2 + Math.random() * .6), y: H * .35, vx: (Math.random() - .5) * 11, vy: -6 - Math.random() * 9, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)] }));
  const t0 = performance.now();
  const step = (t) => {
    x.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += .28; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); }
    if (t - t0 < 3200) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
}

/* ---------- sonidos ---------- */
let ac = null, on = true;
export const setSound = (v) => { on = !!v; };
const ctx = () => { if (!on) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
function tone(f, t0, d, type = 'sine', g = .12) {
  const a = ctx(); if (!a) return;
  const o = a.createOscillator(), v = a.createGain(), s = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, s);
  v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(g, s + .01); v.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(v).connect(a.destination); o.start(s); o.stop(s + d + .05);
}
function noise(t0, d, g = .25, freq = 1800) {
  const a = ctx(); if (!a) return;
  const len = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), s = a.currentTime + t0;
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8; v.gain.value = g;
  src.buffer = buf; src.connect(f).connect(v).connect(a.destination); src.start(s);
}
export const sfx = {
  // Aplauso: muchas palmadas cortas de ruido filtrado.
  applause(sec = 2.2) { for (let i = 0; i < sec * 28; i++) noise(Math.random() * sec, .05 + Math.random() * .05, .18 + Math.random() * .15, 1200 + Math.random() * 1600); },
  jingle() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .28, 'triangle', .14)); },
  levelup() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .08, .3, 'square', .06)); },
  coin() { tone(988, 0, .08, 'square', .07); tone(1319, .07, .25, 'square', .07); },
  ding() { tone(1568, 0, .5, 'sine', .1); tone(2093, 0, .35, 'sine', .04); },
  tick() { tone(1200, 0, .04, 'square', .04); },
  boo() { tone(196, 0, .35, 'sawtooth', .05); tone(147, .25, .5, 'sawtooth', .05); }
};

/* ---------- avisos en pantalla ---------- */
let box = null;
export function toast(html, ms = 4200) {
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, ms);
}

/* ---------- notificaciones del navegador ---------- */
// Sin service worker solo se pueden mostrar con una pestaña de La Tribuna abierta.
export const canNotify = () => 'Notification' in window;
export const notifyState = () => canNotify() ? Notification.permission : 'unsupported';
export async function askNotify() { if (!canNotify()) return 'unsupported'; try { return await Notification.requestPermission(); } catch (e) { return 'denied'; } }
export function notify(title, body) { if (notifyState() !== 'granted') return false; try { new Notification(title, { body, icon: 'assets/logo-mark.svg', tag: 'tribuna' }); return true; } catch (e) { return false; } }

/* ---------- contador animado ---------- */
export function countUp(el, from, to, ms = 900) {
  if (!el) return; if (calm() || from === to) { el.textContent = to; return; }
  const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
