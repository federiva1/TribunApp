// Piloto aislado. No escribe planteles, cuentas ni votos.
(() => {
  const nav = document.querySelector('#ta-secciones');
  const panel = document.querySelector('#ta-mercado');
  const home = document.querySelector('#main');
  const crear = (padre, tag, texto, clase) => {
    const n = document.createElement(tag);
    if (texto) n.textContent = texto;
    if (clase) n.className = clase;
    padre.append(n);
    return n;
  };
  let club = '', vista = 'Lista', pausa = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let datos, equipos, carga;
  function escudo(padre, slug) {
    const img = crear(padre,'img');
    img.src = 'escudos/' + slug + '.png';
    img.alt = equipos.get(slug);
    return img;
  }
  function boton(padre, texto, click, activo) {
    const b = crear(padre,'button',texto);
    b.type = 'button';
    b.onclick = click;
    if (activo !== undefined) b.setAttribute('aria-pressed',activo);
    return b;
  }
  function ficha(padre, m, animada) {
    const persona = datos.personas[m.persona];
    const tarjeta = crear(padre,'article',null,'ta-ficha');
    const meta = crear(tarjeta,'header');
    crear(meta,'b',m.estado,m.estado==='confirmado'?'ok':m.estado==='caído'?'baja':'pendiente');
    crear(meta,'span',persona.rol);
    const hora = new Date(m.fecha).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'America/Argentina/Buenos_Aires'});
    crear(meta,'time',hora).dateTime = m.fecha;
    crear(tarjeta,'h3',persona.nombre);
    if (animada) {
      const fila = crear(tarjeta,'div',null,'ta-ruta');
      escudo(fila,m.origen);
      const pista = crear(fila,'div',null,'ta-pista');
      const pieza = crear(pista,'div',null,'ta-pieza '+(m.estado==='confirmado'?'llega':'espera'));
      if (persona.rol==='DT') pieza.textContent = 'DT';
      else for (const slug of [m.origen,m.destino]) {
        const kit = crear(pieza,'i');
        kit.style.background = kitBackground(KITS[slug] || {type:'solid',colors:['#adb4d1']},42);
      }
      escudo(fila,m.destino);
    }
    const ruta = crear(tarjeta,'div',null,'ta-nombres');
    if (!animada) escudo(ruta,m.origen);
    crear(ruta,'span',equipos.get(m.origen));
    crear(ruta,'span',m.estado==='caído'?'×':'→');
    if (!animada) escudo(ruta,m.destino);
    crear(ruta,'span',equipos.get(m.destino));
    crear(tarjeta,'p',m.detalle);
  }
  function pintar() {
    const animada = location.hash==='#mercado';
    panel.replaceChildren();
    panel.classList.toggle('pausa',pausa);
    crear(panel,'small','DEMO · PERSONAS Y OPERACIONES FICTICIAS');
    crear(panel,'h1',animada?'Mercado de pases':'Últimas noticias');
    const barra = crear(panel,'div',null,'ta-barra');
    const select = crear(barra,'select');
    select.setAttribute('aria-label','Filtrar por club');
    select.add(new Option('Todos los clubes',''));
    for (const [id,nombre] of equipos) select.add(new Option(nombre,id));
    select.value = club;
    select.onchange = () => { club = select.value; pintar(); };
    if (animada) {
      const control = boton(barra,pausa?'Reproducir':'Pausar',()=>{
        pausa = !pausa;
        panel.classList.toggle('pausa',pausa);
        control.textContent = pausa?'Reproducir':'Pausar';
      });
    } else {
      for (const v of ['Lista','Columnas']) boton(barra,v,()=>{vista=v;pintar();},vista===v);
    }
    if (club) crear(barra,'a','Armá tu plantel ↗').href='plantel.html?c='+club;
    const lista = datos.movimientos.filter(m=>!club||m.destino===club||m.origen===club);
    const grupos = club ? ['Llegaron','En negociación','Se fueron','Caídos'] : ['Confirmados','En negociación','Caídos'];
    const categoria = m => m.estado==='caído'?'Caídos':m.estado==='negociación'?'En negociación':
      !club?'Confirmados':m.origen===club?'Se fueron':'Llegaron';
    const visibles = lista.filter(m=>!animada||m.estado!=='caído');
    if (!visibles.length) crear(panel,'p','Sin pases activos para este club. Revisá Noticias para ver los caídos.');
    const columnas = !animada && vista==='Columnas';
    const grilla = crear(panel,'div',null,columnas?'ta-cols':animada?'ta-bolsa':'ta-lista');
    if (columnas) for (const nombre of grupos) {
      const col = crear(grilla,'div');
      const items = lista.filter(m=>categoria(m)===nombre);
      crear(col,'h2',nombre+' · '+items.length);
      for (const m of items) ficha(col,m,false);
    } else for (const m of visibles) ficha(grilla,m,animada);
  }
  async function abrir() {
    const seccion = ['#noticias','#mercado'].includes(location.hash)?location.hash:'#clubes';
    for (const a of nav.children) a.setAttribute('aria-current',a.hash===seccion?'page':'false');
    home.hidden = seccion!=='#clubes';
    panel.hidden = !home.hidden;
    if (panel.hidden) return;
    try {
      if (!datos) {
        panel.textContent='Cargando…';
        carga ||= Promise.all(['equipos','mercado-demo'].map(async nombre=>{
          const r=await fetch('data/'+nombre+'.json');
          if (!r.ok) throw Error(nombre);
          return r.json();
        }));
        const [clubs,base] = await carga;
        equipos = new Map(clubs.map(c=>[c.slug,c.nombre]));
        base.movimientos.sort((a,b)=>b.fecha.localeCompare(a.fecha));
        datos = base;
      }
      if (!panel.hidden) pintar();
    } catch {
      carga = null;
      panel.textContent='No se pudieron cargar los movimientos.';
      boton(panel,'Reintentar',abrir);
    }
  }
  nav.hidden=false;
  window.addEventListener('hashchange',abrir);
  abrir();
})();
