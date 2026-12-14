// Solo Privacidad solicita el nombre y el domicilio. Hay un enlace directo sin JavaScript.
(async () => {
  const enlace = document.getElementById('contacto');
  const estado = document.getElementById('aviso-contacto');
  const titular = document.getElementById('datos-responsable');
  if (location.origin !== 'https://www.tribunapp.com.ar') {
    estado.textContent = 'Vista previa. Los datos de contacto se reservan para el sitio publicado.';
    estado.hidden = false;
    enlace.textContent = 'Contacto reservado en esta vista previa';
    enlace.removeAttribute('href');
    return;
  }
  try {
    const r = await fetch(enlace.href, {
      headers: { Accept: 'application/json' }, credentials: 'omit', cache: 'no-store', redirect: 'error'
    });
    if (!r.ok) throw new Error();
    const datos = await r.json();
    if (!datos.correo || (titular && (!datos.nombre || !datos.domicilio))) throw new Error();
    if (titular) {
      titular.querySelector('[data-campo="nombre"]').textContent = datos.nombre;
      titular.querySelector('[data-campo="domicilio"]').textContent = datos.domicilio;
      titular.hidden = false;
    }
    enlace.textContent = datos.correo;
    enlace.href = 'mailto:' + datos.correo;
  } catch {
    estado.textContent = 'No pudimos cargar los datos de contacto. Probá el enlace al final de la página.';
    estado.hidden = false;
  }
})();
