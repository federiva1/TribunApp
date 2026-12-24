// Orden estable para separar clubes con muchos pases y repartir los cruces.
// Las posiciones son visuales. Los vínculos provienen solo del mercado.
const ronda = [
  'estudiantes','velezsarsfield','racingclub','atleticotucuman','independiente',
  'newellsoldboys','union','bocajuniors','lanus','defensayjusticia',
  'godoycruz','argentinosjuniors','huracan','rosariocentral','gimnasialp',
  'tigre','centralcordobadesantiago','deportivomadryn','gimnasiamendoza','riverplate',
  'deportivoriestra','barracascentral','belgrano','instituto','independienterivadavia',
  'sanlorenzo','sarmiento','talleres','clubatleticoplatense','banfield'
];
// Puntos de referencia en un plano de 1000 × 580 antes de ajustar la red.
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

function circular(fondo, nodos, w, h) {
  // Mismo espacio para todos los escudos, también cuando el celular alarga el anillo.
  const orden = [...nodos.values()].sort((a,b)=>ronda.indexOf(a.id)-ronda.indexOf(b.id));
  const radio = Math.min(26,(w+h)*Math.PI*.177/orden.length);
  const rx = w/2-radio-12, ry = h/2-radio-12;
  for (const k of [.34,.67,.96,1.05]) {
    svg(fondo,'ellipse',{cx:w/2,cy:h/2,rx:rx*k,ry:ry*k,class:'mp-orbita'});
  }
  const puntos = [];
  let largo = 0;
  for (let i=0; i<=720; i++) {
    const t = i*Math.PI/360;
    const x = w/2+rx*Math.sin(t), y = h/2-ry*Math.cos(t);
    if (i) largo += Math.hypot(x-puntos[i-1].x,y-puntos[i-1].y);
    puntos.push({x,y,largo});
  }
  orden.forEach((n,i)=>{
    const p = puntos.find(p=>p.largo>=i*largo/orden.length);
    n.baseX = p.x; n.baseY = p.y;
  });
  return radio;
}

// Resolver la red al entrar o cambiar de tamaño. Las noticias repetidas
// comparten un resorte. Filtrar después no cambia la posición de los clubes.
function distribuir(nodos, pares, w, h) {
  const lista = [...nodos.values()];
  const paso = Math.sqrt(w*h/lista.length);
  const radio = Math.min(26,paso*.235);
  const margen = 1.53*radio;
  const resortes = [...pares.values()].map(([m])=>[nodos.get(m.origen),nodos.get(m.destino)]);
  for (const n of lista) {
    const [u,v] = posiciones[n.id] || [500+390*Math.cos(n.i),290+220*Math.sin(n.i)];
    n.baseX = n.u = w*u/1000;
    n.baseY = n.v = h*v/580;
    n.grado = 0;
  }
  for (const [a,b] of resortes) { a.grado++; b.grado++; }
  function separar(a,b,distancia,rigidez,soloRepeler) {
    const dx=a.baseX-b.baseX, dy=a.baseY-b.baseY;
    const d=Math.hypot(dx,dy)||.01;
    if (soloRepeler && d>=distancia) return;
    const fuerza=(distancia-d)*rigidez/d;
    a.dx+=fuerza*dx; a.dy+=fuerza*dy;
    b.dx-=fuerza*dx; b.dy-=fuerza*dy;
  }
  for (let i=0; i<96; i++) {
    const limite=paso*.18*(1-i/96);
    for (const a of lista) {
      a.dx=(a.u-a.baseX)*0.24;
      a.dy=(a.v-a.baseY)*0.24;
    }
    for (let j=0; j<lista.length; j++) {
      for (let k=j+1; k<lista.length; k++) {
        separar(lista[j],lista[k],paso*1.24,.085,true);
        separar(lista[j],lista[k],paso*.85,.28,true);
      }
    }
    for (const [a,b] of resortes) separar(a,b,paso*1.12,0.15,false);
    for (const a of lista) {
      const k=Math.min(1,limite/(Math.hypot(a.dx,a.dy)||1));
      a.baseX=Math.max(margen,Math.min(w-margen,a.baseX+a.dx*k));
      a.baseY=Math.max(margen,Math.min(h-margen,a.baseY+a.dy*k));
    }
  }
  return radio;
}

