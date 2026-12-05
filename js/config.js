// Configuración de La Tribuna. Es lo único que tienes que editar.
export const CONFIG = {
  // Ranking global (Supabase). Déjalo vacío para jugar sin ranking global.
  // Ver LEEME.md → "Activar el ranking global".
  SUPABASE_URL: 'https://vitjzdfsqaikgsyvtmmk.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_dXDIgBWytxj6yHxnXieODw_2XRe0iKC',

  // Versión de respaldo para quien no pueda usar la IA del navegador (móviles, ordenadores modestos).
  // Es el artifact de Claude: compártelo como público desde claude.ai para que funcione para todos.
  CLAUDE_URL: 'https://claude.ai/artifact/9xyzRsFYySnBiizVHt8722',

  // Modelos WebLLM de respaldo (si Chrome no trae Gemini Nano).
  WEBLLM_VERSION: '0.2.89',
  WEBLLM_MODELS: {
    ligero: { id: 'Qwen3.5-2B', nombre: 'Qwen3.5 2B', gb: 2.2 },
    calidad: { id: 'Qwen3.5-4B', nombre: 'Qwen3.5 4B', gb: 3.9 }
  }
};
