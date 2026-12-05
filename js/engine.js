// Motor de IA local: Gemini Nano (Prompt API de Chrome) o WebLLM (WebGPU) como respaldo.
// Interfaz común: engine.generate(system, user, {schema, onText, maxTokens, temperature, signal}) -> texto
import { CONFIG } from './config.js';

const LANG = { expectedInputs: [{ type: 'text', languages: ['es'] }], expectedOutputs: [{ type: 'text', languages: ['es'] }] };
const MOCK = new URLSearchParams(location.search).has('mock');

export async function detect() {
  if (MOCK) return { nano: 'available', gpu: true, f16: true };
  let nano = 'none';
  try { if ('LanguageModel' in self) nano = await self.LanguageModel.availability(LANG); } catch (e) { nano = 'unavailable'; }
  let gpu = false, f16 = false;
  try {
    const a = navigator.gpu && await navigator.gpu.requestAdapter();
    if (a) { gpu = true; f16 = a.features.has('shader-f16'); }
  } catch (e) {}
  // Móviles y equipos con poca memoria no aguantan un modelo de varios GB: van a la versión con Claude.
  const ua = navigator.userAgent || '';
  const mobile = !!(navigator.userAgentData && navigator.userAgentData.mobile) || /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const lowMem = !!(navigator.deviceMemory && navigator.deviceMemory < 8);
  return { nano, gpu, f16, mobile, lowMem };
}

// Elige motor: 'nano' si Chrome lo ofrece; si no, 'webllm' con WebGPU en ordenadores capaces; si no, null.
export function choose(d) {
  if (d.nano && d.nano !== 'none' && d.nano !== 'unavailable') return 'nano';
  if (canWebLLM(d)) return 'webllm';
  return null;
}
export const canWebLLM = (d) => !!(d && d.gpu && !d.mobile && !d.lowMem);

function cleanThink(t) { return t.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart(); }

// Chrome a veces deja Gemini Nano colgado (availability dice 'available' pero create() nunca vuelve).
// Sin estos límites la partida se quedaría esperando para siempre.
function nanoSession(opts, ms) {
  const ctl = new AbortController();
  const sig = opts.signal ? AbortSignal.any([opts.signal, ctl.signal]) : ctl.signal;
  let t;
  return Promise.race([
    self.LanguageModel.create({ ...opts, signal: sig }),
    new Promise((_, rej) => { t = setTimeout(() => { ctl.abort(); rej(new Error('Gemini Nano no responde')); }, ms); })
  ]).finally(() => clearTimeout(t));
}

export async function prepare(kind, { onProgress, quality = 'ligero', f16 = true, avail } = {}) {
  if (MOCK) return mockEngine();
  if (kind === 'nano') {
    // create() la primera vez puede descargar el modelo: debe llamarse desde un clic (sin límite de tiempo mientras descarga).
    let downloading = false;
    const base = await nanoSession({
      ...LANG,
      monitor(m) { m.addEventListener('downloadprogress', (e) => { downloading = true; onProgress && onProgress(e.loaded, 'Descargando Gemini Nano en Chrome'); }); }
    }, avail === 'available' ? 30000 : 3600000);
    // Prueba real: una respuesta corta. Si Nano está colgado, se detecta aquí y no a mitad de partida.
    const probe = new AbortController(); const pt = setTimeout(() => probe.abort(), 30000);
    try { await base.prompt('Responde solo: ok', { signal: probe.signal }); }
    catch (e) { throw new Error(downloading ? 'Gemini Nano no ha terminado de arrancar' : 'Gemini Nano no responde'); }
    finally { clearTimeout(pt); base.destroy && base.destroy(); }
    return {
      kind, nombre: 'Gemini Nano · integrado en Chrome',
      async generate(system, user, o = {}) {
        const s = await nanoSession({ ...LANG, initialPrompts: [{ role: 'system', content: system }], signal: o.signal }, 30000);
        // Vigilante: si pasan 90 s sin primer texto o 45 s sin texto nuevo, se corta y se informa del error.
        const stall = new AbortController();
        let dog = setTimeout(() => stall.abort(), 90000); // el primer trozo tarda más (lee todo el debate)
        const pet = () => { clearTimeout(dog); dog = setTimeout(() => stall.abort(), 45000); };
        try {
          const opts = { signal: o.signal ? AbortSignal.any([o.signal, stall.signal]) : stall.signal };
          if (o.schema) opts.responseConstraint = o.schema;
          let acc = '';
          const stream = s.promptStreaming(user, opts);
          for await (const chunk of stream) {
            pet();
            acc = acc && chunk.startsWith(acc) ? chunk : acc + chunk;
            o.onText && o.onText(acc);
          }
          return acc;
        } catch (e) {
          if (stall.signal.aborted && !(o.signal && o.signal.aborted)) throw new Error('Gemini Nano no responde');
          throw e;
        } finally { clearTimeout(dog); s.destroy && s.destroy(); }
      }
    };
  }
  if (kind === 'webllm') {
    const m = CONFIG.WEBLLM_MODELS[quality] || CONFIG.WEBLLM_MODELS.ligero;
    // ?model=Qwen3-0.6B en la URL fuerza otro modelo (útil para probar con una descarga pequeña).
    const forced = new URLSearchParams(location.search).get('model');
    const id = (forced || m.id) + (f16 ? '-q4f16_1-MLC' : '-q4f32_1-MLC');
    const webllm = await import(`https://esm.run/@mlc-ai/web-llm@${CONFIG.WEBLLM_VERSION}`);
    const worker = new Worker(new URL('./llm-worker.js', import.meta.url), { type: 'module' });
    const eng = await webllm.CreateWebWorkerMLCEngine(worker, id, {
      initProgressCallback: (r) => onProgress && onProgress(r.progress, r.text)
    });
    return {
      kind, nombre: m.nombre + ' · en tu navegador',
      async generate(system, user, o = {}) {
        const req = {
          messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
          stream: true, temperature: o.temperature ?? 0.8, max_tokens: o.maxTokens || 600,
          extra_body: { enable_thinking: false }
        };
        if (o.schema) req.response_format = { type: 'json_object', schema: JSON.stringify(o.schema) };
        let acc = '';
        const chunks = await eng.chat.completions.create(req);
        for await (const c of chunks) {
          if (o.signal && o.signal.aborted) { eng.interruptGenerate(); break; }
          acc += (c.choices[0] && c.choices[0].delta && c.choices[0].delta.content) || '';
          o.onText && o.onText(cleanThink(acc));
        }
        return cleanThink(acc);
      }
    };
  }
  throw new Error('sin-motor');
}

