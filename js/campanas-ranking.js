// Acceso a las campañas históricas. Las cuentas de prueba nunca usan la API.
window.CampanasRanking = (() => {
  'use strict';
  const cuenta = window.TA_CUENTA;
  const conectado = !!cuenta?.habilitado;
  const preview = !conectado && !['www.tribunapp.com.ar', 'tribunapp.com.ar'].includes(location.hostname);
  const prefijo = 'tribunapp.campanas.v1.';
  const perfilKey = prefijo + 'perfil';
  const demoKey = prefijo + 'prueba';
  let storage, storageError, perfil, pendientes = [], enviando, errorLectura, errorEnvio;
  let temporal = false, contexto, turno = 0, tabla = {}, maximos;
  const esCuenta = () => perfil?.modo === 'cuenta';
  const verificado = () => conectado && esCuenta() && cuenta.estadoListo &&
    cuenta.user?.id === perfil.id && cuenta.perfilCompleto();
  const clave = p => p.modo + '.' + (p.id || p.alias.toLocaleLowerCase('es-AR'));
  const registroKey = p => prefijo + 'publico.' + clave(p);
  const puedePublicar = () => (conectado || preview) && !temporal && !!window.crypto?.randomUUID;
  const apodoPublico = alias => /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ_. -]{2,20}$/.test(alias) && aliasValido(alias);
  let invitado;
  function activar(p) {
    const k = registroKey(p);
    const alta = leer(k, null) || {alias:p.alias, clave:window.crypto.randomUUID()};
    guardar(k, alta);
    if (preview) {
      guardar(demoKey,[...demos().filter(d => clave(d) !== clave(p)),{modo:'invitado',alias:alta.alias}]);
      tabla = {};
    }
    return temporal ? null : alta;
  }
  function sinAlmacenamiento() {
    temporal = true;
    storageError?.();
  }
  function leer(k, inicial) {
    try { return JSON.parse(storage.getItem(k)) ?? inicial; }
    catch { sinAlmacenamiento(); return inicial; }
  }
  function guardar(k, valor) {
    try { storage.setItem(k, JSON.stringify(valor)); }
    catch { sinAlmacenamiento(); }
  }
  function crear(contenedor, tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    contenedor.append(nodo);
    return nodo;
  }
  function boton(contenedor, clase, texto, accion) {
    const b = crear(contenedor, 'button', clase, texto);
    b.type = 'button';
    b.onclick = accion;
    return b;
  }
  function enlaceIngreso() {
    const pagina = location.pathname.slice(1);
    if (!/^(campanas|previa-racing|apertura-2001|transicion-2014)\.html$/.test(pagina)) return 'cuenta.html';
    const params = new URLSearchParams(location.search), destino = new URLSearchParams();
    for (const k of ['equipo','partido','practica']) if (params.has(k)) destino.set(k, params.get(k));
    return 'cuenta.html?volver=' + encodeURIComponent(pagina + (destino.size ? '?' + destino : ''));
  }
  function actualizarIngreso() {
    const enlace = document.querySelector('#site-header .cuenta-btn');
    if (enlace && conectado && !cuenta.perfilCompleto()) enlace.href = enlaceIngreso();
  }
  if (conectado) cuenta.onCambio?.(actualizarIngreso);
  function accesoCuenta(contenedor) {
    const enlace = crear(contenedor, 'a', 'ch-link', cuenta?.user ? 'Completá tu perfil' : 'Ingresá con tu cuenta');
    enlace.href = enlaceIngreso();
  }
  const aliasValido = s => typeof s === 'string' && /^[\p{L}\p{N}_. -]{2,20}$/u.test(s) && /[\p{L}\p{N}]/u.test(s);
  function elegir(obligatorio) {
    return new Promise(resolve => {
      const d = crear(document.body, 'dialog', 'ch-dialog');
      d.id = 'ch-acceso';
      d.setAttribute('aria-labelledby', 'ch-titulo');
      crear(d, 'p', 'ch-kicker', 'TribunApp  /  Campañas');
      const titulo = crear(d, 'h2', '', '¿Cómo querés jugar?');
      titulo.id = 'ch-titulo';
      titulo.tabIndex = -1;
      titulo.autofocus = true;
      let modo = perfil?.modo || 'invitado';
      const tabs = crear(d, 'div', 'ch-tabs');
      const form = crear(d, 'form');
      const explicacion = crear(form, 'p', 'ch-texto');
      const label = crear(form, 'label', '', 'Tu apodo');
      const input = crear(form, 'input');
      const sugerencias = crear(form, 'datalist');
      sugerencias.id = 'ch-jugadores';
      for (const p of demos().filter(p => p.modo === 'demo')) crear(sugerencias, 'option').value = p.alias;
      label.htmlFor = input.id = 'ch-apodo';
      input.autocomplete = 'off';
      input.maxLength = 20;
      input.required = true;
      input.placeholder = 'Ej. Fede10';
      input.value = perfil?.alias || '';
      input.oninput = () => input.setCustomValidity('');
      const jugar = crear(form, 'button', 'ch-jugar');
      jugar.type = 'submit';
      const privado = crear(form, 'button', 'ch-volver', 'Jugar solo en este navegador');
      privado.type = 'submit';
      privado.hidden = true;
      function modoDeJuego(valor) {
        modo = valor;
        const demo = modo === 'demo';
        privado.hidden = true;
        if (demo) input.setAttribute('list', sugerencias.id);
        else input.removeAttribute('list');
        for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.modo === modo));
        explicacion.textContent = demo
          ? 'Competí con otros apodos en este navegador. Es una prueba y no se crea una cuenta real.'
          : 'Tus puntos quedan en este navegador, separados de tu cuenta. Podés consultar el ranking.';
        jugar.textContent = demo ? 'Jugar con cuenta de prueba →' : 'Jugar como invitado →';
        if (!demo && puedePublicar()) {
          const alias = input.value.normalize('NFC').trim().replace(/\s+/g, ' ');
          const anterior = leer(registroKey({modo,alias}), null);
          privado.hidden = !!anterior;
          explicacion.textContent = anterior
            ? 'Ya participás como ' + anterior.alias + ' · Invitado. Tu progreso queda en este navegador.'
            : 'Tu apodo, puntos y partidos se verán en el ranking como Invitado. Se incluyen las campañas anteriores de este apodo en este navegador.';
          jugar.textContent = anterior ? 'Seguir jugando →' : 'Jugar y entrar al ranking →';
          if (preview) explicacion.textContent = 'Ranking de prueba. Tu apodo y tus puntos se ven solo en este navegador.';
        }
      }
      input.addEventListener('input', () => modoDeJuego(modo));
      if (preview) {
        for (const [id, nombre] of [['invitado', 'Invitado'], ['demo', 'Cuenta de prueba']]) {
          boton(tabs, '', nombre, () => modoDeJuego(id)).dataset.modo = id;
        }
      } else {
        tabs.remove();
        if (conectado && !cuenta.estadoListo) {
          crear(d, 'p', 'ch-texto', 'No pudimos verificar tu sesión. Si jugás como invitado, los puntos quedan en este navegador.');
          boton(d, 'ch-link', 'Volver a verificar mi sesión', () => location.reload());
        }
        accesoCuenta(d);
      }
      modoDeJuego(modo);
      let seleccionado;
      form.onsubmit = e => {
        e.preventDefault();
        const alias = input.value.normalize('NFC').trim().replace(/\s+/g, ' ');
        if (!aliasValido(alias)) {
          input.setCustomValidity('Usá de 2 a 20 caracteres entre letras, números, espacios, puntos, guiones o guiones bajos.');
          return input.reportValidity();
        }
        seleccionado = {modo, alias};
        if (modo === 'invitado' && puedePublicar() && e.submitter !== privado) {
          if (!apodoPublico(alias)) {
            input.setCustomValidity('Para el ranking usá letras del español, números, espacios, puntos o guiones.');
            input.reportValidity();
            input.setCustomValidity('');
            return;
          }
          const alta = activar(seleccionado);
          if (alta) seleccionado.alias = alta.alias;
        }
        guardar(perfilKey, seleccionado);
        if (modo === 'demo') {
          const previas = demos().filter(p => clave(p) !== clave(seleccionado));
          guardar(demoKey, [...previas, seleccionado]);
        }
        d.close();
      };
      if (obligatorio) {
        crear(d, 'a', 'ch-volver', '← Volver a Campañas').href = 'campanas.html';
        d.oncancel = e => { e.preventDefault(); location.href = 'campanas.html'; };
      } else boton(d, 'ch-volver', 'Cancelar', () => d.close());
      d.onclose = () => { d.remove(); resolve(seleccionado); };
      d.showModal();
    });
  }

  // El servidor calcula el puntaje con las fichas. Nunca se manda el total del navegador.
  async function rpc(nombre, datos = {}) {
    if (!conectado) throw Error('Fuera del entorno de cuentas');
    let headers;
    if (esCuenta()) {
      if (!verificado()) throw Error('Sesión sin confirmar');
      const firma = await cuenta.firmaVoto();
      if (!verificado() || firma.extra.user_id !== perfil.id) throw Error('Cambio de sesión');
      headers = firma.headers;
    } else if (nombre === 'campanas_posiciones' || (invitado && nombre === 'campanas_invitado')) headers = cuenta.cabecerasPublicas();
    else throw Error('Sin cuenta');
    const res = await fetch(cuenta.url + '/rest/v1/rpc/' + nombre, {
      method: 'POST', headers: {...headers, 'Content-Type':'application/json'},
      body: JSON.stringify(datos), signal: AbortSignal.timeout(6000), cache:'no-store'
    });
    if (!res.ok || (esCuenta() && !verificado())) throw Error('No se pudo sincronizar');
    return res.json();
  }
  // Reutilizar las mejores marcas locales como cola. Si se cierra la pestaña antes
  // de la confirmación, en la próxima visita sólo se reenvían las diferencias.
  function partidasLocales() {
    const partidas = new Map();
    for (const marca of window.CampanasHistoria.leer(storage, clave(perfil), sinAlmacenamiento)) {
      const id = marca.matchId;
      if (!partidas.has(id)) partidas.set(id, {partido:id});
      const p = partidas.get(id);
      if (marca.mode === 'formation') p.titulares = marca.solved;
      if (marca.mode === 'result') p.resultado = marca.detail;
      if (marca.mode === 'scorers') {
        p.goleadores = marca.detail;
        // Antes del ranking se guardaban el detalle y el puntaje, no la cantidad de ayudas.
        const [aciertos, total] = (marca.detail || '').split('/').map(Number);
        p.ayudas = aciertos > marca.bestScore ? Math.min(4, total) - marca.bestScore : 0;
      }
    }
    return [...partidas.values()].filter(p => Array.isArray(p.titulares));
  }
  async function sincronizarInvitado() {
    if (!conectado || !invitado || enviando || temporal) return;
    const k = registroKey(perfil) + '.confirmados';
    const confirmados = leer(k, {});
    enviando = true;
    try {
      while (!temporal) {
        const lote = partidasLocales().filter(p => confirmados[p.partido] !== JSON.stringify(p)).slice(0,19);
        if (!lote.length || temporal) break;
        const n = await rpc('campanas_invitado', {clave:invitado.clave, apodo:invitado.alias, partidos:lote});
        if (n !== lote.length) throw Error('Sin confirmación');
        for (const p of lote) confirmados[p.partido] = JSON.stringify(p);
        guardar(k, confirmados);
        tabla = {};
      }
      errorEnvio = false;
    } catch { errorEnvio = true; }
    finally {
      enviando = false;
      if (contexto?.dom.isConnected) pintar();
    }
  }
  function entrada({partido, etapa, puntos, respuestas, detalle, actualizado}) {
    const club = partido.split('-')[1];
    const ahora = actualizado || new Date().toISOString();
    const extra = etapa === 'formation' ? {formationClub:club, solved:respuestas}
      : {detail:detalle, skipped:detalle === 'salteado'};
    return {collectionId:'historicas-v1', matchId:partido, mode:etapa,
      playClub:club, bestScore:puntos, lastScore:puntos, attempts:1, updatedAt:ahora, completedAt:ahora, ...extra};
  }
  const colaKey = () => prefijo + perfil.id + '.pendientes';
  function persistirCola(confirmado) {
    // Otra pestaña de esta misma cuenta puede haber jugado una etapa mientras respondía la API.
    const anteriores = temporal ? [] : leer(colaKey(), []);
    const unicas = new Map();
    for (const tarea of [...(Array.isArray(anteriores) ? anteriores : []), ...pendientes]) {
      unicas.set(JSON.stringify(tarea), tarea);
    }
    if (confirmado) unicas.delete(JSON.stringify(confirmado));
    pendientes = [...unicas.values()];
    guardar(colaKey(), pendientes);
  }
  async function sincronizar() {
    if (!verificado() || enviando || !pendientes.length) return;
    enviando = true;
    try {
      while (pendientes.length) {
        const actual = pendientes[0];
        const marca = await rpc('campanas_guardar', actual);
        if (!Number.isInteger(marca)) throw Error('Sin confirmación');
        persistirCola(actual);
      }
      errorEnvio = false;
    } catch { errorEnvio = true; }
    finally {
      enviando = false;
      tabla = {};
      if (contexto?.dom.isConnected) pintar();
    }
  }
  async function init({storage:store, storageError:onError, optional = false}) {
    storage = store;
    storageError = onError;
    if (conectado) {
      // El SDK puede tardar hasta 10 s y después se consulta el perfil.
      let espera;
      try { await Promise.race([cuenta.listo, new Promise(ok => { espera = setTimeout(ok, 15000); })]); }
      finally { clearTimeout(espera); }
      actualizarIngreso();
      if (cuenta.estadoListo && cuenta.perfilCompleto()) {
        perfil = {modo:'cuenta', id:cuenta.user.id, alias:cuenta.perfil.username};
      }
    }
    if (!perfil) {
      // Si no se pudo confirmar la sesión o falta completar el perfil, el hincha
      // debe elegir expresamente si quiere jugar como invitado.
      const p = (!conectado || (cuenta.estadoListo && !cuenta.user)) ? leer(perfilKey, null) : null;
      if (aliasValido(p?.alias) && (p.modo === 'invitado' || (preview && p.modo === 'demo'))) {
        perfil = {modo:p.modo, alias:p.alias};
      }
      if (!perfil && !optional) perfil = await elegir(true);
    }
    const resultado = {key:perfil ? clave(perfil) : null, entries:[]};
    if (esCuenta()) {
      const cola = leer(colaKey(), []);
      pendientes = Array.isArray(cola) ? cola : [];
      try { resultado.entries = (await rpc('campanas_mios')).map(entrada); }
      catch { errorLectura = true; }
      window.addEventListener('online', sincronizar);
      void sincronizar();
    } else if (perfil?.modo === 'invitado' && puedePublicar()) {
      invitado = leer(registroKey(perfil), null);
      window.addEventListener('online', sincronizarInvitado);
      void sincronizarInvitado();
    }
    return resultado;
  }

  function save(r) {
    tabla = {};
    if (invitado && !r.practica) return void sincronizarInvitado();
    if (!esCuenta() || r.practica) return;
    const m = r.match;
    let respuestas;
    if (r.mode === 'formation') {
      respuestas = window.CampanasHistoria.aciertos(r);
    } else if (r.mode === 'result') respuestas = r.skipped ? [] : r.prediction;
    else respuestas = r.selected.map(id => {
      // Los nombres cortos de los equipos varían entre el especial y el torneo.
      const club = id.startsWith(m.home + '|') ? m.homeSlug : m.awaySlug;
      return club + id.slice(id.indexOf('|'));
    });
    pendientes.push({partido:m.id, etapa:r.mode, respuestas, ayudas:r.mode === 'scorers' ? r.scorerHints : 0});
    persistirCola();
    void sincronizar();
  }

  // Las pruebas de Vercel solo clasifican los perfiles creados en este navegador.
  function demos() {
    const lista = leer(demoKey, []);
    return Array.isArray(lista) ? lista.filter(p => ['demo','invitado'].includes(p?.modo) && aliasValido(p.alias) && !p.id) : [];
  }
  async function tablaPrueba(campana, locales) {
    const perfiles = demos();
    if (perfil?.modo === 'demo' && !perfiles.some(p => clave(p) === clave(perfil))) perfiles.push(perfil);
    if (!perfiles.length) return [];
    if (!campana) maximos ||= await window.CampanasHistoria.maximos();
    const filas = [];
    for (const p of perfiles) {
      const propio = !!perfil && clave(perfil) === clave(p);
      const marcas = propio && locales ? locales : window.CampanasHistoria.leer(storage, clave(p));
      const totales = new Map();
      let partidos = 0;
      for (const m of marcas) {
        const id = m.matchId.slice(0, m.matchId.lastIndexOf('-'));
        if (campana && id !== campana) continue;
        if (m.mode === 'formation') partidos++;
        totales.set(id, (totales.get(id) || 0) + m.bestScore);
      }
      if (!partidos) continue;
      let puntos = 0;
      for (const [id, valor] of totales) {
        if (campana) puntos += valor;
        else if (maximos[id]) puntos += Math.round(1000 * valor / maximos[id]);
      }
      filas.push({alias:p.alias, puntos, partidos, propio, invitado:p.modo === 'invitado'});
    }
    filas.sort((a,b) => b.puntos - a.puntos || a.alias.localeCompare(b.alias));
    filas.forEach((r,i) => { r.puesto = i && filas[i-1].puntos === r.puntos ? filas[i-1].puesto : i + 1; });
    return filas;
  }
  function estado(filas) {
    if (temporal) return 'El navegador no permite guardar los cambios en este dispositivo.';
    if (esCuenta()) {
      if (!verificado()) return 'Revisá tu sesión para sincronizar tus puntos.';
      if (errorLectura || errorEnvio) return 'Guardado local. Recargá cuando tengas conexión para sincronizar.';
      if (pendientes.length) return 'Guardando en tu cuenta…';
      if (filas && !filas.some(f => f.propio)) return 'Cuando termines tu primer once, van a aparecer tu apodo y tus puntos.';
      return 'Progreso sincronizado.';
    }
    if (perfil?.modo === 'demo') return contexto?.panel ? 'Ranking local de este navegador' : 'Cuenta de prueba';
    if (invitado) {
      if (preview) return 'Invitado · Ranking de prueba de este navegador.';
      if (errorEnvio) return 'Invitado · Tus puntos están en este navegador. Falta actualizar el ranking.';
      if (enviando) return 'Invitado · Actualizando el ranking…';
      return 'Invitado · Participás en el ranking. Tu progreso queda en este navegador.';
    }
    if (contexto?.panel) return 'Invitado · Puntos locales, fuera del ranking.';
    return 'Invitado · Tus puntos quedan en este navegador, fuera del ranking.';
  }
  function identidad(dom) {
    const zona = crear(dom, 'div', 'ch-identidad');
    const texto = crear(zona, 'div');
    crear(texto, 'strong', '', perfil?.alias || 'Jugar Campañas');
    const aviso = crear(texto, 'p', 'ch-texto', perfil ? estado() : 'Elegí un apodo al empezar o usá tu cuenta.');
    if (!esCuenta()) {
      boton(zona, 'ch-link', perfil ? 'Cambiar jugador' : 'Elegir jugador', async () => {
        if (await elegir(false)) location.reload();
      });
    }
    return aviso;
  }
  const pantallaChica = matchMedia('(max-width: 819px)');
  pantallaChica.addEventListener('change', () => {
    if (contexto?.panel && !contexto.expandido && contexto.dom.isConnected) pintar();
  });
  function filasRanking(dom, filas) {
    const {expandido, panel} = contexto;
    const limite = panel && pantallaChica.matches ? 3 : 5;
    const lista = crear(dom, 'ol', 'ch-filas');
    const visibles = filas.slice(0, expandido ? 100 : limite);
    const yo = filas.find(r => r.propio);
    if (yo && !visibles.includes(yo)) visibles.push(yo);
    for (const f of visibles) {
      const fila = crear(lista, 'li', f.propio ? 'ch-propio' : '');
      if (f.propio) fila.setAttribute('aria-current', 'true');
      crear(fila, 'span', 'ch-puesto', f.puesto + '°');
      const nombre = crear(fila, 'span', 'ch-alias', f.alias);
      if (f.invitado) crear(nombre, 'small', 'ch-invitado', 'Invitado');
      if (f.propio) crear(nombre, 'small', '', 'Vos');
      crear(fila, 'span', 'ch-fechas', f.partidos + (f.partidos === 1 ? ' partido' : ' partidos'));
      crear(fila, 'strong', '', f.puntos.toLocaleString('es-AR') + (f.puntos === 1 ? ' pt' : ' pts'));
    }
    if (filas.length > limite) {
      const b = boton(dom, 'ch-link ch-mas', expandido ? 'Ver menos' : 'Ver más puestos', () => {
        contexto.expandido = !expandido;
        pintar('.ch-mas');
      });
      b.setAttribute('aria-expanded', String(expandido));
    }
  }
  async function pintar(foco) {
    const revision = ++turno;
    const {dom, campana, general, entries, panel} = contexto;
    dom.replaceChildren();
    dom.classList.add('ch-ranking');
    if (!dom.id) dom.id = 'ranking';
    let aviso;
    if (!panel && (perfil || !campana)) aviso = identidad(dom);
    const cabecera = crear(dom, 'div', 'ch-cabecera');
    const titulo = crear(cabecera, 'h2', '', preview && !panel ? 'Ranking de prueba' : 'Ranking');
    titulo.id = 'ch-tabla';
    if (panel) {
      titulo.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10v6a5 5 0 0 1-10 0V3ZM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v6m-4 1h8"/></svg>');
      if (preview) crear(titulo, 'small', '', 'De prueba');
    }
    if (campana) {
      const tabs = crear(cabecera, 'div', 'ch-tabs');
      for (const [valor, texto] of [[false,'Esta campaña'], [true,'General']]) {
        const b = boton(tabs, '', texto, () => {
          contexto.general = valor;
          contexto.expandido = false;
          pintar('.ch-tabs [aria-pressed="true"]');
        });
        b.setAttribute('aria-pressed', String(general === valor));
      }
    }
    if (!panel || general) crear(dom, 'p', 'ch-texto', (preview && !panel ? 'Solo participan jugadores de este navegador. ' : '') +
      (general ? 'Cada campaña aporta hasta 1.000 puntos según el porcentaje que logres.' : 'Cuenta tu mejor marca en cada desafío.'));
    const id = general ? null : campana;
    const cuerpo = crear(dom, 'div', 'ch-cuerpo');
    cuerpo.setAttribute('aria-live', 'polite');
    if (panel) aviso = identidad(dom);
    if (perfil?.modo === 'invitado' && puedePublicar()) {
      if (!invitado && apodoPublico(perfil.alias)) {
        const alta = crear(dom,'div','ch-alta');
        crear(alta,'p','ch-texto','Tu apodo, puntos y partidos de todas tus campañas se verán como Invitado.');
        boton(alta,'ch-link','Sumar mis puntos al ranking', () => {
          invitado = activar(perfil);
          if (invitado) void sincronizarInvitado();
          pintar();
        });
      } else if (errorEnvio) boton(dom,'ch-link','Reintentar envío', sincronizarInvitado);
    }
    if (!tabla[id]) {
      crear(cuerpo, 'p', 'ch-texto', 'Buscando posiciones…');
      try {
        const filas = preview ? await tablaPrueba(id, entries) : await rpc('campanas_posiciones', {campana:id, clave:invitado?.clave || null});
        if (revision !== turno || !dom.isConnected) return;
        if (Array.isArray(filas)) tabla[id] = filas;
      } catch { /* El ranking no bloquea el juego. */ }
    }
    if (revision !== turno || !dom.isConnected) return;
    if (esCuenta() && aviso) aviso.textContent = estado(tabla[id]);
    cuerpo.replaceChildren();
    if (!tabla[id]) {
      crear(cuerpo, 'p', 'ch-texto', 'No pudimos cargar las posiciones.');
      boton(cuerpo, 'ch-link', 'Reintentar', () => pintar());
    } else if (!tabla[id].length) {
      const vacio = 'Jugá tu primer partido para entrar al ranking de prueba.';
      crear(cuerpo, 'p', 'ch-texto', preview ? vacio : 'Todavía no hay participantes.');
    } else filasRanking(cuerpo, tabla[id]);
    if (!esCuenta() && !preview) accesoCuenta(dom);
    if (foco) dom.querySelector(foco)?.focus({preventScroll:true});
  }
  function render(dom, campana, entries) {
    contexto = {dom, campana, entries, general:!campana, expandido:false, panel:!!dom.closest('.run')};
    return pintar();
  }
  async function portada(onIdentity) {
    const dom = document.getElementById('ranking');
    if (!dom) return;
    let store;
    try { store = window.localStorage; } catch { sinAlmacenamiento(); }
    const identity = await init({storage:store, optional:true});
    onIdentity?.(identity);
    return render(dom, null);
  }
  return {init, save, render, portada, actualizarIngreso};
})();
