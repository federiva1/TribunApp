-- Campañas históricas. Requiere 002. Generar con scripts/campanas-ranking.cjs
-- en una carpeta de ensayo. La plantilla sola falla y revierte la transacción.
begin;
set local lock_timeout = '3s';
create schema if not exists campanas_privado;
revoke all on schema campanas_privado from public, anon, authenticated;
grant usage on schema campanas_privado to anon, authenticated;

create table if not exists campanas_privado.fichas (
  partido text primary key, campana text not null,
  titulares text[] not null check (cardinality(titulares) between 0 and 11),
  local_goles int not null check (local_goles >= 0),
  visita_goles int not null check (visita_goles >= 0),
  goles text[] not null check (cardinality(goles) = local_goles + visita_goles)
);
create table if not exists campanas_privado.marcas (
  usuario uuid not null references public.perfiles(id) on delete cascade,
  partido text not null references campanas_privado.fichas(partido),
  etapa text not null check (etapa in ('formation','result','scorers')),
  puntos smallint not null check (puntos between 0 and 11),
  respuestas text[] not null default '{}', -- sólo IDs de los titulares que sumaron
  ayudas smallint not null check (ayudas between 0 and 3),
  detalle text,
  actualizado timestamptz not null default now(),
  primary key (usuario,partido,etapa)
);
create index if not exists marcas_partido on campanas_privado.marcas(partido);
alter table campanas_privado.fichas enable row level security;
alter table campanas_privado.marcas enable row level security;
revoke all on campanas_privado.fichas, campanas_privado.marcas from public, anon, authenticated;

-- Admitir una segunda ejecución idéntica. Nunca cambiar el valor de las marcas existentes por accidente.
do $carga$
declare datos jsonb := $fichas$[]$fichas$;
begin
  if jsonb_array_length(datos) <> 760 then raise exception 'Generar las 760 fichas antes de ejecutar'; end if;
  insert into campanas_privado.fichas select * from jsonb_populate_recordset(null::campanas_privado.fichas, datos)
    on conflict (partido) do nothing;
  if (select count(*) from campanas_privado.fichas) <> 760 or exists (
    select * from jsonb_populate_recordset(null::campanas_privado.fichas, datos)
    except select * from campanas_privado.fichas
  ) then raise exception 'Las fichas cambiaron. Revisar las marcas antes de actualizar'; end if;
end $carga$;

-- Las tablas no se exponen. El usuario se determina únicamente por la sesión.
create or replace function campanas_privado.guardar(partido text, etapa text, respuestas text[], ayudas int)
returns int language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  f campanas_privado.fichas%rowtype;
  n int := cardinality(respuestas);
  pts int;
  aciertos int;
  ids text[] := '{}';
  resumen text;
begin
  if u is null or not exists (select from public.perfiles p where p.id=u
    and p.username ~ '^[A-Za-z0-9_.]{3,20}$' and p.equipo_hincha is not null)
    then raise exception 'Falta perfil'; end if;
  select * into strict f from campanas_privado.fichas t where t.partido=$1;
  if n is null or n > 11 or coalesce(array_ndims(respuestas),1) <> 1
    or coalesce(array_lower(respuestas,1),1) <> 1 or pg_column_size(respuestas) > 2048
    or array_position(respuestas,null) is not null
    or ayudas is null or ayudas not between 0 and 3 or (etapa <> 'scorers' and ayudas <> 0)
    then raise exception 'Respuestas inválidas'; end if;
  if etapa in ('result','scorers') and not exists (
    select from campanas_privado.marcas m where m.usuario=u and m.partido=$1
      and m.etapa=case when $2='result' then 'formation' else 'result' end
  ) then raise exception 'Falta etapa'; end if;

  if etapa='formation' and respuestas <@ f.titulares then
    -- Si repite el once se registra la etapa vacía. No suma por los ya visibles.
    ids := array(select distinct id from unnest(respuestas) id order by id);
    pts := cardinality(ids);
  elsif etapa='result' and n=0 then
    pts := 0;
    resumen := 'salteado';
  elsif etapa='result' and n=2 and respuestas[1] ~ '^[0-9]{1,2}$' and respuestas[2] ~ '^[0-9]{1,2}$' then
    pts := case when respuestas[1]::int=f.local_goles and respuestas[2]::int=f.visita_goles then 4
      when sign(respuestas[1]::int-respuestas[2]::int)=sign(f.local_goles-f.visita_goles) then 1 else 0 end;
    resumen := case pts when 4 then 'exacto' when 1 then 'ganador' else 'no' end;
  elsif etapa='scorers' and n>0 and n=cardinality(f.goles) then
    -- Cada aparición del goleador sólo vale una vez, incluso si hizo más de un gol.
    select count(*) into aciertos from (
      select unnest(respuestas) intersect all select unnest(f.goles)
    ) t;
    pts := least(aciertos,greatest(0,least(4,n)-ayudas));
    resumen := aciertos::text || '/' || n::text;
  else raise exception 'Etapa inválida'; end if;

  insert into campanas_privado.marcas as m (usuario,partido,etapa,puntos,respuestas,ayudas,detalle)
  values (u,$1,$2,pts,ids,$4,resumen)
  on conflict on constraint marcas_pkey do update set
    puntos=excluded.puntos, respuestas=excluded.respuestas, ayudas=excluded.ayudas, detalle=excluded.detalle, actualizado=now()
    where excluded.puntos > m.puntos;
  return (select m.puntos from campanas_privado.marcas m where m.usuario=u and m.partido=$1 and m.etapa=$2);
