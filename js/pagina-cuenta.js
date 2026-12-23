(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const U_RE = /^[A-Za-z0-9_.]{3,20}$/;
  const VISTAS = ['v-cargando', 'v-ingreso', 'v-completar', 'v-perfil', 'v-publico'];
  const ver = id => VISTAS.forEach(v => { $('#' + v).hidden = v !== id; });
  const params = new URLSearchParams(location.search);
  const AQUI = location.origin + '/auth-retorno.html';
  // ?volver=: adónde ir después de ingresar. Solo páginas del sitio (nada de otros dominios).
  const VOLVER_RE = /^[a-z0-9-]+\.html(\?[^#\s]*)?(#[\w-]*)?$/i;
  try {
    const v = params.get('volver');
    if (v && VOLVER_RE.test(v)) sessionStorage.setItem('ta_volver', JSON.stringify({ url: v, t: Date.now() }));
  } catch (e) {}
  function irAVolver() {
    try {
      const v = JSON.parse(sessionStorage.getItem('ta_volver') || 'null');
      sessionStorage.removeItem('ta_volver');
      if (v && VOLVER_RE.test(v.url) && Date.now() - v.t < 3600e3) { location.replace(v.url); return true; }
    } catch (e) {}
    return false;
  }
  let EQUIPOS = [];
  const nombreClub = slug => (EQUIPOS.find(e => e.slug === slug) || {}).nombre || slug;

  function msg(el, tipo, html) { $(el).innerHTML = html ? `<div class="msg ${tipo}">${html}</div>` : ''; }
  function traducir(e) {
    const m = (e && (e.message || e.error_description || e)) + '';
    if (/rate limit|too many|security purposes/i.test(m)) return 'Demasiados intentos seguidos. Esperá un minuto y probá de nuevo.';
    if (/perfiles_username_unico|duplicate key/i.test(m)) return 'Ese nombre de usuario ya está tomado.';
    return 'No se pudo completar la operación. Reintentá.';
  }

  // ---------- bloque de perfil (usuario + club + público), repetido en 2 formularios ----------
  const sinConsulta = 'No se pudo verificar el nombre de usuario. Revisá tu conexión y reintentá.';
  function armarBloques() {
    document.querySelectorAll('.bloque-perfil').forEach(b => {
      b.appendChild($('#tpl-perfil').content.cloneNode(true));
      for (const nombre of Object.keys(C().avatares)) {
        b.querySelector('[data-avatares]').insertAdjacentHTML('beforeend',
          `<label title="${nombre}"><input type="radio" name="avatar" aria-label="${nombre}" value="${nombre}" ${nombre === 'Original' ? 'checked' : ''}>${C().avatar(nombre)}</label>`);
      }
      const sel = b.querySelector('select');
      EQUIPOS.forEach(e => sel.insertAdjacentHTML('beforeend', `<option value="${esc(e.slug)}">${esc(e.nombre)}</option>`));
      const img = b.querySelector('[data-esc]');
      sel.addEventListener('change', () => { img.hidden = !sel.value; if (sel.value) img.src = `escudos/${sel.value}.png`; });
      const inp = b.querySelector('[name=username]'), ay = b.querySelector('[data-u-ayuda]');
      let t;
      inp.addEventListener('input', () => {
        clearTimeout(t);
        const u = inp.value.trim();
        inp.dataset.ok = '';
        if (!u) { ay.className = 'ayuda'; ay.textContent = '3 a 20 caracteres: letras, números, punto o guion bajo.'; return; }
        if (!U_RE.test(u)) { ay.className = 'ayuda mal'; ay.textContent = 'Solo letras, números, punto o guion bajo (3 a 20).'; return; }
        if (inp.dataset.propio && inp.dataset.propio.toLowerCase() === u.toLowerCase()) { ay.className = 'ayuda ok'; ay.textContent = 'Es tu usuario actual.'; inp.dataset.ok = '1'; return; }
        ay.className = 'ayuda'; ay.textContent = 'Revisando…';
        t = setTimeout(async () => {
          const libre = await disponible(u);
          if (inp.value.trim() !== u) return;
          inp.dataset.ok = libre ? '1' : '';
          ay.className = 'ayuda ' + (libre ? 'ok' : 'mal');
          ay.textContent = libre === null ? sinConsulta : libre ? '¡Disponible!' : 'Ya está tomado, probá otro.';
        }, 350);
      });
    });
  }
  function leerBloque(form) {
    const b = form.querySelector('.bloque-perfil');
    return {
      avatar: b.querySelector('[name=resumen]').checked ? b.querySelector('[name=avatar]:checked')?.value : null,
      username: b.querySelector('[name=username]').value.trim(),
      equipo_hincha: b.querySelector('[name=equipo]').value,
      publico: b.querySelector('[name=publico]').checked,
      publicacion_confirmada: b.querySelector('[name=publico]').checked,
    };
  }
  function llenarBloque(form, p) {
    const b = form.querySelector('.bloque-perfil');
    const inp = b.querySelector('[name=username]');
    inp.value = p.username || ''; inp.dataset.propio = p.username || '';
    const sel = b.querySelector('[name=equipo]'); sel.value = p.equipo_hincha || ''; sel.dispatchEvent(new Event('change'));
    b.querySelector('[name=resumen]').checked = !!p.avatar;
    for (const radio of b.querySelectorAll('[name=avatar]')) radio.checked = radio.value === (p.avatar || 'Original');
    b.querySelector('[name=publico]').checked = !!p.avatar && p.publico === true;
    if (p.username) inp.dispatchEvent(new Event('input'));
  }
  async function disponible(u) {
    try {
      const { data, error } = await C().client.rpc('username_disponible', { u });
      return error || typeof data !== 'boolean' ? null : data;
    } catch { return null; }
  }
  async function validarPerfil(p, propio) {
    if (!Object.hasOwn(C().avatares, p.avatar)) return 'Elegí un avatar y confirmá los datos visibles.';
    if (!U_RE.test(p.username)) return 'El nombre de usuario tiene que tener de 3 a 20 caracteres: letras, números, punto o guion bajo.';
    if (!EQUIPOS.some(e => e.slug === p.equipo_hincha)) return 'Elegí de qué club sos hincha.';
    if (!propio || propio.toLowerCase() !== p.username.toLowerCase()) {
      const libre = await disponible(p.username);
      if (libre === null) return sinConsulta;
      if (!libre) return 'Ese nombre de usuario ya está tomado.';
    }
    return '';
  }
  const C = () => window.TA_CUENTA;
  const ocupado = (form, si) => form.querySelectorAll('button[type=submit]').forEach(b => { b.disabled = si; });

  // ---------- ingresar con Google ----------
  $('#b-google').addEventListener('click', async () => {
    const btn = $('#b-google');
    if (!C().estadoListo || !C().habilitado || !C().client) return;
    btn.disabled = true;
    try {
      const { error } = await C().client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: AQUI, queryParams: { prompt: 'select_account' } }
      });
      if (error) throw error;
    } catch (error) {
      btn.disabled = false;
      msg('#m-ingreso', 'mal', traducir(error));
    }
  });

  // Google no deja ingresar desde el navegador que traen adentro Instagram, Facebook, TikTok, etc.
  // (error 403 disallowed_useragent): avisamos y ofrecemos abrir la página en el navegador.
  function appInterna() {
    const ua = navigator.userAgent || '';
    if (/Instagram/.test(ua)) return 'Instagram';
    if (/FBAN|FBAV|FB_IAB|FB4A|FBIOS/.test(ua)) return 'Facebook';
    if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'TikTok';
    if (/Snapchat/.test(ua)) return 'Snapchat';
    if (/\bLine\//.test(ua)) return 'LINE';
    if (/Android.*; wv\)/.test(ua)) return 'esta app';
    return '';
  }
  function avisoAppInterna() {
    const app = appInterna(), box = $('#app-interna');
    if (!app) return;
    const android = /Android/i.test(navigator.userAgent);
    const url = location.href.split('#')[0];
    const chrome = 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
    box.innerHTML = `Estás adentro de <b>${esc(app)}</b> y Google no deja ingresar desde ahí. `
      + (android ? 'Abrí esta página en Chrome' : 'Tocá los tres puntitos (⋯) y elegí <b>Abrir en el navegador</b>')
      + ', o copiá el link y pegalo en tu navegador.'
      + `<div class="acc">${android ? `<a href="${esc(chrome)}">Abrir en Chrome</a>` : ''}<button type="button" id="b-copiar">Copiar el link</button></div>`;
    box.hidden = false;
    $('#b-copiar').onclick = async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {
        const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
        try { ok = document.execCommand('copy'); } catch (e2) {} t.remove();
      }
      $('#b-copiar').textContent = ok ? '¡Copiado!' : url;
    };
  }

  // Los perfiles anteriores al login pueden tener club y ningún alias.
  // Conservar el ID de Supabase y actualizar esa fila sin crear otra.
  for (const modo of ['completar', 'editar']) {
    $('#f-' + modo).addEventListener('submit', async ev => {
      ev.preventDefault();
      const f = ev.target, p = leerBloque(f), c = C();
      const aviso = '#m-' + modo, id = c.user?.id;
      const perfilLeido = c.perfil;
      if (!c.estadoListo || !id) return msg(aviso, 'mal', 'Revisá tu sesión y recargá la página.');
      ocupado(f, true);
      try {
        const err = await validarPerfil(p, c.perfil?.username);
        if (err) return msg(aviso, 'mal', err);
        if (!c.estadoListo || c.user?.id !== id) return;
        const tabla = c.client.from('perfiles');
        // Usar la versión original, incluso si otra pestaña cambió la visibilidad.
        let op;
        if (perfilLeido) {
          op = tabla.update(p).eq('id', id);
          op = perfilLeido.actualizado_at == null
            ? op.is('actualizado_at', null)
            : op.eq('actualizado_at', perfilLeido.actualizado_at);
        } else {
          op = tabla.insert({ id, ...p });
        }
        const { data, error } = await op.select('id').maybeSingle();
        if (error) return msg(aviso, 'mal', traducir(error));
        if (!data && perfilLeido) {
          return msg(aviso, 'mal', 'El perfil cambió en otra pestaña o dispositivo. No guardamos esta edición. Recargá para ver la última versión.');
        }
        if (!data || data.id !== id || c.user?.id !== id) throw new Error();
        await c.recargar();
        if (c.user?.id !== id || !c.perfilCompleto()) throw new Error();
        if (modo === 'editar') msg(aviso, 'ok', 'Cambios guardados.');
      } catch {
        msg(aviso, 'mal', 'No se pudo confirmar el perfil. Recargá la página antes de reintentar.');
      } finally { ocupado(f, false); }
    });
  }

  document.querySelectorAll('[data-salir]').forEach(b => b.addEventListener('click', async () => {
    b.disabled = true;
    try {
      const { error } = await C().client.auth.signOut({ scope: 'local' });
      if (error) throw error;
      sessionStorage.removeItem('ta_volver');
      location.replace('/cuenta.html');
    } catch {
      b.disabled = false;
      alert('No se pudo cerrar la sesión. Reintentá antes de dejar el dispositivo.');
    }
  }));

  // ---------- actividad (votos por club) ----------
  async function actividad(propioClub) {
    const { data, error } = await C().client.rpc('mi_actividad');
    if (error) return '<div class="vacio">No se pudo cargar tu actividad.</div>';
    const porClub = Object.create(null);
    let nf = 0, np = 0;
    for (const fila of data || []) {
      porClub[fila.club] = { f: fila.formaciones, p: fila.puntajes };
      nf += fila.formaciones; np += fila.puntajes;
    }
    if (!nf && !np) return '<div class="vacio">Todavía no hay votos. Armá una formación o puntuá a los jugadores después de un partido.</div>';
    const filas = Object.entries(porClub).sort((a, b) => (b[1].f + b[1].p) - (a[1].f + a[1].p)).map(([club, n]) => {
      const partes = [];
      if (n.f) partes.push(`${n.f} formaci${n.f === 1 ? 'ón' : 'ones'}`);
      if (n.p) partes.push(`${n.p} puntaje${n.p === 1 ? '' : 's'}`);
      return `<div class="act-row"><img src="escudos/${esc(club)}.png" alt="">
        <span class="n">${esc(nombreClub(club))}${club === propioClub ? ' <span class="propio">su club</span>' : ''}</span>
        <span class="c">${partes.join(' · ')}</span></div>`;
    }).join('');
    return `<div class="act-tot"><div><b>${nf}</b><span>Formaciones</span></div><div><b>${np}</b><span>Puntajes</span></div><div><b>${Object.keys(porClub).length}</b><span>Clubes</span></div></div>${filas}`;
  }

  // ---------- vistas ----------
  async function pintar() {
    const c = C();
    if (params.get('u')) return pintarPublico(params.get('u'));
    if (!c.user) {
      ver('v-ingreso');
      $('#b-google').disabled = false;
      avisoAppInterna();
      if (params.get('ingreso') === 'cancelado') {
        sessionStorage.removeItem('ta_volver');
        msg('#m-ingreso', 'ok', 'Cancelaste el ingreso con Google. Podés seguir como invitado.');
      } else if (params.get('ingreso') === 'error') {
        msg('#m-ingreso', 'mal', 'No se pudo ingresar con Google. Probá de nuevo.');
      }
      return;
    }
    if (!c.perfilCompleto()) {
      ver('v-completar');
      const f = $('#f-completar');
      if (!f.dataset.lleno) {
        llenarBloque(f, { username: c.perfil?.username || '', equipo_hincha: c.perfil?.equipo_hincha || '', publico: false });
        f.dataset.lleno = '1';
      }
      return;
    }
    if (irAVolver()) return;      // entró desde otra página (ej. Armá tu plantel): vuelve ahí
    const p = c.perfil;
    ver('v-perfil');
    $('#p-avatar').innerHTML = c.avatar(p.avatar);
    $('#p-user').textContent = p.username || 'Sin usuario';
    $('#p-club').textContent = 'Hincha de ' + nombreClub(p.equipo_hincha);
    $('#p-vis').className = 'chip ' + (p.publico ? 'pub' : 'priv');
    $('#p-vis').textContent = p.publico ? 'Perfil público' : 'Perfil privado';
    const lp = $('#p-link-pub'); lp.hidden = !p.avatar; lp.href = `cuenta.html?u=${encodeURIComponent(p.username || '')}`;
    llenarBloque($('#f-editar'), p);
    $('#p-act').innerHTML = await actividad(p.equipo_hincha);
    pintarPlanteles();
  }

  // ---------- planteles guardados (Armá tu plantel) ----------
  async function pintarPlanteles() {
    const box = $('#p-planteles');
    const { data, error } = await C().client.from('planteles_usuario').select('club,datos,actualizado_at')
      .eq('user_id', C().user.id).order('actualizado_at', { ascending: false });
    if (error) { box.className = 'vacio'; box.textContent = 'No se pudieron leer tus planteles.'; return; }
    if (!data || !data.length) {
      box.className = 'vacio';
      box.innerHTML = 'Todavía no guardaste ningún plantel. Entrá a <b>Armá tu plantel</b> desde la página de tu club: con la sesión iniciada se guarda solo.';
      return;
    }
    box.className = '';
    box.innerHTML = data.map(r => {
      const d = r.datos || {};
      const js = Array.isArray(d.jugadores) ? d.jugadores.filter(j => j?.estado === 'cancha').length : 0;
      const xi = Array.isArray(d.xi) ? d.xi.length : 0;
      const fecha = new Date(r.actualizado_at).toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric' });
      return `<div class="act-row"><img src="escudos/${esc(r.club)}.png" alt="">
        <span class="n">${esc(nombreClub(r.club))}<small>${js} jugadores${xi ? ' · 11 ' + (xi === 11 ? 'armado' : `con ${xi}`) : ''} · guardado el ${fecha}</small></span>
        <a class="abrir" href="plantel.html?c=${encodeURIComponent(r.club)}">Abrir</a>
        <button type="button" class="borrar" data-club="${esc(r.club)}">Borrar</button></div>`;
    }).join('');
    box.querySelectorAll('button.borrar').forEach(b => b.onclick = async () => {
      if (!confirm(`¿Borrar tu plantel de ${nombreClub(b.dataset.club)} de la cuenta?`)) return;
      b.disabled = true;
      const version = data.find(r => r.club === b.dataset.club)?.actualizado_at;
      const { data: borrado, error: e } = await C().client.from('planteles_usuario').delete()
        .eq('user_id', C().user.id).eq('club', b.dataset.club).eq('actualizado_at', version).select('club').single();
      if (e || !borrado) { b.disabled = false; alert('No se pudo borrar. Recargá y revisá la última versión.'); return; }
      pintarPlanteles();
    });
  }

  let indicePartidos;
  async function notasVisibles(fila) {
    const notas = Object.entries(fila.detalle || {});
    try {
      indicePartidos ||= await (await fetch('data/partidos/index.json')).json();
      const partido = indicePartidos.find(p => p.fecha === fila.fecha && [p.local,p.visitante].includes(fila.club));
      if (partido && /^[a-z0-9_-]+$/i.test(partido.id)) {
        const ficha = await (await fetch('data/partidos/' + partido.id + '.json')).json();
        const jugadores = ficha.jugadores[fila.club];
        const porId = new Map(jugadores.map(j => [String(j.id), j.nombre]));
        return notas.map(([id,nota]) => (porId.get(id) || (id === 'dt' ? 'DT' : 'Jugador')) + ' · ' + (nota ?? 'S/P')).join(' / ');
      }
    } catch { /* La ficha histórica puede dejar de estar disponible. */ }
    return 'Notas del partido · ' + notas.map(([,nota]) => nota ?? 'S/P').join(', ');
  }

  async function mostrarActividad(alias, pagina, destino) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'btn btn-sec';
    boton.textContent = 'Cargando…';
    boton.disabled = true;
    destino.append(boton);
    const {data,error} = await C().client.rpc('actividad_visible', {alias_buscado:alias, pagina});
    if (!error) {
      for (const fila of data || []) {
        const item = document.createElement('details');
        const titulo = document.createElement('summary');
        titulo.textContent = [fila.tipo,nombreClub(fila.club),fila.fecha?.split('-').reverse().join('/')].filter(Boolean).join(' · ');
        const texto = document.createElement('p');
        item.append(titulo,texto);
        destino.insertBefore(item,boton);
        item.addEventListener('toggle', async () => {
          if (!item.open || texto.textContent) return;
          if (fila.tipo === 'Puntajes') {
            texto.textContent = 'Cargando…';
            texto.textContent = await notasVisibles(fila);
          } else {
            const jugadores = fila.detalle || [];
            const grupo = titular => jugadores.filter(j => j.titular === titular).map(j => j.nombre).join(', ');
            const banco = grupo(false);
            texto.textContent = 'Titulares · ' + (grupo(true) || 'Sin elegir') + (banco ? ' / Banco · ' + banco : '');
          }
        });
      }
      if (data?.length !== 15) {
        if (!data?.length) boton.replaceWith(pagina ? 'Fin de la actividad.' : 'Sin actividad pública.');
        else boton.remove();
        return;
      }
    }
    boton.textContent = error ? 'Reintentar' : 'Ver más';
    boton.disabled = false;
    boton.onclick = () => {
      boton.remove();
      mostrarActividad(alias, error ? pagina : pagina + 1, destino);
    };
  }

  async function pintarPublico(u) {
    ver('v-publico');
    const card = $('#pub-card');
    $('#pub-act-card').hidden = true;
    const destino = document.createElement('div');
    $('#pub-detalle').replaceChildren(destino);
    if (!U_RE.test(u)) { card.innerHTML = '<div class="vacio">Ese usuario no existe.</div>'; return; }
    const { data, error } = await C().client.rpc('resumen_perfil', { alias_buscado: u }).maybeSingle();
    if (error) { card.textContent = 'No se pudo consultar el perfil.'; return; }
    if (!data) { card.innerHTML = `<div class="vacio">El perfil de <b>${esc(u)}</b> es privado o no existe.</div>`; return; }
    card.innerHTML = `<div class="perfil-top">${C().avatar(data.avatar)}
      <div style="min-width:0"><div class="perfil-user">${esc(data.username)}</div><div class="perfil-club">${data.equipo_hincha ? 'Hincha de ' + esc(nombreClub(data.equipo_hincha)) : 'Perfil privado'}</div>
      </div></div>`;
    if (data.equipo_hincha) mostrarActividad(u, 0, destino);
    $('#pub-act-card').hidden = false;
    $('#pub-act').textContent = data.votos === 1 ? '1 voto' : data.votos + ' votos';
  }

  (async () => {
    // Perfiles admitidos por la política de cuentas. No depende de los ascensos de la Liga.
    try { EQUIPOS = await (await fetch('data/clubes_cuentas.json')).json(); } catch (e) { EQUIPOS = []; }
    EQUIPOS.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    armarBloques();
    await C()?.listo;
    if (!C()?.estadoListo || !C().client) {
      ver('v-ingreso');
      msg('#m-ingreso', 'mal', C()?.habilitado === false
        ? 'El acceso a cuentas reales está desactivado en esta vista previa.'
        : 'No se pudo verificar la sesión. Revisá tu conexión y recargá la página.');
      return;
    }
    C().onCambio(pintar);
    pintar();
  })();
})();