// Extrae el primer objeto JSON de una respuesta (los modelos pequeños a veces añaden texto).
export function parseJSON(t) {
  try { return JSON.parse(t); } catch (e) {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) {} }
  return null;
}

/* Motor simulado para pruebas: añade ?mock a la URL. */
function mockEngine() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  return {
    kind: 'mock', nombre: 'Motor de prueba',
    async generate(system, user, o = {}) {
      await wait(250);
      let out;
      if (o.schema && o.schema.properties && o.schema.properties.voto) {
        const p = 4 + Math.floor(Math.random() * 6), q = 4 + Math.floor(Math.random() * 6);
        const n = (o.schema.properties.turno && o.schema.properties.turno.maximum) || 1;
        out = JSON.stringify({ comentario: 'Me ha convencido más quien ha puesto ejemplos de la vida real, no cifras al aire.', fondo_a: p, fondo_b: q, forma_a: 6, forma_b: 7, valores_a: p, valores_b: q, voto: p >= q ? 'A' : 'B', turno: 1 + Math.floor(Math.random() * n) });
      } else if (o.schema && o.schema.properties && o.schema.properties.consejo) {
        const m = user.match(/\] ([^.\n]{10,140})/);
        out = JSON.stringify({ mejor: 'Tu ejemplo concreto en la apertura.', debil: 'No rebatiste el argumento económico del rival.', falacias: ['Generalización apresurada'], consejo: 'Anuncia tus tres puntos al principio y vuelve a ellos en el cierre.', frase: m ? m[1] : '' });
      } else if (o.schema && o.schema.properties && o.schema.properties.pregunta) {
        out = JSON.stringify({ pregunta: '¿Y quién paga todo eso? Dígame una cifra o reconozca que no lo sabe.' });
      } else if (o.schema && o.schema.properties && o.schema.properties.dato) {
        out = JSON.stringify({ dato: 'Aproximadamente uno de cada cuatro jóvenes españoles vive aún con sus padres pasados los 30 años (cifra aproximada).' });
      } else if (o.schema && o.schema.properties && o.schema.properties.hay) {
        out = JSON.stringify({ hay: true, cita: 'no ha dado un solo dato', explicacion: 'Ataca la seguridad del rival en lugar de sus argumentos.' });
      } else if (o.schema && o.schema.properties && o.schema.properties.mocion) {
        out = JSON.stringify({ mocion: 'España debería obligar a los supermercados a donar todo el excedente de comida', contexto: 'En España se tiran alrededor de 1.100 millones de kilos de comida al año.', favor: ['Reduce desperdicio', 'Ayuda a bancos de alimentos', 'Responsabilidad social'], contra: ['Coste logístico', 'Riesgo sanitario', 'Burocracia'] });
      } else if (o.schema) {
        out = JSON.stringify({ contexto: 'Es un debate abierto en España, con posturas enfrentadas entre comunidades y sectores.', favor: ['Protege a los más vulnerables', 'Hay precedentes en Europa', 'Ordena un sector caótico'], contra: ['Interfiere en la libertad', 'Coste para las arcas públicas', 'Puede tener efectos perversos'] });
      } else {
        out = 'Señorías del jurado, mi rival habla con mucha seguridad, pero no ha dado un solo dato. La realidad de las familias españolas es otra: lo que se propone cuesta dinero y no resuelve el problema de fondo.';
      }
      let acc = '';
      for (const w of out.split(/(?<=\s)/)) { acc += w; o.onText && o.onText(acc); if (!o.schema) await wait(8); }
      return acc;
    }
  };
}
