// Tarjeta para compartir: una imagen 1200×630 con el veredicto, la frase de un juez y tu ELO.
// Se dibuja en un <canvas> en el propio navegador (sin servidor) y se comparte o se descarga.

function wrap(ctx, text, maxW, maxLines) {
  const words = String(text).split(/\s+/), lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
  return lines;
}
function svgImage(svg) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img); img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  });
}

// d = { win, pv, iv, tally:[{color, v}], mocion, quote:{text, nm, color}, elo, delta, alias, tag, avatar(svg) }
export async function drawCard(d) {
  try { await Promise.all([document.fonts.load('900 80px "Big Shoulders Display"'), document.fonts.load('800 40px "Big Shoulders Display"'), document.fonts.load('600 24px Archivo'), document.fonts.load('italic 400 28px Archivo')]); } catch (e) {}
  const W = 1200, H = 630, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const D = '"Big Shoulders Display", Impact, sans-serif', A = 'Archivo, system-ui, sans-serif';
  const you = '#2fd3c4', ia = '#ff5a3d', gold = '#ffcf5a', ink = '#fff3e8', mute = '#d8b9b0';
  // fondo: telón granate con foco
  const g = x.createRadialGradient(W / 2, -80, 40, W / 2, 0, 900);
  g.addColorStop(0, '#7a1a2e'); g.addColorStop(.5, '#3a0f1c'); g.addColorStop(1, '#12030a');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < W; i += 26) x.fillRect(i, 0, 3, H);
  // marca
  x.fillStyle = gold; x.font = `800 22px ${D}`; x.fillText('L A', 60, 70);
  x.fillStyle = ink; x.font = `900 46px ${D}`; x.fillText('TRIBUNA', 60, 112);
  if (d.tag) { x.font = `800 22px ${D}`; const tw = x.measureText(d.tag.toUpperCase()).width; x.fillStyle = gold; x.fillRect(W - 60 - tw - 28, 60, tw + 28, 38); x.fillStyle = '#2a0a10'; x.fillText(d.tag.toUpperCase(), W - 60 - tw - 14, 87); }
  // resultado
  const col = d.win ? you : ia;
  x.fillStyle = col; x.font = `900 120px ${D}`;
  x.fillText(`${d.pv}–${d.iv}`, 60, 250);
  x.font = `900 58px ${D}`; x.fillText(d.win ? 'HE GANADO A LA IA' : 'ME HA GANADO LA IA', 60, 312);
  // luces del jurado
  (d.tally || []).forEach((t, i) => {
    x.beginPath(); x.arc(76 + i * 46, 355, 16, 0, Math.PI * 2);
    x.fillStyle = t.v === 'jugador' ? you : t.v === 'ia' ? ia : '#4a1d27'; x.fill();
    x.lineWidth = 4; x.strokeStyle = t.color; x.stroke();
  });
  // moción como rótulo
  x.font = `800 30px ${D}`;
  const ml = wrap(x, d.mocion, 640, 2);
  const mh = 22 + ml.length * 34;
  x.fillStyle = ink; x.fillRect(60, 398, 680, mh);
  x.fillStyle = '#1c0610'; ml.forEach((l, i) => x.fillText(l, 76, 432 + i * 34));
  // frase del juez
  if (d.quote && d.quote.text) {
    x.fillStyle = d.quote.color || gold; x.fillRect(60, 420 + mh, 6, 92);
    x.fillStyle = ink; x.font = `italic 400 24px ${A}`;
    wrap(x, '«' + d.quote.text + '»', 640, 2).forEach((l, i) => x.fillText(l, 82, 450 + mh + i * 30));
    x.fillStyle = mute; x.font = `600 20px ${A}`; x.fillText('— ' + d.quote.nm + ', del jurado', 82, 450 + mh + 66);
  }
  // personaje y ELO
  const img = d.avatar && await svgImage(d.avatar);
  if (img) x.drawImage(img, 810, 150, 330, 272);
  x.textAlign = 'center';
  x.fillStyle = you; x.font = `800 40px ${D}`; x.fillText(String(d.alias || 'Yo').toUpperCase().slice(0, 18), 975, 470);
  x.fillStyle = gold; x.font = `900 76px ${D}`; x.fillText(String(d.elo), 975, 548);
  x.fillStyle = mute; x.font = `600 20px ${A}`; x.fillText(`ELO ${d.delta >= 0 ? '+' : ''}${d.delta} · ¿te atreves?`, 975, 580);
  x.textAlign = 'left';
  return c;
}

export async function shareCard(canvas, text, url) {
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const file = blob && new File([blob], 'la-tribuna-veredicto.png', { type: 'image/png' });
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: text + ' ' + url }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'la-tribuna-veredicto.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}
