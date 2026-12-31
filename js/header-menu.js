/* Navegación compartida. Con poco ancho, los accesos de la barra pasan al menú ☰.
   Los estilos del menú van acá para no tocar el CSS repetido de cada página. */
(function () {
  const header = document.getElementById('site-header');
  const acts = header && header.querySelector('.header-actions');
  if (!acts) return;
  const pills = [...acts.querySelectorAll('a.header-pill')];
  if (!pills.length) return;

  // La portada, las páginas de clubes y las de noticias comparten esta barra.
  // URL absoluta para los enlaces desde /noticias/…, /mercado-de-pases/… y /2026/.
  const campanas = document.createElement('a');
  campanas.href = '/campanas.html';
  campanas.className = 'header-pill';
  campanas.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M7 3h10v6a5 5 0 0 1-10 0V3ZM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v6m-4 1h8"/></svg>'
    + '<span class="header-pill-label">Campañas</span>';
  if (/^\/(campanas|previa-racing|apertura-2001|transicion-2014|clausura-2007|libertadores-2014)\.html$/.test(location.pathname)) {
    campanas.classList.add('active');
    campanas.setAttribute('aria-current', location.pathname === '/campanas.html' ? 'page' : 'location');
  }
  pills.at(-1).after(campanas);
  pills.push(campanas);
  // El nombre sigue disponible cuando el CSS esconde los textos.
  for (const pill of pills) {
    const label = pill.querySelector('.header-pill-label')?.textContent.trim();
    if (label && !pill.hasAttribute('aria-label')) pill.setAttribute('aria-label', label);
  }

  const css = document.createElement('style');
  css.textContent = `
    #site-header { position: relative; }
    #site-header .logo-wrap { min-width: 0; flex-shrink: 1; }
    #site-header .logo-wrap img { max-width: 100%; }
    .header-menu-btn { display: none; width: 38px; height: 38px; flex: 0 0 auto; border-radius: 10px; cursor: pointer;
      align-items: center; justify-content: center; color: rgba(255,255,255,0.85);
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.12); }
    .header-menu-btn svg { width: 18px; height: 18px; }
    .header-menu-btn[aria-expanded="true"] { background: rgba(79,195,247,0.16); border-color: rgba(79,195,247,0.45); color: #fff; }
    .header-menu-panel { display: none; position: absolute; right: 12px; top: calc(100% - 4px); z-index: 1500;
      min-width: 190px; max-width: calc(100vw - 24px); padding: 6px; border-radius: 12px;
      background: #151a2b; border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 12px 30px rgba(0,0,0,0.55); }
    .header-menu-panel.open { display: block; }
    .header-menu-panel a { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px;
      color: rgba(255,255,255,0.88); text-decoration: none; font-family: 'Barlow Condensed', sans-serif;
      font-size: 16px; letter-spacing: 0.4px; }
    .header-menu-panel a:hover, .header-menu-panel a:active { background: rgba(79,195,247,0.14); color: #fff; }
    .header-menu-panel a svg { width: 17px; height: 17px; flex: 0 0 auto; color: var(--celeste, #4fc3f7); }
    @media (max-width: 359px) {
      #site-header { padding-left: 12px; padding-right: 12px; }
      #site-header .header-actions .header-pill { display: none !important; }
      .header-menu-btn { display: flex; }
    }`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'header-menu-btn';
  btn.setAttribute('aria-label', 'Menú');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">'
    + '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>';

  const panel = document.createElement('nav');
  panel.className = 'header-menu-panel';
  panel.setAttribute('aria-label', 'Secciones');
  pills.forEach(p => {
    const a = document.createElement('a');
    a.href = p.getAttribute('href');
    if (p.hasAttribute('aria-current')) a.setAttribute('aria-current', p.getAttribute('aria-current'));
    const ico = p.querySelector('svg');
    if (ico) a.appendChild(ico.cloneNode(true));
    const lbl = p.querySelector('.header-pill-label');
    a.appendChild(document.createTextNode((lbl ? lbl.textContent : p.textContent).trim()));
    panel.appendChild(a);
  });

  const cerrar = () => { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const abrir = !panel.classList.contains('open');
    panel.classList.toggle('open', abrir);
    btn.setAttribute('aria-expanded', String(abrir));
  });
  document.addEventListener('click', e => { if (!panel.contains(e.target)) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  window.addEventListener('resize', () => { if (window.innerWidth >= 360) cerrar(); });

  acts.appendChild(btn);
  header.appendChild(panel);
})();
