// Trofeo 2026. Las respuestas pendientes nunca se comparten entre cuentas.
window.PreviaRanking = (() => {
  const cuenta = window.TA_CUENTA;
  const key = 'trofeo-2026.';
  let owner, state, syncing, problem = false;
  let pending = [], store, matches, alive = true, readFailed = false;
  let chosen = 'riverplate', expanded = false, revision = 0;
  const rows = {}, teams = {riverplate:'River',belgrano:'Belgrano'};
  const isOwner = () => owner && cuenta.estadoListo && cuenta.user?.id === owner && cuenta.perfilCompleto();
  const status = () => !alive ? 'Sesión sin confirmar. Recargá para volver a verificarla. Esta partida es temporal.'
    : !owner ? 'Invitado · Tus puntos se guardan solo en este navegador.'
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
        let data;
        if (isOwner()) {
          data=await rpc('trofeo_ranking',{equipo});
        } else {
          const res=await fetch(cuenta.url+'/rest/v1/rpc/trofeo_ranking',{
            method:'POST',headers:{...cuenta.cabecerasPublicas(),'Content-Type':'application/json'},
            body:JSON.stringify({equipo}),cache:'no-store',signal:AbortSignal.timeout(5000)
          });
          if (!res.ok) throw Error();
          data=await res.json();
        }
        if (turn===revision) rows[equipo]=Array.isArray(data)?data:null;
      } catch { if (turn===revision) rows[equipo]=null; }
    }));
    render();
  }
  function render(club) {
    message();
    const box=document.querySelector('.trofeo-tabla');
    if (!box) return;
    if (club && club!==chosen) { chosen=club; expanded=false; }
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
      tab.className=slug;
      tab.setAttribute('aria-pressed',String(slug===team));
      tab.onclick=()=>render(slug);
    }
    add(box,'p','Top 100 · Máximo 91 puntos');
    function invite() {
      if (!alive || owner || cuenta?.user) return;
      const link=add(box,'a','Creá tu cuenta para aparecer en el ranking');
      link.className='ranking-registro';
      link.href='cuenta.html';
    }
    const list=add(box,'ol','');
    list.setAttribute('aria-label','Ranking de '+name);
    if (!rows[team]?.length) {
      add(box,'p',rows[team]?'Todavía no hay participantes.':'Ranking no disponible por el momento.');
      invite();
      return;
    }
    const top=rows[team].slice(0,100);
    const visible=expanded ? top : top.slice(0,5);
    const mine=isOwner() && rows[team].find(r=>r.propio);
    function place(parent,r) {
      const row=add(parent,'li','');
      if (r===mine) {
        row.className='soy-yo';
        row.setAttribute('aria-current','true');
      }
      add(row,'span',r.puesto+'°');
      const alias=add(row,'span',r.alias);
      if (r===mine) add(alias,'small','Vos');
      add(row,'span',r.puntos+' pts');
    }
    visible.forEach(r=>place(list,r));
    if (mine && !visible.includes(mine)) {
      const own=add(box,'ol','');
      own.className='mi-puesto';
      own.setAttribute('aria-label','Tu puesto en la campaña de '+name);
      place(own,mine);
    }
    if (top.length>5) {
      const toggle=add(box,'button',expanded?'Ver menos':'Ver más puestos');
      toggle.className='ranking-mas';
      toggle.setAttribute('aria-expanded',String(expanded));
      toggle.onclick=()=>{
        expanded=!expanded;
        render();
        box.querySelector('.ranking-mas')?.focus({preventScroll:true});
      };
    }
    invite();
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
