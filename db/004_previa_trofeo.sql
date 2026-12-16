-- Solo Trofeo 2026. Después de 002. No requiere 003.
begin;
create table if not exists public.trofeo_fichas (
  partido text primary key, equipo text not null, titulares text[] not null,
  local_goles int not null, visita_goles int not null, goles text[] not null
);
create table if not exists public.trofeo_marcas (
  usuario uuid not null references public.perfiles(id) on delete cascade,
  partido text not null references public.trofeo_fichas(partido),
  etapa text not null check(etapa in ('formation','result','scorers')),
  puntos smallint not null check(puntos between 0 and 11),
  primary key(usuario,partido,etapa)
);
alter table public.trofeo_fichas enable row level security;
alter table public.trofeo_marcas enable row level security;
revoke all on public.trofeo_fichas, public.trofeo_marcas from public, anon, authenticated;
insert into public.trofeo_fichas values
  ('promocion-2011-vuelta-river', 'riverplate', array['25735','69288','122011','river11-diaz','river11-affranchino','river11-acevedo','5222','210278','174850','18164','146807'], 1, 1, array['River Plate|Pavone','Belgrano|Farré']),
  ('espn-361040-river', 'riverplate', array['102825','76818','77748','47164','87895','71113','41719','91536','149381','144310','12719'], 1, 2, array['River Plate|Vangioni','River Plate|Luna','Belgrano|Farré']),
  ('espn-493216-river', 'riverplate', array['118577','85404','195646','219270','141649','164714','36784','146941','127319','106583','109909'], 3, 1, array['River Plate|Martínez','Belgrano|García','River Plate|Scocco','River Plate|Scocco']),
  ('espn-690425-river', 'riverplate', array['118577','297057','264814','172387','154748','184465','106583','127319','127570','251889','241173'], 2, 1, array['River Plate|Rondón','Belgrano|Passerini','River Plate|Colidio']),
  ('espn-401873392-river', 'riverplate', array['361402','242711','157557','272319','219086','382912','164158','286406','414769','275941','307332'], 2, 3, array['River Plate|Colidio','Belgrano|Morales','River Plate|Galván','Belgrano|Fernández','Belgrano|Fernández']),
  ('promocion-2011-vuelta-belgrano', 'belgrano', array['270769','270770','238464','270771','115699','270772','270773','57082','105342','270774','28913'], 1, 1, array['River Plate|Pavone','Belgrano|Farré']),
  ('espn-361040-belgrano', 'belgrano', array['75817','80092','118615','118553','150499','73746','34935','118761','118718','68231','116329'], 1, 2, array['River Plate|Vangioni','River Plate|Luna','Belgrano|Farré']),
  ('espn-493216-belgrano', 'belgrano', array['84273','144317','172540','200214','255944','178671','127873','195670','200518','170970','262782'], 3, 1, array['River Plate|Martínez','Belgrano|García','River Plate|Scocco','River Plate|Scocco']),
  ('espn-690425-belgrano', 'belgrano', array['199641','285026','270599','290766','200374','186457','292037','227730','204908','70182','176235'], 2, 1, array['River Plate|Rondón','Belgrano|Passerini','River Plate|Colidio']),
  ('espn-401873392-belgrano', 'belgrano', array['194993','402987','205532','3494','234348','235794','178062','290766','172267','204908','325528'], 2, 3, array['River Plate|Colidio','Belgrano|Morales','River Plate|Galván','Belgrano|Fernández','Belgrano|Fernández'])
on conflict do nothing;

-- Solo se guardan las mejores marcas. Los aciertos repetidos no se acumulan.
create or replace function public.trofeo_guardar(partido text, etapa text, respuestas text[], ayudas int)
returns integer language plpgsql security definer set search_path='' as $$
declare
  u uuid := auth.uid();
  f public.trofeo_fichas%rowtype;
  pts int;
  n int := cardinality(respuestas);
