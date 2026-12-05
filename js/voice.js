// Voz gratuita del navegador: dictado (SpeechRecognition) y lectura (speechSynthesis).
const SR = self.SpeechRecognition || self.webkitSpeechRecognition;
export const canListen = !!SR;
export const canSpeak = 'speechSynthesis' in self;

// Empieza a escuchar en español. Devuelve {stop()}. Chrome corta tras silencios: se reanuda solo.
export function listen({ onPartial, onFinal, onState }) {
  if (!SR) return null;
  let active = true;
  const rec = new SR();
  rec.lang = 'es-ES'; rec.continuous = true; rec.interimResults = true;
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) onFinal && onFinal(r[0].transcript.trim());
      else interim += r[0].transcript;
    }
    onPartial && onPartial(interim);
  };
  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { active = false; onState && onState('denied'); }
  };
  rec.onend = () => { if (active) { try { rec.start(); } catch (e) {} } else onState && onState('idle'); };
  try { rec.start(); onState && onState('listening'); } catch (e) { onState && onState('idle'); }
  return { stop() { active = false; try { rec.stop(); } catch (e) {} } };
}

let voice = null;
function pickVoice() {
  if (voice || !canSpeak) return voice;
  const vs = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
  voice = vs.find((v) => /es-ES/i.test(v.lang) && /google|natural|neural|online/i.test(v.name)) || vs.find((v) => /es-ES/i.test(v.lang)) || vs[0] || null;
  return voice;
}
if (canSpeak) speechSynthesis.onvoiceschanged = () => { voice = null; pickVoice(); };

export function speak(text, onEnd) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  // Trocear por frases: Chrome corta los textos largos.
  const parts = text.match(/[^.!?…]+[.!?…]*/g) || [text];
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p.trim());
    u.lang = 'es-ES'; u.rate = 1.05;
    const v = pickVoice(); if (v) u.voice = v;
    if (i === parts.length - 1) u.onend = () => onEnd && onEnd();
    speechSynthesis.speak(u);
  });
}
export function hush() { if (canSpeak) speechSynthesis.cancel(); }
export function speaking() { return canSpeak && speechSynthesis.speaking; }