end $$;

-- Una sola respuesta JSON para poder recuperar las más de 1.000 etapas de una cuenta.
create or replace function campanas_privado.mios()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(m) - 'usuario' order by m.partido,m.etapa),'[]'::jsonb)
  from campanas_privado.marcas m where m.usuario=(select auth.uid())
$$;

-- En la general se redondea por campaña antes de sumar. Un empate comparte puesto.
create or replace function campanas_privado.ranking(campana text)
returns table(puesto bigint, alias text, puntos bigint, propio boolean, partidos bigint)
language sql stable security definer set search_path = '' as $$
  with topes as (
    select f.campana, sum(cardinality(f.titulares)+4+least(4,cardinality(f.goles))) as maximo
    from campanas_privado.fichas f where $1 is null or f.campana=$1 group by f.campana
  ), por_campana as (
    select m.usuario, f.campana, sum(m.puntos) as suma, count(*) filter(where m.etapa='formation') as cantidad
    from campanas_privado.marcas m join campanas_privado.fichas f using(partido)
    where $1 is null or f.campana=$1 group by m.usuario, f.campana
  ), totales as (
    select p.id, p.username::text as nombre, sum(c.cantidad)::bigint as jugados,
      sum(case when $1 is null then round(1000.0*c.suma/t.maximo) else c.suma end)::bigint as total
    from por_campana c join topes t using(campana) join public.perfiles p on p.id=c.usuario
    where p.username ~ '^[A-Za-z0-9_.]{3,20}$' and p.equipo_hincha is not null group by p.id,p.username
  ), posiciones as (
    select rank() over(order by total desc) as lugar, nombre, total, jugados,
      coalesce(id=(select auth.uid()),false) as mio,
      row_number() over(order by total desc, lower(nombre), id) as fila
    from totales
  )
  select lugar,nombre,total,mio,jugados from posiciones where fila<=100 or mio order by fila
$$;

-- Las tres puertas públicas usan los permisos de quien llama.
create or replace function public.campanas_guardar(partido text, etapa text, respuestas text[], ayudas int)
returns int language sql security invoker set search_path = '' as $$
  select campanas_privado.guardar($1,$2,$3,$4)
$$;
create or replace function public.campanas_mios()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select campanas_privado.mios()
$$;
create or replace function public.campanas_ranking(campana text)
returns table(puesto bigint, alias text, puntos bigint, propio boolean, partidos bigint)
language sql stable security invoker set search_path = '' as $$
  select * from campanas_privado.ranking($1)
$$;
revoke all on function campanas_privado.guardar(text,text,text[],int), campanas_privado.mios(), campanas_privado.ranking(text),
  public.campanas_guardar(text,text,text[],int), public.campanas_mios(), public.campanas_ranking(text)
  from public, anon, authenticated;
grant execute on function campanas_privado.guardar(text,text,text[],int), campanas_privado.mios(),
  public.campanas_guardar(text,text,text[],int), public.campanas_mios() to authenticated;
grant execute on function campanas_privado.ranking(text), public.campanas_ranking(text) to anon, authenticated;
commit;
