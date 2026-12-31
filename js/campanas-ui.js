(async function () {
  "use strict";
  const app = document.getElementById("campanas");
  const C = window.CampanasCore;
  // Previa (previa.html): el juego acotado a una sola colección con `previa` (las semis, la final), sin la
  // biblioteca ni las medallas. Cada partido se juega con el once de `match.previa.club`. Con `previa.clubes`
  // (la final) el hincha elige la campaña de un club y juega sus partidos con el 11 de ese club (`hincha`).
  const Historia = window.CampanasHistoria, tabla = window.CampanasRanking;
  let recorrido = null, album = null;
  const PREVIA = window.FUTBOLERO_PREVIA || null;
  // Eventos de Google Analytics, solo en la previa (el tag gtag de la página; si no cargó, no pasa nada).
  // En GA: Informes → Interacción → Eventos (o Tiempo real). Nombres y parámetros en CLAUDE.md.
  const track = (name, params = {}) => {
    if (!PREVIA || typeof window.gtag !== "function") return;
    try { window.gtag("event", name, params); } catch (e) { /* sin analytics no se corta el juego */ }
  };
  const ETAPA_GA = { formation: "once", result: "resultado", scorers: "goleadores" };
  let ligaCruces = {};
  const escape = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (character) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
    );
  const modes = {
    formation: {
      title: "¿Te acordás del 11?",
      short: "El 11",
      image: "formation",
      description:
        "Los once en la cancha, con la camiseta de ese partido. Escribí los apellidos: 1 punto por jugador, aunque uses una pista.",
    },
    scorers: {
      title: "Goleadores",
      short: "Goleadores",
      image: "scorers",
      description:
        "¿Quién hizo cada gol? Tocalo en la cancha: 1 punto por gol acertado, hasta 4.",
    },
    result: {
      title: "Resultado",
      short: "Resultado",
      image: "result",
      description:
        "¿Cómo terminó? Exacto suma 4; si acertás el ganador o el empate, 1. Equivocarte no resta.",
    },
  };
  const routes = {
    classic: { title: "Clásico" },
    complete: { title: "Completo" },
  };
  let data, catalog = [], journeyIndex = [], kits = {}, loadingCollection = false, view = "library",
    teams,
    scope = new URLSearchParams(location.search).get("club") || "all",
    round = null;
  let tournamentScope = scope, medalClub = "all", medalState = "all", medalRoute = "complete";
  const storageError = () => {
    const notice = document.getElementById("storage-notice");
    notice.hidden = false;
    notice.textContent =
      "No pudimos guardar o recuperar el progreso de este navegador. Podés seguir jugando; los nuevos resultados se conservarán sólo mientras esta página siga abierta.";
  };
  let storage;
  try {
    storage = window.localStorage;
  } catch (_) {
    storageError();
    storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("No disponible");
      },
    };
  }
  const ranking = PREVIA?.file === 'data/campanas/previa-trofeo-2026.json' && window.PreviaRanking;
  let progress = ranking ? null : window.CampanasProgress.open(storage, storageError);
  const profile = window.CampanasProgress.openProfile(storage, storageError);
  const activity = PREVIA ? null : window.CampanasProgress.openActivity(storage, storageError);
  let selectedRoute = new URLSearchParams(location.search).get("route") || profile.get().route;
  // Número debajo de la figura, junto al nombre (botón Con número / Sin número; se recuerda).
  let showNumbers = PREVIA ? true : profile.get().numeros !== false;
  if (!routes[selectedRoute]) selectedRoute = "classic";
  const routeGames = () => C.routeMatches(data.matches, scope, selectedRoute);
  const routeStats = () => PREVIA ? previaStatus() : C.routeStatus(routeGames(), records(), data.id);
  const modeImage = (mode) => `<img class="mode-photo" src="assets/campanas/${modes[mode].image}.webp" alt="" width="768" height="432" loading="lazy">`;
  // Con sesión iniciada (js/cuenta.js) mostramos el usuario; sin cuenta se juega igual.
  const username = () => window.TA_CUENTA?.perfil?.username || "";
  const profileNav = () => PREVIA ? "" : `<div class="profile-nav">${username() ? `<a class="back nickname" href="cuenta.html">${escape(username())}</a>` : ""}${round ? "" : '<button class="primary" data-action="quick-play">Jugar →</button>'}<button class="archive-button" data-action="medals">Mis campañas ↗</button></div>`;
  const localNote = Historia ? '<section id="ranking" aria-label="Puntajes y perfil"></section>' : ranking ? `<section id="ranking" class="trofeo-tabla" aria-label="Rankings de la previa"></section>` : `<p class="local-note">Tus puntos${PREVIA ? "" : " y medallas"} se guardan en este navegador.</p>`;
  const localCrest = slug => slug === "argentina" ? "escudos/argentina-bandera.png" : `escudos/${slug}.png`;
  const crest = (slug, name, className = "") => {
    const match = data?.matches.find(m => m.homeSlug === slug || m.awaySlug === slug);
    const side = match?.homeSlug === slug ? "home" : "away";
    const external = match?.[side + "Crest"];
    const src = external && /^https:\/\/a\.espncdn\.com\//.test(external) ? external : localCrest(slug);
    return `<img class="${className}" src="${escape(src)}" alt="${escape(name)}" width="40" height="46">`;
  };
  function showLibrary() {
    return loadCollection("apertura-2026", "library");
  }
  function historicalLibrary() {
    const clubs = [...new Map(catalog.map(item => [item.clubSlug, item.club])).entries()];
    return `<section id="historical-campaigns" class="historical-library" aria-label="Campañas históricas" tabindex="-1"><div class="club-picker"><div><span class="eyebrow">LAS QUE NO TE OLVIDÁS</span><h2>Campañas históricas</h2><p class="muted">12 clubes y la Selección. ${catalog.length} historias. ¿Cuál vas a revivir?</p></div><label>Equipo <select id="history-club"><option value="all">Todos los equipos</option>${clubs.map(([slug,name])=>`<option value="${escape(slug)}">${escape(name)}</option>`).join("")}</select></label></div><div class="club-campaign-grid">${clubs.map(([slug,name])=>`<article class="club-campaign-card" data-club="${escape(slug)}"><div class="club-card-head">${crest(slug,name)}<h3>${escape(name)}</h3></div><div class="club-campaign-links">${catalog.filter(item=>item.clubSlug===slug).map(item=>`<button class="historical-card" data-collection="${escape(item.id)}"><strong>${escape(item.title.split(" · ").slice(1).join(" · "))}</strong><small>${item.matchCount} partidos <b aria-hidden="true">→</b></small></button>`).join("")}</div></article>`).join("")}</div></section>`;
  }
  async function loadCollection(id, target = "setup", nextScope) {
    if (loadingCollection) return;
    const item = catalog.find(c=>c.id===id);
    if (id !== "apertura-2026" && !item) return;
    loadingCollection = true;
    try {
      const response = await fetch(item?.file || "data/campanas/apertura-2026.json");
      if (!response.ok) throw new Error("No se pudo cargar la campaña");
      const next = await response.json();
      if (!next.matches?.length) throw new Error("Campaña sin partidos");
      data = next;
      const bySlug = new Map();
      data.matches.forEach(match => ["home", "away"].forEach(side => bySlug.set(match[side+"Slug"],match[side])));
      teams = [...bySlug].map(([slug,name])=>({slug,name})).sort((a,b)=>a.name.localeCompare(b.name,"es"));
      scope = data.clubSlug || nextScope || tournamentScope;
      if (!teams.some(team=>team.slug===scope)) scope="all";
      if (!data.clubSlug) tournamentScope = scope;
      view = target === "play" ? "setup" : target;
      updateUrl();
      showHome();focusMain();
      if (target === "play") start();
    } catch(error) {
      if (!data) throw error;
      showHome();
      const notice = document.createElement("p");notice.className="notice bad";notice.setAttribute("role","alert");notice.textContent="No pudimos cargar esa campaña. Volvé a intentarlo; tu progreso está guardado.";app.prepend(notice);
    } finally { loadingCollection=false; }
  }
  const records = () => esCampanas() ? previaEntries() :
    C.progressForClub(progress.list(), scope)
      .filter(
        (entry) =>
          entry.collectionId === data.id &&
          data.matches.some((match) => match.id === entry.matchId),
      );
  const scoped = () =>
    data.matches.filter(
      (match) => scope === "all" || match.homeSlug === scope || match.awaySlug === scope,
    );
  const scopeName = () => teams.find((team) => team.slug === scope)?.name || "Todos los equipos";
  function inicioOnceMovil() {
    return innerWidth <= 600 && esCampanas() && round?.mode === "formation" && !round.completed
      ? app.querySelector(".game-top") : null;
  }
  function focusMain() {
    app.focus({ preventScroll: true });
    const etapas = inicioOnceMovil();
    if (!etapas) return window.scrollTo({ top: 0, behavior: "instant" });
    // Si el mínimo táctil no entra, subir un poco más para despejar al arquero.
    const fin = app.querySelector(".play-main .pitch").getBoundingClientRect().bottom;
    const limite = innerHeight - app.querySelector(".play-bar").offsetHeight - 16;
    const inicio = fin - limite > etapas.getBoundingClientRect().top ? app.querySelector(".match-board") : etapas;
    const top = scrollY + Math.max(inicio.getBoundingClientRect().top, fin - limite);
    window.scrollTo({ top, behavior: "instant" });
  }
  function updateUrl() {
    const url = new URL(location.href);
    if (view === "library") { url.searchParams.delete("collection"); url.searchParams.delete("route"); }
    else { url.searchParams.set("collection", data.id); url.searchParams.set("route", selectedRoute); }
    if (!data.clubSlug && scope !== "all") url.searchParams.set("club",scope);
    else url.searchParams.delete("club");
    history.replaceState(null,"",url);
  }
  function clubSelect() {
    return `<label><span class="eyebrow">EQUIPO</span><select id="club-select" aria-label="Equipo"><option value="all">Todos los equipos</option>${teams.map(team=>`<option value="${escape(team.slug)}" ${scope===team.slug?"selected":""}>${escape(team.name)}</option>`).join("")}</select></label>`;
  }
  function showHome() {
    round = null;
    if (PREVIA) return showPrevia();
    if (view !== "library") return showSetup();
    app.innerHTML = `<div class="section-bar"><span class="eyebrow">FUTBOLERO · TRIBUNAPP</span>${profileNav()}</div>
      <section class="hero"><div><h1>Futbolero<br><span>¿te acordás del 11?</span></h1><div class="hero-tags"><span class="tag">30 CLUBES</span><a class="tag tag-link" href="#historical-campaigns">${catalog.length} CAMPAÑAS HISTÓRICAS</a><span class="tag">EL 11 · RESULTADO · GOLEADORES</span></div></div><div class="crest-wall" aria-label="Los 30 clubes del torneo">${teams.map(team=>crest(team.slug,team.name)).join("")}</div></section>
      <section class="mode-intro" aria-label="Cómo se juega"><div class="club-picker"><div><span class="eyebrow">UN PARTIDO, PASO A PASO</span><h2>Hasta 19 puntos por partido</h2><p class="muted">El 11 hace avanzar tu campaña (11 puntos). Después, el resultado (4) y los goleadores (hasta 4) son opcionales.</p></div></div><div class="mode-grid">${Object.entries(modes).sort(([a],[b])=>["formation","result","scorers"].indexOf(a)-["formation","result","scorers"].indexOf(b)).map(([mode,info],index)=>`<article class="mode-card mode-explainer">${modeImage(mode)}<div class="mode-body"><span class="eyebrow">${index===0?"01 · EL DESAFÍO · 11 PTS":"0"+(index+1)+" · BONUS · "+(mode==="result"?"4 PTS":"HASTA 4 PTS")}</span><h3>${info.title}</h3><p>${info.description}</p></div></article>`).join("")}</div></section>
      <section id="tournaments" class="tournament-library" aria-label="Torneos argentinos"><div class="club-picker"><div><span class="eyebrow">EMPEZÁ POR ACÁ</span><h2>Torneos argentinos</h2></div></div><div class="tournament-card"><div><span class="eyebrow">255 PARTIDOS · 30 CLUBES</span><h3>Apertura 2026</h3><p class="muted">Seguí a tu equipo o recorré el torneo entero.</p><span class="tag">CLÁSICO · COMPLETO</span></div><div class="tournament-choice">${clubSelect()}<button class="primary" data-collection="apertura-2026">Elegir recorrido →</button></div></div></section>
      ${historicalLibrary()}${localNote}`;
  }
  function showSetup() {
    view = "setup";
    const stats = routeStats();
    app.innerHTML = `<div class="section-bar"><button class="back" data-action="library">← Todas las campañas</button>${profileNav()}</div>
      <section class="hero campaign-hero"><div><span class="eyebrow">ELEGÍ TU RECORRIDO</span><h1>${escape(data.title)}</h1>${data.clubSlug ? "" : `<p>${escape(data.description)}</p>`}<div class="hero-tags"><span class="tag">${C.routeMatches(data.matches,scope,"complete").length} PARTIDOS JUGABLES</span><span class="tag">${escape(scopeName())}</span></div></div>${data.clubSlug ? crest(data.clubSlug,data.club,"campaign-crest") : ""}</section>
      ${data.clubSlug ? "" : `<div class="club-picker"><p class="muted">Jugá con tu club o con todos los equipos.</p>${clubSelect()}</div>`}
      <section aria-label="Recorrido"><div class="club-picker"><div><span class="eyebrow">01 · A TU RITMO</span><h2>¿Cómo querés jugar?</h2></div></div><div class="route-grid">${Object.keys(routes).map(key=>`<button class="route-card" data-route="${key}" aria-pressed="${selectedRoute===key}"><span class="route-name">${routes[key].title}</span> <strong>${C.routeMatches(data.matches,scope,key).length}</strong> <span>partidos</span></button>`).join("")}</div></section>
      <div class="route-status ${stats.complete?"earned":""}" role="status"><strong>${stats.complete?"✓ Recorrido completado":routes[selectedRoute].title+" · "+stats.done+" de "+stats.total+" partidos"}</strong><span>Completá el 11 de cada partido para ganar la medalla. Resultado y goleadores suman puntos extra.</span></div>
      <section class="campaign-start"><div><span class="eyebrow">02 · A LA CANCHA</span><h2>${stats.complete?"Recorrido completo":"Tu próximo partido"}</h2><p class="muted">Primero, ¿te acordás del 11? Después, el resultado y los goleadores.</p></div><div class="campaign-start-actions"><button class="primary" data-action="campaign-play">${stats.complete?"Ver mis partidos":stats.done?"Continuar campaña":"Empezar campaña"} →</button><button class="back" data-action="archive">Mi archivo ↗</button></div></section>
      ${localNote}`;
  }
  function showQuickPlay() {
    const recent = activity.list().find(item=>journeyIndex.some(c=>c.id===item.collectionId));
    const current = view === "setup" ? {collectionId:data.id,club:scope,route:selectedRoute}
      : recent;
    const remembered=journeyIndex.find(item=>item.id===current?.collectionId);
    let kind=remembered&&!remembered.clubSlug?"tournament":"history",
      historyClub=remembered?.clubSlug||"", historyCollection=remembered?.clubSlug?remembered.id:"",
      tournamentClub=current?.club||tournamentScope, route=routes[current?.route]?current.route:selectedRoute;
    let dialog=document.getElementById("quick-play-dialog");
    if(dialog) dialog.remove();
    dialog=document.createElement("dialog");dialog.id="quick-play-dialog";dialog.className="quick-play-dialog";
    dialog.setAttribute("aria-labelledby","quick-play-title");
    const tournament=journeyIndex.find(c=>c.id==="apertura-2026");
    const clubNames=[...new Map(tournament.matches.flatMap(m=>[[m.homeSlug,m.home],[m.awaySlug,m.away]])).entries()].sort((a,b)=>a[1].localeCompare(b[1],"es"));
    const historyClubs=[...new Map(catalog.map(item=>[item.clubSlug,{name:item.club,short:item.title.split(" · ")[0]}])).entries()];
    if(!clubNames.some(([slug])=>slug===tournamentClub)) tournamentClub="all";
    dialog.innerHTML=`<form id="quick-play-form"><div class="dialog-heading"><span class="eyebrow">DIRECTO A LA CANCHA</span><button type="button" class="back" data-close-quick aria-label="Cerrar">✕</button></div><h2 id="quick-play-title">¿Qué jugamos?</h2><div class="quick-kinds" role="group" aria-label="Tipo de campaña"><button type="button" data-quick-kind="history">Campañas históricas</button><button type="button" data-quick-kind="tournament">Apertura 2026</button></div><div id="quick-choices"></div><button class="primary quick-submit">Jugar →</button></form>`;
    document.body.append(dialog);
    const selection=()=>({id:kind==="history"?historyCollection:tournament.id,club:kind==="history"?historyClub:tournamentClub});
    const clubButton=(slug,name,short,selected)=>`<button type="button" class="quick-club" data-quick-club="${escape(slug)}" aria-label="${escape(name)}" aria-pressed="${selected}">${slug==="all"?'<span class="quick-all" aria-hidden="true">30</span>':`<img src="${escape(localCrest(slug))}" alt="" width="32" height="36">`}<span>${escape(short)}</span></button>`;
    const refresh=(focusSelector)=>{
      const {id,club}=selection(),item=journeyIndex.find(c=>c.id===id);
      dialog.querySelectorAll("[data-quick-kind]").forEach(button=>button.setAttribute("aria-pressed",button.dataset.quickKind===kind));
      const clubs=kind==="history"?historyClubs.map(([slug,{name,short}])=>clubButton(slug,name,short,slug===historyClub)).join("")
        :clubButton("all","Todos los equipos","Todos",tournamentClub==="all")+clubNames.map(([slug,name])=>clubButton(slug,name,historyClubs.find(([key])=>key===slug)?.[1].short||name,slug===tournamentClub)).join("");
      const campaigns=kind==="history"&&historyClub?`<fieldset class="quick-section"><legend>Campaña de ${escape(historyClubs.find(([slug])=>slug===historyClub)[1].short)}</legend><div class="quick-campaigns">${catalog.filter(c=>c.clubSlug===historyClub).map(c=>`<button type="button" data-quick-collection="${escape(c.id)}" aria-pressed="${historyCollection===c.id}">${escape(c.title.split(" · ").slice(1).join(" · "))}</button>`).join("")}</div></fieldset>`:"";
      dialog.querySelector("#quick-choices").innerHTML=`<fieldset class="quick-section"><legend>Equipo</legend><div class="quick-clubs ${kind==="tournament"?"tournament-clubs":""}">${clubs}</div></fieldset>${campaigns}${item?`<fieldset class="quick-section"><legend>¿Cómo querés jugar?</legend><div class="quick-routes">${Object.keys(routes).map(key=>`<button type="button" data-quick-route="${key}" aria-pressed="${route===key}"><span class="route-name">${routes[key].title}</span> <strong>${C.routeMatches(item.matches,club,key).length}</strong> <span>partidos</span></button>`).join("")}</div></fieldset>`:""}`;
      dialog.querySelector(".quick-submit").disabled=!item;
      if(focusSelector) dialog.querySelector(focusSelector)?.focus({preventScroll:true});
    };
    dialog.querySelector("form").addEventListener("click",event=>{
      const button=event.target.closest("button");if(!button)return;
      if(button.dataset.quickKind) {kind=button.dataset.quickKind;return refresh();}
      if(button.dataset.quickClub) {
        if(kind==="history") {
          if(historyClub!==button.dataset.quickClub) historyCollection="";
          historyClub=button.dataset.quickClub;
        } else tournamentClub=button.dataset.quickClub;
        return refresh(`[data-quick-club="${CSS.escape(button.dataset.quickClub)}"]`);
      }
      if(button.dataset.quickCollection) {historyCollection=button.dataset.quickCollection;return refresh(`[data-quick-collection="${CSS.escape(historyCollection)}"]`);}
      if(button.dataset.quickRoute) {route=button.dataset.quickRoute;return refresh(`[data-quick-route="${route}"]`);}
    });
    dialog.querySelector("[data-close-quick]").addEventListener("click",()=>dialog.close());
    dialog.querySelector("form").addEventListener("submit",event=>{
      event.preventDefault();
      const {id,club}=selection();if(!journeyIndex.some(c=>c.id===id))return;
      selectedRoute=route;
      dialog.close();loadCollection(id,"play",club);
    });
    refresh();dialog.showModal();dialog.querySelector(`[data-quick-kind="${kind}"]`).focus();
  }
  // ---------- Previa ----------
  const previaClub = (match) => match.previa?.club || "all";
  // Los partidos que anuncia la previa: la final o las dos semis (el archivo de las semis los llama `semis`).
  const previaCruces = () => data.previa?.cruces || data.previa?.semis || [];
  const previaClubes = () => data.previa?.clubes || [];
  // Con `previa.tipo: "campanas"` se elige entre campañas del mismo equipo: los partidos se agrupan por
  // `previa.grupo` y el once a adivinar sigue saliendo de `previa.club`.
  const esCampanas = () => data?.previa?.tipo === "campanas";
  const previaGrupo = (match) => match.previa?.grupo || previaClub(match);
  const esPorClub = () => data?.previa?.porClub === true;
  if (Historia) addEventListener("pageshow", event => { if (event.persisted) location.reload(); });
  function mostrarTabla() {
    if (esCampanas()) tabla.render(document.getElementById("ranking"), previaMatches()[0]?.historiaJuego.campana || null, progress.list());
    else if (ranking) ranking.render(hincha);
  }
  const nombreClub = (slug) => previaClubes().find(c => c.slug === slug)?.nombre || slug;
  // Cada partido tiene un identificador por equipo. La elección dura hasta volver al inicio.
  let hincha = null;
  const clubDe = (valor) => previaClubes().find(c => c.slug === valor || c.nombre.toLowerCase() === String(valor || "").toLowerCase())?.slug || null;
  function elegirHincha(slug, desde) {
    if (!clubDe(slug)) return;
    hincha = clubDe(slug);
    if (desde) track("previa_hincha", { club: hincha, desde });
  }
  // Los partidos de una campaña (por defecto, la elegida); sin clubes, todos los de la colección.
  const previaMatches = (club = hincha) => previaClubes().length ? data.matches.filter(m => previaGrupo(m) === club) : data.matches;
  // El progreso de la previa: cada partido con el once de su club.
  const previaEntries = (club = hincha) => {
    const matches = previaMatches(club), seleccion = new Map(matches.map(m => [m.id, m]));
    return progress.list().filter(entry => {
      const match = entry.collectionId === data.id && seleccion.get(entry.matchId);
      return !!match && (entry.mode !== "formation" || !entry.formationClub || entry.formationClub === "all" || entry.formationClub === previaClub(match));
    });
  };
  const previaStatus = (club = hincha) => C.routeStatus(previaMatches(club), previaEntries(club), data.id);
  function playPrevia(id, opcion = "", anterior) {
    const match = data.matches.find(m => m.id === id);
    if (!match) return;
    scope = previaClub(match);
    track("previa_jugar", { partido: id, club: scope });
    historicasUrl(id, opcion === "practica");
    start(id, false, opcion, anterior);
  }
  // Horario de cada cruce: de liga.json (si se reprograma, gana la API); sin él, lo del archivo.
  // (Las tarjetas de las semis con "Armá tu…" se sacaron de la previa el 2026-12-06, pedido de Fede.)
  const cruceLive = (cruce) => ligaCruces[cruce.id] || null;
  const cruceKickoff = (cruce) => new Date(cruceLive(cruce)?.status?.utcTime || cruce.kickoff);
  function cruceWhen(cruce) {
    const tz = "America/Argentina/Buenos_Aires", date = cruceKickoff(cruce), day = (d) => d.toLocaleDateString("en-CA", { timeZone: tz });
    const hour = date.toLocaleTimeString("es-AR", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false });
    const part = (options) => date.toLocaleDateString("es-AR", { timeZone: tz, ...options });
    const weekday = part({ weekday: "long" });
    return `${day(new Date()) === day(date) ? "Hoy" : `${weekday.charAt(0).toUpperCase() + weekday.slice(1)} ${part({ day: "numeric" })}/${part({ month: "numeric" })}`} · ${hour}`;
  }
  // La fecha real del partido: día, fecha completa y torneo con el número de fecha. Es la pista que ubica el 11,
  // así que va con peso tanto en la tarjeta como arriba del marcador.
  function fechaPartido(match) {
    const tz = "America/Argentina/Buenos_Aires", date = new Date(match.dateISO);
    if (Number.isNaN(date.getTime())) return { dia: "", fecha: match.date, torneo: match.zone || "" };
    const dia = date.toLocaleDateString("es-AR", { timeZone: tz, weekday: "long" });
    return { dia: dia.charAt(0).toUpperCase() + dia.slice(1),
      fecha: date.toLocaleDateString("es-AR", { timeZone: tz, day: "numeric", month: "long", year: "numeric" }),
      torneo: match.zone || "" };
  }
  const fechaBloque = (match) => {
    const f = fechaPartido(match);
    return `<div class="fecha-partido">${f.dia ? `<span class="fecha-partido-dia">${escape(f.dia)}</span>` : ""}<b class="fecha-partido-dato">${escape(f.fecha)}</b><span class="fecha-partido-torneo">${escape(f.torneo)}${match.stadium ? ` · ${escape(match.stadium)}` : ""}</span></div>`;
  };
  // "Rosario Central ganó 2 a 0 por penales" (la semi de 2023, que terminó 0-0).
  function penalesTexto(match) {
    const p = match.penalties, gana = p.home > p.away ? "home" : "away", otro = gana === "home" ? "away" : "home";
    return `${match[gana]} ganó ${p[gana]} a ${p[otro]} por penales`;
  }
  function previaMatchCard(match, index, entries, total) {
    const club = previaClub(match), side = match.homeSlug === club ? "home" : "away";
    const mine = entries.filter(e => e.matchId === match.id), formed = mine.some(e => e.mode === "formation");
    const points = C.progressForClub(mine, club).reduce((n, e) => n + Math.max(0, e.bestScore), 0);
    const next = formed ? C.pendingModes(match, mine, mine)[0] : "formation", revealed = C.resultRevealed(match, mine);
    // La frase de cada partido de la final (`historia`) cuenta cómo terminó: aparece recién con el resultado a la vista.
    const eyebrow = match.previa.historia ? `Partido ${index + 1} de ${total}` : `${String(index + 1).padStart(2, "0")} · ${match.previa.titulo}`;
    const historia = revealed && !next && match.previa.historia ? `<p class="previa-historia">${escape(match.previa.historia)}${match.penalties ? `<span>${escape(penalesTexto(match))}</span>` : ""}</p>` : "";
    return `<article class="previa-match ${formed ? "done" : ""}"><span class="eyebrow">${escape(eyebrow)}</span><div class="archive-score">${crest(match.homeSlug, match.home)}<b>${revealed ? escape(match.score) : "? — ?"}</b>${crest(match.awaySlug, match.away)}</div><h3>${escape(match.home)} — ${escape(match.away)}</h3>${historia}${fechaBloque(match)}<p class="previa-xi">El 11 de ${escape(match[side])}${formed ? ` · <b>${points} pts</b>` : ""}</p><div class="previa-match-actions"><button class="${formed && !next || previaClubes().length ? "secondary" : "primary"}" data-previa-play="${escape(match.id)}">${!formed ? (previaClubes().length ? "Jugar este partido →" : "Jugar →") : next ? "Seguir con los bonus →" : "Ver el partido →"}</button>${formed ? `<button class="back" data-previa-replay="${escape(match.id)}">↺ Jugar de nuevo</button>` : ""}</div></article>`;
  }
  function historicasUrl(id = null, practica = false) {
    if (!esCampanas()) return;
    const url = new URL(location.href);
    if (hincha) url.searchParams.set("equipo", hincha);
    else url.searchParams.delete("equipo");
    if (practica) url.searchParams.set("practica", "1");
    else url.searchParams.delete("practica");
    if (id) url.searchParams.set("partido", id);
    else url.searchParams.delete("partido");
    url.searchParams.delete("desafio");
    url.hash = "";
    history.replaceState(null, "", url);
    tabla.actualizarIngreso();
  }
  function showPrevia() {
    recorrido = null;
    historicasUrl();
    round = null; view = "previa";
    const cruces = previaCruces(), clubes = previaClubes(), nombre = data.previa?.nombre || "Previa de las semis";
    const cuantos = previaMatches(clubes.length ? clubes[0].slug : undefined).length;
    if (clubes.length) {
      const nav = esCampanas() ? `<nav class="hist-nav" aria-label="Campañas">
        <a href="campanas.html" aria-label="Volver a Campañas"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>Campañas</a>
        ${album ? CampanasAlbum.enlace : ""}
        ${hincha && esPorClub() ? '<button class="back" data-action="previa-inicio">Cambiar equipo</button>' : ""}</nav>` : "";
      // La campaña abierta ya lleva la tabla junto al calendario.
      app.innerHTML = nav + portada() + (esCampanas() && hincha ? "" : localNote);
      mostrarTabla();
      return;
    }
    const hero = `<section class="hero previa-hero"><div class="previa-hero-text"><span class="eyebrow">${escape(nombre.toUpperCase())}</span><h1 class="previa-title"><span class="fit-line">Reviví el cruce,</span><span class="fit-line">jugá con nosotros</span></h1><p>${escape(data.description)}</p><div class="hero-tags"><span class="tag">${cuantos} PARTIDOS</span><span class="tag">EL 11 · RESULTADO · GOLEADORES</span></div></div><div class="previa-hero-side">${cruces.map(cruce => `<div class="previa-vs">${crest(cruce.home, cruce.homeName)}<b>vs</b>${crest(cruce.away, cruce.awayName)}</div>`).join("")}</div></section>`;
    const matches = previaMatches(), entries = previaEntries(), stats = previaStatus(), next = stats.remaining[0];
    const delCruce = (m, cruce) => (m.previa?.cruce || m.previa?.semi) === cruce.id;
    app.innerHTML = `${hero}
      <section class="campaign-start"><div><span class="eyebrow">${stats.done ? `${stats.done} DE ${stats.total} PARTIDOS · ${stats.score} PTS` : "UN PARTIDO, PASO A PASO"}</span><h2>${stats.complete ? "Previa completa" : stats.done ? "Seguí con la previa" : "¿Te acordás del 11?"}</h2><p class="muted">Escribí los apellidos del once: 1 punto por jugador. Después, el resultado y los goleadores suman extra.</p></div><div class="campaign-start-actions">${stats.complete ? '<button class="primary" data-action="previa-end">Ver tu previa →</button>' : `<button class="primary" data-previa-play="${escape(next.id)}">${stats.done ? "Siguiente partido" : "Empezar"} →</button>`}</div></section>
      ${cruces.map(cruce => `<section class="previa-block" aria-label="${escape(cruce.homeName)} vs ${escape(cruce.awayName)}"><div class="club-picker"><div><span class="eyebrow">${escape((cruce.fase || "Semifinal").toUpperCase())} · ${escape(cruce.stadium)}</span><h2>${escape(cruce.homeName)} vs ${escape(cruce.awayName)}</h2><p class="previa-semi-when">${escape(cruceWhen(cruce))}</p></div></div><div class="previa-grid">${matches.map((match, index) => delCruce(match, cruce) ? previaMatchCard(match, index, entries, matches.length) : "").join("")}</div></section>`).join("")}
      ${localNote}`;
    fitPreviaTitle();
  }
  const anioDe = match => String(match.dateISO).slice(0,4);
  const enPuntos = n => `${n} pt${n === 1 ? "" : "s"}`;
  // La camiseta con la que se jugó la campaña (`kit` en la ficha), sin el pantalón ni las medias.
  const prenda = c => c?.kit && kits.kits?.[c.kit] && window.kitFiguraSVG
    ? `<span class="prenda" aria-hidden="true">${kitFiguraSVG(kits.kits[c.kit], { solo: true })}</span>` : "";
  // Portada de las campañas de un club: primero se elige la campaña y después, partido por partido.
  function portadaCampanas(){
    const campanas = previaClubes(), textos = data.previa.portada || {};
    const escudo = (c) => prenda(c) || crest(c.club, "");
    // Con los 20 equipos la tarjeta es solo escudo, nombre y lo jugado.
    if (!hincha && esPorClub()) return `<section class="previa-hero previa-pick cup">
      <div class="ribbon">${escape(textos.ribbon || data.previa.nombre)}</div>
      <h1>¿Te acordás del <i>11</i>?</h1>
      <h2>${escape(textos.titulo || "Elegí tu equipo")}</h2>
      <p>${escape(data.description)}</p>
      <div class="equipos">${campanas.map(c => {
        const s = previaStatus(c.slug);
        return `<button class="equipo" data-previa-hincha="${escape(c.slug)}">${crest(c.club, "")}<strong>${escape(c.nombre)}</strong><span>${s.done ? (s.complete ? "Completa" : `${s.done} de ${s.total}`) + ` · ${enPuntos(s.score)}` : `${s.total} partidos`}</span></button>`;
      }).join("")}</div>
    </section>`;
    if (!hincha) return `<section class="previa-hero previa-pick cup">
      <div class="ribbon">${escape(textos.ribbon || data.previa.nombre)}</div>
      <h1>¿Te acordás del <i>11</i>?</h1>
      <p>${escape(data.description)}</p>
      <h2>${escape(textos.titulo || "Elegí una campaña")}</h2>
      <div class="versus campanas">${campanas.map(c => {
        const s = previaStatus(c.slug);
        return `<button class="team previa-pick-club ${escape(c.slug)}" data-previa-hincha="${escape(c.slug)}">${escudo(c)}<strong>${escape(c.nombre)}</strong><span>${s.done ? (s.complete ? "Completa" : `${s.done} de ${s.total}`) + ` · ${enPuntos(s.score)}` : escape(c.subtitulo || "")}</span><b>${s.complete ? "Ver" : s.done ? "Continuar" : "Elegir"} →</b></button>`;
      }).join("")}</div>
    </section>`;
    const st = previaStatus(), matches = previaMatches(), entries = previaEntries(), next = st.remaining[0];
    const actual = campanas.find(c => c.slug === hincha);
    const pendientes = matches.filter(m => progress.cargar(m.id));
    const lugar = progress.posicion(matches[0].historiaJuego.campana);
    const ultimo = matches.find(m => m.id === lugar?.id);
    const retomar = ultimo && (pendientes.includes(ultimo) || st.remaining.includes(ultimo));
    const seguir = ultimo && !retomar && Historia.siguiente(st.remaining, ultimo);
    const proximo = retomar ? ultimo : seguir || next;
    const rapida = Math.min(st.remaining.length, 3);
    const corta = (m) => new Date(m.dateISO).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "numeric", month: "short" });
    return `<section class="previa-campana run" id="previa-campana">
      <div class="clubtop ${escape(hincha)}">${escudo(actual)}<div class="hist-club"><div class="ribbon">${escape(actual.subtitulo || data.previa.nombre)}</div><h1>${escape(actual.nombre)}</h1><p>${st.done} de ${st.total} partidos · ${enPuntos(st.score)}</p></div>
      <div class="hist-acciones">
        ${st.complete ? '<button class="primary" data-action="previa-end">Ver mi campaña →</button>' : ""}
        ${proximo ? `<button class="primary" data-previa-todo="${escape(proximo.id)}"${seguir ? ' data-desde="' + escape(ultimo.id) + '"' : ""}>${retomar ? "Retomar" : seguir ? "Seguir jugando" : st.done ? "Jugar desde" : "Jugar la campaña"}${ultimo || st.done ? " · " + escape(proximo.previa.corta) : ""}</button>` : ""}
        ${rapida ? `<button class="secondary" data-action="rapida">Partida rápida <small>${rapida} ${rapida === 1 ? "partido" : "partidos"}</small></button>` : ""}
      </div></div>
      <div class="hist-listado">
        <h2>Elegí un partido</h2>
        <details class="hist-reglas">
          <summary>Cómo sumar puntos<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
          <div class="hist-puntajes">
            <dl>
              <dt>Titulares <span>+1 por acierto</span></dt>
              <dd>${st.total >= 19 ? "En los partidos 1, 10 y 19 suman los 11." : st.total >= 10 ? "En los partidos 1 y 10 suman los 11." : "En el primer partido suman los 11."} En los demás solo suman los titulares nuevos respecto del partido anterior, aunque arranques ahí y armes el once entero. Con una pista sumás. Con dos o si revelás el nombre, ya no.</dd>
              <dt>Resultado <span>Hasta +4</span></dt>
              <dd>4 por el marcador exacto o 1 por acertar el ganador o el empate.${matches[0].previa.etapa ? " No cuentes la tanda de penales." : ""}</dd>
              <dt>Goleadores <span>Hasta +4</span></dt>
              <dd>1 por gol acertado. Cada ayuda baja el tope en 1.</dd>
            </dl>
            <p>Cuenta tu mejor marca por etapa, también en la rápida. La práctica no suma.</p>
            ${album ? '<p>Con el 70 % de los puntos del partido ganás ' + (matches[0].previa.etapa ? 'las dos camisetas' : 'la camiseta del rival') + '. Completá la campaña para ganar la del campeón y su sello dorado.</p>' : ""}
          </div>
        </details>
        <div class="partidos">${matches.map(m => {
          const mine = entries.filter(e => e.matchId === m.id), formed = mine.some(e => e.mode === "formation"), left = C.pendingModes(m, mine, mine)[0];
          const played = C.resultRevealed(m, mine), finished = formed && !left, local = m.homeSlug === previaClub(m);
          const n = m.historiaJuego.indices.length;
          const etapa = m.previa.etapa || (m.previa.reanudacion ? "Reanudación" : "");
          const reto = pendientes.includes(m) || (retomar && ultimo === m) ? "En juego" : "Arrancá con los 11";
          const detalle = played ? `${m.home} ${m.score} ${m.away}` : local ? "de local" : "de visitante";
          return `<article class="${formed ? "done" : ""}"><button class="rowgame" data-previa-play="${escape(m.id)}"><strong>${escape(m.previa.corta)}</strong>${crest(local ? m.awaySlug : m.homeSlug, "")}<span>${escape(local ? m.away : m.home)}${etapa ? `<small class="hist-etapa">${escape(etapa)}</small>` : ""}<small>${escape(corta(m))} · ${escape(detalle)}</small><small class="hist-reto">${formed ? enPuntos(mine.reduce((n,e) => n + e.bestScore, 0)) : reto}</small>${album ? '<small class="alb-meta">' + escape(album.objetivo(m.id)) + '</small>' : ""}</span><b>${pendientes.includes(m) || (retomar && ultimo === m) ? "Retomar →" : finished ? "Ver ✓" : formed ? "Bonus →" : "Jugar →"}</b></button>
          ${finished && m.previa.historia ? `<p class="previa-historia">${escape(m.previa.historia)}</p>` : ""}<div class="hist-opciones">${formed ? `<button class="back" data-previa-replay="${escape(m.id)}">↺ Mejorar marca</button>` : ""}${n < 11 ? `<button class="back" data-practica="${escape(m.id)}">Practicar el 11</button>` : ""}</div></article>`;
        }).join("")}</div>
      </div>
      ${localNote}
    </section>`;
  }
  function portada(){
 if (esCampanas()) return portadaCampanas();
 const cr=previaCruces()[0], clubs=previaClubes();
 if(!hincha) return `<section class="previa-hero previa-pick cup">
 <div class="ribbon">Trofeo de Campeones 2026</div>
 <h1>¿Te acordás del <i>11</i>?</h1>
 <p class="date">${escape(cruceWhen(cr))} hs · ${escape(cr.stadium)}</p>
 <div class="versus">${clubs.map(c=>{
 const s=previaStatus(c.slug);
 return `<button class="team previa-pick-club ${c.slug}" data-previa-hincha="${c.slug}">${crest(c.slug,"")}<strong>${escape(c.nombre)}</strong><span>${s.done?(s.complete?"Completa":s.done+" de 5")+" · "+s.score+" pts":c.slug==="riverplate"?"Campeón del Clausura":"Campeón del Apertura"}</span><b>${s.done?"Continuar":"Elegir"} →</b></button>`
 }).join("")}<div class="vs">VS</div></div>
 <h2>5 cruces para jugar de memoria</h2>
 <p>Elegí tu equipo y escribí los apellidos de los titulares.<br>Sumás un punto por acierto y extras por el resultado y los goleadores.</p>
 <div class="years">2011 <b></b> 2013 <b></b> 2018 <b></b> 2023 <b></b> 2026</div>
 </section>`;
 const st=previaStatus(), matches=previaMatches(), entries=previaEntries(), next=st.remaining[0];
 return `<section class="previa-campana run" id="previa-campana"><button class="back" data-action="previa-inicio">← Cambiar equipo</button>
 <div class="clubtop ${hincha}">${crest(hincha,"")}<div><div class="ribbon">Trofeo de Campeones</div><h1>El 11 de ${escape(nombreClub(hincha))}</h1><p>${st.done} de 5 formaciones · ${st.score} pts</p></div>
 ${st.complete?'<button class="primary" data-action="previa-end">Ver mi campaña →</button>':`<button class="primary" data-previa-todo="${escape(next.id)}">${st.done?"Seguir jugando":"Jugar los 5"} →</button>`}</div>
 <h2>O elegí un partido</h2>
 <div class="partidos">${matches.map(m=>{
 const mine=entries.filter(e=>e.matchId===m.id),formed=mine.some(e=>e.mode==="formation"), left=C.pendingModes(m,mine,mine)[0];
 const played=C.resultRevealed(m,mine),finished=formed&&!left;
 return `<article class="${formed?"done":""}"><button class="rowgame" data-previa-play="${escape(m.id)}"><strong>${anioDe(m)}</strong><span>${escape(m.zone.replace(/ 20\d\d(-18)?/,""))}<small>${escape(m.home)} ${played?escape(m.score):"vs"} ${escape(m.away)}</small></span><b>${finished?"Ver ✓":formed?"Bonus →":"Jugar →"}</b></button>
 ${finished?`<p class="previa-historia">${escape(m.previa.historia)}</p>`:""}${formed?`<button class="back" data-previa-replay="${escape(m.id)}">↺ Jugar de nuevo</button>`:""}</article>`
 }).join("")}</div></section>`
}

  function fitPreviaTitle() {
    const title = app.querySelector(".previa-title");
    if (!title) return;
    const width = title.clientWidth;
    title.querySelectorAll(".fit-line").forEach(line => {
      line.style.fontSize = "100px";
      const natural = line.getBoundingClientRect().width;
      if (natural) line.style.fontSize = `${Math.min(150, Math.floor(100 * width / natural * 10) / 10)}px`;
    });
  }
  function showPreviaEnd(message = "") {
    recorrido = null;
    historicasUrl();
    round = null; view = "previa";
    const stats = previaStatus(), otro = !esPorClub() && previaClubes().find(c => c.slug !== hincha);
    const con = esCampanas() && !esPorClub() ? "" : hincha ? ` con el 11 de ${escape(nombreClub(hincha))}` : "";
    // En la final: jugar la campaña del otro equipo o volver a los dos escudos.
    const probar = hincha && otro ? `<button class="primary" data-previa-hincha="${escape(otro.slug)}">${esCampanas() ? "Jugar" : "Jugar la campaña de"} ${escape(otro.nombre)} →</button>` : "";
    const actual = previaClubes().find(c => c.slug === hincha), maximo = previaMatches().reduce((n, m) => n + (m.historiaJuego?.maximo ?? C.matchMax(m, ["home"])), 0);
    const volver = hincha ? `<button class="${esPorClub() ? "primary" : "secondary"}" data-action="previa-inicio">← Cambiar ${esCampanas() && !esPorClub() ? "campaña" : "equipo"}</button>` : '<button class="secondary" data-action="home">Ver los partidos</button>';
    app.innerHTML = `<div class="section-bar"><button class="back" data-action="home">← ${esCampanas() ? "La campaña" : "La previa"}</button></div>
      <section class="completion success previa-end" tabindex="-1">${prenda(actual)}<span class="eyebrow">${hincha ? `${esCampanas() && !esPorClub() ? "" : "CAMPAÑA DE "}${escape(nombreClub(hincha).toUpperCase())} COMPLETA` : "PREVIA COMPLETA"}</span><h2>${stats.score} punto${stats.score === 1 ? "" : "s"}${esCampanas() ? ` <small>de ${maximo} posibles</small>` : ""}</h2><p>Jugaste los ${stats.total} partidos${con}. ${esCampanas() ? escape(actual?.cierre || "") : "Ahora, a la cancha de verdad."}</p>${album ? album.resumen(previaMatches()[0].historiaJuego.campana) : ""}<p class="notice" id="previa-msg" role="status" aria-live="polite">${escape(message)}</p><div class="completion-actions">${probar}${volver}<button class="back" data-action="previa-reset" aria-live="polite">${esCampanas() ? "↺ Volver a jugar sin perder puntos" : previaResetArmed ? "¿Seguro? Reiniciás los puntos locales" : "↺ Jugar todo de nuevo"}</button></div></section>
      ${localNote}`;
    mostrarTabla();
    if (!message) focusMain();
  }
  // Volver a jugar: se borra lo jugado en ese partido (o en todos) y arranca de cero.
  let previaResetArmed = false, previaResetTimer = 0;
  function replayPrevia(id) {
    if (esCampanas()) return playPrevia(id, "revancha");
    progress.reset(data.id, [id]);
    playPrevia(id);
  }
  function resetPrevia() {
    if (esCampanas()) return serie(false);
    if (!previaResetArmed) {
      // Primer toque: pide confirmación (se desarma solo a los 4 s).
      previaResetArmed = true; showPreviaEnd();
      app.querySelector('[data-action="previa-reset"]')?.focus({ preventScroll: true });
      previaResetTimer = setTimeout(() => { previaResetArmed = false; if (view === "previa" && app.querySelector(".previa-end")) showPreviaEnd(); }, 4000);
      return;
    }
    previaResetArmed = false; clearTimeout(previaResetTimer);
    progress.reset(data.id, previaMatches().map(m => m.id));
    playPrevia(previaMatches()[0].id);
  }
  async function sharePrevia() {
    const stats = previaStatus();
    const text = `TribunApp ⚽ ${data.title}\nHice ${stats.score} punto${stats.score === 1 ? "" : "s"} en los ${stats.done} partidos de la ${esCampanas() ? "campaña" : "previa"}.\n¿Vos te acordás del 11? ${location.origin}${data.previa.ruta || "/previa"}`;
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      showPreviaEnd("Copiamos tu resultado. Pegalo donde quieras.");
    } catch (error) {
      if (error?.name !== "AbortError") showPreviaEnd("No pudimos compartir desde este navegador.");
    }
  }
  // ---------- Camisetas ----------
  const GK_DEFAULT = { camiseta: "#3c4252", cuello: "#111111", short: "#111111", medias: "#3c4252", numero: "#ffffff" };
  const KIT_TYPES = { solid: null, stripesV: "bastones", stripesH: "aros", halves: "mitades", band: "franja", bandV: "franjaV", sash: "banda", sashR: "bandaR", svg: "v" };
  function genericKit(slug) {
    // Sin camiseta investigada: colores del club de hoy (js/kits.js) o gris neutro.
    const k = window.KITS?.[slug];
    if (!k) return { camiseta: "#8a93a6", short: "#2a2f3c", medias: "#8a93a6" };
    const tipo = KIT_TYPES[k.type];
    if (slug === "gremio" && esCampanas()) return { camiseta: "#209bc8", dibujo: { tipo: "bastones",
      franjas: [["#209bc8", 3], ["#fff", 1], ["#151515", 3], ["#fff", 1]] }, short: "#151515", medias: "#fff" };
    return { camiseta: k.colors[0], dibujo: tipo ? { tipo, color: k.colors[1] || k.colors[0], colores: k.colors, n: 7 } : null,
      short: "#20242e", medias: k.colors[0] };
  }
  function kitFor(match, side) {
    const slug = match[side + "Slug"], camp = kits.campanas?.[data.origen || data.id] || {};
    // En la previa de la final cada partido está una vez por club: la ropa va por el id común (`previa.partido`).
    const over = camp.partidos?.[match.id]?.[slug] || camp.partidos?.[match.previa?.partido]?.[slug];
    const id = over?.kit || camp.porDefecto?.[slug], base = id && kits.kits?.[id];
    if (base) return { kit: base, gk: over?.arquero || base.arquero || GK_DEFAULT, nombre: base.nombre,
      estado: over?.estado === "confirmado" ? "confirmado" : "aproximado", fuente: over?.fuente || base.fuente };
    const kit = genericKit(slug === "arsenal" ? "arsenalsarandi" : slug);
    if (esCampanas()) kit.escudo = { img: localCrest(slug), lugar: "izquierda", ancho: 8 };
    return { kit, gk: GK_DEFAULT, estado: "generico" };
  }
  const isKeeper = (player) => C.positionRank(player.pos) === 0;

  // ---------- Partido ----------
  function start(matchId, bothTeams = false, opcion = "", anterior) {
    profile.save({ route: selectedRoute, mode: "formation" });
    const seen = records(), options = C.eligible(matchId ? scoped() : routeGames(), scope, "formation");
    const chosen = matchId ? options.find(m => m.id === matchId) : options.find(m => !seen.some(e => e.matchId === m.id && e.mode === "formation"));
    if (!chosen) return showArchive();
    const formationSides = C.formationSides(chosen, bothTeams ? "all" : scope);
    const existing = opcion ? [] : seen.filter(e => e.matchId === chosen.id),
      saved = existing.find(e => e.mode === "formation" && (!bothTeams || !e.formationClub || e.formationClub === "all"));
    activity?.start(data.id, scope, selectedRoute, "formation");
    round = { mode: "formation", match: chosen, points: saved ? Math.max(0, saved.bestScore) : 0,
      solved: new Set(), revealed: new Set(), hints: {}, selectedKey: null, giveUpArmed: false,
      selected: [], eliminated: new Set(), scorerHints: 0, scorerResult: null,
      completed: !!saved, correct: saved ? true : null, saved, formationSides, both: bothTeams,
      formationTotal: formationSides.reduce((n, side) => n + chosen[side + "XI"].length, 0),
      showRival: false, rivalSeen: false, resultRevealed: !opcion && C.resultRevealed(chosen, collectionRecords()),
      rulesOpen: false,
      scores: Object.fromEntries(existing.map(e => [e.mode, Math.max(0, e.bestScore)])),
      details: Object.fromEntries(existing.filter(e => e.detail).map(e => [e.mode, e.detail])) };
    if (esCampanas()) {
      const h = chosen.historiaJuego;
      round.practica = opcion === "practica";
      round.intento = opcion ? [] : null;
      round.puntuables = round.practica ? activeKeys() : h.indices.map(i => playerKey(h.side, i));
      // Elegir otra fecha corta la ayuda. Solo «Seguir», «Siguiente» o retomar el
      // mismo partido conservan el último once del recorrido, también al recargar.
      const lugar = progress.posicion(h.campana);
      if (anterior === undefined && !opcion && lugar?.id === matchId) {
        anterior = previaMatches().find(m => m.id === lugar.anterior && seen.some(e => e.matchId === m.id && e.mode === "formation"));
      }
      round.anterior = anterior || null;
      round.ocultos = saved || round.practica ? round.puntuables : Historia.ocultos(chosen, anterior);
      round.formationTotal = round.ocultos.length;
      if (!saved && !opcion) progress.posicion(h.campana, { id: matchId, anterior: anterior?.id || null });
      if (saved) {
        for (const k of round.puntuables) {
          if (saved.solved?.includes(getPlayer(k).playerId)) round.solved.add(k);
          else round.revealed.add(k);
        }
      }
      Historia.restaurar(round, progress.cargar(matchId), C);
      if (!saved && round.formationTotal && !openKeys().length) complete(true);
      if (!saved && !round.formationTotal) {
        // Cuando se repitió el equipo, el marcador es la primera pregunta.
        round.mode = "result";
        round.prediction = opcion ? null : progress.cargar(matchId)?.prediction;
      }
    } else if (saved) for (const side of formationSides) chosen[side + "XI"].forEach((p, i) => round.solved.add(playerKey(side, i)));
    app.innerHTML = ""; renderRound(); focusMain();
  }
  const matchPoints = () => round.points + Object.entries(round.scores).filter(([mode]) => mode !== round.mode).reduce((n, [, points]) => n + points, 0);
  function beginBonus(mode) {
    if (!round.completed || !pending(round.match).includes(mode) || mode === "formation") return;
    round.mode = mode; round.points = 0; round.completed = false; round.correct = null; round.saved = null; round.skipped = false;
    round.selected = []; round.eliminated = new Set(); round.scorerHints = 0; round.scorerResult = null;
    if (mode === "scorers") round.resultRevealed = true;
    renderRound(); focusMain();
  }
  function skipResult() {
    if (!round || !((round.completed && pending(round.match).includes("result")) || (round.mode === "result" && !round.completed))) return;
    round.mode = "result"; round.points = 0; round.completed = false; complete(false, true);
    if (!PREVIA && pending(round.match).includes("scorers")) beginBonus("scorers");
    else renderRound("Resultado revelado. Conservás todos los puntos del 11.");
  }
  const playerKey = (side, index) => `${side}-${index}`;
  const playerName = (player) => player.accepted_answers?.[0] || player.name;
  const collectionRecords = () => esCampanas() ? previaEntries() : progress.list().filter(e => e.collectionId === data.id);
  const pending = (match) => round?.intento
    ? C.pendingModes(match, round.intento, round.intento)
    : C.pendingModes(match, records(), collectionRecords());
  const otherSide = (side) => side === "home" ? "away" : "home";
  function getPlayer(key) {
    const [side, index] = key.split("-");
    return round.match[side + "XI"][Number(index)];
  }
  function activeKeys() {
    return round.formationSides.flatMap(side => round.match[side + "XI"].map((p, i) => playerKey(side, i)));
  }
  const openKeys = () => (round.ocultos || activeKeys()).filter(key => !round.solved.has(key) && !round.revealed.has(key));
  const foundCount = () => round.solved.size + round.revealed.size;
  // Para compartir: 🟩 sin pistas · 🟨 con una · ⬜ dos o más, o revelado. En orden de cancha.
  function squares() {
    return round.formationSides.map(side => {
      const xi = round.match[side + "XI"], layout = C.pitchLayout(xi, esCampanas());
      const order = layout.spots.length ? layout.spots.slice().sort((a, b) => b.y - a.y || a.x - b.x).map(s => s.index) : xi.map((p, i) => i);
      return order.map(i => { const key = playerKey(side, i), h = round.hints[key] || 0;
        return round.revealed.has(key) || h >= 2 ? "⬜" : h === 1 ? "🟨" : "🟩"; }).join("");
    }).join(" ");
  }
  function bonusButtons(match) {
    const next = pending(match)[0];
    if (next === "result") return `<div class="bonus-offer"><p>¿Te acordás cómo terminó?</p><div class="completion-actions"><button class="primary" data-bonus="result">Resultado · hasta +4</button><button class="back" data-action="skip-result">Saltear el resultado →</button></div></div>`;
    if (next === "scorers") { const max = C.scorerMax(match);
      return `<div class="bonus-offer"><p>¿Quién hizo los goles?</p><button class="primary" data-bonus="scorers">Goleadores · hasta +${max}</button></div>`; }
    if (records().some(e => e.matchId === match.id && e.mode === "scorers")) return "";
    return round.resultRevealed && !match.scorers.length ? '<p class="muted">Terminó sin goles: no hay ronda de goleadores.</p>' : "";
  }
  const sumaTitular = key => !round.puntuables || round.puntuables.includes(key);
  const topeOnce = () => round.puntuables?.length ?? round.formationTotal;
  function stageTrail() {
    const played = round.intento || records().filter(e => e.matchId === round.match.id);
    return `<ol class="stage-trail" aria-label="Etapas del partido">${["formation", "result", "scorers"].map((mode, i) => {
      const entry = played.find(e => e.mode === mode), unavailable = mode === "scorers" && round.resultRevealed && !C.eligible([round.match], "all", "scorers").length;
      const label = mode === "formation" && esCampanas() && round.formationTotal < 11 ? (round.formationTotal ? "Titulares" : "Mismo 11") : modes[mode].short, max = mode === "formation" ? topeOnce() : mode === "result" ? 4 : round.resultRevealed ? C.scorerMax(round.match) : 4;
      return `<li class="${round.mode === mode ? "active " : ""}${entry ? "done" : ""} ${unavailable ? "unavailable" : ""}" ${round.mode === mode ? 'aria-current="step"' : ""}><span class="stage-number" aria-hidden="true">${entry ? "✓" : i + 1}</span><span>${label}<small>${unavailable ? "Sin goles" : entry?.skipped ? (entry.detail === "revelado" ? "Revelado" : "Salteado") : max === 0 ? "Sin puntos" : entry ? `${Math.max(0, entry.bestScore)} de ${max} pts` : max === 1 ? "hasta 1 pt" : `hasta ${max} pts`}</small></span></li>`;
    }).join("")}</ol>`;
  }
  function shareText() {
    const m = round.match, phase = C.phaseName(m.zone), lines = [`${PREVIA ? "TribunApp" : "Futbolero"} ⚽ ${data.title}`];
    lines.push(`${phase ? phase + " · " : ""}${m.home} ${round.resultRevealed ? `${m.homeGoals}-${m.awayGoals}` : "vs"} ${m.away}`);
    const xi = round.scores.formation, sq = round.details.formation || "";
    if (xi !== undefined) lines.push(`${modes.formation.title} ${xi}/${round.formationTotal} ${sq}`.trim());
    if (round.scores.result !== undefined) { const d = round.details.result; lines.push(`Resultado: ${d === "exacto" ? "exacto ✅ +4" : d === "ganador" ? "acerté el ganador ✔️ +1" : d === "salteado" || d === "revelado" ? "—" : "no 🙈"}`); }
    if (round.scores.scorers !== undefined) lines.push(`Goleadores: ${round.details.scorers || ""} (+${round.scores.scorers})`);
    lines.push(`Total: ${matchPoints()} de ${C.matchMax(m, round.formationSides, round.resultRevealed)} pts`);
    lines.push(PREVIA ? `${location.origin}${data.previa?.ruta || "/previa"}` : `${location.origin}/futbolero?collection=${encodeURIComponent(data.id)}`);
    return lines.join("\n");
  }
  async function share() {
    const text = shareText();
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      renderRound("Copiamos tu resultado. Pegalo donde quieras.", "good");
    } catch (error) {
      if (error?.name === "AbortError") return;
      renderRound("No pudimos compartir desde este navegador.", "bad");
    }
  }
  const goalNames = (match) => match.scorers.map((name, i) => match.goalEvents?.[i]?.ownGoal ? `${name} (e/c)` : name).join(", ");
  function completionPanel(status) {
    if (!round.completed) return "";
    const total = matchPoints(), max = C.matchMax(round.match, round.formationSides, round.resultRevealed);
    const perfect = (!esCampanas() || round.formationTotal === 11) && round.details.formation && !/[🟨⬜]/u.test(round.details.formation) && round.scores.formation === round.formationTotal;
    const title = round.mode === "formation" ? (perfect ? "¡Once perfecto!" : `${round.scores.formation} de ${round.formationTotal}`) :
      round.skipped ? "Salteado" : round.mode === "scorers" ? `${round.scorerResult?.matched ?? 0} de ${round.match.scorers.length} goles` :
      round.details.result === "exacto" ? "¡Resultado exacto!" : round.details.result === "ganador" ?
        (round.match.homeGoals === round.match.awayGoals ? "Acertaste el empate" : "Acertaste el ganador") : "Esta vez no";
    if (PREVIA) return previaCompletion(status, title, perfect);
    const hasBonus = pending(round.match).length > 0;
    const chips = ["formation", "result", "scorers"].filter(mode => Object.hasOwn(round.scores, mode))
      .map(mode => `<span>${modes[mode].short} <b>${round.scores[mode]}</b></span>`).join("");
    return `<section tabindex="-1" class="completion ${round.correct ? "success" : "neutral"}"><h2>${title}</h2>${perfect && round.mode === "formation" ? '<p class="perfect-badge">🏅 Once perfecto · los 11 sin pistas</p>' : ""}<div class="points-breakdown">${chips}<span class="total">Total <b>${total} / ${max}</b></span></div>${round.mode === "scorers" ? `<p class="goal-summary">Goles: ${escape(goalNames(round.match))}.</p>` : ""}${status.complete ? `<p class="medal-earned">✓ Completaste el recorrido ${routes[selectedRoute].title}.</p>` : ""}${bonusButtons(round.match)}<div class="completion-actions"><button class="secondary" data-action="share">Compartir ↗</button>${hasBonus ? `<button class="back" data-action="skip-bonuses">Siguiente partido sin bonus →</button>` : `<button class="primary" data-action="next">${status.complete ? "Ver mi medalla" : "Siguiente partido"} →</button>`}</div></section>`;
  }
  // Cierre de cada etapa en la previa, pensado para el que entra por primera vez: arriba lo que sumaste, después el
  // desafío que sigue como tarjeta de juego (la pregunta, cuánto suma, Jugar y "No me acuerdo") y abajo, aparte, seguir
  // al partido siguiente. Sin Compartir ni Jugar de nuevo (Fede: sin login, compartir no suma; volver a jugar queda en
  // la tarjeta de cada partido de la previa).
  function previaCompletion(status, title, perfect) {
    const match = round.match, next = pending(match)[0], last = status.complete;
    const plus = (n) => n ? `Sumaste ${n} punto${n === 1 ? "" : "s"} más.` : "No sumaste puntos.";
    const head = round.practica ? `<h2>Práctica · ${round.scores.formation} de 11</h2><p>Tu marca de la campaña sigue igual.</p>`
      : round.mode === "formation" && round.formationTotal > topeOnce()
        ? `<h2>Acertaste ${round.solved.size} de ${round.formationTotal} titulares</h2><p class="previa-sumaste">${topeOnce() ? "Sumaste " + enPuntos(round.scores.formation) + " por los cambios del once." : "El equipo se repitió. Podés sumar con el resultado."}</p>`
      : round.mode === "formation" && round.formationTotal === 1 ? `<h2>${round.scores.formation ? "¡Lo sacaste! +1 punto" : "Esta vez no sumaste"}</h2>`
      : round.mode === "formation" && round.formationTotal === 0 ? "<h2>Se repitió el once</h2>"
      : round.mode === "formation"
      ? (perfect ? `<h2>¡Once perfecto!</h2><p class="previa-sumaste">Sumaste ${round.scores.formation} de ${round.formationTotal} puntos.</p>` : `<h2>Sumaste ${round.scores.formation} de ${round.formationTotal} puntos</h2>`)
      : round.skipped && esCampanas() ? '<h2>Así terminó</h2><p class="previa-sumaste">Los puntos del 11 quedan.</p>'
      : round.skipped ? `<h2>Así terminó</h2><p class="previa-sumaste">${escape(match.home)} <b class="previa-score">${escape(match.score)}</b> ${escape(match.away)}. Los puntos del 11 quedan.</p>`
      : `<h2>${round.mode === "scorers" ? `Acertaste ${round.scorerResult?.matched ?? 0} de ${match.scorers.length} gol${match.scorers.length === 1 ? "" : "es"}` : title}</h2><p class="previa-sumaste">${plus(round.scores[round.mode] || 0)}</p>`;
    if (round.practica) return `<section class="completion previa-completion" tabindex="-1">${head}<button class="primary" data-action="home">Volver a la campaña →</button></section>`;
    let reto = "";
    if (next) {
      const max = next === "result" ? 4 : C.scorerMax(match);
      reto = `<div class="previa-reto"><span class="eyebrow">Desafío ${next === "result" ? 2 : 3} de 3 · Puntos extra</span>`
        + `<h3>${next === "result" ? "¿Te acordás del resultado?" : "¿Te acordás quién hizo los goles?"}</h3>`
        + `<p class="previa-reto-sum">Sumá ${max === 1 ? "1 punto" : `hasta ${max} puntos`} más.</p>`
        + `<button class="primary previa-reto-play" data-bonus="${next}">Jugar →</button>`
        + (next === "result" ? '<button class="text-button previa-reto-skip" data-action="skip-result">No me acuerdo: mostrame cómo terminó</button>' : "")
        + `</div>`;
    }
    const sinGoles = !next && round.resultRevealed && !match.scorers.length && !records().some(e => e.matchId === match.id && e.mode === "scorers")
      ? '<p class="muted">Terminó sin goles: no hay desafío de goleadores.</p>' : "";
    const go = recorrido ? (recorrido.index === recorrido.ids.length - 1 ? "Ver resumen" : "Siguiente partido") : last ? `Ver tu ${esCampanas() ? "campaña" : "previa"}`
      : esCampanas() && !Historia.siguiente(status.remaining, match) ? "Ver partidos pendientes" : "Siguiente partido";
    const onward = next ? `<button class="secondary previa-onward" data-action="skip-bonuses">${go} →</button>` : `<button class="primary previa-onward" data-action="next">${go} →</button>`;
    return `<section tabindex="-1" class="completion previa-completion ${round.correct ? "success" : "neutral"}">${head}`
      + `${round.mode === "scorers" || (esCampanas() && round.mode === "formation" && round.scores.scorers !== undefined) ? `<p class="goal-summary">Goles: ${escape(goalNames(match))}.</p>` : ""}`
      + `${esCampanas() && round.resultRevealed && match.previa.aclaracion ? `<p class="previa-historia">${escape(match.previa.aclaracion)}</p>` : ""}`
      + `${esCampanas() && !next && match.previa?.historia ? `<p class="previa-historia">${escape(match.previa.historia)}</p>` : ""}`
      + `${last && !next ? `<p class="medal-earned">✓ Jugaste los ${status.total} partidos de la ${esCampanas() ? "campaña" : "previa"}.</p>` : ""}`
      + (album ? album.cierre(match.id, round.premios) : "")
      + `${reto}${sinGoles}<div class="previa-onward-row">${onward}</div></section>`;
  }

  // ---------- Cancha ----------
  const labelRow = (player, name) => `<span class="fig-label">${showNumbers && player.n != null && player.n !== "" ? `<b class="fig-num">${escape(player.n)}</b>` : ""}${name}</span>`;
  const guessFormHTML = (placeholder, extraClass = "", after = "", label = "Apellido de un jugador del once") => `<form id="guess-form" class="guess-form${extraClass}" autocomplete="off"><label class="sr-only" for="guess-input">${escape(label)}</label><input id="guess-input" maxlength="80" name="answer" placeholder="${placeholder}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go"><button class="primary" aria-label="Probar">✓</button>${after}</form>`;
  // Caja para escribir pegada al jugador elegido: abajo de la figura, o arriba si está cerca del arco propio.
  // La pista se ve en la misma caja donde se escribe (las letras y si todavía suma), no en un aviso aparte.
  function guessPop(spot, key) {
    // En la cancha compacta solo queda espacio debajo de los delanteros para
    // un apellido compuesto, la pista y el mensaje de error antes de la barra.
    const arriba = spot && spot.y > (esCampanas() ? 35 : 64);
    const place = spot ? `${arriba ? " up" : ""}${spot.x < 26 ? " al-left" : spot.x > 74 ? " al-right" : ""}` : "";
    const pos = spot && esCampanas() ? ` style="--jugador-x:${spot.x.toFixed(1)}cqw"` : "";
    const level = (key && round.hints[key]) || 0;
    // Cada palabra del apellido entera en un renglón (los compuestos pasan al de abajo, no se cortan).
    const letras = level ? C.hintMask(playerName(getPlayer(key)), level) : "";
    const mask = letras.split("   ").map(word => `<span>${escape(word)}</span>`).join(" ");
    const valor = !sumaTitular(key) ? "Repitió de la fecha anterior. No suma." : level === 1 ? "Todavía suma 1 punto" : "Ya no suma";
    const clue = level ? `<p class="pop-hint"><b>${mask}</b><small>${valor}</small></p>` : "";
    const num = key && getPlayer(key)?.n;
    const label = (num != null ? `Apellido del #${num}` : "Apellido del jugador elegido") +
      (level ? `. La pista es ${letras.replace(/_/g, "guion")}. ${valor}` : "");
    return `<div class="fig-pop${place}"${pos}>${clue}${guessFormHTML("¿Quién es?", "", "", label)}<p class="pop-msg"></p><div class="pop-tools"><button type="button" class="secondary" data-action="hint">💡 ${level === 0 ? "Pista" : level === 1 ? "Otra pista" : "Mostrar"}</button><button type="button" class="back" data-action="deselect">Cerrar</button></div></div>`;
  }
  function enfocarJugador() {
    document.getElementById("guess-input")?.focus({ preventScroll: true });
    // La caja crece al pedir una pista. Evitar que el teclado o la barra tapen los controles.
    if (document.body.classList.contains("typing-pop")) revealPop();
    else app.querySelector(".fig-pop")?.scrollIntoView({ block: "nearest" });
  }
  function cerrarJugador() {
    const key = round.selectedKey;
    round.selectedKey = null;
    renderRound();
    app.querySelector(`[data-select="${key}"]`)?.focus({ preventScroll: true });
  }
  // El nombre en la cancha nunca se corta (pedido de Fede, 8/12: "Kily González", "Buonanotte"): si no entra, un
  // nombre compuesto pasa una palabra al renglón de abajo y uno largo ensancha su caja (ver .fig-name en el CSS).
  // Solo se parte entre palabras; las partículas ("Moreno y Fabianesi") quedan pegadas a la palabra siguiente.
  const PARTICULA = /^(de|del|la|las|los|da|das|do|dos|di|van|von|y|e)$/i;
  const figWords = (words) => words.map((word, i) => `<span class="fw">${escape(word)}</span>${i === words.length - 1 ? "" : PARTICULA.test(word.replace(/ /g, "")) ? "&nbsp;" : " "}`).join("");
  const figName = (name) => figWords(String(name || "").trim().split(/\s+/));
  const nombreEnCancha = key => round.solved.has(key) || round.revealed.has(key) || (round.ocultos && !round.ocultos.includes(key));
  function figureLabel(player, key, view) {
    const name = playerName(player);
    if (view !== "play") return `<span class="fig-name">${figName(player.name)}</span>`;
    if (round.ocultos && !round.ocultos.includes(key)) return `<span class="fig-name repite">${figName(player.name)}</span>`;
    if (round.solved.has(key)) return `<span class="fig-name ${esCampanas() && round.hints[key] >= 2 ? "given" : "ok"}">${figName(player.name)}</span>`;
    if (round.revealed.has(key)) return `<span class="fig-name given">${figName(player.name)}</span>`;
    const level = round.hints[key] || 0;
    // La pista separa las letras con un espacio y las palabras con tres: se parte solo entre palabras.
    return level ? `<span class="fig-name hint">${figWords(C.hintMask(name, level).split("   "))}</span>` : '<span class="fig-name empty">?</span>';
  }
  function figure(player, side, index, view, uniforme, spot) {
    const key = playerKey(side, index), svg = uniforme(player);
    const style = spot ? ` style="left:${spot.x.toFixed(1)}%;top:${spot.y.toFixed(1)}%${spot.room < 30 ? `;--room:${spot.room.toFixed(1)}` : ""}"` : "";
    if (view === "scorers") return scorerFigure({ ...player, id: round.match[side] + "|" + player.name, team: round.match[side] }, svg, style);
    const solved = nombreEnCancha(key);
    const label = view === "play" ? `Jugador ${player.n ?? ""} de ${round.match[side]}${solved ? `: ${player.name}` : round.hints[key] ? `, pista ${C.hintMask(playerName(player), round.hints[key]).replace(/_/g, "guion")}` : ", sin adivinar"}` : `${player.n ?? ""} ${player.name}`;
    const open = view === "play" && round.selectedKey === key && !solved && !round.completed;
    return `<div class="fig ${isKeeper(player) ? "keeper" : ""} ${open ? "selected" : ""} ${solved ? "done" : ""} ${round.justSolved === key ? "just" : ""}"${style}>${view === "play" && !solved && !round.completed
      ? `<button type="button" class="fig-main" data-select="${key}" aria-label="${escape(label)}" aria-pressed="${round.selectedKey === key}">${svg}</button>`
      : `<span class="fig-main" role="img" aria-label="${escape(label)}">${svg}</span>`}${labelRow(player, figureLabel(player, key, view))}${open ? guessPop(spot, key) : ""}</div>`;
  }
  function scorerFigure(candidate, svg, style = "") {
    const goles = round.golesReales ??= C.actualScorers(round.match);
    const count = round.selected.filter(id => id === candidate.id).length,
      actual = goles.filter(id => id === candidate.id).length,
      own = round.completed ? goles.filter((id, i) => id === candidate.id && round.match.goalEvents?.[i]?.ownGoal).length : 0,
      out = round.eliminated.has(candidate.id) && !round.completed;
    const badge = round.completed ? (actual ? `<b class="goal-badge ok">⚽${actual > 1 ? "×" + actual : ""}${own ? " e/c" : ""}</b>` : count ? '<b class="goal-badge bad">✕</b>' : "")
      : count ? `<b class="goal-badge">⚽${count > 1 ? "×" + count : ""}</b>` : "";
    return `<div class="fig scorer ${out ? "out" : ""} ${round.completed && actual ? "goal-correct" : round.completed && count ? "goal-wrong" : round.completed ? "quiet" : ""}"${style}><button type="button" class="fig-main" data-goal="${escape(candidate.id)}" ${round.completed || out ? "disabled" : ""} aria-label="${escape(`Gol de ${candidate.name} (${candidate.team})${count ? `, ${count} elegido${count > 1 ? "s" : ""}` : ""}`)}">${svg}${badge}</button>${labelRow(candidate, `<span class="fig-name">${figName(candidate.name)}</span>`)}${count && !round.completed ? `<button type="button" class="fig-undo" data-undo="${escape(candidate.id)}" aria-label="Quitar un gol de ${escape(candidate.name)}">−</button>` : ""}</div>`;
  }
  function pitch(side, view = "play") {
    const match = round.match, xi = match[side + "XI"], layout = C.pitchLayout(xi, esCampanas());
    const head = `<div class="pitch-head">${crest(match[side + "Slug"], "")}<h2>${escape(match[side])}</h2><span>${view === "reference" && !round.formationSides.includes(side) ? "RIVAL · REFERENCIA" : view === "scorers" ? "TITULARES" : "ONCE INICIAL"}</span></div>`;
    const info = kitFor(match, side), usados = new Set();
    function uniforme(player) {
      const arquero = isKeeper(player), kit = arquero ? info.gk : info.kit;
      if (!esCampanas()) return kitFiguraSVG(kit);
      const grupo = `uniforme-${side}-${arquero ? "arquero" : "campo"}`;
      if (usados.has(grupo)) return kitFiguraSVG(kit, { referencia: grupo });
      usados.add(grupo);
      return kitFiguraSVG(kit, { grupo });
    }
    const figures = layout.mode === "unknown"
      ? `<div class="pitch-grid">${xi.map((p, i) => figure(p, side, i, view, uniforme)).join("")}</div>`
      : xi.map((p, i) => figure(p, side, i, view, uniforme, layout.spots.find(s => s.index === i))).join("");
    let bench = "";
    if (view === "scorers") {
      const candidates = C.scorerCandidates(match).filter(p => p.team === match[side]);
      const subs = (match[side + "Subs"] || []).map(p => ({ ...p, id: match[side] + "|" + p.name, team: match[side] }));
      const others = candidates.filter(p => p.rosterUnknown);
      if (subs.length) bench += `<div class="bench"><span class="eyebrow">INGRESARON</span><div class="bench-row">${subs.map(p => scorerFigure(p, uniforme(p))).join("")}</div></div>`;
      if (others.length) bench += `<div class="bench"><span class="eyebrow">OTROS DE LA FICHA</span><div class="bench-row">${others.map(p => scorerFigure(p, uniforme(p))).join("")}</div></div>`;
    }
    return `<section class="team-pitch ${view}">${head}<div class="pitch ${layout.mode}${esCampanas() ? " historica" : ""}" role="group" aria-label="Cancha de ${escape(match[side])}"><div class="pitch-lines" aria-hidden="true"><span class="box top"></span><span class="circle"></span><span class="halfway"></span><span class="box bottom"></span></div>${figures}</div>${bench}</section>`;
  }
  function pitches() {
    const match = round.match;
    if (round.mode === "scorers") return `<div class="pitches two">${pitch("home", "scorers")}${pitch("away", "scorers")}</div>`;
    if (round.mode === "result") return `<div class="pitches">${round.formationSides.map(side => pitch(side, "reference")).join("")}</div>`;
    if (round.formationSides.length === 2) return `<div class="pitches two">${pitch("home")}${pitch("away")}</div>`;
    const side = round.formationSides[0], rival = otherSide(side);
    return `<div class="pitches ${round.showRival ? "two" : ""}">${pitch(side)}${round.showRival ? pitch(rival, "reference") : ""}</div>`;
  }
  // Barra de herramientas del 11: finita y abajo en el celular, panel al costado de la cancha en pantallas anchas.
  // El buscador (escribir cualquier apellido) arranca cerrado en el celular: lo normal es tocar al jugador.
  function guessBar(message = "", tone = "") {
    if (round.mode !== "formation" || round.completed) return "";
    const player = round.selectedKey && getPlayer(round.selectedKey);
    const counter = `<span class="counter">${foundCount()} / ${round.formationTotal}<small>${round.points} pts</small></span>`;
    const sinPuntosPendientes = esCampanas() && !openKeys().some(sumaTitular);
    const tool = (attrs, icon, label, extra = "") => `<button type="button" class="bar-btn${extra}" ${attrs}><span class="bar-ico" aria-hidden="true">${icon}</span><span class="bar-lbl">${label}</span></button>`;
    return `<aside class="play-bar${round.searchOpen ? " searching" : ""}" aria-label="Herramientas del juego">
      <p class="bar-msg${tone ? " " + tone : ""}${message ? " flash" : ""}" id="game-message" role="status" aria-live="polite">${escape(message)}</p>
      ${player ? "" : guessFormHTML("Un apellido…", " bar-search", '<button type="button" class="bar-close" data-action="search" aria-label="Cerrar el buscador">✕</button>')}
      <div class="bar-tools">${counter}${tool(`data-action="search" aria-expanded="${!!round.searchOpen && !player}"`, "🔍", "Buscar", " bar-search-btn")}${tool('data-action="hint"', "💡", "Pista")}${round.formationSides.length === 1 ? tool(`data-action="toggle-rival" aria-expanded="${round.showRival}"`, "👕", round.showRival ? "Ocultar" : "Rival") : ""}${tool('data-action="give-up"', sinPuntosPendientes ? "✓" : "🏳️", round.giveUpArmed ? "¿Seguro?" : sinPuntosPendientes ? "Terminar" : "Me rindo")}${PREVIA ? "" : tool(`data-numbers="${showNumbers ? "off" : "on"}" aria-pressed="${showNumbers}" title="Mostrar u ocultar el número de camiseta"`, '<b class="bar-num">#</b>', "Número")}</div>
    </aside>`;
  }
  function showcaseLink() {
    const showcase = round.match.id === "espn-528144" && round.formationSides.length === 1 && !round.solved.size && !Object.keys(round.hints).length && !round.rivalSeen;
    return showcase ? '<p class="showcase-link"><button type="button" class="text-button" data-action="both-teams">Final de Madrid: jugar los dos once →</button></p>' : "";
  }
  function numberToggle() {
    if (PREVIA) return "";
    return `<div class="pitch-options" role="group" aria-label="Número de camiseta"><button type="button" data-numbers="on" aria-pressed="${showNumbers}">Con número</button><button type="button" data-numbers="off" aria-pressed="${!showNumbers}">Sin número</button></div>`;
  }
  function consigna() {
    const n = round.formationTotal;
    const paso = recorrido ? `${recorrido.tipo} · ${recorrido.index + 1} de ${recorrido.ids.length}` : "";
    const puntos = topeOnce();
    const valor = puntos === 0 ? "Puntos desde el resultado" : puntos === 1 ? "Suma el único nuevo" : `Suman los ${puntos} nuevos`;
    const texto = round.practica ? "Práctica del once · Sin puntos para el ranking"
      : round.mode === "result" && !n ? "Repitió el once. ¿Cómo salió?"
      : round.mode !== "formation" ? ""
      : n > puntos ? `${n === 11 ? "Armá el 11" : "Faltan " + n} · ${valor}`
      : n === 11 ? "¿Te acordás de los 11 titulares?"
      : n === 1 ? "Repiten 10 titulares. ¿Quién falta?"
      : `Completá los ${n} nombres que faltan. Los demás repiten.`;
    if (!paso && !texto) return "";
    const lado = round.formationSides[0];
    const equipo = round.mode === "formation" ? `<span class="consigna-equipo">${crest(round.match[lado + "Slug"], "")}${escape(round.match[lado])}</span>` : "";
    return `<div class="consigna">${equipo}<span>${paso ? `<small>${paso}</small>` : ""}${texto}</span></div>`;
  }
  function renderRound(message = "", tone = "") {
    const match = round.match, info = modes[round.mode];
    // El borrador se conserva solo en la misma caja (el buscador o la del mismo jugador), no al pasar de una a otra.
    const inputCtx = (el) => el ? el.closest(".fig")?.querySelector("[data-select]")?.dataset.select || "bar" : "";
    const oldInput = document.getElementById("guess-input"), draft = oldInput?.value || "", draftCtx = inputCtx(oldInput);
    const hadFocus = document.activeElement?.id === "guess-input";
    const activeButton = document.activeElement?.closest("button");
    const focusAction = activeButton ? ["select", "goal", "undo", "action", "bonus"].map(key => [key, activeButton.dataset[key]]).find(([, value]) => value !== undefined) : null;
    const rules = round.mode === "formation" && round.formationTotal > topeOnce()
      ? `Tocá una camiseta o usá Buscar y escribí el apellido. ${topeOnce() ? "Solo suman los que entraron respecto del partido anterior del torneo. Cada uno vale un punto con hasta una pista." : "El técnico repitió el once. El primer desafío con puntos es el resultado."}`
      : round.mode === "formation" ? `Encontrá ${round.formationSides.length === 1 ? `a los ${round.formationTotal} de ${escape(match[round.formationSides[0]])}` : "a los 22"}: tocá un jugador y escribí su apellido en la caja que aparece al lado (o usá 🔍 Buscar para escribir cualquier apellido). 1 punto por jugador, aunque hayas usado una pista; con dos pistas ya no suma.`
      : round.mode === "scorers"
        ? `Tocá al autor de cada gol (una vez por gol). 1 punto por gol acertado, hasta ${C.scorerMax(match)}. Cada ayuda baja ese máximo en 1.`
        : `¿Cómo terminó? ${esCampanas() ? "" : "Con alargue, sin penales. "}Exacto: +4. Si solo acertás el ganador o el empate: +1.`;
    const status = routeStats();
    const mostrarMarcador = esCampanas() && round.mode === "result";
    // «No me acuerdo» también puede pasar directamente del cierre del once al del resultado.
    const newlyCompleted = round.completed && (!app.querySelector(".completion") ||
      (mostrarMarcador && app.querySelector('.completion [data-bonus="result"]')));
    const phase = C.phaseName(match.zone);
    const counter = round.mode === "formation" ? `${foundCount()} / ${round.formationTotal} · ${round.points} pts` : round.mode === "scorers" ? `${round.selected.length} / ${match.scorers.length} goles` : "";
    const statusBlock = `<div class="round-status"><p class="notice ${tone}" id="game-message" role="status" aria-live="polite">${escape(message || (round.mode === "formation" ? (round.completed ? "El 11 está completo." : round.selectedKey ? "Escribí su apellido en la caja." : "Tocá un jugador y escribí su apellido.") : round.mode === "scorers" ? "Elegí un jugador por cada gol." : "Tu 11 ya cuenta. Este bonus es opcional."))}</p>${counter ? `<span class="counter">${counter}</span>` : ""}</div>`;
    // En el 11, el contador, el mensaje y los botones viven en la barra de herramientas.
    const docked = round.mode === "formation" && !round.completed;
    const twoPitches = round.mode === "scorers" || round.formationSides.length === 2 || (round.mode === "formation" && round.showRival);
    // Cabecera compacta: la cancha tiene que entrar entera en la pantalla (en la compu, al 100 %).
    // En el 11, el marcador va al costado de la cancha en pantallas anchas (.play-info). La descripción del juego
    // no se muestra: queda detrás del botón "?".
    const rulesFold = round.mode === "formation";
    const desafio = esCampanas() && !round.completed ? consigna() : "";
    const board = `<section class="match-board" aria-label="Partido">${PREVIA ? fechaBloque(match) : ""}<div class="scoreboard"><div class="score-team">${crest(match.homeSlug, "")}<span>${escape(match.home)}</span></div><strong class="score-value">${round.resultRevealed ? escape(match.score) : "? — ?"}</strong><div class="score-team away">${crest(match.awaySlug, "")}<span>${escape(match.away)}</span></div></div>${PREVIA ? "" : `<p class="match-meta"><span class="match-date">${escape(match.date)}${phase ? ` · ${escape(phase)}` : ""}</span>${match.stadium ? `<span class="venue">${escape(match.stadium)}</span>` : ""}</p>`}</section>`;
    const rulesBlock = `<p class="rules-strip${rulesFold && !round.rulesOpen ? " folded" : ""}" id="rules-strip">${rules}</p>`;
    app.innerHTML = `<div class="section-bar game-bar${PREVIA ? " previa-game-bar" : ""}">${PREVIA ? `<button class="previa-back" data-action="home"><span class="previa-back-arrow" aria-hidden="true">←</span>Volver a ${esCampanas() ? "la campaña" : "la previa"}</button>` : `<button class="back" data-action="home" aria-label="Volver a la campaña">← <span class="game-bar-long">Volver a la campaña</span><span class="game-bar-short">Campaña</span></button><div class="game-id"><span class="eyebrow">${escape(data.title)}</span><span class="journey-strip"><span>${routes[selectedRoute].title} · ${status.done} / ${status.total} partidos${status.complete ? " · ✓ Medalla" : ""}</span></span></div>`}<div class="game-top${docked && !twoPitches ? " side-info" : ""}"><h1 class="sr-only">${info.title}</h1>${stageTrail()}<div class="points" aria-label="Puntos de este partido">${matchPoints()} pts</div>${rulesFold ? `<button type="button" class="help-btn" data-action="rules" aria-expanded="${!!round.rulesOpen}" aria-controls="rules-strip" title="Cómo se juega"><span aria-hidden="true">?</span><span class="sr-only">Cómo se juega</span></button>` : ""}</div><div class="game-links">${PREVIA ? "" : '<button class="back" data-action="archive">Mi archivo ↗</button>'}${profileNav()}</div></div>
      ${docked ? "" : board + desafio + (PREVIA && round.completed ? "" : rulesBlock)}
      ${round.mode === "result" && !round.completed ? `<form id="result-form" class="result-form"><div class="result-inputs"><label><span>${escape(match.home)}</span><input name="home" type="number" inputmode="numeric" min="0" max="99" step="1" required aria-label="Goles de ${escape(match.home)}"></label><span class="result-separator" aria-hidden="true">—</span><label><span>${escape(match.away)}</span><input name="away" type="number" inputmode="numeric" min="0" max="99" step="1" required aria-label="Goles de ${escape(match.away)}"></label></div><button class="primary">Confirmar resultado</button></form>` : ""}
      ${completionPanel(status)}
      ${docked || (PREVIA && round.completed) ? "" : statusBlock}
      ${docked ? showcaseLink() : numberToggle()}
      <div class="play-area${twoPitches ? " two" : ""}${docked ? " with-bar" : ""}">${docked ? `<div class="play-info">${board}${desafio}${rulesBlock}</div>` : ""}<div class="play-main">${pitches()}</div>${docked ? guessBar(message, tone) : ""}</div>
      ${round.completed ? "" : `<div class="game-actions">${round.mode === "scorers" ? `<button class="secondary" data-action="scorer-hint" ${C.scorerHintPlan(match, round.eliminated, round.scorerHints).length ? "" : "disabled"}>💡 Ayuda (${round.scorerHints}/3)</button><span class="muted">Máximo: ${C.scoreScorers(C.actualScorers(match), match, round.scorerHints).cap} pts</span><button class="primary" data-action="confirm-scorers" ${round.selected.length !== match.scorers.length ? "disabled" : ""}>Confirmar goleadores</button>` : round.mode === "result" ? `<button class="back" data-action="skip-result">${PREVIA ? "No me acuerdo: mostrame cómo terminó" : "Saltear y ver el resultado →"}</button>` : ""}<button class="secondary" data-action="next">${round.practica ? "Salir de práctica" : round.mode === "formation" ? "Saltar partido" : "Siguiente partido"} →</button></div>`}`;
    if (esCampanas() && !round.completed) {
      if (round.mode === "result" && round.prediction) {
        const form = document.getElementById("result-form");
        form.elements.home.value = round.prediction[0];
        form.elements.away.value = round.prediction[1];
      }
      progress.recordar(round);
    }
    round.justSolved = null;
    fitPitch();
    const input = document.getElementById("guess-input");
    if (input) { if (inputCtx(input) === draftCtx) input.value = draft; if (hadFocus) input.focus({ preventScroll: true }); }
    if (!hadFocus && focusAction) {
      const [key, value] = focusAction;
      const target = [...app.querySelectorAll("button")].find(button => button.dataset[key] === value && !button.disabled);
      (target || (key === "select" ? input : null) || app.querySelector(".completion button") || app).focus({ preventScroll: true });
    }
    if (newlyCompleted) {
      const panel = app.querySelector(".completion");
      const inicio = mostrarMarcador ? app.querySelector(".match-board") : panel;
      if (mostrarMarcador) {
        inicio.querySelector(".scoreboard").id = "marcador";
        panel.setAttribute("aria-describedby", "marcador");
      }
      panel.focus({ preventScroll: true });
      inicio.scrollIntoView({ block: "start" });
    }
    syncTyping();
  }
  // En el 11, la cancha entra entera en la pantalla sin scrollear: su ancho sale del alto que queda
  // debajo de su borde (y, en el celular, arriba de la barra fija). Nunca menos de lo cómodo para tocar.
  function fitPitch() {
    const pitch = round && round.mode === "formation" && !round.completed && app.querySelector(".play-main .pitch:not(.unknown)");
    if (!pitch) return app.style.removeProperty("--pitch-w");
    const css = getComputedStyle(pitch), marginX = parseFloat(css.marginLeft) + parseFloat(css.marginRight);
    const bar = innerWidth < 1000 ? app.querySelector(".play-bar") : null;
    // En el celu la vista comienza en las etapas, independientemente del scroll actual.
    const etapas = inicioOnceMovil();
    const inicio = etapas ? etapas.getBoundingClientRect().top : -scrollY;
    const fieldH = innerHeight - (pitch.getBoundingClientRect().top - inicio) - parseFloat(css.marginBottom) - (bar ? bar.offsetHeight + 14 : 0) - 10;
    // Ensanchar sin deformar las camisetas. Si sobra alto se mantiene el 68 × 92.
    const ancho = pitch.closest(".pitches").clientWidth;
    const floor = Math.min(ancho, etapas ? 270 : innerWidth < 600 ? innerWidth * .84 : 300);
    const anchoCampo = Math.min(ancho, 520) - marginX - 2; // descontar el borde de la tarjeta
    const largo = etapas ? Math.max(85, Math.min(92, fieldH * 68 / anchoCampo)) : 92;
    if (etapas) app.style.setProperty("--largo-cancha", largo);
    app.style.setProperty("--pitch-w", Math.round(Math.max(floor, fieldH * 68 / largo + marginX)) + "px");
  }
  let fitTimer = 0;
  addEventListener("resize", () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => { fitPitch(); if (PREVIA) fitPreviaTitle(); }, 120); });
  document.fonts?.ready.then(() => { fitPitch(); if (PREVIA) fitPreviaTitle(); });
  // Escribir en el celular: el teclado achica solo la parte visible (visualViewport), no la página, así que la
  // barra pegada abajo queda flotando sobre la cancha. Con el teclado abierto: escribiendo en la caja de un
  // jugador, la barra se esconde y la caja queda con su jugador arriba del teclado; con el buscador de la
  // barra, la barra (solo la caja) se apoya sobre el teclado.
  const vv = window.visualViewport;
  const keyboardOpen = () => vv ? innerHeight - vv.height * (vv.scale || 1) > 120 : matchMedia("(pointer: coarse)").matches;
  function syncTyping(reveal = false) {
    const el = document.activeElement;
    const place = el && el.id === "guess-input" && innerWidth < 1000 && keyboardOpen() ? (el.closest(".fig-pop") ? "pop" : el.closest(".play-bar") && vv ? "bar" : "") : "";
    document.body.classList.toggle("typing-pop", place === "pop");
    document.body.classList.toggle("typing-bar", place === "bar");
    const bar = place === "bar" && app.querySelector(".play-bar");
    if (bar) app.style.setProperty("--kb-top", Math.round(vv.offsetTop + vv.height - bar.offsetHeight - 6) + "px");
    if (place === "pop" && reveal) revealPop();
  }
  // La caja y su jugador, enteros en la parte visible (arriba del teclado); si no entran los dos, gana la caja.
  function revealPop() {
    const pop = app.querySelector(".fig-pop");
    if (!pop) return;
    const a = pop.getBoundingClientRect(), b = (pop.closest(".fig")?.querySelector(".fig-main") || pop).getBoundingClientRect();
    const top = Math.min(a.top, b.top), bottom = Math.max(a.bottom, b.bottom);
    const viewTop = (vv ? vv.offsetTop : 0) + 8, viewBottom = (vv ? vv.offsetTop + vv.height : innerHeight) - 8;
    let delta = top < viewTop ? top - viewTop : 0;
    if (bottom - delta > viewBottom) delta = bottom - viewBottom;
    if (Math.abs(delta) > 1) scrollBy(0, delta);
  }
  document.addEventListener("focusin", () => syncTyping());
  document.addEventListener("focusout", () => setTimeout(syncTyping, 0));
  vv?.addEventListener("resize", () => syncTyping(true));
  vv?.addEventListener("scroll", () => { if (document.body.classList.contains("typing-bar")) syncTyping(); });
  function complete(correct, skipped = false) {
    if (round.completed) return;
    round.completed = true; round.correct = correct; round.skipped = skipped;
    round.scores[round.mode] = round.points;
    if (round.mode === "formation") round.details.formation = squares();
    if (skipped) round.details[round.mode] = "salteado";
    if (round.mode !== "formation") round.resultRevealed = true;
    const formationClub = round.formationSides.length === 1 ? round.match[round.formationSides[0] + "Slug"] : "all";
    const wasComplete = PREVIA && previaStatus().complete;
    if (esCampanas()) {
      if (round.mode === "result" && !Object.hasOwn(round.scores, "formation")) {
        const repetido = { ...round, mode: "formation", points: 0 };
        progress.guardar(repetido, false);
        tabla.save(repetido);
        round.scores.formation = 0;
      }
      round.saved = progress.guardar(round, skipped);
      if (round.practica) return;
      if (album) round.premios = album.actualizar(progress.list());
      tabla.save(round);
    } else round.saved = progress.save(data.id, round.match.id, round.mode, round.points, data.version, scope, formationClub, { skipped, detail: round.details[round.mode] });
    if (ranking) ranking.save(round);
    if (PREVIA) {
      track("previa_etapa", { partido: round.match.id, etapa: ETAPA_GA[round.mode] || round.mode, puntos: round.points, salteado: skipped ? 1 : 0 });
      const stats = previaStatus();
      if (stats.complete && !wasComplete) track("previa_completa", { puntos: stats.score, club: hincha || "todos" });
    }
  }
  function guess(answer) {
    if (round.completed || round.mode !== "formation") return;
    const candidates = openKeys().map(key => ({ key, player: getPlayer(key) }));
    const found = C.matchGuess(answer, candidates);
    const input = document.getElementById("guess-input");
    if (found.status === "ok") {
      const key = found.key, player = getPlayer(key), points = sumaTitular(key) ? C.pointsForPlayer(round.hints[key]) : 0;
      round.points += points; round.solved.add(key); round.justSolved = key;
      if (round.selectedKey === key) round.selectedKey = null;
      if (input) input.value = "";
      if (!openKeys().length) complete(true);
      return renderRound(`${found.typo ? "Casi: era" : "¡Bien!"} ${player.name}${player.n != null ? ` (#${player.n})` : ""}. ${points ? "+1 punto." : sumaTitular(key) ? "Ya no suma, pero queda en la cancha." : "Repitió de la fecha anterior."}`, "good");
    }
    let text = "No está en este once. Probá con otro.";
    if (found.status === "ambiguous") text = "Hay más de uno con ese apellido: escribí también el nombre.";
    else {
      // Los que repiten y ya aparecen con su apellido también están en la cancha.
      const done = activeKeys().filter(nombreEnCancha).map(key => ({ key, player: getPlayer(key) }));
      if (C.matchGuess(answer, done).status === "ok") text = "Ese ya está en la cancha.";
      else if (round.formationSides.length === 1) {
        const rival = otherSide(round.formationSides[0]);
        const rivals = round.match[rival + "XI"].map((p, i) => ({ key: playerKey(rival, i), player: p }));
        if (C.matchGuess(answer, rivals).status === "ok") text = `Ese jugó, pero para ${round.match[rival]}.`;
        const subs = (round.match[round.formationSides[0] + "Subs"] || []).map((p, i) => ({ key: "sub-" + i, player: p }));
        if (C.matchGuess(answer, subs).status === "ok") text = "Ese entró desde el banco: no fue titular.";
      }
    }
    const popMsg = app.querySelector(".fig-pop .pop-msg");
    flash(text, popMsg ? "bad quiet" : "bad");
    if (popMsg) {
      popMsg.textContent = text;
      if (document.body.classList.contains("typing-pop")) revealPop();
    }
    input?.setAttribute("aria-invalid", "true"); input?.select();
  }
  // Mensaje pasajero en la barra (vuelve a arrancar la animación aunque el texto se repita).
  function flash(text, tone = "") {
    const el = document.getElementById("game-message");
    if (!el) return;
    el.classList.remove("good", "bad", "flash", "quiet");
    el.textContent = text;
    void el.offsetWidth;
    el.classList.add("flash");
    if (tone) el.classList.add(...tone.split(" "));
  }
  function hint() {
    if (round.completed || round.mode !== "formation") return;
    const open = openKeys();
    if (!open.length) return;
    const key = open.includes(round.selectedKey) ? round.selectedKey : open.find(sumaTitular) || open[0];
    round.selectedKey = key;
    const player = getPlayer(key), level = (round.hints[key] || 0) + 1;
    round.hints[key] = level;
    if (level >= 3) {
      round.revealed.add(key); round.selectedKey = null;
      if (!openKeys().length) complete(true);
      return renderRound(`Era ${player.name}. No suma.`);
    }
    // El aviso queda para el lector de pantalla: la pista se ve en la caja del jugador.
    // (En la compu el aviso se ve en el panel del costado, que no tapa nada; las letras van en el nombre accesible del jugador.)
    renderRound(level === 1 ? `Pista para el ${player.n != null ? "#" + player.n : "jugador elegido"}: inicial y largo.${sumaTitular(key) ? " Si lo sacás, todavía vale 1 punto." : ""}` : "Segunda pista: la mitad de las letras. Ya no suma.", "quiet");
    enfocarJugador();
  }
  function giveUp() {
    if (round.completed || round.mode !== "formation") return;
    if (!round.giveUpArmed) { round.giveUpArmed = true; return renderRound("Tocá de nuevo para ver a los que faltan. Esos no suman."); }
    openKeys().forEach(key => { round.revealed.add(key); });
    round.giveUpArmed = false; round.selectedKey = null;
    complete(true);
    renderRound("Ahí están los once. Los que faltaban no suman.");
  }
  function scorerHint() {
    if (round.completed || round.scorerHints >= 3) return;
    const removed = C.scorerHintPlan(round.match, round.eliminated, round.scorerHints);
    if (!removed.length) return;
    round.scorerHints++;
    removed.forEach(id => round.eliminated.add(id));
    if (!C.scorerHintPlan(round.match, round.eliminated, 0).length) round.scorerHints = 3;
    const previous = round.selected.length;
    round.selected = round.selected.filter(id => !round.eliminated.has(id));
    renderRound(`${round.scorerHints === 3 ? "Quedan solo los goleadores: marcá cuántos hizo cada uno." : `Sacamos ${removed.length} jugadores que no hicieron goles.`} Ahora el máximo es ${C.scoreScorers(C.actualScorers(round.match), round.match, round.scorerHints).cap}.${previous !== round.selected.length ? " Quitamos los goles que les habías marcado." : ""}`);
  }
  function showArchive() {
    round=null;
    const entries=records().filter(e=>scoped().some(m=>m.id===e.matchId)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
    const unique=entries.filter((e,i)=>entries.findIndex(other=>other.matchId===e.matchId)===i);
    app.innerHTML=`<div class="section-bar"><button class="back" data-action="home">← Volver a la campaña</button><span class="eyebrow">TU MEMORIA TIENE HISTORIA</span></div><h1 class="display archive-title">Mi archivo</h1><p class="muted">${escape(scopeName())} · ${unique.length} partidos con actividad guardada.</p>${unique.length?`<div class="archive-grid">${unique.map(entry=>{
      const match=data.matches.find(m=>m.id===entry.matchId),completed=entries.filter(e=>e.matchId===match.id),formed=completed.some(e=>e.mode==="formation"),revealed=C.resultRevealed(match,collectionRecords()),next=pending(match)[0];
      return `<article class="archive-card"><span class="eyebrow">${formed?"EL 11 COMPLETO":"SIN TERMINAR"}</span><div class="archive-score">${crest(match.homeSlug,match.home)}<b>${revealed?escape(match.score):"? — ?"}</b>${crest(match.awaySlug,match.away)}</div><h2>${escape(match.home)} — ${escape(match.away)}</h2><p>${escape(match.date)}</p>${completed.map(e=>`<p>${e.skipped?"—":"✓"} ${modes[e.mode].short}: <strong>${Math.max(0,e.bestScore)} pts</strong>${e.skipped?" · omitido":""}</p>`).join("")}<button class="secondary" data-open-match="${escape(match.id)}">${!formed?"Completar el 11":next?"Seguir con los bonus":"Ver el partido"} →</button></article>`;
    }).join("")}</div>`:'<div class="empty-state"><h2>Tu primera planilla te espera</h2><p class="muted">Completá un 11 y encontralo acá.</p><button class="primary" data-action="campaign-play">Jugar →</button></div>'}`;
    focusMain();
  }
  function showMedals() {
    round = null; view = "medals";
    const entries=progress.list();
    const tournament=journeyIndex.find(item=>item.id==="apertura-2026");
    const tournamentNames=new Map();
    // Names live in the small index so this also works when opening a historical deep link.
    tournament.matches.forEach(m=>["home","away"].forEach(side=>tournamentNames.set(m[side+"Slug"],m[side])));
    const personal=C.personalCampaigns(journeyIndex,activity.list(),entries);
    const allClubs=[...tournamentNames].filter(([slug])=>personal.some(c=>c.club===slug)).sort((a,b)=>a[1].localeCompare(b[1],"es"));
    if(!allClubs.some(([slug])=>slug===medalClub)) medalClub="all";
    const cards=personal.filter(c=>medalClub==="all"||c.club===medalClub).map(({item,club})=>{
      const medals=Object.keys(routes).map(key=>({key,...C.routeStatus(C.routeMatches(item.matches,club,key),C.progressForClub(entries,club),item.id)}));
      const current=medals.find(m=>m.key===medalRoute);
      const state=current.complete?"complete":"started";
      return {item,medals,current,state,club};
    });
    const visible=cards.filter(card=>medalState==="all"||card.state===medalState);
    const totalPoints=journeyIndex.reduce((sum,item)=>sum+C.routeStatus(C.routeMatches(item.matches,"all","complete"),entries,item.id).score,0);
    const medalCount=cards.reduce((sum,c)=>sum+c.medals.filter(m=>m.complete).length,0);
    app.innerHTML=`<div class="section-bar"><button class="back" data-action="library">← Todas las campañas</button><div class="profile-nav"><button class="primary" data-action="quick-play">Jugar →</button></div></div>
      <section class="medal-hero"><span class="eyebrow">TU HISTORIA EN LA TRIBUNA</span><h1>Mis campañas</h1><p>${username()?`${escape(username())}, tu memoria tiene premio.`:"Tu próxima medalla empieza con un partido."}</p><div class="hero-tags"><span class="tag">${totalPoints} PUNTOS · MEJORES MARCAS</span><span class="tag">${medalCount} ${medalCount===1?"MEDALLA":"MEDALLAS"} EN ESTA VISTA</span></div></section>
      ${personal.length?`<div class="medal-filters"><label>Club<select id="medal-club"><option value="all">Todos mis clubes</option>${allClubs.map(([slug,name])=>`<option value="${escape(slug)}" ${medalClub===slug?"selected":""}>${escape(name)}</option>`).join("")}</select></label><label>Recorrido<select id="medal-route">${Object.entries(routes).map(([key,info])=>`<option value="${key}" ${medalRoute===key?"selected":""}>${info.title}</option>`).join("")}</select></label><label>Estado<select id="medal-state">${[["all","Todos"],["started","En juego"],["complete","Completadas"]].map(([key,name])=>`<option value="${key}" ${medalState===key?"selected":""}>${name}</option>`).join("")}</select></label></div><p class="muted medal-explanation">Sólo las campañas que empezaste. Completá el 11 de cada partido para ganar cada medalla. Resultado y goleadores suman puntos extra. Los puntos conservan tu mejor marca.</p>`:""}
      <div class="medal-grid">${visible.map(({item,medals,current,state,club})=>`<article class="medal-card ${state}" data-medal-collection="${escape(item.id)}" data-medal-club="${escape(club)}"><div class="medal-card-heading">${item.clubSlug||club!=="all"?crest(item.clubSlug||club,""): '<span class="tournament-monogram" aria-hidden="true">26</span>'}<span class="medal-state">${state==="complete"?"✓ Completada":"En juego"}</span></div><h2>${escape(item.title)}</h2>${!item.clubSlug?`<p class="muted">${escape(tournamentNames.get(club)||"Todos los equipos")}</p>`:""}<div class="medal-badges">${medals.map(m=>`<span class="medal-badge ${m.complete?"earned":m.done?"started":""}" title="${routes[m.key].title}: ${m.done} de ${m.total} partidos"><span class="medal-progress-label"><span>${routes[m.key].title}</span><small>${m.complete?"✓ Completado":`${m.done} / ${m.total} partidos`}</small></span><span class="medal-track" aria-hidden="true"><span style="width:${m.total?100*m.done/m.total:0}%"></span></span></span>`).join("")}</div><button class="secondary" data-medal-open="${escape(item.id)}" data-scope="${escape(club)}">${current.complete?"Ver campaña":`Continuar ${routes[medalRoute].title.toLowerCase()}`} →</button></article>`).join("")}</div>${visible.length?"":personal.length?'<div class="empty-state"><h2>Todavía no hay campañas con este filtro</h2><p class="muted">Cambiá el estado o elegí otro recorrido.</p></div>':'<div class="empty-state"><h2>Tu primera campaña te espera</h2><p class="muted">Cuando empieces a jugar, la vas a encontrar acá.</p><button class="primary" data-action="quick-play">Jugar ahora →</button></div>'}${localNote}`;
    focusMain();
  }
  function confirmSkip() {
    document.getElementById("skip-dialog")?.remove();
    const dialog = document.createElement("dialog");
    dialog.id = "skip-dialog"; dialog.className = "confirm-dialog"; dialog.setAttribute("aria-labelledby", "skip-dialog-title");
    dialog.innerHTML = `<form method="dialog"><h2 id="skip-dialog-title">¿Saltear este partido?</h2><p>Pasás al siguiente sin terminar este 11. ${esCampanas() && !round.intento ? "Podés retomarlo desde la campaña." : "Se pierde este intento."}</p><div class="confirm-actions"><button value="skip" class="secondary">Sí, saltear</button><button value="stay" class="primary">Seguir jugando</button></div></form>`;
    document.body.append(dialog);
    const at = round;
    dialog.addEventListener("close", () => {
      const go = dialog.returnValue === "skip"; dialog.remove();
      if (go && round === at && round.mode === "formation" && !round.completed) return nextRound();
      app.querySelector('.game-actions [data-action="next"]')?.focus({ preventScroll: true });
    });
    dialog.showModal();
    dialog.querySelector('[value="stay"]').focus();
  }
  // Una serie acotada reutiliza las marcas de campaña. Al repetir solo se guardan mejoras.
  function serie(rapida) {
    const stats = previaStatus(), faltan = stats.remaining.map(m => m.id);
    const ids = rapida ? faltan.slice(0, 3) : previaMatches().map(m => m.id);
    if (!ids.length) return showPrevia();
    recorrido = { tipo: rapida ? "Partida rápida" : "Revancha", ids, index: 0, antes: stats.score };
    playPrevia(ids[0], rapida ? "" : "revancha", null);
  }
  // Saltar una formación sin terminarla no revela a sus jugadores en la siguiente.
  function ultimoOnce() {
    return Object.hasOwn(round.scores, "formation") ? round.match : round.anterior;
  }
  function siguienteSerie() {
    const stats = previaStatus(), id = recorrido.ids[++recorrido.index];
    if (id) return playPrevia(id, stats.remaining.some(m => m.id === id) ? "" : "revancha", ultimoOnce());
    const ganados = stats.score - recorrido.antes;
    app.innerHTML = `<section class="completion previa-end success"><span class="eyebrow">${recorrido.tipo} · ${escape(nombreClub(hincha))}</span>
      <h2>+${enPuntos(ganados)}</h2><p>Tu campaña lleva ${enPuntos(stats.score)} en ${stats.done} de ${stats.total} partidos.</p>
      <div class="completion-actions"><button class="primary" data-action="home">Volver a la campaña →</button></div></section>${localNote}`;
    round = null; recorrido = null; historicasUrl(); mostrarTabla(); focusMain();
  }
  function nextRound() {
    if (recorrido) return siguienteSerie();
    if (PREVIA) {
      const stats = previaStatus(), list = previaMatches(), at = list.findIndex(m => m.id === round.match.id);
      if (stats.complete) return showPreviaEnd();
      if (esCampanas()) {
        const proximo = Historia.siguiente(stats.remaining, round.match);
        if (proximo) return playPrevia(proximo.id, "", ultimoOnce());
        showPrevia();
        return focusMain();
      }
      // El que sigue en el orden de la previa (el de las 19 antes que el de las 22), salteando los ya jugados.
      const next = [...list.slice(at + 1), ...list.slice(0, at + 1)].find(m => stats.remaining.some(r => r.id === m.id));
      return playPrevia(next.id);
    }
    const stats=routeStats(),previous=round.match.id;
    if(stats.complete) {medalClub=scope;medalRoute=selectedRoute;medalState="all";return showMedals();}
    const index=stats.remaining.findIndex(m=>m.id===previous);
    start(stats.remaining[(index+1)%stats.remaining.length].id);
  }
  app.addEventListener("change", (event) => {
    if(event.target.id.startsWith("medal-")) {
      const id=event.target.id;
      if(id==="medal-club") medalClub=event.target.value;
      if(id==="medal-route") medalRoute=event.target.value;
      if(id==="medal-state") medalState=event.target.value;
      showMedals();document.getElementById(id).focus({preventScroll:true});return;
    }
    if (event.target.id === "history-club") {
      app.querySelectorAll(".club-campaign-card").forEach(card=>{card.hidden=event.target.value!=="all"&&card.dataset.club!==event.target.value;});
      return;
    }
    if (event.target.id !== "club-select") return;
    scope = event.target.value;
    tournamentScope=scope;
    updateUrl();
    showHome();
    document.getElementById("club-select").focus({ preventScroll: true });
  });
  app.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if(button.dataset.route) {
      selectedRoute=button.dataset.route;profile.save({route:selectedRoute});updateUrl();showSetup();
      app.querySelector(`[data-route="${selectedRoute}"]`).focus({preventScroll:true});return;
    }
    if(button.dataset.medalOpen) {
      selectedRoute=medalRoute;profile.save({route:selectedRoute});
      return loadCollection(button.dataset.medalOpen,"setup",button.dataset.scope);
    }
    // Elegir una campaña abre los cinco partidos. Cambiar equipo vuelve a los escudos.
    const irA = (selector) => { app.focus({ preventScroll: true }); app.querySelector(selector)?.scrollIntoView({ block: "start" }); };
    if (PREVIA && button.dataset.previaHincha) {
      const slug = clubDe(button.dataset.previaHincha), desdeEscudo = !!button.closest(".previa-pick");
      if (desdeEscudo && slug === hincha) { hincha = null; showPrevia(); return irA(".previa-pick"); }
      elegirHincha(slug, app.querySelector(".previa-end") ? "cierre" : desdeEscudo ? "inicio" : "lista");
      showPrevia(); return irA(esCampanas() ? ".hist-nav" : ".previa-campana");
    }
    if (PREVIA && button.dataset.action === "previa-inicio") { hincha = null; showPrevia(); return focusMain(); }
    if (esCampanas() && button.dataset.action === "rapida") return serie(true);
    if (esCampanas() && button.dataset.practica) return playPrevia(button.dataset.practica, "practica");
    if (PREVIA && button.dataset.previaTodo) {
      track("previa_jugar_todo", { club: hincha || "todos" });
      const anterior = button.dataset.desde && previaMatches().find(m => m.id === button.dataset.desde);
      return playPrevia(button.dataset.previaTodo, "", anterior);
    }
    if (PREVIA && button.dataset.previaPlay) return playPrevia(button.dataset.previaPlay);
    if (PREVIA && button.dataset.action === "previa-end") return showPreviaEnd();
    if (PREVIA && button.dataset.action === "share-previa") return sharePrevia();
    if (PREVIA && button.dataset.previaReplay) return replayPrevia(button.dataset.previaReplay);
    if (PREVIA && button.dataset.action === "previa-reset") return resetPrevia();
    if (button.dataset.collection) return loadCollection(button.dataset.collection);
    if (button.dataset.openMatch) return start(button.dataset.openMatch);
    if (button.dataset.bonus && round) return beginBonus(button.dataset.bonus);
    const action = button.dataset.action;
    if(action==="campaign-play") return start();
    if(action==="skip-result") return skipResult();
    if(action==="quick-play") return showQuickPlay();
    if(action==="medals") return showMedals();
    if (action === "library") {
      const url = new URL(location.href);url.searchParams.delete("collection");history.replaceState(null,"",url);
      return showLibrary();
    }
    if (action === "home") {
      const desde = PREVIA && round?.match?.id;
      view="setup";
      showHome();
      focusMain();
      if (PREVIA && hincha && desde) app.querySelector('[data-previa-play="'+CSS.escape(desde)+'"]')?.focus();
      return;
    }
    if (action === "archive") return showArchive();
    if (!round) return;
    if (button.dataset.numbers) {
      showNumbers = button.dataset.numbers === "on"; profile.save({ numeros: showNumbers });
      return renderRound();
    }
    if (action === "deselect") return cerrarJugador();
    if (action === "search" && round.mode === "formation" && !round.completed) {
      const opening = !round.searchOpen || !!round.selectedKey;
      round.searchOpen = opening; round.selectedKey = null;
      renderRound();
      return opening ? document.getElementById("guess-input")?.focus({ preventScroll: true }) : app.querySelector('[data-action="search"].bar-search-btn')?.focus({ preventScroll: true });
    }
    if (action !== "give-up" && round.giveUpArmed) round.giveUpArmed = false;
    if (action === "share") return share();
    if (button.dataset.select && round.mode === "formation" && !round.completed) {
      const key = button.dataset.select;
      round.selectedKey = round.selectedKey === key ? null : key;
      renderRound("", "quiet");
      if (round.selectedKey) enfocarJugador();
      return;
    }
    if (action === "rules" && round.mode === "formation") {
      round.rulesOpen = !round.rulesOpen; renderRound("", "quiet");
      return app.querySelector('[data-action="rules"]')?.focus({ preventScroll: true });
    }
    if (action === "hint") return hint();
    if (action === "give-up") return giveUp();
    if(action==="toggle-rival" && round.mode==="formation" && round.formationSides.length===1) {
      round.showRival=!round.showRival;round.rivalSeen=true;return renderRound();
    }
    if(action==="both-teams" && round.match.id==="espn-528144" && !round.rivalSeen && !round.completed && !round.solved.size && !Object.keys(round.hints).length) return start(round.match.id,true);
    // "Saltar partido" pide confirmación: se toca sin querer y se pierde lo que llevás del 11.
    if (action === "next" && round.practica) { showPrevia(); return focusMain(); }
    if (action === "next" && round.mode === "formation" && !round.completed) return confirmSkip();
    if (action === "next" || (action === "skip-bonuses" && round.completed)) {
      return nextRound();
    }
    if (
      button.dataset.goal &&
      round.mode === "scorers" &&
      !round.completed &&
      !round.eliminated.has(button.dataset.goal) &&
      round.selected.length < round.match.scorers.length
    ) {
      round.selected.push(button.dataset.goal);
      return renderRound();
    }
    if (button.dataset.undo && !round.completed) {
      const index = round.selected.lastIndexOf(button.dataset.undo);
      if (index >= 0) round.selected.splice(index, 1);
      return renderRound();
    }
    if (action === "scorer-hint") return scorerHint();
    if (
      action === "confirm-scorers" &&
      !round.completed &&
      round.selected.length === round.match.scorers.length
    ) {
      const result = C.scoreScorers(round.selected, round.match, round.scorerHints);
      round.points = result.score;
      round.scorerResult = result;
      round.details.scorers = `${result.matched}/${result.total}`;
      complete(result.correct);
      renderRound(
        result.correct
          ? `¡Todos los goles! +${result.score}.`
          : `Acertaste ${result.matched} de ${result.total} goles: +${result.score}. Los errores no restan.`,
        result.correct ? "good" : "",
      );
    }
  });
  app.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || round?.mode !== "formation") return;
    if (round.selectedKey) cerrarJugador();
    else if (round.searchOpen) { round.searchOpen = false; renderRound(); app.querySelector(".bar-search-btn")?.focus({ preventScroll: true }); }
  });
  app.addEventListener("input", (event) => {
    if (round && esCampanas() && event.target.form?.id === "result-form") {
      const { home, away } = event.target.form.elements;
      round.prediction = [home.value, away.value];
      progress.recordar(round);
    }
    if (event.target.id === "guess-input") event.target.removeAttribute("aria-invalid");
  });
  app.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!round || round.completed) return;
    const form = event.target;
    if (form.id === "result-form") {
      const values = new FormData(form),
        home = Number(values.get("home")),
        away = Number(values.get("away"));
      if (!form.checkValidity() || !Number.isInteger(home) || !Number.isInteger(away)) return;
      const result = C.scoreResult(home, away, round.match);
      round.points = result.points;
      round.prediction = [String(home), String(away)];
      round.details.result = result.exact ? "exacto" : result.outcome ? "ganador" : "no";
      complete(result.exact);
      renderRound(
        result.exact ? "¡Resultado exacto! +4." : result.outcome ? `Terminó ${round.match.score}: acertaste el ${round.match.homeGoals === round.match.awayGoals ? "empate" : "ganador"}, +1.` : `Terminó ${round.match.score}. Esta vez no suma; no resta.`,
        result.exact || result.outcome ? "good" : "bad",
      );
    } else if (form.id === "guess-form") {
      const answer = new FormData(form).get("answer");
      if (String(answer || "").trim()) guess(answer);
    }
  });
  // cuenta.js carga después: cuando la sesión está lista, refrescamos el usuario del encabezado.
  window.addEventListener("load", () => window.TA_CUENTA?.onCambio?.(() => {
    const nav = app.querySelector(".section-bar .profile-nav");
    if (nav && view !== "medals") nav.outerHTML = profileNav();
  }));
  if (PREVIA) {
    try {
      // El índice del álbum viaja junto con las fichas y se comparte con el ranking.
      const indiceAlbum = Historia && window.CampanasAlbum ? Historia.indice().catch(() => null) : null;
      const [response, kitsFile] = await Promise.all([fetch(PREVIA.file),
        fetch("data/campanas/kits.json").then(r => r.ok ? r.json() : {}).catch(() => ({}))]);
      if (!response.ok) throw new Error("No se pudo cargar la previa");
      data = await response.json(); kits = kitsFile;
      if (esCampanas()) {
        data = Historia.preparar(data);
        const identidad = await tabla.init({ storage, storageError });
        const indice = await indiceAlbum;
        progress = Historia.abrir(storage, identidad, storageError);
        album = window.CampanasAlbum?.iniciar(indice, kits.kits, progress.list());
      }
      if (ranking) progress = await ranking.init(storage, data, storageError);
      if (!data.matches?.length || !data.previa) throw new Error("Previa sin partidos");
      teams = [...new Map(data.matches.flatMap(m => [[m.homeSlug, m.home], [m.awaySlug, m.away]]))].map(([slug, name]) => ({ slug, name }));
      // Horario y resultado de cada cruce desde liga.json; si tarda más de 2,5 s, se sigue con lo del archivo.
      const liga = previaCruces().length ? await Promise.race([fetch("data/fixtures/liga.json?v=" + Date.now()).then(r => r.ok ? r.json() : []).catch(() => []),
        new Promise(resolve => setTimeout(() => resolve([]), 2500))]) : [];
      previaCruces().forEach(cruce => {
        const found = (Array.isArray(liga) ? liga : []).filter(m => m.home?.slug === cruce.home && m.away?.slug === cruce.away && m.fase)
          .sort((a, b) => String(b.status?.utcTime).localeCompare(String(a.status?.utcTime)))[0];
        if (found) ligaCruces[cruce.id] = found;
      });
      // ?equipo=river (o el slug) elige el equipo, para los links de cada club; ?partido= abre un partido directo.
      const params = new URLSearchParams(location.search), requested = params.get("partido"), equipo = clubDe(params.get("equipo"));
      if (equipo) elegirHincha(equipo, "link");
      const pedido = requested && data.matches.find(m => m.id === requested || m.historiaJuego?.oldId === requested);
      if (pedido && previaClubes().length) elegirHincha(previaGrupo(pedido), hincha === previaGrupo(pedido) ? "" : "link");
      if (pedido) {
        let opcion = esCampanas() && params.get("practica") === "1" ? "practica" : "";
        if (esCampanas() && params.get("desafio") === "1" && !opcion) {
          const marcas = previaEntries().filter(e => e.matchId === pedido.id);
          if (!C.pendingModes(pedido, marcas, marcas).length) opcion = "revancha";
        }
        playPrevia(pedido.id, opcion);
      } else showPrevia();
    } catch (error) {
      app.innerHTML = '<div class="empty-state"><h1>No pudimos abrir la página</h1><p class="muted">Revisá tu conexión e intentá de nuevo.</p><button class="primary" id="retry-load">Volver a intentar</button></div>';
      document.getElementById("retry-load").addEventListener("click", () => location.reload());
      console.error("Previa:", error);
    }
    return;
  }
  try {
    const response = await fetch("data/campanas/catalog.json");
    if (!response.ok) throw new Error("No se pudo cargar el catálogo");
    catalog = (await response.json()).collections;
    if (!Array.isArray(catalog)) throw new Error("Catálogo inválido");
    const indexResponse=await fetch("data/campanas/recorridos.json");
    if(!indexResponse.ok) throw new Error("No se pudo cargar el índice de recorridos");
    journeyIndex=(await indexResponse.json()).collections;
    // Las camisetas no frenan el juego: sin el archivo, cada equipo sale con sus colores.
    kits=await fetch("data/campanas/kits.json").then(r=>r.ok?r.json():{}).catch(()=>({}));
    const requested = new URLSearchParams(location.search).get("collection");
    if (requested && (requested === "apertura-2026" || catalog.some(item=>item.id===requested))) await loadCollection(requested);
    else await showLibrary();
  } catch (error) {
    app.innerHTML =
      '<div class="empty-state"><h1>No pudimos abrir las planillas</h1><p class="muted">Revisá tu conexión e intentá de nuevo. Tu progreso guardado sigue en este navegador.</p><button class="primary" id="retry-load">Volver a intentar</button></div>';
    document.getElementById("retry-load").addEventListener("click", () => location.reload());
    console.error("Campañas:", error);
  }
})();
