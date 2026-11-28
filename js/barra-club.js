/* Barra de regreso al club, igual a la de las secciones de club.html (.ov-bar):
   "← escudo CLUB" | TÍTULO | emblema de TribunApp (va al inicio). Fija arriba al scrollear.
   La usan las páginas a las que se llega desde los tiles del club (equipo.html con
   s=estadisticas y tribunapp-equipo.html). Rama eurotribunapp (prototipo).

   barraClub({ reemplazar: elemento, slug, titulo, volver: url, pad: '14px' })
   reemplaza al viejo "← Volver" por la barra. `pad` es el padding del contenedor, para que la
   barra ocupe todo el ancho (márgenes negativos). */
(function () {
  const css = document.createElement('style');
  css.textContent = `
    .bc-bar { position: sticky; top: 0; z-index: 250; display: flex; align-items: center; gap: 8px; padding: 8px 12px; min-height: 54px;
      background: rgba(19,19,31,0.97); backdrop-filter: blur(8px); border-bottom: 1px solid rgba(255,255,255,0.1); box-sizing: border-box; }
    .bc-back { display: flex; align-items: center; gap: 7px; flex: 0 0 auto; max-width: 46%; height: 38px; padding: 0 12px 0 9px; border-radius: 10px;
      cursor: pointer; text-decoration: none; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.07); color: #fff;
      font-family: 'Bebas Neue', sans-serif; font-size: 16px; letter-spacing: 1px; }
    .bc-back:hover { background: rgba(255,255,255,0.14); }
    .bc-back .ar { font-size: 22px; line-height: 1; margin-top: -2px; }
    .bc-back img { width: 24px; height: 24px; object-fit: contain; flex: 0 0 auto; }
    .bc-back .nm { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bc-title { flex: 1; min-width: 0; text-align: center; font-family: 'Bebas Neue', sans-serif; font-size: 17px; letter-spacing: 2px; color: #fff;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bc-home { flex: 0 0 auto; width: 40px; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 10px; text-decoration: none; }
    .bc-home:hover { background: rgba(255,255,255,0.08); }
    .bc-home img { width: 30px; height: auto; display: block; filter: drop-shadow(0 1px 3px rgba(0,0,0,0.5)); }
    @media (max-width: 430px) { .bc-back .nm { display: none; } }`;
  document.head.appendChild(css);

  window.barraClub = function (o) {
    if (!o || !o.reemplazar) return null;
    const cfg = (typeof CLUBES_CONFIG !== 'undefined' && CLUBES_CONFIG[o.slug]) || {};
    const nombre = cfg.nombreCorto || cfg.nombre || '';
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const bar = document.createElement('div');
    bar.className = 'bc-bar';
    const pad = o.pad || '0px';
    bar.style.margin = `calc(-1 * ${pad}) calc(-1 * ${pad}) ${pad}`;
    bar.innerHTML =
      `<a class="bc-back" href="${esc(o.volver)}" aria-label="Volver"><span class="ar">←</span>` +
      (o.slug ? `<img src="escudos/${esc(o.slug)}.png" alt="" onerror="this.remove()">` : '') +
      (nombre ? `<span class="nm">${esc(nombre)}</span>` : '') + `</a>` +
      `<div class="bc-title">${esc(o.titulo || '')}</div>` +
      `<a class="bc-home" href="index.html" title="Volver a TribunApp" aria-label="Volver a TribunApp"><img src="logo-emblema.png" alt="TribunApp"></a>`;
    o.reemplazar.replaceWith(bar);
    return bar;
  };
})();
