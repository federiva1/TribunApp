// Posiciones de partida en un plano de 1000 × 580. En vertical se intercambian
// los ejes. Las conexiones y los contadores siempre salen del mercado vigente.
const posiciones = {
  argentinosjuniors:[339,199], atleticotucuman:[611,239], banfield:[796,139],
  barracascentral:[243,295], belgrano:[843,281], bocajuniors:[490,325],
  centralcordobadesantiago:[513,138], clubatleticoplatense:[806,492],
  defensayjusticia:[703,444], deportivomadryn:[936,62], deportivoriestra:[629,517],
  estudiantes:[332,366], gimnasialp:[597,371], gimnasiamendoza:[943,382],
  godoycruz:[529,505], huracan:[111,509], independiente:[158,196],
  independienterivadavia:[333,522], instituto:[72,92], lanus:[932,513],
  newellsoldboys:[377,53], racingclub:[738,339], riverplate:[211,441],
  rosariocentral:[214,57], sanlorenzo:[158,294], sarmiento:[646,65],
  talleres:[431,442], tigre:[72,379], union:[943,193], velezsarsfield:[711,224]
};

function svg(padre, tag, atributos = {}) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k,v] of Object.entries(atributos)) n.setAttribute(k, v);
  padre.append(n);
  return n;
}

