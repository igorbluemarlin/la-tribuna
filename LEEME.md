# La Tribuna

Juego de debate contra una IA ante un jurado de cinco jueces sorteados entre diez ideologías (cambian en cada debate). Es una web estática: la IA funciona en el navegador de cada jugador, sin API y sin coste por partida.

## Cómo funciona la IA

1. **Gemini Nano (Chrome 148 o superior, en ordenador)**: es la IA integrada en Chrome. La primera vez Chrome la descarga y después funciona sin conexión. Requisitos de Google: Windows 10/11, macOS 13+, Linux o Chromebook Plus; 22 GB libres en disco; más de 4 GB de VRAM o 16 GB de RAM.
2. **WebLLM con Qwen3.5 (respaldo)**: se usa si no hay Gemini Nano pero el navegador tiene WebGPU (Chrome/Edge, Safari 26, Firefox en Windows). Descarga 2,2 GB (ligero) o 3,9 GB (más listo) una sola vez.
3. **Ninguna de las dos (móviles, ordenadores modestos)**: el juego ofrece el enlace a la versión con Claude (`CLAUDE_URL` en `js/config.js`).

Voz: dictado y lectura con las funciones del propio navegador. El dictado de Chrome envía el audio a Google para transcribirlo; la web lo avisa.

## Publicarla gratis

Necesita servirse por HTTPS: abrir `index.html` con doble clic no funciona, porque los módulos JavaScript no cargan desde `file://`. Opciones gratuitas:

- **GitHub Pages**: crea un repositorio público, sube el contenido de esta carpeta y activa Settings → Pages → Deploy from branch → `main` / root.
- **Cloudflare Pages** o **Netlify**: arrastra la carpeta a su panel («Deploy manually»).

Si la publicas en otra dirección, cambia en `index.html` la URL completa de `og:image` (la imagen que se ve al compartir el enlace en WhatsApp, X o Telegram).

Para probarla en tu ordenador: `npx http-server la-tribuna -p 5178` y abre http://localhost:5178. Con `?mock` al final de la URL se usa una IA simulada, útil para probar el flujo sin descargar modelos. Con `?model=Qwen3-0.6B` se fuerza un modelo pequeño (0,5 GB) para pruebas rápidas.

## Activar el ranking global (Supabase, gratis)

1. Crea una cuenta y un proyecto en https://supabase.com (plan Free).
2. Authentication → Sign In / Providers → activa **Allow anonymous sign-ins**.
3. SQL Editor → pega el contenido de `supabase.sql` → Run.
4. Project Settings → API: copia **Project URL** y la clave **anon public** en `js/config.js` (`SUPABASE_URL` y `SUPABASE_ANON_KEY`). La clave anon es pública por diseño; la seguridad la ponen las reglas del SQL.

**Ranking del reto diario**: si ya tenías el ranking activado, abre SQL Editor y ejecuta solo el bloque «RETO DIARIO» del final de `supabase.sql`. Mientras no lo hagas, el juego funciona igual y la pestaña «Reto de hoy» avisa de que aún no está activo.

Limitación: como el jurado corre en el navegador del jugador, alguien con conocimientos podría falsear resultados. El SQL frena las trampas burdas (el ELO no puede moverse más de 45 puntos por partida), pero no las evita del todo.

Los usuarios anónimos que nunca vuelven se acumulan en Supabase. En el plan gratuito sobra espacio, pero conviene limpiarlos de vez en cuando (Authentication → Users).

## Modos y extras

- **Reto diario**: cada día (hora de Madrid) la misma moción, postura, rival, jurado y juez que pregunta para todo el mundo, con un solo intento y su propio ranking (votos y, a igualdad, puntos de los jueces).
- **Campaña**: diez debates seguidos de dificultad creciente (Aprendiz → Tertuliano → Maestro) con jefe final, «El Catedrático». Tres vidas.
- **Turno de preguntas**: tras tu apertura, un juez te hace una pregunta incómoda y tienes 30 segundos.
- **Comodines**: «Pedir dato» (cifra aproximada para tu postura) y «Objeción» (marcas una falacia de la IA; si el moderador la confirma con una cita literal, +1 de fondo con cada juez).
- **Logros y rachas**, **tarjeta para compartir** (imagen PNG generada en el navegador), **repeticiones** con las notas de los jueces al margen (`#repeticion/…`), **sala de trofeos** con vitrina (`#trofeos`), **tienda** (`#tienda`) de ropa, complementos y mascotas, y **Mi avatar / armario** (`#armario`), todo pagado con «fondos públicos»: +100 FP por cada 50 puntos de récord de ELO, +15 por victoria y cada trofeo paga según su metal (bronce 50, plata 100, oro 200, platino 300).

Todo lo nuevo se guarda en el navegador del jugador (`localStorage`): las repeticiones son las de los últimos 20 debates.

## Archivos

- `index.html`: estructura y textos fijos.
- `css/tribuna.css`: identidad visual: granate noche, turquesa (tú), bermellón (IA), dorado y los colores propios de cada juez; tipografías Big Shoulders Display + Archivo.
- `js/app.js`: el juego.
- `js/engine.js`: motores de IA (Gemini Nano, WebLLM y el simulado).
- `js/topics.js`: banco de 220 mociones en 22 categorías y la moción del día.
- `js/judges.js`: los diez jueces, el sorteo de cinco por debate y sus retratos.
- `js/voice.js`: dictado y voz.
- `js/ranking.js`: ranking global y del reto diario con Supabase.
- `js/achievements.js`: logros, trofeos de la vitrina y sus premios.
- `js/avatar.js`: personaje cartoon del jugador, mascotas, catálogo de la tienda y fondos públicos.
- `js/share.js`: tarjeta para compartir.
- `js/config.js`: lo que tienes que configurar.
- `supabase.sql`: tabla y reglas del ranking.
- `assets/`: logotipo e imagen para compartir.
