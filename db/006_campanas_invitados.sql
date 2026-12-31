-- Requiere 005. Los invitados no tienen sesión de Auth ni acceso a las tablas.
begin;
set local lock_timeout = '3s';

create table if not exists campanas_privado.invitados (
  huella bytea primary key,
  apodo text not null,
  creado timestamptz not null default now()
);
create table if not exists campanas_privado.partidos_invitado (
  huella bytea references campanas_privado.invitados on delete cascade,
  partido text references campanas_privado.fichas,
  once smallint not null check (once between 0 and 11),
  resultado smallint not null check (resultado in (0,1,4)),
  goles smallint not null check (goles between 0 and 4),
  primary key(huella, partido)
);
create index if not exists invitados_partido on campanas_privado.partidos_invitado(partido);
alter table campanas_privado.invitados enable row level security;
alter table campanas_privado.partidos_invitado enable row level security;
revoke all on campanas_privado.invitados, campanas_privado.partidos_invitado from public, anon, authenticated;

-- La clave aleatoria del navegador autoriza únicamente marcas de ese invitado.
-- Las partidas locales históricas conservan aciertos y resúmenes, no el pronóstico original.
create or replace function campanas_privado.sumar_invitado(clave uuid, apodo text, partidos jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  h bytea := sha256(uuid_send(clave));
  m record;
  f campanas_privado.fichas%rowtype;
  aciertos int;
  tantos int;
  cantidad int := 0;
begin
  if auth.uid() is not null or clave is null or apodo is null or apodo <> btrim(apodo)
    or apodo !~ '^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ_. -]{2,20}$' or apodo !~ '[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ]'
    or partidos is null or jsonb_typeof(partidos) <> 'array' or pg_column_size(partidos) > 32768
    or jsonb_array_length(partidos) not between 1 and 19
    then raise exception 'Invitado o partidas inválidas'; end if;
  insert into campanas_privado.invitados values(h,$2,now()) on conflict do nothing;
  if not exists (select from campanas_privado.invitados i where i.huella=h and i.apodo=$2)
    then raise exception 'No coincide el apodo'; end if;

  for m in select * from jsonb_to_recordset(partidos) as x(
      partido text, titulares text[], resultado text, goleadores text, ayudas int) order by x.partido
  loop
    select * into strict f from campanas_privado.fichas where partido=m.partido;
    if m.titulares is null or cardinality(m.titulares)>11 or not (m.titulares <@ f.titulares)
      or m.resultado not in ('exacto','ganador','no','salteado','revelado')
      then raise exception 'Partido inválido'; end if;
    select count(distinct id) into aciertos from unnest(m.titulares) id;
    tantos := 0;
    if m.goleadores is not null then
      if m.resultado is null or cardinality(f.goles)=0 or m.ayudas is null or m.ayudas not between 0 and 3
        or m.goleadores !~ '^[0-9]{1,2}/[0-9]{1,2}$' then raise exception 'Goles inválidos'; end if;
      tantos := split_part(m.goleadores,'/',1)::int;
      if split_part(m.goleadores,'/',2)::int <> cardinality(f.goles) or tantos > cardinality(f.goles)
        then raise exception 'Cantidad inválida'; end if;
      tantos := least(tantos, greatest(0,least(4,cardinality(f.goles))-m.ayudas));
    end if;
    insert into campanas_privado.partidos_invitado as p values
      (h,m.partido,aciertos,case m.resultado when 'exacto' then 4 when 'ganador' then 1 else 0 end,tantos)
    on conflict (huella,partido) do update set once=greatest(p.once,excluded.once),
      resultado=greatest(p.resultado,excluded.resultado), goles=greatest(p.goles,excluded.goles)
    where excluded.once>p.once or excluded.resultado>p.resultado or excluded.goles>p.goles;
    cantidad := cantidad+1;
  end loop;
  return cantidad;
end $$;

-- Unir antes del top 100 para conservar empates, puesto propio y el redondeo por campaña.
create or replace function campanas_privado.posiciones(campana text, clave uuid)
returns table(puesto bigint, alias text, puntos bigint, propio boolean, partidos bigint, invitado boolean)
language sql stable security definer set search_path = '' as $$
  with fichas as (
    select * from campanas_privado.fichas f where $1 is null or f.campana=$1
  ), topes as (
    select f.campana, sum(cardinality(f.titulares)+4+least(4,cardinality(f.goles))) as maximo
    from fichas f group by f.campana
  ), marcas as (
    select uuid_send(p.id) as id, p.username::text as nombre, false as visita,
      coalesce(p.id=(select auth.uid()),false) as mio, f.campana, sum(m.puntos) as suma,
      count(*) filter(where m.etapa='formation') as cantidad
    from campanas_privado.marcas m join fichas f using(partido) join public.perfiles p on p.id=m.usuario
    where p.username ~ '^[A-Za-z0-9_.]{3,20}$' and p.equipo_hincha is not null
    group by p.id,p.username,f.campana
    union all
    select i.huella,i.apodo,true, coalesce(i.huella=sha256(uuid_send($2)),false),
      f.campana,sum(g.once+g.resultado+g.goles),count(*)
    from campanas_privado.partidos_invitado g join fichas f using(partido)
      join campanas_privado.invitados i using(huella)
    group by i.huella,i.apodo,f.campana
  ), totales as (
    select id,nombre,visita,mio,sum(cantidad)::bigint as jugados,
      sum(case when $1 is null then round(1000.0*suma/t.maximo) else suma end)::bigint as total
    from marcas join topes t using(campana) group by id,nombre,visita,mio
  ), posiciones as (
    select rank() over(order by total desc) as lugar, nombre,total,mio,jugados,visita,
      row_number() over(order by total desc,lower(nombre),visita,id) as fila from totales
  )
  select lugar,nombre,total,mio,jugados,visita from posiciones where fila<=100 or mio order by fila
$$;

create or replace function public.campanas_invitado(clave uuid, apodo text, partidos jsonb)
returns integer language sql security invoker set search_path = '' as $$
  select campanas_privado.sumar_invitado($1,$2,$3)
$$;
create or replace function public.campanas_posiciones(campana text, clave uuid)
returns table(puesto bigint, alias text, puntos bigint, propio boolean, partidos bigint, invitado boolean)
language sql stable security invoker set search_path = '' as $$
  select * from campanas_privado.posiciones($1,$2)
$$;
revoke all on function campanas_privado.sumar_invitado(uuid,text,jsonb), public.campanas_invitado(uuid,text,jsonb),
  campanas_privado.posiciones(text,uuid), public.campanas_posiciones(text,uuid) from public, anon, authenticated;
grant execute on function campanas_privado.sumar_invitado(uuid,text,jsonb), public.campanas_invitado(uuid,text,jsonb) to anon;
grant execute on function campanas_privado.posiciones(text,uuid), public.campanas_posiciones(text,uuid) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
