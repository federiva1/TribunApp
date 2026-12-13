// Ejecutar con node. PGlite es sólo una dependencia de pruebas, nunca se conecta a Supabase.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
const db = new PGlite();
const uid = '11111111-1111-4111-8111-111111111111';
const uidB = '22222222-2222-4222-8222-222222222222';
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
    create table formaciones(id uuid primary key default gen_random_uuid(), created_at timestamptz, club text,
      rival text, jugadores jsonb, likes int, dislikes int, device_id text, user_id uuid, equipo_hincha text, match_date date);
    create table puntajes(id uuid primary key default gen_random_uuid(), created_at timestamptz, club text, rival text,
      puntajes jsonb, user_id uuid, equipo_hincha text, match_date date);
    create table formacion_likes(formacion_id uuid, device_id text, primary key(formacion_id,device_id));
    create table perfiles(id uuid primary key, publico boolean not null default true, username text, equipo_hincha text, actualizado_at timestamptz, created_at timestamptz);
    create table planteles_usuario(user_id uuid, club text, datos jsonb, actualizado_at timestamptz, primary key(user_id,club));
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
  await denied(vote.replace(':10',':11'),'23514');
  await run(`reset role; set role authenticated; set test.uid='${uid}'`);
  await denied(vote);
  const own = vote.replace('puntajes(club','puntajes(user_id,club').replace('values(', "values('"+uid+"',");
  await run(own);
  await denied(own.replace(uid,uidB));
  console.log('OK · permisos de votos, validación, likes, autoría e idempotencia');
  if (existsSync('db/002_cuentas.sql')) {
    await run(`insert into perfiles(id,username,equipo_hincha) values ('${uid}','uno','riverplate')`);
    assert.equal((await one('select publico from perfiles')).publico,false);
    assert.equal((await one('select * from mi_actividad()')).puntajes,1);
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
    assert.deepEqual(await one("select * from perfil_publico('uno')"),{username:'uno',equipo_hincha:'riverplate',votos:1});
    console.log('OK · actividad privada, visibilidad, cuentas A y B');
  }
} catch(e) {
  console.error(e.message,e.code,e.detail,e.position,e.stack?.split('\n').filter(l=>l.includes('.mjs')).slice(-2));
  process.exitCode = 1;
} finally { await db.close(); }
