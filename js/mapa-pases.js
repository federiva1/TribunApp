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

// En pantallas chicas probamos intercambiar dos lugares del mismo anillo.
// Penalizar los cruces y las líneas demasiado cortas para mostrar su dirección.
// Se calcula una vez por vista con todos los pases, nunca al filtrar o animar.
function ordenarMovil(nodos, aristas, ancho, alto, actividad) {
  const lista = [...nodos.values()];
  const puntos = lista.map(n=>({x:n.baseX/ancho, y:n.baseY/alto, club:n}));
  const pares = aristas.map(({origen,destino})=>[nodos.get(origen).i, nodos.get(destino).i]);
  const lado = (a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  function costo() {
    let total = 0;
    for (let i=0; i<pares.length; i++) {
      const a=puntos[pares[i][0]], b=puntos[pares[i][1]];
      const d = Math.sqrt((b.x-a.x)**2+(b.y-a.y)**2);
      total += actividad ? 7*d+12*Math.max(0,.195-d) : 2*d+12*Math.max(0,.46-d);
      for (let j=0; j<i; j++) {
        const c=puntos[pares[j][0]], f=puntos[pares[j][1]];
        // Separar los destinos para que las líneas del mismo club se abran en abanico.
        if (!actividad && (a===c || a===f || b===c || b===f)) {
          const p=a===c || a===f ? b : a, q=c===a || c===b ? f : c;
          if (p!==q) total+=9*Math.max(0,.26-Math.sqrt((p.x-q.x)**2+(p.y-q.y)**2));
        }
        if (lado(a,b,c)*lado(a,b,f)<0 && lado(c,f,a)*lado(c,f,b)<0) total++;
      }
    }
    return total;
  }
  let mejor = costo();
  for (let pasada=0; pasada<4; pasada++) {
    const anterior = mejor;
    for (let i=0; i<lista.length; i++) for (let j=0; j<i; j++) {
      if (actividad && lista[i].anillo!==lista[j].anillo) continue;
      const p=puntos[i], q=puntos[j];
      puntos[i]=q; puntos[j]=p;
      const actual = costo();
      if (actual<mejor-.0001) mejor=actual;
      else { puntos[i]=p; puntos[j]=q; }
    }
    if (mejor===anterior) break;
  }
  return puntos.map(p=>p.club);
}

function circular(fondo, nodos, w, h, movil) {
  // Mismo espacio para todos los escudos, también cuando el celular alarga el anillo.
  const orden = [...nodos.values()].sort((a,b)=>ronda.indexOf(a.id)-ronda.indexOf(b.id));
  const radio = Math.min(26,(w+h)*Math.PI*(movil ? .19 : .177)/orden.length);
  const margen = radio+(movil?7:12);
  const rx = w/2-margen, ry = h/2-margen;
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
function porActividad(fondo,nodos,w,h,movil) {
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
      n.anillo = k;
      const distancia = movil ? limite : limite-peso*[.07,.095,.05][k];
      n.baseX = w/2+rx*distancia*Math.sin(t);
      n.baseY = h/2-ry*distancia*Math.cos(t);
    });
  });
  return radio;
}

// Una operación sin destino definido puede involucrar a varios clubes. Conectar
// cada uno con el club de referencia, nunca a los interesados entre sí.
function vinculosMapa(m,liga) {
  const origen = m.origen || m.club || m.destino;
  if (!liga.has(origen)) return [];
  const destinos = m.origen && m.destino ? [m.destino]
    : (m.estado==='seguimiento' || m.estado==='negociación') ? m.relacionados || [] : [];
  return [...new Set(destinos)].filter(c=>c!==origen && liga.has(c))
    .map(destino=>({m,origen,destino}));
}

