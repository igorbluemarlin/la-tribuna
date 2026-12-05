# La Tribuna

Juego de debate contra una IA ante un jurado de cinco ideologías. Es una web estática: la IA funciona en el navegador de cada jugador, sin API y sin coste por partida.

## Cómo funciona la IA

1. **Gemini Nano (Chrome 148 o superior, en ordenador)**: es la IA integrada en Chrome. La primera vez Chrome la descarga y después funciona sin conexión. Requisitos de Google: Windows 10/11, macOS 13+, Linux o Chromebook Plus; 22 GB libres en disco; más de 4 GB de VRAM o 16 GB de RAM.
2. **WebLLM con Qwen3.5 (respaldo)**: se usa si no hay Gemini Nano pero el navegador tiene WebGPU (Chrome/Edge, Safari 26, Firefox en Windows). Descarga 2,2 GB (ligero) o 3,9 GB (más listo) una sola vez.
3. **Ninguna de las dos (móviles, ordenadores modestos)**: el juego ofrece el enlace a la versión con Claude (`CLAUDE_URL` en `js/config.js`).

Voz: dictado y lectura con las funciones del propio navegador. El dictado de Chrome envía el audio a Google para transcribirlo; la web lo avisa.

## Publicarla gratis

Necesita servirse por HTTPS: abrir `index.html` con doble clic no funciona, porque los módulos JavaScript no cargan desde `file://`. Opciones gratuitas:

- **GitHub Pages**: crea un repositorio público, sube el contenido de esta carpeta y activa Settings → Pages → Deploy from branch → `main` / root.
- **Cloudflare Pages** o **Netlify**: arrastra la carpeta a su panel («Deploy manually»).

Después de publicarla, cambia en `index.html` la etiqueta `og:image` por la URL completa de `assets/og.png`. Así se verá la imagen al compartir el enlace en WhatsApp, X o Telegram.

Para probarla en tu ordenador: `npx http-server la-tribuna -p 5178` y abre http://localhost:5178. Con `?mock` al final de la URL se usa una IA simulada, útil para probar el flujo sin descargar modelos. Con `?model=Qwen3-0.6B` se fuerza un modelo pequeño (0,5 GB) para pruebas rápidas.

## Activar el ranking global (Supabase, gratis)

1. Crea una cuenta y un proyecto en https://supabase.com (plan Free).
2. Authentication → Sign In / Providers → activa **Allow anonymous sign-ins**.
3. SQL Editor → pega el contenido de `supabase.sql` → Run.
4. Project Settings → API: copia **Project URL** y la clave **anon public** en `js/config.js` (`SUPABASE_URL` y `SUPABASE_ANON_KEY`). La clave anon es pública por diseño; la seguridad la ponen las reglas del SQL.

Limitación: como el jurado corre en el navegador del jugador, alguien con conocimientos podría falsear resultados. El SQL frena las trampas burdas (no deja sumar más de una partida ni más de 60 puntos de golpe), pero no las evita del todo.

Los jugadores que ya tuvieran partidas en su navegador antes de activar el ranking no podrán darse de alta (la regla antitrampas exige empezar con 1 partida). Si pasa, se arregla borrando los datos del sitio en su navegador.

Los usuarios anónimos que nunca vuelven se acumulan en Supabase. En el plan gratuito sobra espacio, pero conviene limpiarlos de vez en cuando (Authentication → Users).

## Archivos

- `index.html`: estructura y textos fijos.
- `css/tribuna.css`: identidad visual: granate noche, turquesa (tú), bermellón (IA), dorado y los cinco colores del jurado; tipografías Big Shoulders Display + Archivo.
- `js/app.js`: el juego.
- `js/engine.js`: motores de IA (Gemini Nano, WebLLM y el simulado).
- `js/topics.js`: banco de 220 mociones en 22 categorías y la moción del día.
- `js/judges.js`: los cinco jueces y sus retratos.
- `js/voice.js`: dictado y voz.
- `js/ranking.js`: ranking con Supabase.
- `js/config.js`: lo que tienes que configurar.
- `supabase.sql`: tabla y reglas del ranking.
- `assets/`: logotipo e imagen para compartir.