export function iniciarMapa(raiz, {clubes, movimientos, nombre, corto, persona, el, tarjeta, enlaceClub, estados}) {
  const conexiones = movimientos.filter(m => !m.descartado && m.origen !== m.destino
    && clubes.includes(m.origen) && clubes.includes(m.destino));
  const barra = el(raiz, 'div', 'mp-barra');
  const filtros = el(barra, 'div', 'mp-filtros');
  const grafico = el(raiz, 'div', 'mp-plano');
  const plano = svg(grafico, 'svg', {role:'group', 'aria-label':'Pases entre clubes de Primera'});
  const mundo = svg(plano, 'g');
  const controles = el(raiz, 'div', 'mp-controles');
  const ayuda = el(controles, 'span', 'mp-ayuda', 'Tocá un escudo o una flecha');
  const detalle = el(raiz, 'div', 'mp-detalle');
  detalle.setAttribute('aria-live','polite');
  let club = '', pase = null, filtro = '';
  let ancho, alto, radio, escala = 1, x = 0, y = 0;
  let tiempo = 0, cuadro, anterior = 0;
  let pausa = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dedos = new Map();
  let gesto;

  function boton(padre, texto, titulo, accion) {
    const b = el(padre,'button','',texto);
    b.type = 'button';
    b.title = titulo;
    b.setAttribute('aria-label', titulo);
    b.onclick = accion;
    return b;
  }
  const opciones = [['','Todos'],['confirmado','Confirmados'],['negociación','Negociaciones'],['seguimiento','Seguimientos']];
  const botones = opciones.map(([k,txt]) => {
    const n = conexiones.filter(m => !k || m.estado === k).length;
    const b = boton(filtros, '', txt + ' · ' + n, () => {
      filtro = filtro === k ? '' : k;
      elegir('',null);
    });
    if (k) b.className = estados[k].cls;
    el(b,'span','',txt);
    el(b,'b','',n);
    return b;
  });

  function interactivo(g, texto, accion) {
    g.setAttribute('role','button');
    g.setAttribute('tabindex','0');
    g.setAttribute('aria-label',texto);
    svg(g,'title').textContent = texto;
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); accion(); }
    });
    g.addEventListener('click', e => { if (!e.detail || !gesto?.movido) accion(); });
  }

  const pares = new Map();
  const aristas = conexiones.map(m => {
    const par = [m.origen,m.destino].sort().join('/');
    if (!pares.has(par)) pares.set(par,[]);
    const grupo = pares.get(par);
    const g = svg(mundo,'g',{class:'mp-pase ' + estados[m.estado].cls});
    interactivo(g, persona(m).nombre + ' · ' + corto(m.origen) + ' → ' + corto(m.destino),
      () => elegir('',m));
    const zona = svg(g,'path',{class:'mp-zona'});
    const linea = svg(g,'path',{class:'mp-linea'});
    const flecha = svg(g,'path',{class:'mp-flecha',d:m.estado==='seguimiento'
      ? 'M0 -4 L4 0 L0 4 L-4 0 Z' : 'M-5 -5 L5 0 L-5 5 L-3 0 Z'});
    grupo.push(m);
    return {m,g,zona,linea,flecha,grupo};
  });
  const nodos = new Map(clubes.map((id,i) => {
    const g = svg(mundo,'g',{class:'mp-club','data-club':id});
    interactivo(g,nombre(id),()=>elegir(club === id ? '' : id,null));
    const aro = svg(g,'circle');
    const img = svg(g,'image',{href:'/escudos/'+id+'.png'});
    const etiqueta = svg(g,'text',{'text-anchor':'middle'});
    const [u,v] = posiciones[id] || [500+390*Math.cos(i),290+220*Math.sin(i)];
    return [id,{id,i,g,aro,img,etiqueta,u,v}];
  }));

  function elegir(c,m) {
    club = c;
    pase = m;
    const vecinos = new Set([club]);
    const visibles = [];
    botones.forEach((b,i)=>b.setAttribute('aria-pressed',filtro === opciones[i][0]));
    for (const a of aristas) {
      const p = a.m;
      const oculto = filtro && p.estado !== filtro;
      const activo = !oculto && (m ? p === m : !c || p.origen === c || p.destino === c);
      a.g.style.display = oculto ? 'none' : '';
      a.g.classList.toggle('mp-atenuado',!activo);
      a.g.classList.toggle('mp-elegido',!!(m || c) && activo);
      if (activo) {
        vecinos.add(p.origen); vecinos.add(p.destino);
        visibles.push(p);
      }
    }
    for (const n of nodos.values()) {
      n.g.classList.toggle('mp-atenuado',!!(c || m || filtro) && !vecinos.has(n.id));
      n.g.classList.toggle('mp-elegido',c === n.id || (!!m && vecinos.has(n.id)));
      n.g.setAttribute('aria-pressed',c === n.id);
    }
    detalle.replaceChildren();
    ayuda.textContent = 'Tocá un escudo o una conexión';
    if (!c && !m) return;
    const fila = el(detalle,'div','mp-cab');
    const separador = m?.estado === 'seguimiento' ? ' · ' : ' → ';
    el(fila,'h2','',c ? nombre(c) : corto(m.origen) + separador + corto(m.destino));
    if (c) el(fila,'a','','Ver mercado ↗').href = enlaceClub(c);
    boton(fila,'×','Cerrar detalle',()=>elegir('',null));
    if (!visibles.length) el(detalle,'p','mk-vacio',filtro ? 'Sin pases con este filtro.' : 'Sin movimientos entre clubes de Primera.');
    const lista = el(detalle,'div','mp-lista');
    for (const p of visibles) tarjeta(lista,p,{fecha:true,club:c});
    const bajar = () => detalle.scrollIntoView({block:'start',behavior:pausa?'instant':'smooth'});
    ayuda.replaceChildren();
    boton(ayuda,(c ? corto(c)+' · '+visibles.length : persona(m).nombre)+' ↓','Ver detalle',bajar);
    // Al elegir un club se sigue viendo la red. Una conexión abre su noticia.
    if (m) detalle.scrollIntoView({block:'nearest',behavior:pausa?'instant':'smooth'});
  }

  function encuadrar() {
    escala = 1; x = y = 0;
    for (const n of nodos.values()) n.fijo = null;
    dibujar();
  }
  function medir() {
    ancho = plano.clientWidth; alto = plano.clientHeight;
    const vertical = alto > ancho;
    radio = Math.min(25,Math.max(14,Math.min(ancho,alto)*.042));
    for (const n of nodos.values()) {
      n.baseX = ancho * (vertical ? n.v/580 : n.u/1000);
      n.baseY = alto * (vertical ? n.u/1000 : n.v/580);
      n.aro.setAttribute('r',radio);
      for (const k of ['x','y']) n.img.setAttribute(k,-radio*.74);
      for (const k of ['width','height']) n.img.setAttribute(k,radio*1.48);
      n.etiqueta.textContent = corto(n.id);
      n.etiqueta.setAttribute('y',radio+14);
    }
    encuadrar();
  }
  function dibujar() {
    mundo.setAttribute('transform','translate('+x+' '+y+') scale('+escala+')');
    for (const n of nodos.values()) {
      const fase = tiempo*.00054+n.i*2.4;
      n.x = n.fijo?.x ?? n.baseX + radio*.17*Math.sin(fase);
      n.y = n.fijo?.y ?? n.baseY + radio*.17*Math.cos(fase*1.3);
      n.g.setAttribute('transform','translate('+n.x+' '+n.y+')');
    }
    for (const a of aristas) {
      if (a.g.style.display === 'none') continue;
      const {m,grupo} = a;
      const p = nodos.get(m.origen), q = nodos.get(m.destino);
      const dx = q.x-p.x, dy = q.y-p.y, d = Math.hypot(dx,dy) || 1;
      // Los pases de ida y vuelta se separan aun si unen los mismos escudos.
      const arco = (grupo.indexOf(m)-(grupo.length-1)/2)*radio*2.2*(m.origen<m.destino?1:-1);
      const cx = (p.x+q.x)/2-arco*dy/d, cy = (p.y+q.y)/2+arco*dx/d;
      const ruta = 'M'+p.x+' '+p.y+' Q'+cx+' '+cy+' '+q.x+' '+q.y;
      a.linea.setAttribute('d',ruta);
      a.zona.setAttribute('d',ruta);
      a.flecha.setAttribute('transform','translate('+((p.x+2*cx+q.x)/4)+' '+((p.y+2*cy+q.y)/4)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')');
    }
  }
  function animar(t) {
    if (pausa) return;
    if (t-anterior >= 33) {
      tiempo += Math.min(50,t-anterior);
      anterior = t;
      if (!dedos.size && !plano.querySelector('g[role=button]:hover')) dibujar();
    }
    cuadro = requestAnimationFrame(animar);
  }
  function zoom(factor,cx=ancho/2,cy=alto/2) {
    const nueva = Math.min(3.5,Math.max(1,escala*factor));
    x = cx-(cx-x)*nueva/escala;
    y = cy-(cy-y)*nueva/escala;
    escala = nueva;
    limitar();
  }
  function limitar() {
    x = Math.max(ancho*(1-escala),Math.min(0,x));
    y = Math.max(alto*(1-escala),Math.min(0,y));
    dibujar();
  }
  function punto(e) {
    const r = plano.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  }
  plano.onwheel = e => {
    if (escala === 1 && e.deltaY > 0 && !e.ctrlKey) return;
    e.preventDefault();
    const p = punto(e);
    zoom(Math.exp(-e.deltaY*.0015),p.x,p.y);
  };
  const distancia = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  plano.onpointerdown = e => {
    if (e.button !== 0) return;
    const inicio = punto(e);
    dedos.set(e.pointerId,inicio);
    const target = e.target.closest('g[role=button]') || plano;
    target.setPointerCapture(e.pointerId);
    const n = nodos.get(target.dataset.club);
    gesto = {inicio,n,target,ox:n?.x,oy:n?.y,x,y,movido:dedos.size>1,scroll:window.scrollY};
  };
  plano.onpointermove = e => {
    if (!dedos.has(e.pointerId)) return;
    const p = punto(e);
    const antes = [...dedos.values()];
    dedos.set(e.pointerId,p);
    if (dedos.size === 2) {
      const [a,b] = dedos.values();
      zoom(distancia(a,b)/(distancia(...antes)||1),(a.x+b.x)/2,(a.y+b.y)/2);
      return;
    }
    if (!gesto.movido && distancia(gesto.inicio,p)<5) return;
    gesto.movido = true;
    const dx = p.x-gesto.inicio.x, dy = p.y-gesto.inicio.y;
    if (gesto.n) {
      gesto.n.fijo = {
        x:Math.max(radio,Math.min(ancho-radio,gesto.ox+dx/escala)),
        y:Math.max(radio,Math.min(alto-radio,gesto.oy+dy/escala))
      };
      dibujar();
    } else if (e.pointerType === 'touch' && escala === 1) {
      window.scrollTo(0,gesto.scroll-dy);
    } else {
      x = gesto.x+dx; y = gesto.y+dy; limitar();
    }
  };
  plano.onpointercancel = plano.onpointerup = e => {
    if (!dedos.delete(e.pointerId)) return;
    if (dedos.size) {
      Object.assign(gesto,{n:null,inicio:dedos.values().next().value,x,y,movido:true});
    } else if (!gesto.movido && gesto.target === plano) elegir('',null);
  };

  const pausaBtn = boton(controles,'','',()=>{
    pausa = !pausa;
    actualizarPausa();
  });
  function actualizarPausa() {
    pausaBtn.textContent = pausa ? '▶' : 'Ⅱ';
    pausaBtn.title = pausa ? 'Reanudar movimiento' : 'Pausar movimiento';
    pausaBtn.setAttribute('aria-label',pausaBtn.title);
    cancelAnimationFrame(cuadro);
    if (!pausa) cuadro = requestAnimationFrame(animar);
  }
  boton(controles,'−','Alejar',()=>zoom(1/1.35));
  boton(controles,'+','Acercar',()=>zoom(1.35));
  boton(controles,'⛶','Restablecer vista',()=>{filtro=''; encuadrar(); elegir('',null);});
  const observer = new ResizeObserver(medir);
  observer.observe(plano);
  medir(); elegir('',null); actualizarPausa();
  return () => { observer.disconnect(); cancelAnimationFrame(cuadro); };
}
