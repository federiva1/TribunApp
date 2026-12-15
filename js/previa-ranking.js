// Trofeo 2026. Las respuestas pendientes nunca se comparten entre cuentas.
window.PreviaRanking = (() => {
  const cuenta = window.TA_CUENTA;
  const key = 'trofeo-2026.';
  let owner, state, syncing, problem = false;
  let pending = [], store, matches, alive = true, readFailed = false;
  let chosen = 'riverplate', participation = null, changing = false, revision = 0;
  const rows = {}, teams = {riverplate:'River',belgrano:'Belgrano'};
  const isOwner = () => owner && cuenta.estadoListo && cuenta.user?.id === owner && cuenta.perfilCompleto();
  const status = () => !alive ? 'Sesión sin confirmar. Recargá para volver a verificarla. Esta partida es temporal.'
    : !owner ? 'Invitado · Tus puntos quedan en este navegador. Ingresá antes de jugar para guardar en tu cuenta.'
    : !isOwner() ? 'Completá tu perfil para participar. Tus puntos quedan en este dispositivo.'
    : problem ? 'Guardado local. Recargá al recuperar la conexión para sincronizar.'
    : pending.length ? 'Guardando en tu cuenta…' : 'Progreso guardado en tu cuenta.';
  function message() {
    const n = document.getElementById('previa-sync');
    if (n) n.textContent = status();
  }
  async function rpc(name, args = {}) {
    if (!isOwner()) throw Error('Sesión');
    const {headers,extra} = await cuenta.firmaVoto();
    if (extra.user_id !== owner || !isOwner()) throw Error('Identidad');
    const res = await fetch(cuenta.url + '/rest/v1/rpc/' + name, {
      method:'POST', headers:{...headers,'Content-Type':'application/json'},
      body:JSON.stringify(args), signal:AbortSignal.timeout(5500), cache:'no-store'
    });
    if (!res.ok || !isOwner()) throw Error('Sin sincronizar');
    return res.json();
  }
  function keep() {
    try { store.setItem(key+owner+'.pendientes',JSON.stringify(pending)); }
    catch { document.getElementById('storage-notice').hidden=false;
      document.getElementById('storage-notice').textContent='No se pudo guardar en este navegador. Mantené la página abierta.'; }
    message();
  }
  function flush() {
    if (syncing || !isOwner() || !pending.length) return;
    syncing = (async () => {
      try {
        while (pending.length) {
          const task = pending[0];
          const best=await rpc('trofeo_guardar',task);
          if (!Number.isInteger(best)) throw Error('Marca no confirmada');
          pending.shift();
          problem=readFailed;
          keep();
        }
        void ranking();
      } catch { problem=true; }
      finally { syncing=null; message(); }
    })();
  }
  function save(r) {
    if (!owner || !cuenta.perfilCompleto() || cuenta.user?.id !== owner) return;
    const answers = r.mode==='formation' ? [...r.solved].filter(k=>(r.hints[k]||0)<2).map(k=>{
      const [side,i]=k.split('-'); return r.match[side+'XI'][i].playerId;
    }) : r.mode==='result' ? r.prediction || [] : r.selected.slice();
    const row={partido:r.match.id, etapa:r.mode, respuestas:answers, ayudas:r.mode==='scorers'?r.scorerHints:0};
    pending.push(row);
    keep(); flush();
  }
  async function ranking() {
    if (!cuenta?.habilitado) return;
    const turn=++revision;
    await Promise.all(Object.keys(teams).map(async equipo=>{
      try {
        const res=await fetch(cuenta.url+'/rest/v1/rpc/trofeo_ranking',{
          method:'POST',headers:{...cuenta.cabecerasPublicas(),'Content-Type':'application/json'},
          body:JSON.stringify({equipo}),cache:'no-store',signal:AbortSignal.timeout(5000)
        });
        if (!res.ok) throw Error();
        const data=await res.json();
        if (turn===revision) rows[equipo]=Array.isArray(data)?data:null;
      } catch { if (turn===revision) rows[equipo]=null; }
    }));
    render();
  }
  async function consent(equipo,mostrar) {
    changing=true;
    render();
    try {
      participation=await rpc('trofeo_participacion',{equipo,mostrar});
      await ranking();
    } catch { participation=null; }
    finally { changing=false; render(); }
  }
  function render(club) {
    message();
    const box=document.querySelector('.trofeo-tabla');
    if (!box) return;
    if (club) chosen=club;
    const team=chosen, name=teams[team];
    box.replaceChildren();
    const add=(parent,tag,text)=>{
      const el=document.createElement(tag);
      el.textContent=text;
      parent.append(el);
      return el;
    };
    add(box,'h2','Ranking de la previa');
    const tabs=add(box,'div','');
    tabs.className='ranking-tabs';
    for (const [slug,label] of Object.entries(teams)) {
      const tab=add(tabs,'button',label);
      tab.setAttribute('aria-pressed',String(slug===team));
      tab.onclick=()=>render(slug);
    }
    add(box,'p','Top 100 · Hasta 91 puntos. Cuenta tu mejor marca por etapa. Los empates comparten puesto.');
    if (isOwner() && Array.isArray(participation)) {
      const visible=participation.includes(team);
      add(box,'p',visible?'Participás con tu alias y tus puntos al terminar una etapa. Salir no borra tus marcas.'
        :'Tus puntos son privados. Si te sumás, cualquiera podrá ver tu alias y puntos de esta campaña.');
      const button=add(box,'button',changing?'Actualizando…':(visible?'Salir del ranking de ':'Sumarme al ranking de ')+name);
      button.className=visible?'secondary':'primary';
      button.disabled=changing;
      button.onclick=()=>consent(team,!visible);
    } else if (isOwner()) {
      add(box,'p','No se pudo confirmar tu participación. Recargá para revisarla.');
    } else add(box,'p','Para sumarte, ingresá y completá tu perfil. Participar es opcional.');
    const list=add(box,'ol','');
    list.setAttribute('aria-label','Ranking de '+name);
    if (!rows[team]?.length) {
      add(box,'p',rows[team]?'Todavía no hay participantes.':'Ranking no disponible por el momento.');
      return;
    }
    for (const r of rows[team]) {
      const row=add(list,'li','');
      if (isOwner() && r.alias===cuenta.perfil.username) row.className='soy-yo';
      for (const v of [r.puesto+'°',r.alias,r.puntos+' pts']) add(row,'span',v);
    }
  }
  async function init(storage, data, onError) {
    store=storage;matches=data.matches;
    const open=s=>window.CampanasProgress.open(s,onError);
    if (cuenta?.habilitado) {
      await Promise.race([cuenta.listo,new Promise(resolve=>setTimeout(resolve,6000))]);
      if (!cuenta.estadoListo) {
        alive=false;
        return open({getItem:()=>null,setItem:()=>{}});
      }
      owner=cuenta.user?.id;
    }
    void ranking();
    if (!owner) return open(storage);
    const prefix=key+owner+'.';
    state=open({getItem:k=>store.getItem(prefix+k),setItem:(k,v)=>store.setItem(prefix+k,v)});
    if (!isOwner()) return state;
    rpc("trofeo_participacion").then(v=>{participation=v;render();}).catch(()=>{});
    try {
      pending=JSON.parse(store.getItem(prefix+'pendientes')||'[]');
      if (!Array.isArray(pending)) throw Error();
    } catch {pending=[];onError();}
    try {
      const rows=await rpc('trofeo_mios');
      for (const row of rows) {
        const match=matches.find(m=>m.id===row.partido);
        if (!match || state.list().some(e=>e.matchId===row.partido && e.mode===row.etapa && e.bestScore>=row.puntos)) continue;
        state.save(data.id,row.partido,row.etapa,row.puntos,data.version,match.previa.club,match.previa.club);
      }
    } catch {readFailed=problem=true;}
    window.addEventListener('online',flush);
    flush();
    return state;
  }
  return {init,save,render};
})();
