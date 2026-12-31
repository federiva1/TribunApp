// Prueba aislada, sin red. Node con @electric-sql/pglite 0.3.15 en NODE_PATH.
const { PGlite } = require('@electric-sql/pglite');
const { readFileSync } = require('node:fs');
const assert = require('node:assert/strict');
const { fichas, generar } = require('./campanas-ranking.cjs');
const C = require('../js/campanas-core.js');
const { preparar } = require('../js/campanas-historia.js');

const db = new PGlite();
const read = file => readFileSync(file, 'utf8');
const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
const users = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'];
const role = i => db.exec(`reset role; set role ${i === null ? 'anon' : 'authenticated'}; set test.uid='${users[i] || ''}'`);
const guardar = async (partido, etapa, respuestas, ayudas = 0) =>
  (await rows('select public.campanas_guardar($1,$2,$3,$4) as pts', [partido, etapa, respuestas, ayudas]))[0].pts;
const mios = async () => (await rows('select public.campanas_mios() as marcas'))[0].marcas;
const ranking = (campana = null) => rows('select * from public.campanas_ranking($1)', [campana]);
const denied = fn => assert.rejects(fn, { code: '42501' });

async function run() {
  await db.exec(`
    create role anon; create role authenticated; create schema auth;
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${users[0]}'), ('${users[1]}');
  `);
  for (const file of ['scripts/base_pruebas.sql', 'db/001_votos.sql', 'db/002_cuentas.sql', 'db/004_previa_trofeo.sql'])
    await db.exec(read(file));
  await db.exec(`insert into perfiles(id,username,equipo_hincha) values ('${users[0]}','Uno','riverplate')`);
  const sql = generar(), all = fichas();
  // Comparar la referencia independiente del servidor con el recorrido real de cada página.
  const indice = new Map(all.map(f => [f.partido, f]));
  for (const page of ['apertura-2001', 'transicion-2014', 'previa-racing']) {
    const { matches } = preparar(require('../data/campanas/' + page + '.json'));
    for (const m of matches) {
      const { side, indices, maximo } = m.historiaJuego;
      const f = indice.get(m.id);
      assert.deepEqual(indices.map(i => String(m[side+'XI'][i].playerId)), f.titulares, m.id);
      assert.equal(maximo, f.titulares.length + 4 + Math.min(4, f.goles.length), m.id);
    }
  }
  await assert.rejects(db.exec(read('db/005_campanas.sql')), /Generar las 760/);
  await db.exec('rollback');
  await db.exec(sql);
  await db.exec(sql);

  const [first, second] = all.filter(x => x.campana === '2001-racingclub');
  const id = first.partido;
  await role(null);
  await denied(guardar(id, 'formation', []));
  await denied(mios());
  await denied(rows('select * from campanas_privado.fichas'));
  assert.deepEqual(await ranking(), []);
  await role(1);
  await assert.rejects(guardar(id, 'formation', []), /Falta perfil/);
  await db.exec(`reset role; insert into perfiles(id,username,equipo_hincha) values ('${users[1]}','Dos','belgrano')`);
  await role(0);
  await denied(rows('select * from campanas_privado.marcas'));
  await denied(rows('insert into campanas_privado.marcas default values'));
  await assert.rejects(guardar('desconocido', 'formation', []));
  await assert.rejects(guardar(id, 'result', ['2','1']), /Falta etapa/);
  await assert.rejects(guardar(id, 'formation', [null]));
  await assert.rejects(guardar(id, 'formation', ['inventado']));
  await assert.rejects(guardar(id, 'formation', first.titulares, -1));
  await assert.rejects(guardar(second.partido, 'formation', first.titulares));
  assert.equal(await guardar(id, 'formation', [first.titulares[0], first.titulares[0]]), 1);
  assert.equal(await guardar(id, 'formation', []), 1);
  await assert.rejects(guardar(id, 'scorers', first.goles), /Falta etapa/);
  await assert.rejects(guardar(id, 'result', ['100','0']));
  assert.equal(await guardar(id, 'result', []), 0);
  assert.equal(await guardar(id, 'result', ['3','0']), 1);
  assert.equal(await guardar(id, 'scorers', Array(3).fill(first.goles[0])), 1);
  assert.equal(await guardar(id, 'scorers', first.goles, 1), 2);
  assert.equal(await guardar(id, 'scorers', first.goles, 3), 2);
  const previo = await mios();
  assert.ok(previo.every(t => Number.isFinite(Date.parse(t.actualizado))));
  assert.deepEqual(previo.map(t => t.respuestas), [[first.titulares[0]], [], []]);
  assert.deepEqual(previo.map(t => t.detalle), [null,'ganador','3/3']);
  assert.equal(previo[2].ayudas, 1);
  assert.equal((await ranking())[0].puntos, Math.round(4000/179));
  await role(1);
  assert.deepEqual(await mios(), []);
  await guardar(id, 'formation', first.titulares.slice(0,4));
  assert.deepEqual((await ranking(first.campana)).map(r => [r.alias,r.puesto,r.propio]), [['Dos',1,true],['Uno',1,false]]);
  await role(null);
  for (const r of await ranking()) {
    assert.deepEqual(Object.keys(r), ['puesto','alias','puntos','propio','partidos']);
    assert.equal(r.propio, false);
  }
  console.log('OK · permisos, privacidad, respuestas, ayudas, reintentos y empates');
  await role(0);
  const topes = new Map();
  for (const f of all) {
    const { partido, titulares, goles } = f;
    const marcador = [String(f.local_goles), String(f.visita_goles)];
    assert.equal(await guardar(partido, 'formation', titulares), titulares.length);
    assert.equal(await guardar(partido, 'result', marcador), 4);
    const goleadores = C.scorerMax({scorers:goles});
    if (goles.length) assert.equal(await guardar(partido, 'scorers', goles), goleadores);
    else await assert.rejects(guardar(partido, 'scorers', []));
    topes.set(f.campana, (topes.get(f.campana) || 0) + titulares.length + 4 + goleadores);
  }
  for (const [campana,max] of topes) {
    const [yo] = await ranking(campana);
    assert.deepEqual([yo.alias, yo.puntos, yo.partidos, yo.propio], ['Uno',max,19,true]);
  }
  assert.equal((await mios()).length, all.length * 3 - all.filter(f => !f.goles.length).length);
  const [yo] = await ranking();
  assert.equal(yo.puntos, 40000);
  assert.equal(yo.partidos, 760);
  console.log('OK · 760 partidos, 40 campañas al máximo y progreso de más de 1.000 etapas');

  await db.exec('reset role');
  await db.exec(sql);
  await db.exec(`
    with otros as (insert into auth.users select gen_random_uuid() from generate_series(1,100) returning id)
    insert into perfiles(id,username,equipo_hincha) select id,'Hincha'||row_number() over(),'tigre' from otros;
    insert into campanas_privado.marcas(usuario,partido,etapa,puntos,ayudas)
      select id,'${id}','formation',5,0 from perfiles where username like 'Hincha%';
  `);
  await role(null);
  assert.equal((await ranking()).length, 100);
  await role(1);
  const tabla = await ranking();
  assert.equal(tabla.length, 101);
  assert.deepEqual([tabla.at(-1).puesto, tabla.at(-1).propio], [102,true]);
  await db.exec(`reset role; delete from auth.users where id='${users[0]}'`);
  assert.equal((await rows('select * from campanas_privado.marcas where usuario=$1', [users[0]])).length, 0);
  console.log('OK · Top 100, fila propia fuera de la tabla y baja de cuenta');

  const invitados = read('db/006_campanas_invitados.sql');
  await db.exec(invitados);
  await db.exec(invitados);
  const publicar = async (clave, alias, partidos) => rows(
    'select public.campanas_invitado($1,$2,$3)', [clave,alias,JSON.stringify(partidos)]);
  const posiciones = (campana,clave=null) => rows(
    'select * from public.campanas_posiciones($1,$2)', [campana,clave]);
  const marca = {partido:id, titulares:[first.titulares[0]], resultado:'exacto', goleadores:'3/3', ayudas:0};
  await role(null);
  await denied(rows('select * from campanas_privado.invitados'));
  await denied(rows('select * from campanas_privado.partidos_invitado'));
  assert.deepEqual((await posiciones(first.campana)).map(({invitado,...r})=>r), await ranking(first.campana));
  await assert.rejects(publicar(null,'Alguien',[marca]));
  await assert.rejects(publicar(users[0],'<script>',[marca]));
  for (const error of [{partido:'xyz'},{titulares:['abc']},{goleadores:'4/3'},{ayudas:-1},{resultado:'999'}])
    await assert.rejects(publicar(users[0],'Ángel',[{...marca,...error}]));
  await publicar(users[0],'Ángel',[marca]);
  await publicar(users[0],'Ángel',[{...marca, titulares:[], ayudas:3}]);
  await assert.rejects(publicar(users[0],'Otro',[marca]));
  await publicar(users[1],'Ángel',[{...marca,ayudas:1}]);
  const lista=await posiciones(first.campana,users[0]);
  assert.deepEqual(lista.slice(0,2),[8,7].map((puntos,i)=>({
    puesto:i+1,alias:'Ángel',puntos,propio:!i,partidos:1,invitado:true
  })));
  assert.equal((await posiciones(null))[0].puntos,45);
  assert.ok(!(await posiciones(null)).some(r=>r.propio));
  await role(1);
  await denied(publicar(users[0],'Ángel',[marca]));
  assert.equal((await posiciones(first.campana)).at(-1).propio,true);
  assert.equal((await mios()).length,1);
  await role(null);
  const partidos = all.filter(m=>m.campana===first.campana).map(m=>({
    partido:m.partido, titulares:m.titulares, resultado:'exacto', ayudas:0,
    goleadores:m.goles.length ? m.goles.length+'/'+m.goles.length : null
  }));
  // Un invitado que vuelve al mismo navegador puede compartir 138 de 179 sin repetir las fechas.
  const historial = partidos.map((p,i)=>({...p,resultado:i<10?'no':i===10?'ganador':'exacto'}));
  historial[0].resultado='ganador';
  historial[1].resultado='ganador';
  await publicar('33333333-3333-4333-8333-333333333333','Prueba local',historial);
  assert.equal((await posiciones(first.campana))[0].puntos,138);
  assert.equal((await posiciones(null))[0].puntos,771);
  await publicar(users[0],'Ángel',partidos);
  const [completa] = await posiciones(first.campana);
  assert.deepEqual([completa.partidos,completa.puntos],[19,179]);
  assert.equal((await posiciones(null))[0].puntos,1000);
  console.log('OK · invitados, permisos, apodos repetidos, reintentos, 19 fechas, general y cuentas');
}

run().catch(error => {
  console.error(error.message, error.code, error.stack?.split('\n').filter(s => s.includes('test-campanas')));
  process.exitCode = 1;
}).finally(() => db.close());
