// Vista común de la portada, la lista de fechas y el cierre de cada desafío.
window.CampanasAlbum = (() => {
  "use strict";
  const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const icono = d => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' + d + '"/></svg>';
  const camiseta = icono("M8 3Q12 8 16 3L22 6 20 11 17 10V21H7V10L4 11 2 6Z");
  const candado = icono("M7 10V7a5 5 0 1 1 10 0v3M5 10h14v11H5zM12 14v3");
  const cerrar = '<button type="button" class="alb-x" aria-label="Cerrar" autofocus>×</button>';
  const formato = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });
  const porcentaje = (n, total) => formato.format(total ? 100 * n / total : 0);
  const enlace = '<button type="button" class="alb-enlace" data-album>' + camiseta + 'Mi colección</button>';

  function iniciar(indice, kits, marcas) {
    if (!indice || !kits || !window.kitFiguraSVG || !window.CampanasCamisetas) return null;
    if (!Object.values(indice).every(c => c.fechas?.length === c.total)) return null;
    // Una pestaña con el catálogo anterior puede recibir un índice más nuevo.
    const ids = CampanasCamisetas.modelos;
    if (!Object.values(indice).every(c => c.fechas.every(f => ids[f.rival] && (!f.propia || ids[f.propia])))) return null;
    const modelo = CampanasColeccion.crear(indice, CampanasCamisetas);
    const { fichas, partidos, campanas, torneos } = modelo;
    const todas = [...fichas.values()];
    if (todas.some(f => !kits[f.id])) return null;
    let estado = modelo.resolver(marcas);
    const ganada = f => estado.ganadas.has(f.id);
    const nombre = f => kits[f.id].equipo;
    const especial = f => f.campeona || f.especial;
    const distintivo = f => estado.sellos.has(f.id) ? "★ Campeón" : f.campeona ? "Del campeón" : f.especial ? "Especial" : "";
    const texto = (fichas, n = fichas.filter(ganada).length) =>
      n + " de " + fichas.length + " · " + porcentaje(n, fichas.length) + " %";
    const total = () => texto(todas, estado.ganadas.size);
    const clubes = new Map(todas.map(f => [f.club, nombre(f)]).sort((a,b) => a[1].localeCompare(b[1], "es")));
    const dibujo = f => ganada(f) ? kitFiguraSVG(kits[f.id], {solo:true, ancho:180}) :
      kitFiguraSVG(null, {solo:true, bloqueada:true, ancho:180}) + '<span class="alb-candado">' + candado + '</span>';
    const progreso = (n, total) => '<progress value="' + n + '" max="' + total + '" aria-label="Camisetas conseguidas"></progress>';
    let panel, detalle, club = "", torneo = "", filtro = "todas";

    function actualizar(filas) {
      const anterior = estado;
      estado = modelo.resolver(filas);
      return modelo.novedades(anterior, estado);
    }
    function ventana(etiqueta, clase) {
      const d = document.createElement("dialog");
      d.className = "alb-dialog " + clase;
      d.setAttribute("aria-label", etiqueta);
      document.body.append(d);
      d.addEventListener("click", e => {
        if (e.target.closest(".alb-x")) d.close();
        const btn = e.target.closest("[data-ficha]");
        if (btn) abrirFicha(btn.dataset.ficha);
      });
      return d;
    }
    function tarjeta(f) {
      return '<button type="button" class="alb-ficha' + (ganada(f) ? " obtenida" : "") +
        (especial(f) ? " dorada" : "") + '" data-ficha="' + esc(f.id) + '" aria-label="' +
        esc([nombre(f), torneos[f.torneo].nombre, f.nombre, ganada(f) ? "Conseguida" : "Pendiente", distintivo(f)].join(" · ")) + '">' +
        '<span class="alb-temporada">' + esc(torneos[f.torneo].nombre) + '</span>' +
        (ganada(f) && diferir ? '<span class="alb-prenda" aria-hidden="true" data-dibujar="' + esc(f.id) + '"></span>' :
          '<span class="alb-prenda" aria-hidden="true">' + dibujo(f) + '</span>') +
        '<strong>' + esc(f.nombre) + '</strong><small>' + (distintivo(f) || (ganada(f) ? "✓ Conseguida" : "Por conseguir")) + '</small></button>';
    }
    // No crear los trazos de las estampas fuera del área visible del álbum.
    const diferir = "IntersectionObserver" in window ? new IntersectionObserver(entradas => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        diferir.unobserve(el);
        el.innerHTML = dibujo(fichas.get(el.dataset.dibujar));
      }
    }, {rootMargin: "250px"}) : null;
    function pintar() {
      diferir?.disconnect();
      const aceptada = f => (!torneo || f.torneo === torneo) && (!club || f.club === club);
      const elegidas = todas.filter(aceptada);
      const porEstado = { todas: () => true, ganadas: ganada, pendientes: f => !ganada(f), especiales: especial };
      const grupos = new Map();
      for (const f of elegidas) {
        if (!grupos.has(f.club)) grupos.set(f.club, []);
        grupos.get(f.club).push(f);
      }
      for (const btn of panel.querySelectorAll("[data-filtro]")) {
        btn.setAttribute("aria-pressed", String(btn.dataset.filtro === filtro));
        btn.querySelector("span").textContent = elegidas.filter(porEstado[btn.dataset.filtro]).length;
      }
      const orden = [...grupos].sort(([a,fa],[b,fb]) =>
        Number(fb.some(ganada)) - Number(fa.some(ganada)) || clubes.get(a).localeCompare(clubes.get(b), "es"));
      const secciones = orden.map(([c, grupo]) => {
        const visibles = grupo.filter(porEstado[filtro]);
        if (!visibles.length) return "";
        return '<section class="alb-club"><h3><img src="escudos/' + esc(c) + '.png" loading="lazy" alt="">' +
          esc(clubes.get(c)) + '<small>' + texto(grupo) + '</small></h3><div class="alb-filas">' +
          visibles.map(tarjeta).join("") + '</div></section>';
      }).join("");
      panel.querySelector(".alb-grupos").innerHTML = secciones ||
        '<div class="alb-vacio">No hay camisetas con estos filtros. <button type="button" data-todas>Ver todas</button></div>';
      panel.querySelector(".alb-grupos").scrollTop = 0;
      panel.querySelectorAll("[data-dibujar]").forEach(el => diferir.observe(el));
    }
    function abrir() {
      club = torneo = ""; filtro = "todas";
      if (!panel) {
        panel = ventana("Mi colección", "alb-panel");
        panel.addEventListener("click", e => {
          const b = e.target.closest("[data-filtro]");
          if (b) { filtro = b.dataset.filtro; pintar(); }
          if (e.target.closest("[data-todas]")) {
            club = torneo = ""; filtro = "todas"; contenido();
          }
        });
        panel.addEventListener("change", e => {
          if (e.target.name === "club") club = e.target.value;
          if (e.target.name === "torneo") torneo = e.target.value;
          pintar();
        });
        panel.onclose = () => { diferir?.disconnect(); panel.replaceChildren(); };
      }
      function contenido() {
        const opcion = (id, texto, valor) => '<option value="' + esc(id) + '"' + (valor === id ? " selected" : "") + '>' + esc(texto) + '</option>';
        panel.innerHTML = '<div class="alb-cabeza"><div><h2>Mi colección</h2><span>' + total() + '</span></div>' +
          progreso(estado.ganadas.size, todas.length) + cerrar + '</div>' +
          '<div class="alb-controles"><div class="alb-elegir"><select aria-label="Equipo" name="club"><option value="">Todos los equipos</option>' +
          [...clubes].map(([c,n]) => opcion(c, n + " · " + texto(todas.filter(f => f.club === c)), club)).join("") +
          '</select><select aria-label="Torneo" name="torneo"><option value="">Todos los torneos</option>' +
          Object.entries(torneos).map(([t,v]) => opcion(t, v.nombre + " · " + texto(todas.filter(f => f.torneo === t)), torneo)).join("") +
          '</select></div><div class="alb-filtros">' +
          [["todas","Todas"],["ganadas","Conseguidas"],["pendientes","Pendientes"],["especiales","Especiales"]].map(([k,n]) =>
            '<button type="button" data-filtro="' + k + '">' + n + ' <span></span></button>').join("") +
          '</div></div><div class="alb-grupos" tabindex="0" aria-live="polite"></div>' +
          '<p class="alb-ayuda">Sumá el 70 % y ganá la del rival. En la Copa ganás las dos. Tocá una camiseta para ver dónde conseguirla.</p>';
        pintar();
      }
      contenido();
      panel.showModal();
    }

    function reto(p) {
      const c = campanas.get(p.campana), pts = estado.puntos.get(p.id);
      const gano = pts >= p.meta;
      const rival = nombre(fichas.get(p.premios[0]));
      const accion = gano ? "Ver" : pts === undefined ? "Jugar" : "Seguir";
      const ruta = c.ruta + "&partido=" + encodeURIComponent(p.id) + (!gano && pts !== undefined ? "&desafio=1" : "");
      return '<a class="alb-reto" href="' + esc(ruta) + '"><span><b>' + esc(p.fecha) + ' · ' + esc(c.nombre) + ' vs. ' + esc(rival) +
        '</b><small>' + (gano ? "✓ Superado" : !estado.revelados.has(p.id) ? "Objetivo 70 %" : "Objetivo " + p.meta + " de " + p.maximo + " pts") +
        (pts === undefined ? "" : " · Tu marca " + pts) + (p.probable ? " · Uso probable" : "") + '</small></span><strong>' + accion + ' →</strong></a>';
    }
    function premio(c) {
      const n = estado.jugados.get(c.id) || 0;
      const pendiente = c.partidos.find(p => !estado.puntos.has(p.id));
      const ruta = c.ruta + (pendiente ? "&partido=" + encodeURIComponent(pendiente.id) : "");
      return '<a class="alb-reto" href="' + esc(ruta) + '"><span><b>' + esc(c.nombre) + '</b><small>' + n +
        ' de ' + c.partidos.length + ' partidos</small></span><strong>' + (!pendiente ? "✓ Completa" : n ? "Seguir →" : "Jugar →") + '</strong></a>';
    }
    function abrirFicha(id) {
      const f = fichas.get(id);
      if (!f) return;
      if (!detalle) {
        detalle = ventana("Detalle de la camiseta", "alb-detalle");
        detalle.onclose = () => detalle.replaceChildren();
      }
      const si = ganada(f);
      const opciones = f.partidos.slice().sort((a,b) => Number(estado.puntos.get(b.id) >= b.meta) - Number(estado.puntos.get(a.id) >= a.meta) || a.numero - b.numero);
      const camp = f.campanas.slice().sort((a,b) => Number(estado.completas.has(b.id)) - Number(estado.completas.has(a.id)));
      const sello = f.campeona && estado.sellos.has(f.id);
      const como = f.campeona ? (sello ? "★ Sello de campeón conseguido" : "Completá una campaña para ganar la camiseta y su sello de campeón.") :
        "Completá la campaña para ganar esta camiseta de la temporada.";
      detalle.innerHTML = '<div class="alb-frente' + (especial(f) ? " dorada" : "") + '">' + cerrar +
        '<span class="alb-temporada">' + esc(torneos[f.torneo].nombre) + '</span><h2>' + esc(nombre(f)) +
        '</h2><div class="alb-prenda" aria-hidden="true">' + dibujo(f) + '</div><strong>' + esc(f.nombre) +
        '</strong><p>' + (si ? "✓ Conseguida" : "Por conseguir") + (f.especial ? " · " + esc(f.especial) : "") + '</p></div>' +
        '<div class="alb-retos">' + (camp.length ? '<h3>Premio de campaña</h3><p>' + como + '</p>' +
        camp.map(premio).join("") : "") + (opciones.length ? '<h3>' + (si ? "Partidos de esta camiseta" : "Ganala en uno de estos partidos") +
        '</h3><p>Jugá con el primer equipo de cada cruce. Vale tu mejor marca por etapa.</p>' +
        opciones.map(reto).join("") : "") + '</div>';
      detalle.showModal();
      detalle.scrollTop = 0;
    }
    function festejo(ids, nuevo) {
      const premio = ids.some(id => estado.sellos.has(id));
      const titulo = premio ? "★ Premio de campeón" : ids.length === 1 ? "¡Ganaste una camiseta!" : "¡Ganaste " + ids.length + " camisetas!";
      return '<div class="alb-premio' + (nuevo ? " alb-nueva" : "") + '"><strong role="status">' +
        (nuevo || premio ? titulo : "Premios de la campaña") + '</strong><div class="alb-reparto">' +
        ids.map(id => {
          const f = fichas.get(id);
          return '<button type="button" data-ficha="' + esc(id) + '" class="' + (especial(f) ? "dorada" : "") + '">' +
            dibujo(f) + '<span>' + esc(nombre(f)) + '<small>' + esc(f.nombre) + '</small></span></button>';
        }).join("") + '</div>' + enlace + '</div>';
    }
    function objetivo(id) {
      const p = partidos.get(id);
      if (!p) return "";
      const faltan = p.premios.filter(i => !estado.ganadas.has(i));
      if (!faltan.length) return "✓ En tu colección";
      if (!estado.revelados.has(id)) return "70 % para ganar " + (faltan.length > 1 ? "las dos camisetas" : "la de " + nombre(fichas.get(faltan[0])));
      const puntos = estado.puntos.get(id) || 0;
      const diferencia = p.meta - puntos;
      return (puntos ? (diferencia === 1 ? "Falta " : "Faltan ") : "") + diferencia +
        (diferencia === 1 ? " punto" : " puntos") + " para ganar " + (faltan.length > 1 ? "las dos camisetas" : "la de " + nombre(fichas.get(faltan[0])));
    }
    function cierre(id, nuevas) {
      if (nuevas?.length) return festejo(nuevas, true);
      const p = partidos.get(id);
      if (!p) return "";
      return '<div class="alb-objetivo"><button type="button" data-ficha="' + esc(p.premios.find(i => !estado.ganadas.has(i)) || p.premios[0]) +
        '">' + camiseta + esc(objetivo(id)) + ' →</button></div>';
    }
    function resumen(id) {
      const c = campanas.get(id);
      return estado.completas.has(id) ? festejo(c.premios, false) : "";
    }
    document.addEventListener("click", e => {
      if (e.target.closest(".alb-dialog")) return;
      if (e.target.closest("[data-album]")) abrir();
      const b = e.target.closest("[data-ficha]");
      if (b) abrirFicha(b.dataset.ficha);
    });
    return { actualizar, objetivo, cierre, resumen, total, abrir };
  }
  return { iniciar, enlace, camiseta };
})();