export function iniciarMapa(raiz, {clubes, movimientos, nombre, corto, persona, el, tarjeta, enlaceClub, estados}) {
  const conexiones = movimientos.filter(m => !m.descartado && m.origen !== m.destino
    && clubes.includes(m.origen) && clubes.includes(m.destino));
  const barra = el(raiz,'div','mp-barra');
  const modos = el(barra,'div','mp-modos');
  modos.setAttribute('role','group');
  modos.setAttribute('aria-label','Distribución de los clubes');
  const filtros = el(barra,'div','mp-filtros');
  const cuerpo = el(raiz,'div','mp-cuerpo');
  const campo = el(cuerpo,'div','mp-campo');
  const grafico = el(campo,'div','mp-plano');
  const plano = svg(grafico,'svg',{role:'group','aria-label':'Pases entre clubes de Primera'});
  const defs = svg(plano,'defs');
  const mundo = svg(plano,'g');
  const fondo = svg(mundo,'g',{class:'mp-fondo'});
  const controles = el(campo,'div','mp-controles');
  const leyenda = el(controles,'div','mp-leyenda');
  el(leyenda,'span','mp-alta','Llega');
  el(leyenda,'span','mp-baja','Se va');
  el(leyenda,'span','mp-carpetas','En carpeta');
  const detalle = el(cuerpo,'aside','mp-detalle');
  detalle.setAttribute('aria-live','polite');
  let enRed = location.hash !== '#mapa-circular';
  let club = '', filtro = '';
  let ancho, alto, radio, escala = 1, x = 0, y = 0;
  let tiempo = 0, cuadro, anterior = 0;
  let pausa = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dedos = new Map();
  let gesto;
  const layouts = ['Red','Circular'].map((txt,i)=>{
    const b = boton(modos,txt,txt,()=>{
      enRed = i === 0;
      history.replaceState(null,'',location.pathname+location.search+(enRed?'#mapa':'#mapa-circular'));
      medir();
    });
    const ico = svg(b,'svg',{viewBox:'0 0 24 24',width:18,height:18,'aria-hidden':true});
    if (!i) svg(ico,'path',{d:'M7 12a2.5 2.5 0 1 0 -5 0a2.5 2.5 0 1 0 5 0 M21 5a2.5 2.5 0 1 0 -5 0a2.5 2.5 0 1 0 5 0 M21 19a2.5 2.5 0 1 0 -5 0a2.5 2.5 0 1 0 5 0 M7 11L16 6 M7 13L16 18'});
    else svg(ico,'circle',{cx:12,cy:12,r:9,'stroke-dasharray':'1 4.14','stroke-width':2.8});
    return b;
  });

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
      elegir(club,null);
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
  const aristas = conexiones.map((m,i) => {
    const par = [m.origen,m.destino].sort().join('/');
    if (!pares.has(par)) pares.set(par,[]);
    const grupo = pares.get(par);
    const g = svg(mundo,'g',{class:'mp-pase ' + estados[m.estado].cls});
    const separador = m.estado==='seguimiento' ? ' · ' : ' → ';
    interactivo(g, persona(m).nombre + ' · ' + corto(m.origen) + separador + corto(m.destino),
      () => elegir('',m));
    let gradiente;
    if (m.estado==='confirmado') {
      gradiente = svg(defs,'linearGradient',{id:'mp-color-'+i,gradientUnits:'userSpaceOnUse'});
      svg(gradiente,'stop',{offset:'.42',class:'mp-baja'});
      svg(gradiente,'stop',{offset:'.58',class:'mp-alta'});
      g.style.setProperty('--trayecto','url("'+location.href.split('#')[0]+'#'+gradiente.id+'")');
    }
    const zona = svg(g,'path',{class:'mp-zona'});
    const luz = svg(g,'path',{class:'mp-luz'});
    const linea = svg(g,'path',{class:'mp-linea'});
    const flecha = svg(g,'path',{class:'mp-flecha',d:m.estado==='seguimiento'
      ? 'M0 -3 L3 0 L0 3 L-3 0 Z' : 'M-5 -5 L5 0 L-5 5 L-3 0 Z'});
    grupo.push(m);
    return {m,g,zona,luz,linea,flecha,grupo,gradiente};
  });
  const nodos = new Map(clubes.map((id,i) => {
    const g = svg(mundo,'g',{class:'mp-club','data-club':id});
    interactivo(g,nombre(id),()=>elegir(club === id ? '' : id,null));
    const aro = svg(g,'circle');
    const img = svg(g,'image',{href:'/escudos/'+id+'.png'});
    g.onpointerenter = e => { if (e.pointerType==='mouse') destacar(id); };
    g.onpointerleave = () => destacar('');
    g.onfocus = () => { if (g.matches(':focus-visible')) destacar(id); };
    g.onblur = () => destacar('');
    return [id,{id,i,g,aro,img}];
  }));
  const etiqueta = el(grafico,'div','mp-etiqueta');
  etiqueta.hidden = true;
  function destacar(id) {
    const n = nodos.get(id);
    etiqueta.hidden = !n || dedos.size>0;
    if (!etiqueta.hidden) {
      etiqueta.textContent = corto(id);
      etiqueta.style.left = Math.max(70,Math.min(ancho-70,x+n.x*escala))+'px';
      const py = y+n.y*escala, dy = radio*escala*1.22+20;
      etiqueta.style.top = (py>dy+15?py-dy:py+dy)+'px';
    }
    for (const a of aristas) a.g.classList.toggle('mp-suave',!!id && id!==a.m.origen && id!==a.m.destino);
  }

  function elegir(c,m) {
    club = c;
    destacar('');
    const vecinos = new Set([club]);
    const visibles = [];
    botones.forEach((b,i)=>b.setAttribute('aria-pressed',filtro === opciones[i][0]));
    for (const a of aristas) {
      const p = a.m;
      a.g.classList.remove('mp-resalta');
      a.g.classList.toggle('mp-llega',p.estado==='confirmado' && p.destino===c);
      a.g.classList.toggle('mp-sale',p.estado==='confirmado' && p.origen===c);
      const oculto = filtro && p.estado !== filtro;
      const activo = !oculto && (m ? p === m : !c || p.origen === c || p.destino === c);
      a.g.style.display = oculto ? 'none' : '';
      a.g.classList.toggle('mp-atenuado',!activo);
      a.g.classList.toggle('mp-elegido',!!(m || c) && activo);
      if (activo) {
        vecinos.add(p.origen); vecinos.add(p.destino);
        visibles.push(a);
      }
    }
    for (const n of nodos.values()) {
      n.g.classList.toggle('mp-atenuado',!!(c || m || filtro) && !vecinos.has(n.id));
      n.g.classList.toggle('mp-elegido',c === n.id || (!!m && vecinos.has(n.id)));
      n.g.setAttribute('aria-pressed',c === n.id);
    }
    detalle.replaceChildren();
    const fila = el(detalle,'div','mp-cab');
    if (c) {
      const img = el(fila,'img');
      img.src = '/escudos/'+c+'.png'; img.alt='';
    }
    el(fila,'h2','',m ? 'Movimiento' : c ? corto(c) : 'Últimos movimientos');
    if (c || m) boton(fila,'×','Cerrar detalle',()=>elegir('',null));
    else el(fila,'b','',visibles.length);
    if (c) el(detalle,'a','mp-ver','Ver mercado de '+corto(c)+' ↗').href = enlaceClub(c);
    if (m) {
      tarjeta(detalle,m,{fecha:true});
      const links = el(detalle,'div','mp-enlaces');
      for (const id of [m.origen,m.destino]) boton(links,corto(id),'Conexiones de '+nombre(id),()=>elegir(id,null));
    } else {
      if (!visibles.length) el(detalle,'p','mk-vacio',filtro ? 'Sin movimientos con este filtro.' : 'Sin movimientos entre clubes de Primera.');
      const lista = el(detalle,'div','mp-lista');
      for (const {m:p,g} of visibles) {
        const b = boton(lista,'',persona(p).nombre+' · '+estados[p.estado].txt,()=>elegir('',p));
        b.className = 'mp-item '+estados[p.estado].cls;
        const par = el(b,'span','mp-par');
        for (const id of [p.origen,p.destino]) {
          const img = el(par,'img');
          img.src = '/escudos/'+id+'.png'; img.alt='';
        }
        const texto = el(b,'span','mp-texto');
        const confirmado = p.estado==='confirmado';
        const estado = c && confirmado ? (c===p.destino?'Llegó':'Se fue') : estados[p.estado].txt;
        el(texto,'small',c===p.origen && confirmado?'mp-baja':'',estado);
        el(texto,'strong','',persona(p).nombre);
        el(texto,'span','',corto(p.origen)+(p.estado==='seguimiento'?' · ':' → ')+corto(p.destino));
        el(b,'span','mp-ir','›');
        b.onpointerenter = () => g.classList.add('mp-resalta');
        b.onpointerleave = () => g.classList.remove('mp-resalta');
      }
    }
    if (m && detalle.getBoundingClientRect().top >= campo.getBoundingClientRect().bottom-1) {
      detalle.scrollIntoView({block:'nearest',behavior:pausa?'instant':'smooth'});
    }
  }

  function encuadrar() {
    escala = 1; x = y = 0;
    for (const n of nodos.values()) n.fijo = null;
    for (const a of aristas) a.curva = curvatura(a);
    destacar('');
    dibujar();
  }
  function medir() {
    ancho = plano.clientWidth; alto = plano.clientHeight;
    if (!ancho || !alto) return;
    fondo.replaceChildren();
    layouts.forEach((b,i)=>b.setAttribute('aria-pressed',enRed===(i===0)));
    radio = enRed ? distribuir(nodos,pares,ancho,alto) : circular(fondo,nodos,ancho,alto);
    for (const n of nodos.values()) {
      const r = enRed ? radio*(.84+Math.min(n.grado,6)*.062) : radio;
      n.aro.setAttribute('r',r);
      for (const k of ['x','y']) n.img.setAttribute(k,-r*.79);
      for (const k of ['width','height']) n.img.setAttribute(k,r*1.58);
    }
    encuadrar();
  }
  // Desviar las líneas de la red para que no crucen otros escudos.
  function curvatura(a) {
    const {m,grupo} = a;
    const p = nodos.get(m.origen), q = nodos.get(m.destino);
    const sentido = m.origen<m.destino?1:-1;
    const base = (grupo.indexOf(m)-(grupo.length-1)/2)*radio*2.4*sentido;
    const dx=q.baseX-p.baseX, dy=q.baseY-p.baseY, d=Math.hypot(dx,dy)||1;
    if (!enRed) {
      // Curvar la cuerda hacia el centro deja libres los escudos del borde.
      const centro = ((alto/2-p.baseY)*dx-(ancho/2-p.baseX)*dy)/d;
      return base+.58*centro;
    }
    let mejor = Infinity, curva = base;
    for (let i=-6; i<=6; i++) {
      const k = base + i*radio*1.45;
      if (base && (base*k<0 || Math.abs(k)<Math.abs(base))) continue;
      const mx=(p.baseX+q.baseX-k*dy/d)/2, my=(p.baseY+q.baseY+k*dx/d)/2;
      if (Math.min(mx,ancho-mx,my,alto-my)<10) continue;
      let costo = Math.abs(i)*.14;
      for (const n of nodos.values()) {
        if (n===p || n===q) continue;
        const u=n.baseX-p.baseX, v=n.baseY-p.baseY;
        const t=(u*dx+v*dy)/(d*d);
        if (t<=0 || t>=1) continue;
        const distancia = Math.abs((v*dx-u*dy)/d-2*t*(1-t)*k);
        costo += Math.max(0,1.55-distancia/radio);
      }
      if (costo<mejor) { mejor=costo; curva=k; }
    }
    return curva;
  }
  function dibujar() {
    mundo.setAttribute('transform','translate('+x+' '+y+') scale('+escala+')');
    for (const n of nodos.values()) {
      const fase = tiempo*.00054+n.i*2.4;
      n.x = n.fijo?.x ?? n.baseX + radio*.074*Math.sin(fase);
      n.y = n.fijo?.y ?? n.baseY + radio*.074*Math.cos(fase*1.3);
      n.g.setAttribute('transform','translate('+n.x+' '+n.y+')');
    }
    for (const a of aristas) {
      if (a.g.style.display === 'none') continue;
      const {m,gradiente} = a;
      const p = nodos.get(m.origen), q = nodos.get(m.destino);
      const dx = q.x-p.x, dy = q.y-p.y, d = Math.hypot(dx,dy) || 1;
      // Los pases de ida y vuelta se separan aun si unen los mismos escudos.
      const arco = a.curva;
      if (gradiente) {
        gradiente.setAttribute('x1',p.x); gradiente.setAttribute('y1',p.y);
        gradiente.setAttribute('x2',q.x); gradiente.setAttribute('y2',q.y);
      }
      const cx = (p.x+q.x)/2-arco*dy/d, cy = (p.y+q.y)/2+arco*dx/d;
      const ruta = 'M'+p.x+' '+p.y+' Q'+cx+' '+cy+' '+q.x+' '+q.y;
      a.linea.setAttribute('d',ruta);
      a.luz.setAttribute('d',ruta);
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
    destacar('');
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
