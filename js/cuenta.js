/* Cuenta de usuario (login opcional) — la cargan todas las páginas con #site-header.

   - Carga supabase-js y crea un cliente con la sesión guardada (localStorage del navegador).
   - Pone el botón de cuenta en el header ("Ingresar" o el avatar + usuario). No es una
     .header-pill, así que js/header-menu.js no lo mete en el ☰: queda siempre a la vista.
   - Expone window.TA_CUENTA para que las páginas firmen los votos con el usuario.

   Solo se vota como invitado después de comprobar que no hay sesión.
   El retorno OAuth se procesa exclusivamente en auth-retorno.html. */
(function () {
  const SB_URL = typeof SUPABASE_URL === 'string' ? SUPABASE_URL : '';
  const SB_KEY = typeof SUPABASE_KEY === 'string' ? SUPABASE_KEY : '';
  const LIB = '/js/vendor/supabase-2.45.4.js';
  const CLAVE_SESION = 'tribunapp-auth';

  const retorno = location.pathname === '/auth-retorno.html';
  const produccion = SB_URL === 'https://ieujdkthaoujtnndkiqo.supabase.co';
  const habilitado = !!(SB_URL && SB_KEY) && (produccion
    ? location.origin === 'https://www.tribunapp.com.ar'
    : location.origin === window.TA_ORIGEN_PRUEBAS);
  let resolver, version = 0;
  let identidad;
  const authError = mensaje => Object.assign(new Error(mensaje), { votoMensaje: mensaje });
  const reintentar = 'No se pudo verificar tu sesión. Revisala antes de reintentar.';

  const subs = [];
  const C = window.TA_CUENTA = {
    avatares: Object.freeze({
      Original: '', Rojo: '#931f35,#ff555c', Dorado: '#fff195,#e6a506',
      Verde: '#075b46,#25e392', Violeta: '#512a8c,#cb8cff',
      Rosa: '#f585b5,#ffcee5', Negro: '#545461,#03040b', Naranja: '#943b14,#ff9138'
    }),
    avatar(nombre) {
      const color = Object.hasOwn(C.avatares, nombre) && C.avatares[nombre];
      if (!color) return '<img src="/favicon-192.png" alt="">';
      return `<span aria-hidden="true" class="ta-avatar" style="display:inline-block;background:linear-gradient(150deg,${color});mask:url(/favicon-192.png) center/contain no-repeat"></span>`;
    },
    listo: new Promise(r => { resolver = r; }),
    client: null, estadoListo: false, sinBiblioteca: false, habilitado,
    user: null,       // auth user (null = invitado)
    perfil: null,     // una fila antigua puede existir sin alias o club
    perfilCompleto() {
      return !!(C.user && C.perfil?.id === C.user.id &&
        /^[A-Za-z0-9_.]{3,20}$/.test(C.perfil.username || '') &&
        /^[a-z0-9]{2,48}$/.test(C.perfil.equipo_hincha || ''));
    },
    onCambio(fn) { subs.push(fn); },
    url: SB_URL,
    key: SB_KEY,
    cabecerasPublicas() {
      return SB_KEY.startsWith('sb_publishable_') ? { apikey: SB_KEY }
        : { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY };
    },
  };

  function cargarLib() {
    return new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = LIB; s.async = true;
      s.integrity = 'sha384-0w2KAL2YHP6wKOkUDzkCDGgVvfmHnj02DHeQ6XcHOgTfFsGyonKOpShMH1x6nk9o';
      s.crossOrigin = 'anonymous';
      const fin = setTimeout(() => ko(new Error('Tiempo de espera agotado')), 10000);
      s.onload = () => { clearTimeout(fin); ok(); };
      s.onerror = () => { clearTimeout(fin); ko(new Error('supabase-js no cargó')); };
      document.head.appendChild(s);
    });
  }

  // Sin SDK no interpretamos tokens. Incluso una sesión dañada o un ingreso en curso
  // impiden atribuir el voto a un invitado.
  function sinSesionGuardada() {
    try {
      return localStorage.getItem(CLAVE_SESION) === null &&
        localStorage.getItem(CLAVE_SESION + '-code-verifier') === null;
    } catch { return false; }
  }

  function cambiarIdentidad() {
    // Descartar también respuestas pendientes, borradores y vistas en memoria.
    ++version;
    C.estadoListo = false;
    C.user = C.perfil = null;
    document.body.hidden = true;
    location.reload();
  }

  async function refrescar(session) {
    const id = session?.user?.id || null;
    if (identidad !== undefined && identidad !== id) return cambiarIdentidad();
    identidad = id;
    const turno = ++version;
    C.estadoListo = false;
    C.user = session?.user || null;
    C.perfil = null;
    if (id) {
      const { data, error } = await C.client.from('perfiles')
        .select('id,username,equipo_hincha,publico,publicacion_confirmada,avatar,actualizado_at').eq('id', id).maybeSingle();
      if (turno !== version) return;
      if (error) throw authError(reintentar);
      C.perfil = data && { ...data, publico: data.publico === true && data.publicacion_confirmada === true };
    }
    C.estadoListo = true;
    pintarBoton();
    subs.forEach(fn => { try { fn(C); } catch { console.warn('No se pudo actualizar la vista.'); } });
  }

  async function sesion() {
    const { data, error } = await C.client.auth.getSession();
    if (error || !data) throw authError(reintentar);
    return data.session;
  }

  C.recargar = async () => refrescar(await sesion());

  C.firmaVoto = async function () {
    if (!habilitado) throw authError('Los votos están desactivados en esta vista previa.');
    if (!C.estadoListo) throw authError(reintentar);
    if (C.sinBiblioteca) {
      if (!sinSesionGuardada()) throw authError(reintentar);
      return { headers: C.cabecerasPublicas(), extra: {} };
    }
    if (!C.client) throw authError(reintentar);
    const turno = version;
    const actual = await sesion().catch(() => { throw authError(reintentar); });
    if (!C.estadoListo || turno !== version || (actual?.user?.id || null) !== identidad) {
      throw authError(reintentar);
    }
    if (!actual) return { headers: C.cabecerasPublicas(), extra: {} };
    if (!actual.access_token || !C.perfilCompleto() || C.perfil.id !== identidad) {
      throw authError('Completá o revisá tu perfil antes de votar.');
    }
    return { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + actual.access_token },
      extra: { user_id: identidad } };
  };

  // ---------- botón del header ----------
  let btn;
  function pintarBoton() {
    const header = document.getElementById('site-header');
    const acts = header && header.querySelector('.header-actions');
    if (!acts) return;
    if (!btn) {
      const css = document.createElement('style');
      css.textContent = `
        .cuenta-btn { display: flex; align-items: center; gap: 7px; height: 36px; padding: 0 12px 0 10px; flex: 0 0 auto;
          border-radius: 10px; text-decoration: none; color: #fff; font-family: 'Barlow Condensed', sans-serif;
          font-size: 13px; letter-spacing: .5px; background: rgba(245,197,24,.12); border: 1px solid rgba(245,197,24,.35); }
        .cuenta-btn:hover { background: rgba(245,197,24,.22); }
        .cuenta-btn svg { width: 16px; height: 16px; color: #f5c518; flex: 0 0 auto; }
        .cuenta-btn img, .cuenta-btn .ta-avatar { width: 22px; height: 22px; object-fit: contain; flex: 0 0 auto; }
        .cuenta-btn .cb-txt { max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .cuenta-btn.falta { border-color: #f5c518; box-shadow: 0 0 0 2px rgba(245,197,24,.25); }
        @media (max-width: 560px) { .cuenta-btn { width: 36px; padding: 0; justify-content: center; } .cuenta-btn .cb-txt { display: none; } }`;
      document.head.appendChild(css);
      btn = document.createElement('a');
      btn.className = 'cuenta-btn';
      const menu = acts.querySelector('.header-menu-btn');
      acts.insertBefore(btn, menu || null);
    }
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>';
    btn.href = '/cuenta.html';
    btn.classList.toggle('falta', !!C.user && !C.perfilCompleto());
    if (C.perfilCompleto()) {
      btn.innerHTML = `${C.avatar(C.perfil.avatar)}<span class="cb-txt">${esc(C.perfil.username || 'Mi cuenta')}</span>`;
      btn.title = 'Mi cuenta';
    } else if (C.user) {
      btn.innerHTML = `${ICO}<span class="cb-txt">Completar perfil</span>`;
      btn.title = 'Completá tu perfil';
    } else {
      btn.innerHTML = `${ICO}<span class="cb-txt">Ingresar</span>`;
      btn.title = 'Ingresar con Google';
    }
    window.dispatchEvent(new Event('resize'));   // header-menu.js vuelve a medir
  }

  async function init() {
    let codigo = null, cancelado = false;
    if (retorno) {
      const consulta = new URLSearchParams(location.search);
      const fragmento = new URLSearchParams((location.hash || '').slice(1));
      cancelado = (consulta.get('error') || fragmento.get('error')) === 'access_denied';
      codigo = cancelado ? null : consulta.get('code');
      history.replaceState(null, '', location.pathname);
    } else pintarBoton();
    try {
      if (!habilitado) {
        if (retorno) location.replace('/cuenta.html?ingreso=error');
        return;
      }
      try {
        await cargarLib();
        if (!window.supabase?.createClient) throw new Error('Biblioteca incompleta');
      } catch (error) {
        if (retorno) throw error;
        C.sinBiblioteca = true;
        window.addEventListener('storage', e => {
          if (!e.key || e.key === CLAVE_SESION || e.key === CLAVE_SESION + '-code-verifier') cambiarIdentidad();
        });
        window.addEventListener('pageshow', e => { if (e.persisted) cambiarIdentidad(); });
        if (sinSesionGuardada()) await refrescar(null);
        return;
      }
      C.client = window.supabase.createClient(SB_URL, SB_KEY, {
        // El SDK 2.45 también copia la clave pública a Authorization sin sesión.
        // Conservar sólo los tokens de una sesión real en ese encabezado.
        global: { fetch(url, init = {}) {
          const headers = new Headers(init.headers);
          if (SB_KEY.startsWith('sb_publishable_') && headers.get('Authorization') === 'Bearer ' + SB_KEY) {
            headers.delete('Authorization');
          }
          return fetch(url, { ...init, headers });
        } },
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false,
          flowType: 'pkce', storageKey: CLAVE_SESION },
      });
      if (retorno) {
        if (!codigo) throw authError(reintentar);
        const { data, error } = await C.client.auth.exchangeCodeForSession(codigo);
        if (error || !data?.session) throw authError(reintentar);
        location.replace('/cuenta.html');
        return;
      }
      await C.recargar();
      C.client.auth.onAuthStateChange((ev, session) => {
        if ((session?.user?.id || null) !== identidad) return cambiarIdentidad();
        if (ev === 'USER_UPDATED') setTimeout(() => C.recargar().catch(() => { C.estadoListo = false; }), 0);
      });
      // Volver desde el historial no debe restaurar datos de otra sesión.
      window.addEventListener('pageshow', e => { if (e.persisted) cambiarIdentidad(); });
    } catch {
      C.estadoListo = false;
      if (retorno) location.replace(cancelado ? '/cuenta.html?ingreso=cancelado' : '/cuenta.html?ingreso=error');
    } finally {
      resolver(C);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
