// La marca "tu formación" es visual. Guardamos sólo el id del recibo del envío.
(() => {
  function key(id) {
    if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return null;
    const c = window.TA_CUENTA;
    if (c && !c.estadoListo) return null;
    return 'ta:formacion:' + (c?.user?.id || 'invitado') + ':' + id;
  }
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
      return fetch(url, opciones);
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
        : ['puntajes_unique_user_idx'];
      return indices.some(name => String(err.message).includes('"' + name + '"'));
    }
  };
})();