export function iniciarMapa(raiz, {clubes, movimientos, toca, nombre, corto, persona, el, tarjeta, enlaceClub, estados}) {
  const noticias = movimientos.filter(m=>!m.descartado);
  const liga = new Set(clubes);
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
  el(leyenda,'span','mp-prestamo','Préstamo');
  const restablecer = boton(controles,'Reordenar','Restablecer posiciones',()=>encuadrar());
  restablecer.hidden = true;
  const detalle = el(cuerpo,'aside','mp-detalle');
  detalle.setAttribute('aria-live','polite');
  let actividad = location.hash !== '#mapa-circular';
  const seleccion = new Set();
  let abiertos = new Set(), desplazamiento = 0, filtro = '';
  let ancho, alto, radio, movil;
  const ordenMovil = new Map();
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
  const enCarpeta = estado=>estado==='negociación' || estado==='seguimiento';
  const coincide = (m,k)=>!k || (k==='carpeta' ? enCarpeta(m.estado) : m.estado===k);
  const opciones = [['','Todos'],['confirmado','Confirmados'],['carpeta','En carpeta']];
  const botones = opciones.map(([k,txt]) => {
    const b = boton(filtros,'',txt,()=>{
      filtro = filtro===k ? '' : k;
      pintarSeleccion();
    });
    if (k==='confirmado') b.className='ok';
    el(b,'span','',txt);
    const cuenta = el(b,'b');
    return base=>{
      const total = base.filter(m=>coincide(m,k)).length;
      cuenta.textContent = total;
      b.setAttribute('aria-label',txt+' · '+total);
      b.setAttribute('aria-pressed',k===filtro || (k==='carpeta' && enCarpeta(filtro)));
    };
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
  const porMovimiento = new Map();
  const aristas = noticias.flatMap(m=>vinculosMapa(m,liga)).map(({m,origen,destino},i) => {
    const par = [origen,destino].sort().join('/');
    if (!pares.has(par)) pares.set(par,[]);
    const grupo = pares.get(par);
    const g = svg(mundo,'g',{class:'mp-pase ' + estados[m.estado].cls,'data-movimiento':m.id,
      'data-origen':origen,'data-destino':destino});
    const prestamo = esPrestamo(m);
    g.classList.toggle('mp-prestamo',prestamo);
    const separador = m.estado==='seguimiento' ? ' · ' : ' → ';
    interactivo(g, persona(m).nombre + ' · ' + corto(origen) + separador + corto(destino),
      () => pintarSeleccion(m,[arista]));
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
    const arista = {m,origen,destino,g,zona,luz,linea,flecha,grupo,gradiente,prestamo};
    if (!porMovimiento.has(m)) porMovimiento.set(m,[]);
    porMovimiento.get(m).push(arista);
    return arista;
  });
  // Los contadores y el tamaño de los escudos cuentan noticias, no trazos.
  const noticiasMapa = [...porMovimiento.keys()];
  function lineasDe(m,club) {
    const lineas = porMovimiento.get(m) || [];
    return club ? lineas.filter(a=>a.origen===club || a.destino===club) : lineas;
  }
  function esRepesca(m,lineas) {
    return m.opcionRepesca && lineas.length===1 && lineas[0].destino===m.propietario;
  }
  const nodos = new Map(clubes.map((id,i) => {
    const g = svg(mundo,'g',{class:'mp-club','data-club':id});
    const total = noticiasMapa.filter(m=>lineasDe(m,id).length).length;
    interactivo(g,nombre(id)+' · '+total+(total===1?' movimiento':' movimientos'),()=>alternar(id));
    const toque = svg(g,'ellipse',{fill:'transparent'});
    const aro = svg(g,'circle');
    const img = svg(g,'image',{href:'/escudos/'+id+'.png'});
    g.onpointerenter = e => { if (e.pointerType==='mouse') destacar(id); };
    g.onpointerleave = () => destacar('');
    g.onfocus = () => { if (g.matches(':focus-visible')) destacar(id); };
    g.onblur = () => destacar('');
    return [id,{id,i,g,aro,img,toque,total}];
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
    for (const a of aristas) a.g.classList.toggle('mp-suave',!seleccion.size && !!id && id!==a.origen && id!==a.destino);
  }

  function alternar(id) {
    if (!seleccion.delete(id)) seleccion.add(id);
    pintarSeleccion();
  }

  // Un pase entre dos clubes seleccionados se cuenta una vez en el mapa.
  // Cada desplegable lo muestra desde el punto de vista de su club.
  function pintarSeleccion(detalleActual=null, foco=[]) {
    destacar('');
    // El panel incluye todo el mercado de los elegidos. Solo una noticia con
    // línea propia puede cambiar el resaltado del mapa al abrir el detalle.
    const elegidos = [...seleccion];
    const base = elegidos.length ? noticias.filter(m=>elegidos.some(c=>toca(m,c))) : noticiasMapa;
    const visibles = base.filter(m=>coincide(m,filtro));
    const vecinos = new Set(seleccion);
    for (const a of aristas) {
      const p = a.m;
      const sale = seleccion.has(a.origen), llega = seleccion.has(a.destino);
      const incluido = !seleccion.size || sale || llega;
      const activo = incluido && coincide(p,filtro);
      a.g.style.display = activo ? '' : 'none';
      a.g.classList.remove('mp-resalta');
      // Solo los pases definitivos cambian de color según el club elegido.
      const definitivo = p.estado==='confirmado' && !a.prestamo;
      a.g.classList.toggle('mp-llega',definitivo && llega && !sale);
      a.g.classList.toggle('mp-sale',definitivo && sale && !llega);
      const destacada = foco.includes(a);
      a.g.classList.toggle('mp-elegido',activo && (foco.length ? destacada : seleccion.size>0));
      a.g.classList.toggle('mp-atenuado',!!foco.length && !destacada);
      if (activo && (!foco.length || destacada)) {
        vecinos.add(a.origen);
        vecinos.add(a.destino);
      }
    }
    botones.forEach(actualizar=>actualizar(base));
    for (const n of nodos.values()) {
      const elegido = seleccion.has(n.id);
      n.g.classList.toggle('mp-atenuado',!!(seleccion.size || foco.length || filtro) && !vecinos.has(n.id));
      n.g.classList.toggle('mp-elegido',elegido || !!foco.length && vecinos.has(n.id));
      n.g.setAttribute('aria-pressed',elegido);
    }
    // Igual que en el resumen del club, las negociaciones van primero.
    if (filtro==='carpeta') {
      visibles.sort((a,b)=>Number(a.estado==='seguimiento')-Number(b.estado==='seguimiento'));
    }
    dibujar();
    pintarPanel(detalleActual,visibles,base,foco);
  }

  function escudo(padre,c) {
    const img = el(padre,'img');
    img.src='/escudos/'+c+'.png';
    img.alt='';
  }

  function pintarPanel(nota,visibles,base,foco) {
    const anteriores = detalle.querySelector('.mp-grupos');
    if (anteriores) {
      abiertos = new Set([...anteriores.querySelectorAll('details[open]')].map(d=>d.dataset.club));
      desplazamiento = anteriores.scrollTop;
    }
    if (seleccion.size<2) { abiertos.clear(); desplazamiento=0; }
    detalle.replaceChildren();
    const fila = el(detalle,'div','mp-cab');
    if (nota) {
      el(fila,'h2','','Movimiento');
      boton(fila,'×','Cerrar detalle',()=>pintarSeleccion());
      let ficha = nota;
      if (foco.length && !(nota.origen && nota.destino)) {
        const {origen,destino} = foco[0];
        ficha = foco.length===1 ? {...nota,club:null,origen,destino} : {...nota,club:origen};
        if (esRepesca(nota,foco)) ficha.etiqueta='Opción de repesca';
      }
      tarjeta(detalle,ficha,{fecha:true}).classList.toggle('mp-prestamo',esPrestamo(nota));
      if (foco.length) {
        const links = el(detalle,'div','mp-enlaces');
        for (const id of new Set(foco.flatMap(a=>[a.origen,a.destino]))) {
          const quitar = seleccion.has(id);
          boton(links,(quitar?'− ':'+ ')+corto(id),(quitar?'Quitar ':'Sumar ')+nombre(id),()=>alternar(id));
        }
      }
      if (detalle.getBoundingClientRect().top >= campo.getBoundingClientRect().bottom-1) {
        detalle.scrollIntoView({block:'nearest',behavior:reducido?'instant':'smooth'});
      }
      return;
    }

    const varios = seleccion.size>1;
    const unico = seleccion.size===1 ? [...seleccion][0] : '';
    if (unico) escudo(fila,unico);
    el(fila,'h2','',varios?'Selección':unico?corto(unico):'Últimos movimientos');
    el(fila,'b','',varios?seleccion.size:visibles.length);
    if (seleccion.size) {
      const limpiar = boton(fila,varios?'Limpiar':'×','Limpiar selección de clubes',()=>{
        seleccion.clear();
        pintarSeleccion();
      });
      if (varios) limpiar.className='mp-limpiar';
    }
    if (filtro && filtro!=='confirmado') {
      const sub = el(detalle,'div','mp-subfiltros');
      for (const [k,txt] of [['negociación','Negociaciones'],['seguimiento','Seguimientos']]) {
        const n = base.filter(m=>m.estado===k).length;
        const b = boton(sub,txt+' '+n,txt,()=>{
          filtro = filtro===k ? 'carpeta' : k;
          pintarSeleccion();
        });
        b.setAttribute('aria-pressed',filtro===k);
      }
    }
    if (!varios) {
      pintarLista(detalle,unico,visibles);
      return;
    }
    const grupos = el(detalle,'div','mp-grupos');
    for (const c of seleccion) {
      const items = visibles.filter(m=>toca(m,c));
      const grupo = el(grupos,'details');
      grupo.dataset.club=c;
      const cab = el(grupo,'summary');
      escudo(cab,c);
      el(cab,'strong','',corto(c));
      el(cab,'b','',items.length);
      grupo.open=abiertos.has(c);
      pintarLista(grupo,c,items);
    }
    grupos.scrollTop=desplazamiento;
  }

  function pintarLista(padre,c,visibles) {
    if (c) el(padre,'a','mp-ver','Ver mercado de '+corto(c)+' ↗').href = enlaceClub(c);
    if (!visibles.length) {
      el(padre,'p','mk-vacio',filtro?'Sin movimientos con este filtro.':'Sin movimientos por ahora.');
      return;
    }
    const lista = el(padre,'div','mp-lista');
    // Conservar el orden del filtro dentro de cada bloque.
    const enMapa = [], otras = [];
    for (const m of visibles) (lineasDe(m,c).length ? enMapa : otras).push(m);
    for (const [titulo,items] of [['En el mapa',enMapa],['Otros movimientos',otras]]) {
      if (!items.length) continue;
      if (c) el(lista,'h3','mp-resumen',titulo+' · '+items.length);
      for (const p of items) pintarItem(p);
    }

    function pintarItem(p) {
      const lineas = lineasDe(p,c);
      const prestamo = esPrestamo(p);
      const b = boton(lista,'',persona(p).nombre+' · '+estados[p.estado].txt,()=>pintarSeleccion(p,lineas));
      b.dataset.movimiento = p.id;
      b.className = 'mp-item '+estados[p.estado].cls;
      b.classList.toggle('mp-prestamo',prestamo);
      const par = el(b,'span','mp-par');
      const origen = p.origen || p.clubAnterior;
      const recorrido = lineas.length ? [lineas[0].origen,...lineas.map(a=>a.destino)]
        : p.club ? [p.club] : [origen,p.destino].filter(Boolean);
      for (const id of recorrido.length>2 ? recorrido.slice(0,1) : recorrido) escudo(par,id);
      const texto = el(b,'span','mp-texto');
      const confirmado = p.estado==='confirmado';
      const sale = confirmado && c===p.origen;
      const estado = sale ? 'Se fue' : confirmado && c===p.destino ? 'Llegó' : estados[p.estado].txt;
      const tipo = prestamo ? ' · Préstamo' : esRepesca(p,lineas) ? ' · Repesca' : '';
      el(texto,'small',sale && !prestamo?'mp-baja':'',estado+tipo);
      el(texto,'strong','',persona(p).nombre);
      const ruta = recorrido.length>=2 ? recorrido.map(corto).join(p.estado==='seguimiento' || recorrido.length>2 ? ' · ' : ' → ')
        : [p.etiqueta,recorrido[0]!==c && corto(recorrido[0])].filter(Boolean).join(' · ');
      el(texto,'span','',ruta);
      el(b,'span','mp-ir','›');
      if (lineas.length) {
        b.onpointerenter = () => lineas.forEach(a=>a.g.classList.add('mp-resalta'));
        b.onpointerleave = () => lineas.forEach(a=>a.g.classList.remove('mp-resalta'));
      }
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
    movil = matchMedia('(max-width:760px)').matches;
    radio = actividad ? porActividad(fondo,nodos,ancho,alto,movil) : circular(fondo,nodos,ancho,alto,movil);
    if (movil) {
      if (!ordenMovil.has(actividad)) ordenMovil.set(actividad,ordenarMovil(nodos,aristas,ancho,alto,actividad));
      const puestos = ordenMovil.get(actividad).map(n=>[n.baseX,n.baseY]);
      for (const n of nodos.values()) [n.baseX,n.baseY]=puestos[n.i];
    }
    const maximo = Math.max(1,...[...nodos.values()].map(n=>n.total));
    for (const n of nodos.values()) {
      const fraccion = n.total/maximo;
      const r = radio*(actividad ? .80+.61*fraccion : .84+.18*fraccion);
      n.r = r;
      n.aro.setAttribute('r',r);
      // Ampliar el blanco táctil sin quitarle espacio al escudo vecino.
      const margen = movil ? Math.min(22,...[...nodos.values()].filter(v=>v!==n)
        .map(v=>Math.hypot(v.baseX-n.baseX,v.baseY-n.baseY)/2-1)) : 0;
      n.toque.setAttribute('rx',margen);
      n.toque.setAttribute('ry',margen);
      for (const k of ['x','y']) n.img.setAttribute(k,-r*.79);
      for (const k of ['width','height']) n.img.setAttribute(k,r*1.58);
    }
    encuadrar();
  }
  // Desviar las líneas de la red para que no crucen otros escudos.
  function curvatura(a) {
    const {m,grupo,origen,destino} = a;
    const p = nodos.get(origen), q = nodos.get(destino);
    const sentido = origen<destino?1:-1;
    const base = (grupo.indexOf(m)-(grupo.length-1)/2)*radio*2.4*sentido;
    const dx=q.baseX-p.baseX, dy=q.baseY-p.baseY, d=Math.hypot(dx,dy)||1;
    if (!actividad) {
      // Curvar la cuerda hacia el centro deja libres los escudos del borde.
      const centro = ((alto/2-p.baseY)*dx-(ancho/2-p.baseX)*dy)/d;
      return base+(movil ? .35 : .58)*centro;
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
    const paso = radio*(movil ? .04 : .074);
    for (const n of nodos.values()) {
      const fase = tiempo*.00054+n.i*2.4;
      n.x = n.fijo?.x ?? n.baseX + paso*Math.sin(fase);
      n.y = n.fijo?.y ?? n.baseY + paso*Math.cos(fase*1.3);
      n.g.setAttribute('transform','translate('+n.x+' '+n.y+')');
    }
    for (const a of aristas) {
      if (a.g.style.display === 'none') continue;
      const {origen,destino,gradiente} = a;
      const p = nodos.get(origen), q = nodos.get(destino);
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
      a.flecha.setAttribute('transform','translate('+((p.x+2*cx+q.x)/4)+' '+((p.y+2*cy+q.y)/4)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'+(movil?' scale(.78)':''));
    }
  }
  function animar(t) {
    if (reducido || !visible) return;
    if (t-anterior >= (movil ? 65 : 40)) {
      tiempo += Math.min(movil ? 80 : 50,t-anterior);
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
    arrastre = {id:e.pointerId,n,x:e.clientX,y:e.clientY,ox:n.x,oy:n.y,previo:n.fijo};
    destacar('');
  };
  plano.onpointermove = e => {
    if (arrastre?.id !== e.pointerId) return;
    const {n,x,y,ox,oy} = arrastre;
    const dx=e.clientX-x, dy=e.clientY-y;
    if (!movido) {
      const tactil = movil && e.pointerType==='touch';
      // El navegador puede enviar un movimiento vertical antes de tomar el scroll.
      if (tactil && Math.abs(dy)>=Math.abs(dx)) return;
      if (Math.hypot(dx,dy)<(tactil ? 12 : 5)) return;
    }
    movido = true;
    restablecer.hidden = false;
    n.fijo = {
      x:Math.max(n.r,Math.min(ancho-n.r,ox+dx)),
      y:Math.max(n.r,Math.min(alto-n.r,oy+dy))
    };
    dibujar();
  };
  plano.onpointerup = plano.onpointercancel = e => {
    if (arrastre?.id !== e.pointerId) return;
    if (e.type==='pointercancel' && movido) {
      arrastre.n.fijo = arrastre.previo;
      restablecer.hidden = ![...nodos.values()].some(n=>n.fijo);
      dibujar();
    }
    arrastre = null;
  };
  plano.addEventListener('click', e=>{
    if (!movido && e.target===plano && detalle.querySelector('.mk-nota')) pintarSeleccion();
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
  medir(); pintarSeleccion();
  return () => {
    visible = false;
    visibilidad.disconnect();
    observer.disconnect();
    cancelAnimationFrame(cuadro);
  };
}
