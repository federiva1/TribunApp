// Ejecutar con node. PGlite es sólo una dependencia de pruebas, nunca se conecta a Supabase.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const db = new PGlite();
const uid = '11111111-1111-4111-8111-111111111111';
const uidB = '22222222-2222-4222-8222-222222222222';
const anterior = '33333333-3333-4333-8333-333333333333';
const today = "(now() at time zone 'America/Argentina/Buenos_Aires')::date";
const one = async q => (await db.query(q)).rows[0];
const run = s => db.exec(s);
const denied = (q, code='42501') => assert.rejects(run(q), {code});
const fixture = Array.from({length:11}, (_,i)=>({fid:100+i,x:36,y:70,name:'Prueba',num:String(i+1)}));
try {
  await run(`
    create role anon;
    create role authenticated;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${uid}'), ('${uidB}');
  `);
  await run(readFileSync('scripts/base_pruebas.sql','utf8'));
  // Reproducir las referencias sin borrado automático y la regla antigua de formaciones.
  await run(`
    create role servicio_cuentas_prueba;
    grant usage on schema auth to servicio_cuentas_prueba;
    grant select(id), delete on auth.users to servicio_cuentas_prueba;
    create function solo_likes_anterior() returns trigger language plpgsql as $$
    begin
      if (to_jsonb(new)-'likes'-'dislikes') is distinct from (to_jsonb(old)-'likes'-'dislikes')
        then raise exception 'solo likes'; end if;
      return new;
    end $$;
    create trigger trg_formaciones_solo_likes before update on formaciones
      for each row execute function solo_likes_anterior();
    insert into auth.users(id) values ('${anterior}');
    insert into perfiles(id,username,equipo_hincha) values ('${anterior}','historico','riverplate');
    insert into planteles_usuario(user_id,club,datos) values ('${anterior}','riverplate','{}');
    insert into formaciones(club,rival,match_date,jugadores,user_id,device_id,equipo_hincha)
      values ('riverplate','Anterior',${today}-10,'${JSON.stringify(fixture)}','${anterior}','dispositivoViejo','riverplate');
    insert into puntajes(club,rival,match_date,puntajes,user_id,equipo_hincha)
      values ('riverplate','Anterior',${today}-10,'{"j":7}','${anterior}','riverplate');
    create function username_disponible(u text) returns boolean language sql as $$ select true $$;
    grant all on all tables in schema public to anon, authenticated;
    grant select(device_id) on formaciones to anon;
  `);
  for (const name of ['001_votos','002_cuentas']) {
    const file = 'db/'+name+'.sql';
    if (!existsSync(file)) { assert.equal(name,'002_cuentas'); continue; }
    const sql = readFileSync(file,'utf8');
    await run(sql);
    await run(sql);
  }
  if (existsSync('db/002_cuentas.sql')) {
    // Probar la limpieza sobre objetos ficticios y repetirla para verificar idempotencia.
    await run(`create view public.votos_cruzados as select club from public.formaciones;
      grant all on public.votos_cruzados to anon, authenticated;
      create policy formaciones_delete_own on public.formaciones for delete using (false);
      create policy puntajes_delete_own on public.puntajes for delete using (false);
      create policy perfiles_select_own on public.perfiles for select using (false);
      create policy "insert propio" on public.perfiles for insert with check (false);
      create policy perfil_propio_update on public.perfiles for update using (false);
      create policy planteles_usuario_delete_own on public.planteles_usuario for delete using (false);
      create function public.validate_puntajes_scores() returns trigger language plpgsql set search_path='' as $$
        DECLARE v text; BEGIN FOR v IN SELECT value::text FROM jsonb_each(NEW.puntajes) LOOP
          IF v NOT IN ('null','1','2','3','4','5','6','7','8','9','10') THEN RAISE EXCEPTION 'score invalido'; END IF;
        END LOOP; RETURN NEW; END;
      $$;
      create trigger trg_validate_puntajes before insert or update on public.puntajes
        for each row execute function public.validate_puntajes_scores();
      create policy "select propio" on public.planteles_usuario as restrictive for select using (true);`);
    const limpiar = readFileSync('db/limpieza_post_002.sql','utf8');
    await run(limpiar.replace(/commit;\s*$/i,'rollback;'));
    const vista = "select has_table_privilege('anon','public.votos_cruzados','select') as anon, has_table_privilege('authenticated','public.votos_cruzados','select') as cuenta";
    assert.deepEqual(await one(vista),{anon:true,cuenta:true});
    const trigger = "select tgtype from pg_trigger where tgname='trg_validate_puntajes'";
    assert.equal((await one(trigger)).tgtype,23);
    await run(limpiar);
    await run(limpiar);
    assert.deepEqual(await one(vista),{anon:false,cuenta:false});
    assert.equal((await one(trigger)).tgtype,19);
    await denied(`update public.puntajes set puntajes='{"j":12}' where rival='Anterior'`,'P0001');
    assert.equal(await one("select 1 from pg_policies where policyname in ('formaciones_delete_own','puntajes_delete_own','perfiles_select_own','perfil_propio_update','planteles_usuario_delete_own','insert propio')"),undefined);
    assert.ok(await one("select 1 from pg_policies where policyname='select propio' and permissive='RESTRICTIVE'"));
    console.log('OK · limpieza posterior a 002, reversión, permisos de vista y políticas restrictivas');
    const historica = "where rival='Anterior'";
    await run('set role anon');
    assert.equal(await one("select * from perfil_publico('historico')"),undefined);
    await run('reset role');
    await denied('update formaciones set user_id=null '+historica,'23514');
    await denied("update formaciones set rival='Cambio' "+historica,'23514');
    await denied("update puntajes set user_id='"+uid+"' "+historica,'23514');
    await run('update formaciones set likes=2 '+historica);
    assert.equal((await one('select count(*)::int as n from formaciones '+historica+
      ' and user_id is not null and device_id is not null and equipo_hincha is not null')).n,1);
    // El servicio puede borrar la cuenta y carece de permisos sobre los votos.
    await run('set role servicio_cuentas_prueba');
    await denied('select * from public.formaciones');
    await run("delete from auth.users where id='"+anterior+"'");
    await run('reset role');
    assert.equal(await one("select id from perfiles where id='"+anterior+"'"),undefined);
    assert.equal(await one("select user_id from planteles_usuario where user_id='"+anterior+"'"),undefined);
    for (const tabla of ['formaciones','puntajes']) {
      assert.deepEqual(await one('select user_id,device_id,equipo_hincha from '+tabla+' '+historica),
        {user_id:null,device_id:null,equipo_hincha:null});
    }
    assert.deepEqual(await one('select likes,jugadores from formaciones '+historica),{likes:2,jugadores:fixture});
    assert.deepEqual(await one('select puntajes from puntajes '+historica),{puntajes:{j:7}});
    assert.equal((await one('select count(*)::int n from auth.users')).n,2);
    console.log('OK · baja histórica sin perder la formación, sus likes ni el puntaje');
  }
  await run('set role anon');
  const insert = `insert into formaciones(club,rival,match_date,device_id,jugadores) values
      ('riverplate','Rival',${today},'dispositivo01','${JSON.stringify(fixture)}') returning id`;
  const {id} = await one(insert);
  await run('select club,match_date,jugadores,created_at,likes,id from formaciones');
  await denied('select device_id from formaciones');
  await denied('select user_id from puntajes');
  await denied('select * from formacion_likes');
  await denied('update formaciones set likes=0');
  await denied(insert.replace('"fid":101','"fid":100'),'23514');
  const like = "select * from toggle_formacion_like('"+id+"','dispositivo02')";
  assert.deepEqual(await one(like), {likes:1,liked:true});
  assert.deepEqual(await one(like), {likes:0,liked:false});
  const vote = `insert into puntajes(club,rival,match_date,puntajes) values('riverplate','Rival',${today},'{"j":10,"dt":null}')`;
  await run(vote);
  const pasarVoto = (consulta, dispositivo) => consulta
    .replace('puntajes(club', 'puntajes(device_id,club')
    .replace('values(', "values('" + dispositivo + "',");
  if (existsSync('db/002_cuentas.sql')) {
    const actualizado = pasarVoto(vote, 'temporal01');
    await run(actualizado);
    await denied(actualizado, '23505');
    await denied('select device_id from puntajes');
    await denied(pasarVoto(vote, 'abc'));
    console.log('OK · 002 acepta la web actual y la nueva sin exponer dispositivos');
  }
  await denied(vote.replace(':10',':11'),'23514');
  await run(`reset role; set role authenticated; set test.uid='${uid}'`);
  await denied(vote);
  const own = vote.replace('puntajes(club','puntajes(user_id,club').replace('values(', "values('"+uid+"',");
  await run(own);
  await denied(own.replace(uid,uidB));
  console.log('OK · permisos de votos, validación, likes, autoría e idempotencia');
  if (existsSync('db/002_cuentas.sql')) {
    await run(`insert into perfiles(id,username,equipo_hincha) values ('${uid}','uno','riverplate')`);
    await denied("update perfiles set avatar='Azul'",'23514');
    await denied("update perfiles set equipo_hincha='otroclub'");
    await denied("update perfiles set username='ab'");
    assert.equal((await one('select publico from perfiles')).publico,false);
    assert.equal((await one('select * from mi_actividad()')).puntajes,1);
    await denied(`insert into planteles_usuario(user_id,club,datos) values ('${uid}','riverplate','{"xi":{}}')`);
    await run(`insert into planteles_usuario(user_id,club,datos) values ('${uid}','riverplate','{}')`);
    await run(`set test.uid='${uidB}'`);
    assert.equal(await one('select * from planteles_usuario'),undefined);
    assert.equal(await one('select * from perfiles'),undefined);
    await denied(`insert into perfiles(id,username,equipo_hincha) values ('${uid}','otro','riverplate')`);
    await run('reset role; reset test.uid; set role anon');
    await denied("select username_disponible('uno')");
    await denied("select * from perfiles");
    assert.equal(await one("select * from perfil_publico('uno')"),undefined);
    await run(`reset role; set role authenticated; set test.uid='${uid}'; update perfiles set publico=true; reset role; reset test.uid; set role anon`);
    assert.equal(await one("select * from perfil_publico('uno')"),undefined);
    await run("reset role; set role authenticated; set test.uid='"+uid+"'; update perfiles set publicacion_confirmada=true; reset role; reset test.uid; set role anon");
    assert.deepEqual(await one("select * from perfil_publico('uno')"),{username:'uno',equipo_hincha:'riverplate',votos:1});
    const visible = () => db.query("select * from actividad_visible('uno',0)").then(r=>r.rows);
    assert.deepEqual(await visible(),[]);
    const resumen = () => one("select * from resumen_perfil('UNO')");
    assert.equal(await resumen(),undefined);
    await run(`reset role; set role authenticated; set test.uid='${uid}';
      update perfiles set avatar='Dorado', publico=false, publicacion_confirmada=false;
      reset role; reset test.uid; set role anon`);
    assert.deepEqual(await visible(),[]);
    assert.deepEqual(await resumen(),{username:'uno',avatar:'Dorado',equipo_hincha:null,votos:1});
    await run(`reset role; set role authenticated; set test.uid='${uid}';
      update perfiles set publico=true, publicacion_confirmada=true;
      reset role; reset test.uid; set role anon`);
    assert.deepEqual(await resumen(),{username:'uno',avatar:'Dorado',equipo_hincha:'riverplate',votos:1});
    await run(`reset role; set role authenticated; set test.uid='${uid}';
      update planteles_usuario set datos='{"jugadores":[{"name":"Prueba","estado":"cancha","key":"local"},{"name":"Fuera","estado":"baja"}],"xi":[{"key":"local"}]}';
      reset role; reset test.uid; set role anon`);
    const filas = await visible();
    assert.deepEqual(filas.map(f=>f.tipo),['Plantel','Puntajes']);
    assert.deepEqual(filas[0].detalle,[{nombre:'Prueba',titular:true}]);
    assert.deepEqual(await one("select * from actividad_visible('uno',1)"),undefined);
    await run(`reset role; set role authenticated; set test.uid='${uid}'`);
    const anterior = await one('select actualizado_at::text as version from perfiles');
    const privada = await one(`update perfiles set publico=false, publicacion_confirmada=false
      where actualizado_at='${anterior.version}' returning actualizado_at::text as version`);
    assert.notEqual(privada.version,anterior.version);
    const vieja = await one(`update perfiles set avatar='Rojo', publico=true, publicacion_confirmada=true
      where actualizado_at='${anterior.version}' returning id`);
    assert.equal(vieja,undefined);
    await denied("update perfiles set actualizado_at=now()");
    await run('reset role; reset test.uid; set role anon');
    assert.deepEqual(await resumen(),{username:'uno',avatar:'Dorado',equipo_hincha:null,votos:1});
    console.log('OK · una edición desactualizada no vuelve a publicar el perfil');
    assert.deepEqual(await visible(),[]);
    console.log('OK · consentimiento, plantel de lectura y vuelta a privado');
    // Una cuenta histórica con club puede no haber elegido alias todavía.
    await run(`reset role;
      insert into perfiles(id,equipo_hincha,publico) values ('${uidB}','riverplate',true);
      set role authenticated; set test.uid='${uidB}'`);
    assert.equal((await one("select username_disponible('UNO') libre")).libre,false);
    const completado = await one(`update perfiles set username='dos',publico=false,publicacion_confirmada=false
      where id='${uidB}' returning id,equipo_hincha`);
    assert.deepEqual(completado,{id:uidB,equipo_hincha:'riverplate'});
    await run('reset role; reset test.uid; set role anon');
    assert.equal(await one("select * from perfil_publico('dos')"),undefined);
    console.log('OK · perfil sin alias, identidad y club conservados, visibilidad, cuentas A y B');
  }
  if (existsSync('db/003_validacion_partidos.sql')) {
    const sql = execFileSync('python', ['-X','utf8','-c',
      "import sys; sys.path.insert(0,'scripts'); from calendario_votos import generar; print(generar())"
    ], {encoding:'utf8', maxBuffer:8e6});
    await run('reset role; reset test.uid');
    await run(sql);
    await run(sql);
    assert.ok((await one('select count(*)::int as filas from tribunapp_privado.partidos')).filas > 0);
    const volver = readFileSync('db/003_volver_a_compatibilidad.sql', 'utf8');
    const renovar = execFileSync('python', ['-X','utf8','-c',
      "import sys; sys.path.insert(0,'scripts'); from calendario_votos import generar; print(generar(solo_calendario=True))"
    ], {encoding:'utf8', maxBuffer:8e6});
    assert.doesNotMatch(renovar, /create trigger|drop trigger|grant |revoke |alter table|public\./i);
    const cantidad = async () => (await one('select count(*)::int as n from puntajes')).n;
    const tabla = 'tribunapp_privado.partidos';
    const firma = async () => (await one("select md5(string_agg(t::text,'|' order by club,fecha)) as firma from " + tabla + ' t')).firma;
    const fallar = async sql => {
      await denied(sql, 'P0001');
      await run('rollback');
    };
    const antes = await firma();
    await run(renovar);
    assert.equal(await firma(),antes);
    // Con el calendario ya cargado tampoco debe poder ejecutarse la plantilla en crudo.
    await fallar(readFileSync('db/003_validacion_partidos.sql', 'utf8'));
    const sustituir = datos => renovar.replace(/\$datos\$[\s\S]*?\$datos\$/, () => '$datos$'+JSON.stringify(datos)+'$datos$');
    await fallar(sustituir([]));
    assert.equal(await firma(),antes);
    const zona = "'America/Argentina/Buenos_Aires'";
    const fecha = "((now()+interval '1 hour') at time zone " + zona + ")::date";
    const guest = pasarVoto(vote, 'aparato123');
    const form = insert.replace(today,fecha).replace('dispositivo01','dispositivo03');
    await run(`delete from tribunapp_privado.partidos where club='riverplate' and fecha in (${today},${fecha});
      insert into tribunapp_privado.partidos values ('riverplate',${fecha},'prueba',
       now()+interval '1 hour',now()+interval '49 hours',false,
       array(select x::text from generate_series(100,110) x),array['j','dt']);
      set role anon`);
    await denied('select * from tribunapp_privado.partidos');
    await denied('select device_id from puntajes');
    await denied(form.replace('"fid":100','"fid":999'),'23514');
    await run(form);
    await denied(guest,'23514');
    await run(`reset role; update tribunapp_privado.partidos set terminado=true,
      fecha=${today},inicio=${today}::timestamp at time zone ${zona} where partido='prueba'; set role anon`);
    await denied(insert,'23514');
    await denied(vote,'23514');
    await denied(guest.replace('"j"', '"otro"'),'23514');
    await denied(guest.replace(',"dt":null',''),'23514');
    await run(guest);
    await denied(guest,'23505');
    await run(`reset role; set role authenticated; set test.uid='${uidB}'`);
    await run(own.replace(uid,uidB));
    await denied(own.replace(uid,uidB),'23505');
    await denied(guest,'23514');
    await run(`reset role; reset test.uid;
      delete from tribunapp_privado.partidos where club='riverplate' and fecha=${today}-2;
      update tribunapp_privado.partidos set inicio=inicio-interval '2 days', fecha=fecha-2,
        cierre=inicio where partido='prueba'; set role anon`);
    await denied(guest.replace(today,today+'-2'),'23514');
    // Extensión manual más allá del tope de dos días del cliente anterior.
    await run(`reset role;
      delete from tribunapp_privado.partidos where club='riverplate' and fecha=${today}-4;
      update tribunapp_privado.partidos set fecha=${today}-4,
        inicio=(${today}-4)::timestamp at time zone ${zona}, cierre=now()+interval '1 hour'
        where partido='prueba'; set role anon`);
    const extendido = pasarVoto(vote.replace(today,today+'-4'), 'extension01');
    for (const otro of [':11',':0',':-1',':1.1',':"8"',':true',':{}']) {
      await denied(extendido.replace(':10',otro),'23514');
    }
    await denied(extendido.replace('Rival',' '),'23514');
    await run(extendido);
    await run('reset role');
    const activa = await firma();
    await fallar(renovar);
    assert.equal(await firma(),activa, 'Una carga incompleta debe dejar vigente el calendario anterior');
    const n = await cantidad();
    await run(volver);
    await run(volver);
    assert.equal(await cantidad(),n);
    await run('set role anon');
    await run(vote);
    await denied(vote.replace(':10',':11'),'23514');
    await denied(extendido,'23514');
    await denied('select device_id from puntajes');
    await denied(guest,'23505');
    await run('reset role');
    await run("update tribunapp_privado.partidos set cierre=now()-interval '1 second' where partido='prueba'");
    await run(renovar);
    assert.equal(await firma(),antes);
    await run('set role anon');
    await run(vote); // Actualizar el calendario no vuelve a activar el control estricto.
    await run('reset role');
    await run(sql);
    await run('set role anon');
    await denied(vote,'23514');
    await run('reset role');
    assert.equal(await cantidad(),n+2);
    console.log('OK · extensión, carga incompleta, reversión y reactivación sin pérdida de votos');
    await run(`reset role; delete from auth.users where id='${uid}'`);
    assert.deepEqual(await one('select id from perfiles'),{id:uidB});
    assert.equal(await one('select user_id from planteles_usuario'),undefined);
    assert.equal(await one("select user_id from puntajes where user_id='"+uid+"'"),undefined);
    console.log('OK · baja de cuenta ficticia en el esquema de pruebas');
    console.log('OK · calendario, planteles, plazos, puntajes completos y duplicados');
  }
} catch(e) {
  console.error(e.message,e.code,e.detail,e.position,e.stack?.split('\n').filter(l=>l.includes('.mjs')).slice(-2));
  process.exitCode = 1;
} finally { await db.close(); }
