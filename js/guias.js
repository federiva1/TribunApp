// Al subir los tutoriales públicos, asociar cada guía a su ID de video horizontal.
// Ejemplo de formato: { inicio: 'ID de 11 caracteres' }. Sin ID se usa el MP4 local.
const videosYouTube = {};

const dialogo = document.querySelector('dialog');
const visor = document.getElementById('visor');
const cerrar = document.getElementById('cerrar');
const destino = document.getElementById('destino');
const filtros = document.querySelector('.filtros');
const tarjetas = [...document.querySelectorAll('.grid article')];
const idValido = id => /^[a-zA-Z0-9_-]{11}$/.test(videosYouTube[id] || '');

function filtrar(grupo) {
  for (const boton of filtros.children) {
    boton.setAttribute('aria-pressed', String(grupo === boton.dataset.grupo));
  }
  for (const guia of tarjetas) guia.hidden = grupo !== 'todas' && grupo !== guia.dataset.grupo;
}
filtros.hidden = false;
for (const boton of filtros.children) boton.onclick = () => filtrar(boton.dataset.grupo);

function reproducir(id, titulo) {
  const guia = document.getElementById(id);
  const accion = guia.querySelector('.accion') || document.querySelector('.volver');
  destino.href = accion.href;
  destino.textContent = (id === 'inicio' ? 'Ir a Clubes' : accion.textContent.replace(' →','')) + ' →';
  document.getElementById('nombre-video').textContent = titulo;
  const local = !idValido(id);
  const vertical = local && matchMedia('(max-width: 600px) and (orientation: portrait)').matches;
  dialogo.classList.toggle('vertical', vertical);
  const medio = document.createElement(local ? 'video' : 'iframe');
  medio.title = titulo;
  if (local) {
    medio.controls = true;
    medio.playsInline = true;
    medio.src = 'guias/' + id + (vertical ? '-vertical' : '') + '.mp4';
    medio.addEventListener('error', () => {
      if (medio.isConnected) visor.textContent = 'No se pudo cargar el video. Cerrá esta ventana y abrí los pasos escritos.';
    });
  } else {
    medio.allowFullscreen = true;
    medio.allow = 'encrypted-media; picture-in-picture; fullscreen';
    medio.referrerPolicy = 'strict-origin-when-cross-origin';
    medio.src = 'https://www.youtube-nocookie.com/embed/' + videosYouTube[id] + '?playsinline=1';
  }
  visor.replaceChildren(medio);
  dialogo.showModal();
  cerrar.focus();
  if (local) medio.play().catch(() => {}); // El control nativo sigue disponible.
}

for (const boton of document.querySelectorAll('.reproducir')) {
  const id = boton.dataset.video;
  const titulo = document.getElementById(id).querySelector('h1,h3').textContent;
  if (idValido(id)) {
    const aviso = document.createElement('span');
    aviso.className = 'proveedor';
    aviso.textContent = 'Reproducir con YouTube';
    boton.append(aviso);
    boton.setAttribute('aria-label', aviso.textContent + ' · ' + titulo);
  }
  boton.onclick = () => reproducir(id, titulo);
}
cerrar.onclick = () => dialogo.close();
dialogo.addEventListener('click', e => {
  if (e.target === dialogo) dialogo.close();
});
dialogo.addEventListener('close', () => {
  visor.querySelector('video')?.pause();
  visor.replaceChildren();
  visor.textContent = '';
});
