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
// La actividad determina el anillo. Este orden solo desempata y asigna
// ángulos dentro de cada anillo para reducir cruces entre clubes cercanos.
const ordenAngular = [
  'argentinosjuniors','centralcordobadesantiago','belgrano','bocajuniors','estudiantes',
  'sanlorenzo','independiente','gimnasiamendoza','defensayjusticia','racingclub',
  'gimnasialp','riverplate','tigre','instituto','lanus',
  'barracascentral','newellsoldboys','sarmiento','banfield','union',
  'deportivoriestra','clubatleticoplatense','atleticotucuman','godoycruz','talleres',
  'independienterivadavia','huracan','deportivomadryn','rosariocentral','velezsarsfield'
];

// Contar la operación actual, sin incluir compras o regresos después de una cesión.
function esPrestamo(m) {
  return /^(?:(?:posible |extensión de |renovación de )?(?:préstamo|cesión)|cesión renovada)$/i.test(m.etiqueta)
    || (m.etiqueta==='Posible renovación' && /extender .*el préstamo/i.test(m.detalle));
}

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

// Las noticias repetidas cuentan por separado, incluso entre los mismos clubes.
// Los filtros solo cambian las líneas. Se mantiene el orden del mercado completo.
function porActividad(fondo,nodos,w,h) {
  const indice = n=>ordenAngular.indexOf(n.id);
  const lista = [...nodos.values()].sort((a,b)=>b.total-a.total || indice(a)-indice(b));
  const radio = Math.min(27,Math.min(w,h)*.048);
  const rx = w/2-radio-8, ry = h/2-radio-8;
  const grupos = [lista.slice(0,5),lista.slice(5,14),lista.slice(14)];
  grupos.forEach((grupo,k)=>{
    if (!grupo.length) return;
    const mayor = grupo[0].total, menor = grupo.at(-1).total;
    const limite = [.325,.66,1][k];
    svg(fondo,'ellipse',{cx:w/2,cy:h/2,rx:rx*limite,ry:ry*limite,class:'mp-orbita'});
    grupo.sort((a,b)=>indice(a)-indice(b)).forEach((n,i)=>{
      const t = 2*Math.PI*(i+(k===1 ? .25 : 0))/grupo.length;
      const peso = (n.total-menor)/(mayor-menor || 1);
      const distancia = limite-peso*[.07,.095,.05][k];
      n.baseX = w/2+rx*distancia*Math.sin(t);
      n.baseY = h/2-ry*distancia*Math.cos(t);
    });
  });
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
  const guia = el(campo,'p','mp-guia');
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
  el(leyenda,'span','mp-prestamo','Préstamo');
  const restablecer = boton(controles,'Reordenar','Restablecer posiciones',()=>encuadrar());
  restablecer.hidden = true;
  const detalle = el(cuerpo,'aside','mp-detalle');
  detalle.setAttribute('aria-live','polite');
  let actividad = location.hash !== '#mapa-circular';
  let club = '', filtro = '';
  let ancho, alto, radio;
  let tiempo = 0, cuadro, anterior = 0;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let arrastre;
  let movido = false;
  const layouts = ['Actividad','Circular'].map((txt,i)=>{
    const b = boton(modos,txt,txt,()=>{
      actividad = i === 0;
      history.replaceState(null,'',location.pathname+location.search+(actividad?'#mapa':'#mapa-circular'));
      medir();
    });
    const ico = svg(b,'svg',{viewBox:'0 0 24 24',width:18,height:18,'aria-hidden':true});
    if (!i) svg(ico,'path',{d:'M4 19V13M12 19V5M20 19V9','stroke-width':3});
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
    g.addEventListener('click', e => { if (!e.detail || !movido) accion(); });
  }

  const pares = new Map();
  const aristas = conexiones.map((m,i) => {
    const par = [m.origen,m.destino].sort().join('/');
    if (!pares.has(par)) pares.set(par,[]);
    const grupo = pares.get(par);
    const g = svg(mundo,'g',{class:'mp-pase ' + estados[m.estado].cls});
    const prestamo = esPrestamo(m);
    g.classList.toggle('mp-prestamo',prestamo);
    const separador = m.estado==='seguimiento' ? ' · ' : ' → ';
    interactivo(g, persona(m).nombre + ' · ' + corto(m.origen) + separador + corto(m.destino),
      () => elegir('',m));
    let gradiente;
    if (m.estado==='confirmado' && !prestamo) {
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
    return {m,g,zona,luz,linea,flecha,grupo,gradiente,prestamo};
  });
  const nodos = new Map(clubes.map((id,i) => {
    const g = svg(mundo,'g',{class:'mp-club','data-club':id});
    const total = conexiones.filter(p=>p.origen===id || p.destino===id).length;
    interactivo(g,nombre(id)+' · '+total+(total===1?' movimiento':' movimientos'),()=>elegir(club === id ? '' : id,null));
    const aro = svg(g,'circle');
    const img = svg(g,'image',{href:'/escudos/'+id+'.png'});
    g.onpointerenter = e => { if (e.pointerType==='mouse') destacar(id); };
    g.onpointerleave = () => destacar('');
    g.onfocus = () => { if (g.matches(':focus-visible')) destacar(id); };
    g.onblur = () => destacar('');
    return [id,{id,i,g,aro,img,total}];
  }));
  const etiqueta = el(grafico,'div','mp-etiqueta');
  etiqueta.hidden = true;
  function destacar(id) {
    const n = nodos.get(id);
    etiqueta.hidden = !n || !!arrastre;
    if (!etiqueta.hidden) {
      etiqueta.textContent = corto(id)+' · '+n.total;
      etiqueta.style.left = Math.max(70,Math.min(ancho-70,n.x))+'px';
      const py = n.y, dy = n.r+20;
      etiqueta.style.top = (py>dy+15?py-dy:py+dy)+'px';
    }
    for (const a of aristas) a.g.classList.toggle('mp-suave',!!id && id!==a.m.origen && id!==a.m.destino);
  }

  function elegir(c,m) {
    const volver = m ? club : '';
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
    dibujar();
    detalle.replaceChildren();
    const fila = el(detalle,'div','mp-cab');
    if (c) {
      const img = el(fila,'img');
      img.src = '/escudos/'+c+'.png'; img.alt='';
    }
    el(fila,'h2','',m ? 'Movimiento' : c ? corto(c) : 'Últimos movimientos');
    if (!m) el(fila,'b','',visibles.length);
    if (c || m) boton(fila,'×','Cerrar detalle',()=>elegir(volver,null));
    if (c) el(detalle,'a','mp-ver','Ver mercado de '+corto(c)+' ↗').href = enlaceClub(c);
    if (m) {
      tarjeta(detalle,m,{fecha:true}).classList.toggle('mp-prestamo',esPrestamo(m));
      const links = el(detalle,'div','mp-enlaces');
      for (const id of [m.origen,m.destino]) boton(links,corto(id),'Conexiones de '+nombre(id),()=>elegir(id,null));
    } else {
      if (!visibles.length) el(detalle,'p','mk-vacio',filtro ? 'Sin movimientos con este filtro.' : 'Sin movimientos entre clubes de Primera.');
      const lista = el(detalle,'div','mp-lista');
      for (const {m:p,g,prestamo} of visibles) {
        const b = boton(lista,'',persona(p).nombre+' · '+estados[p.estado].txt,()=>elegir('',p));
        b.className = 'mp-item '+estados[p.estado].cls;
        b.classList.toggle('mp-prestamo',prestamo);
        const par = el(b,'span','mp-par');
        for (const id of [p.origen,p.destino]) {
          const img = el(par,'img');
          img.src = '/escudos/'+id+'.png'; img.alt='';
        }
        const texto = el(b,'span','mp-texto');
        const confirmado = p.estado==='confirmado';
        const estado = c && confirmado ? (c===p.destino?'Llegó':'Se fue') : estados[p.estado].txt;
        el(texto,'small',c===p.origen && confirmado?'mp-baja':'',estado+(prestamo?' · Préstamo':''));
        el(texto,'strong','',persona(p).nombre);
        el(texto,'span','',corto(p.origen)+(p.estado==='seguimiento'?' · ':' → ')+corto(p.destino));
        el(b,'span','mp-ir','›');
        b.onpointerenter = () => g.classList.add('mp-resalta');
        b.onpointerleave = () => g.classList.remove('mp-resalta');
      }
    }
    if (m && detalle.getBoundingClientRect().top >= campo.getBoundingClientRect().bottom-1) {
      detalle.scrollIntoView({block:'nearest',behavior:reducido?'instant':'smooth'});
    }
  }

  function encuadrar() {
    restablecer.hidden = true;
    for (const n of nodos.values()) n.fijo = null;
    for (const a of aristas) a.curva = curvatura(a);
    destacar('');
    dibujar();
  }
  function medir() {
    ancho = plano.clientWidth; alto = plano.clientHeight;
    if (!ancho || !alto) return;
    fondo.replaceChildren();
    layouts.forEach((b,i)=>b.setAttribute('aria-pressed',actividad===(i===0)));
    guia.textContent = actividad
      ? 'Los clubes con más movimientos entre equipos de Primera crecen y se acercan al centro.'
      : 'Los 30 clubes en un anillo. Los escudos más grandes tienen más movimientos.';
    radio = actividad ? porActividad(fondo,nodos,ancho,alto) : circular(fondo,nodos,ancho,alto);
    const maximo = Math.max(1,...[...nodos.values()].map(n=>n.total));
    for (const n of nodos.values()) {
      const fraccion = n.total/maximo;
      const r = radio*(actividad ? .80+.61*fraccion : .84+.18*fraccion);
      n.r = r;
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
    if (!actividad) {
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
    if (reducido || !visible) return;
    if (t-anterior >= 40) {
      tiempo += Math.min(50,t-anterior);
      anterior = t;
      if (!arrastre && !plano.querySelector('g[role=button]:hover')) dibujar();
    }
    cuadro = requestAnimationFrame(animar);
  }
  // Solo el escudo se arrastra. El fondo permite desplazar la página en el teléfono.
  plano.onpointerdown = e => {
    if (e.button !== 0 || arrastre) return;
    movido = false;
    const target = e.target.closest('.mp-club');
    if (!target) return;
    const n = nodos.get(target.dataset.club);
    target.setPointerCapture(e.pointerId);
    arrastre = {id:e.pointerId,n,x:e.clientX,y:e.clientY,ox:n.x,oy:n.y};
    destacar('');
  };
  plano.onpointermove = e => {
    if (arrastre?.id !== e.pointerId) return;
    const {n,x,y,ox,oy} = arrastre;
    const dx=e.clientX-x, dy=e.clientY-y;
    if (!movido && Math.hypot(dx,dy)<5) return;
    movido = true;
    restablecer.hidden = false;
    n.fijo = {
      x:Math.max(n.r,Math.min(ancho-n.r,ox+dx)),
      y:Math.max(n.r,Math.min(alto-n.r,oy+dy))
    };
    dibujar();
  };
  plano.onpointerup = plano.onpointercancel = e => {
    if (arrastre?.id === e.pointerId) arrastre = null;
  };
  plano.addEventListener('click', e=>{
    if (!movido && e.target===plano) elegir('',null);
  });

  let visible = false;
  const visibilidad = new IntersectionObserver(([entrada])=>{
    visible = entrada.isIntersecting;
    cancelAnimationFrame(cuadro);
    if (visible && !reducido) cuadro = requestAnimationFrame(animar);
  });
  visibilidad.observe(plano);
  const observer = new ResizeObserver(medir);
  observer.observe(plano);
  medir(); elegir('',null);
  return () => {
    visible = false;
    visibilidad.disconnect();
    observer.disconnect();
    cancelAnimationFrame(cuadro);
  };
}
