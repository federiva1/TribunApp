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
  const confirmado = m => m.estado === 'confirmado';
  const fecha = (m, opciones) => new Date(m.fecha+'T12:00:00-03:00').toLocaleString('es-AR',{
    timeZone:'America/Argentina/Buenos_Aires', ...opciones
  });
  function fuentes(padre,m) {
    const links=crear(padre,'span',null,'ta-fuentes');
    for (const f of m.fuentes) {
      if (!/^https:\/\//.test(f.url)) continue;
      const a=crear(links,'a',f.medio+' ↗');
      a.href=f.url;
      a.target='_blank';
      a.rel='noopener noreferrer';
    }
  }
  const dia = m => fecha(m,{weekday:'long',day:'numeric',month:'long'});
  function kit(slug, persona, size) {
    const ficha = document.createElement('span');
    ficha.className = 'ta-kit';
    ficha.setAttribute('aria-hidden','true');
    ficha.style.background = kitBackground(clubKit(slug),size);
    ficha.style.textShadow = NUM_OUTLINE;
    ficha.style.width = ficha.style.height = size + 'px';
    ficha.style.fontSize = Math.round(size*.51)+'px';
    ficha.textContent = persona.rol==='DT'?'DT':(persona.dorsal ?? '');
    return ficha;
  }
  function filtro(padre) {
    const select = crear(padre,'select');
    select.setAttribute('aria-label','Filtrar por club');
    select.add(new Option('Todos los clubes',''));
    for (const [id,nombre] of equipos) {
      if (!datos.externos[id]) select.add(new Option(nombre,id));
    }
    select.value = club;
    select.onchange = () => { club = select.value; pintar(); };
  }
  function equipo(padre,slug,clase) {
    if (!slug) {
      crear(padre,'span',clase==='ta-origen'?'Nuevo DT':'Por definir',clase+' ta-sin-origen');
      return;
    }
    if (datos.externos[slug]) {
      const externo=crear(padre,'div',null,clase);
      escudo(externo,slug).alt='';
      crear(externo,'span',equipos.get(slug));
      return;
    }
    const b = boton(padre,'',()=>{club = club===slug?'':slug; pintar();});
    b.className = clase;
    b.title = club===slug?'Ver todos los clubes':'Filtrar por '+equipos.get(slug);
    escudo(b,slug).alt='';
    crear(b,'span',equipos.get(slug));
  }
  function noticia(padre,m,tipo) {
    const p = datos.personas[m.persona];
    const sale = !m.destino || tipo==='sale' || (!tipo && club===m.origen && confirmado(m));
    const estilo = m.estado==='seguimiento'?'informe':!confirmado(m)?'trata':sale?'sale':'entra';
    const fila = crear(padre,'article',null,'ta-nota '+estilo);
    const tiempo = crear(fila,'time',fecha(m,{day:'2-digit',month:'2-digit'}));
    tiempo.dateTime=m.fecha;
    const afiliacion=(sale||!confirmado(m)?m.origen:m.destino)||m.destino;
    fila.append(kit(afiliacion,{...p,dorsal:afiliacion===m.origen?m.dorsalOrigen:null},40));
    const texto = crear(fila,'div',null,'ta-texto');
    crear(texto,'h3',p.nombre);
    crear(texto,'small',p.rol);
    const ruta = crear(fila,'div',null,'ta-nombres');
    if (m.origen) {
      equipo(ruta,m.origen,'ta-club');
      if (m.destino) crear(ruta,'strong',m.estado==='seguimiento'?'·':'→');
    }
    if (m.destino) equipo(ruta,m.destino,'ta-club');
    const nota=crear(fila,'p',m.detalle);
    fuentes(nota,m);
    if (!tipo) crear(fila,'b',m.etiqueta,'ta-estado');
  }
  function noticias(lista) {
    if (vista==='Lista') {
      const feed=crear(panel,'div',null,'ta-lista');
      let anterior;
      for (const m of lista) {
        if (anterior!==dia(m)) {
          anterior=dia(m);
          crear(feed,'h2',anterior);
        }
        noticia(feed,m);
      }
      return;
    }
    const grid=crear(panel,'div',null,'ta-cols');
    for (const [tipo,label,icono] of [['entra','Llegaron','↘'],['trata','En negociación','⇄'],['sale','Se fueron','↗']]) {
      const items=lista.filter(m=>tipo==='trata'?m.estado==='negociación':
        confirmado(m)&&(tipo==='entra'?m.destino:m.origen)&&(!club||club===(tipo==='entra'?m.destino:m.origen)));
      const col=crear(grid,'div',null,'ta-col '+tipo);
      const titulo=crear(col,'h2');
      crear(titulo,'span',icono);
      crear(titulo,'strong',label);
      crear(titulo,'span',String(items.length));
      for (const m of items) noticia(col,m,tipo);
      if (!items.length) crear(col,'p','Sin movimientos por ahora.');
    }
  }
  function mercado(lista) {
    if (!lista.length) return;
    const estilo=m=>!m.destino?'sale':confirmado(m)?'entra':'trata';
    const tape=crear(panel,'div',null,'ta-tape');
    tape.setAttribute('aria-hidden','true');
    const cinta=crear(tape,'div');
    for (let copia=0;copia<2;copia++) {
      const bloque=crear(cinta,'div');
      for (const m of lista) {
        const item=crear(bloque,'span',null,estilo(m));
        crear(item,'b',!m.destino?'▼':confirmado(m)?'▲':'◆');
        crear(item,'strong',datos.personas[m.persona].nombre);
        crear(item,'span',m.destino?'→ '+equipos.get(m.destino):'Sale de '+equipos.get(m.origen));
      }
    }
    const bolsa=crear(panel,'div',null,'ta-bolsa');
    const cab=crear(bolsa,'div',null,'ta-fila ta-cab');
    for (const h of ['Protagonista','Origen','Recorrido','Destino','Estado']) crear(cab,'span',h);
    // Destacar los movimientos firmados sin alterar el orden de la lista de noticias.
    [...lista].sort((a,b)=>Number(confirmado(b))-Number(confirmado(a))).forEach((m,i)=>{
      const p=datos.personas[m.persona];
      const fila=crear(bolsa,'article',null,'ta-fila '+estilo(m));
      fila.style.setProperty('--adelanto',(-i*1.37)+'s');
      const ficha=crear(fila,'div',null,'ta-texto');
      crear(ficha,'h3',p.nombre);
      crear(ficha,'small',p.rol+' · '+fecha(m,{day:'2-digit',month:'2-digit'}));
      fuentes(ficha,m);
      equipo(fila,m.origen,'ta-origen');
      const pista=crear(fila,'div',null,'ta-pista');
      pista.setAttribute('aria-hidden','true');
      crear(pista,'div',null,'ta-linea');
      const pieza=crear(pista,'div',null,'ta-pieza');
      pieza.append(kit(m.origen||m.destino,{...p,dorsal:m.dorsalOrigen},42));
      if (confirmado(m)&&m.origen&&m.destino) pieza.append(kit(m.destino,p,42));
      equipo(fila,m.destino,'ta-destino');
      crear(fila,'b',m.etiqueta,'ta-estado');
    });
  }
  function pintar() {
    const animada=location.hash==='#mercado';
    panel.replaceChildren();
    panel.classList.toggle('pausa',pausa);
    const lista=datos.movimientos.filter(m=>
      (['confirmado','negociación'].includes(m.estado)||(!animada&&vista==='Lista'&&m.estado==='seguimiento'))
      && (!club||m.destino===club||m.origen===club||m.relacionados?.includes(club)));
    const cab=crear(panel,'div',null,'ta-barra');
    const tit=crear(cab,'div');
    crear(tit,'small','RELEVAMIENTO · '+datos.corte.split('-').reverse().join('/'));
    crear(tit,'h1',animada?'Mercado de pases':'Últimas noticias');
    const opciones=crear(cab,'div',null,'ta-opciones');
    filtro(opciones);
    const modos=crear(opciones,'div',null,'ta-modos');
    if (animada) {
      const control=boton(modos,pausa?'▶ Reproducir':'Ⅱ Pausar',()=>{
        pausa=!pausa;
        panel.classList.toggle('pausa',pausa);
        control.textContent=pausa?'▶ Reproducir':'Ⅱ Pausar';
      });
      const totales=crear(panel,'div',null,'ta-totales');
      const cantidad=lista.filter(confirmado).length;
      for (const [n,t,c] of [[lista.length,'Movimientos',''],[cantidad,'Confirmados','entra'],[lista.length-cantidad,'En negociación','trata']]) {
        const dato=crear(totales,'div',null,c);
        crear(dato,'strong',String(n).padStart(2,'0'));
        crear(dato,'span',t);
      }
    } else {
      for (const v of ['Lista','Columnas']) boton(modos,v,()=>{vista=v;pintar();},vista===v);
    }
    if (!animada && vista==='Columnas') crear(panel,'p','Las aclaraciones y los sondeos se ven en Lista.','ta-aviso');
    if (!lista.length && (animada||vista==='Lista')) crear(panel,'p',animada?'Sin pases confirmados ni negociaciones en este corte. Revisá la lista de Noticias.':'Sin novedades para este club en este corte.');
    if (animada) mercado(lista);
    else noticias(lista);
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
        carga ||= Promise.all(['equipos','mercado'].map(async nombre=>{
          const r=await fetch('data/'+nombre+'.json');
          if (!r.ok) throw Error(nombre);
          return r.json();
        }));
        const [clubs,base] = await carga;
        equipos = new Map(clubs.map(c=>[c.slug,c.nombre]));
        for (const [id,[nombre]] of Object.entries(base.externos)) equipos.set(id,nombre);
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
