// La marca "tu formación" es visual. Guardamos sólo el id del recibo del envío.
(() => {
  function key(id) {
    if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return null;
    const c = window.TA_CUENTA;
    if (c && !c.estadoListo) return null;
    return 'ta:formacion:' + (c?.user?.id || 'invitado') + ':' + id;
  }
  const pendientes = new Set();
  window.TA_VOTOS = {
    clave(k) {
      const c = window.TA_CUENTA;
      if (!c?.estadoListo) return null;
      return c.user ? 'ta:' + c.user.id + ':' + k : k;
    },
    enviar(url, opciones) {
      // Las vistas previas pueden leer resultados públicos, nunca escribir en la base real.
      if (new URL(url).hostname === 'ieujdkthaoujtnndkiqo.supabase.co' &&
          !['https://www.tribunapp.com.ar','https://tribunapp.com.ar'].includes(location.origin)) {
        throw Object.assign(new Error('Vista previa'), { votoMensaje: 'Los votos están desactivados en esta vista previa.' });
      }
      if (window.TA_CUENTA && (!window.TA_CUENTA.habilitado ||
          new URL(url).origin !== window.TA_CUENTA.url)) {
        throw Object.assign(new Error('Entorno de lectura'), { votoMensaje: 'Los votos están desactivados en este entorno.' });
      }
      return fetch(url, opciones);
    },
    conectarLike({ boton, fila, url, clave, dispositivo, leer, guardar, pintar }) {
      const id = fila.id;
      boton.type = 'button';
      boton.setAttribute('aria-label', 'Me gusta esta formación');
      boton.setAttribute('aria-pressed', String(!!leer()[id]));
      let aviso;
      boton.addEventListener('click', async () => {
        if (boton.disabled || pendientes.has(id)) return;
        pendientes.add(id);
        boton.disabled = true;
        if (aviso) aviso.remove();
        try {
          const res = await window.TA_VOTOS.enviar(url + '/rest/v1/rpc/toggle_formacion_like', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', apikey: clave, ...(clave?.startsWith('sb_publishable_') ? {} : { Authorization: 'Bearer ' + clave }) },
            body: JSON.stringify({ p_formacion_id: id, p_device_id: dispositivo() })
          });
          if (!res.ok) throw new Error('Error de envío');
          const [r] = await res.json();
          if (!Number.isSafeInteger(r?.likes) || r.likes < 0 || typeof r.liked !== 'boolean') {
            throw new Error('Respuesta incompleta');
          }
          // Leer de nuevo tras el envío para conservar likes de otras tarjetas.
          const mapa = leer();
          if (r.liked) mapa[id] = true; else delete mapa[id];
          guardar(mapa);
          fila.likes = r.likes;
          boton.setAttribute('aria-pressed', String(r.liked));
          pintar(r.likes, r.liked);
        } catch (e) {
          aviso = document.createElement('small');
          aviso.setAttribute('role', 'status');
          aviso.textContent = e?.votoMensaje || 'No se pudo confirmar el like. Actualizá la página para comprobarlo.';
          boton.after(aviso);
        } finally {
          pendientes.delete(id);
          boton.disabled = false;
        }
      });
    },
    recordar(id) {
      const k = key(id);
      try { if (k) localStorage.setItem(k, '1'); } catch {}
    },
    esMia(row) {
      const k = key(row.id);
      try { return !!k && localStorage.getItem(k) === '1'; } catch { return false; }
    },
    async duplicado(res, tabla) {
      if (res.status !== 409) return false;
      const err = await res.clone().json().catch(() => null);
      if (err?.code !== '23505') return false;
      const indices = tabla === 'formaciones'
        ? ['formaciones_unique_device_idx', 'formaciones_unique_user_idx']
        : ['puntajes_unique_user_idx', 'puntajes_unique_device_idx'];
      return indices.some(name => String(err.message).includes('"' + name + '"'));
    }
  };
})();