begin
  if u is null or not exists (select 1 from public.perfiles p where p.id=u
      and p.username ~ '^[A-Za-z0-9_.]{3,20}$' and p.equipo_hincha is not null)
    then raise exception 'Falta perfil'; end if;
  select * into strict f from public.trofeo_fichas t where t.partido=$1;
  if n is null or n>11 or coalesce(array_ndims(respuestas),1)<>1
     or coalesce(array_lower(respuestas,1),1)<>1 or pg_column_size(respuestas)>2048
     or array_position(respuestas,null) is not null or ayudas is null or ayudas not between 0 and 3
    then raise exception 'Respuestas inválidas'; end if;
  if etapa in ('result','scorers') and not exists (
    select 1 from public.trofeo_marcas t where t.usuario=u and t.partido=$1
      and t.etapa=case when $2='result' then 'formation' else 'result' end
  ) then raise exception 'Falta etapa'; end if;
  if etapa='formation' and respuestas <@ f.titulares then
    select count(distinct a) into pts from unnest(respuestas) a;
  elsif etapa='result' and n=0 then pts:=0;
  elsif etapa='result' and n=2 and respuestas[1] ~ '^[0-9]{1,2}$' and respuestas[2] ~ '^[0-9]{1,2}$' then
    pts:=case when respuestas[1]::int=f.local_goles and respuestas[2]::int=f.visita_goles then 4
      when sign(respuestas[1]::int-respuestas[2]::int)=sign(f.local_goles-f.visita_goles) then 1 else 0 end;
  elsif etapa='scorers' and n=cardinality(f.goles) then
    select least(count(*),greatest(0,least(4,n)-ayudas)) into pts from (
      select unnest(respuestas) intersect all select unnest(f.goles)
    ) aciertos;
  else raise exception 'Etapa inválida'; end if;
  insert into public.trofeo_marcas as m values(u,$1,$2,pts)
    on conflict on constraint trofeo_marcas_pkey do update set puntos=greatest(m.puntos,excluded.puntos)
    returning puntos into pts;
  return pts;
end $$;
create or replace function public.trofeo_mios()
returns table(partido text, etapa text, puntos smallint)
language sql stable security definer set search_path='' as $$
  select m.partido,m.etapa,m.puntos from public.trofeo_marcas m where m.usuario=auth.uid()
$$;
-- Cada campaña requiere su propia autorización. La baja elimina también estas preferencias.
create table if not exists public.trofeo_visibilidad (
  usuario uuid not null references public.perfiles(id) on delete cascade,
  equipo text not null check(equipo in ('riverplate','belgrano')),
  desde timestamptz not null default now(),
  primary key(usuario,equipo)
);
alter table public.trofeo_visibilidad enable row level security;
revoke all on public.trofeo_visibilidad from public, anon, authenticated;

create or replace function public.trofeo_participacion(equipo text default null, mostrar boolean default null)
returns text[] language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'Falta sesión'; end if;
  if mostrar is true then
    insert into public.trofeo_visibilidad(usuario,equipo) values(u,$1) on conflict do nothing;
  elsif mostrar is false then
    delete from public.trofeo_visibilidad v where v.usuario=u and v.equipo=$1;
  end if;
  return array(select v.equipo from public.trofeo_visibilidad v where v.usuario=u);
end $$;

create or replace function public.trofeo_ranking(equipo text)
returns table(puesto bigint, alias text, puntos bigint)
language sql stable security definer set search_path='' as $$
  with totales as (
    select p.username::text as nombre,sum(m.puntos) as total
    from public.trofeo_marcas m join public.trofeo_fichas f using(partido)
    join public.perfiles p on p.id=m.usuario
    join public.trofeo_visibilidad v on v.usuario=m.usuario and v.equipo=f.equipo
    where f.equipo=$1 and p.username ~ '^[A-Za-z0-9_.]{3,20}$'
    group by p.id,p.username
  )
  select rank() over(order by total desc),nombre,total from totales
    order by total desc,lower(nombre) limit 100
$$;
revoke all on function public.trofeo_guardar(text,text,text[],int), public.trofeo_mios(), public.trofeo_participacion(text,boolean), public.trofeo_ranking(text) from public, anon, authenticated;
grant execute on function public.trofeo_guardar(text,text,text[],int), public.trofeo_mios(), public.trofeo_participacion(text,boolean) to authenticated;
grant execute on function public.trofeo_ranking(text) to anon, authenticated;
commit;
