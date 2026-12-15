// Solo informativo. No escribe ni sincroniza el borrador del hincha.
(async () => {
  const slug = new URLSearchParams(location.search).get('c');
  const intro = document.querySelector('#vista-plantel .intro');
  if (!slug || !intro) return;
  try {
    const r = await fetch('data/cedidos.json', {cache:'no-cache'});
    if (!r.ok) return;
    const lista = (await r.json()).filter(j => j.titular === slug);
    if (!lista.length) return;
    const caja = document.createElement('details');
    caja.id = 'jugadores-cedidos';
    caja.style.cssText = 'background:#172339;padding:12px 16px;border-radius:12px;margin:10px auto 15px;font-size:14px';
    const titulo = document.createElement('summary');
    titulo.textContent = 'A préstamo en otros clubes · ' + lista.length;
    titulo.style.cssText = 'cursor:pointer;color:#75d7ff;font-weight:bold';
    caja.append(titulo);
    for (const j of lista) {
      const fila = document.createElement('p');
      fila.style.marginTop = '10px';
      fila.textContent = j.nombre + ' · ' + j.detalle + ' ';
      if (/^https:\/\//.test(j.fuente)) {
        const link = document.createElement('a');
        link.href = j.fuente;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Fuente ↗';
        link.style.color = '#75d7ff';
        fila.append(link);
      }
      caja.append(fila);
    }
    intro.after(caja);
  } catch (error) {
    console.warn('No se pudo mostrar la lista de cedidos', error);
  }
})();
