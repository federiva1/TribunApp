-- Requiere 001_votos.sql. En producción aplicar sólo después de verificar la rama de cuentas.
begin;
set local lock_timeout = '3s';
set local statement_timeout = '30s';
-- Preparar primero el formato de votos nuevo. Las pestañas antiguas no envían
-- device_id en puntajes y deben poder seguir votando hasta la fase 003.
alter table public.puntajes add column if not exists device_id text;
revoke select (device_id) on public.puntajes from public,anon,authenticated;
grant insert (device_id) on public.puntajes to anon,authenticated;
-- Si hay duplicados previos se aborta la transacción. No se borran votos.
create unique index if not exists formaciones_unique_device_idx
  on public.formaciones(club,match_date,device_id) where device_id is not null;
create unique index if not exists formaciones_unique_user_idx
  on public.formaciones(club,match_date,user_id) where user_id is not null;
create unique index if not exists puntajes_unique_user_idx
  on public.puntajes(club,match_date,user_id) where user_id is not null;
create unique index if not exists puntajes_unique_device_idx
  on public.puntajes(club,match_date,device_id) where device_id is not null;

-- La base anterior impedía borrar un usuario con perfil o votos. No se borra
-- ninguna fila al migrar. La baja administrativa quita el perfil y el plantel,
-- y mantiene la contribución deportiva sin identificar al titular.
create index if not exists formaciones_por_cuenta on public.formaciones(user_id) where user_id is not null;
create index if not exists puntajes_por_cuenta on public.puntajes(user_id) where user_id is not null;
alter table public.perfiles drop constraint perfiles_id_fkey,
  add constraint perfiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;
alter table public.formaciones drop constraint formaciones_user_id_fkey,
  add constraint formaciones_user_id_fkey foreign key (user_id) references auth.users(id) on delete set null;
alter table public.puntajes drop constraint puntajes_user_id_fkey,
  add constraint puntajes_user_id_fkey foreign key (user_id) references auth.users(id) on delete set null;

-- Una formación histórica puede tener a la vez user_id y device_id.
-- Solo el borrado del titular por la clave foránea puede desligar el voto.
-- Se ejecuta con los permisos de la operación, sin dar acceso a auth.users.
create schema if not exists tribunapp_privado;
revoke all on schema tribunapp_privado from public, anon, authenticated;
create or replace function tribunapp_privado.proteger_voto()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if old.user_id is distinct from new.user_id then
    if old.user_id is null or new.user_id is not null or pg_trigger_depth() < 2
       or (to_jsonb(new) - 'user_id') is distinct from (to_jsonb(old) - 'user_id')
       or exists (select from auth.users where id = old.user_id) then
      raise exception 'No se puede cambiar la autoría del voto' using errcode='23514';
    end if;
    new.device_id := null;
    new.equipo_hincha := null;
  elsif tg_table_name = 'formaciones'
    and (to_jsonb(new) - 'likes' - 'dislikes') is distinct from
        (to_jsonb(old) - 'likes' - 'dislikes') then
    raise exception 'Solo se pueden modificar los Me gusta' using errcode='23514';
  end if;
  return new;
end;
$$;
revoke all on function tribunapp_privado.proteger_voto() from public, anon, authenticated;
drop trigger if exists trg_formaciones_solo_likes on public.formaciones;
create trigger trg_formaciones_solo_likes before update on public.formaciones
  for each row execute function tribunapp_privado.proteger_voto();
drop trigger if exists proteger_autoria_puntajes on public.puntajes;
create trigger proteger_autoria_puntajes before update of user_id on public.puntajes
  for each row execute function tribunapp_privado.proteger_voto();

drop policy if exists identidad_puntajes on public.puntajes;
create policy identidad_puntajes on public.puntajes as restrictive for insert to anon, authenticated
  with check (user_id is not distinct from (select auth.uid()) and
    (device_id is null or (user_id is null and length(device_id) between 6 and 64)));
drop policy if exists identidad_formaciones on public.formaciones;
create policy identidad_formaciones on public.formaciones as restrictive for insert to anon, authenticated
  with check (user_id is not distinct from (select auth.uid()) and
    ((user_id is not null and device_id is null) or
     (user_id is null and device_id is not null and length(device_id) between 6 and 64)));

create unique index if not exists perfiles_username_unico on public.perfiles(lower(username))
  where username is not null;
alter table public.perfiles enable row level security;
alter table public.perfiles alter column publico set default false;
-- No publicar automáticamente una elección heredada del valor por defecto anterior.
-- Un avatar nulo conserva la privacidad de cuentas anteriores al resumen.
alter table public.perfiles add column if not exists avatar text
  check (avatar in ('Original','Rojo','Dorado','Verde','Violeta','Rosa','Negro','Naranja'));
alter table public.perfiles add column if not exists publicacion_confirmada boolean not null default false;
alter table public.planteles_usuario enable row level security;
revoke all on public.perfiles, public.planteles_usuario from public, anon, authenticated;
revoke all (id, equipo_hincha, created_at, username, avatar, publico, publicacion_confirmada, actualizado_at)
  on public.perfiles from public, anon, authenticated;
revoke all (user_id, club, datos, actualizado_at)
  on public.planteles_usuario from public, anon, authenticated;
grant select, insert(id,username,avatar,equipo_hincha,publico,publicacion_confirmada),
  update(username,avatar,equipo_hincha,publico,publicacion_confirmada)
  on public.perfiles to authenticated;
grant select, insert(user_id,club,datos), update(datos), delete on public.planteles_usuario to authenticated;

-- Las reglas restrictivas también cubren políticas permisivas antiguas.
drop policy if exists perfiles_select_publicos on public.perfiles;
drop policy if exists cuenta_propia on public.perfiles;
create policy cuenta_propia on public.perfiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists limitar_cuenta on public.perfiles;
create policy limitar_cuenta on public.perfiles as restrictive for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and username is not null and username ~ '^[a-zA-Z0-9_.]{3,20}$'
             and equipo_hincha in ('aldosivi', 'argentinosjuniors', 'atleticotucuman', 'banfield', 'barracascentral', 'belgrano', 'bocajuniors', 'centralcordobadesantiago', 'defensayjusticia', 'deportivoriestra', 'estudiantesderiocuarto', 'estudiantes', 'gimnasialp', 'gimnasiamendoza', 'huracan', 'independiente', 'independienterivadavia', 'instituto', 'lanus', 'newellsoldboys', 'clubatleticoplatense', 'racingclub', 'riverplate', 'rosariocentral', 'sanlorenzo', 'sarmiento', 'talleres', 'tigre', 'union', 'velezsarsfield'));
drop policy if exists plantel_propio on public.planteles_usuario;
create policy plantel_propio on public.planteles_usuario for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists limitar_plantel on public.planteles_usuario;
create policy limitar_plantel on public.planteles_usuario as restrictive for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and club in ('aldosivi', 'argentinosjuniors', 'atleticotucuman', 'banfield', 'barracascentral', 'belgrano', 'bocajuniors', 'centralcordobadesantiago', 'defensayjusticia', 'deportivoriestra', 'estudiantesderiocuarto', 'estudiantes', 'gimnasialp', 'gimnasiamendoza', 'huracan', 'independiente', 'independienterivadavia', 'instituto', 'lanus', 'newellsoldboys', 'clubatleticoplatense', 'racingclub', 'riverplate', 'rosariocentral', 'sanlorenzo', 'sarmiento', 'talleres', 'tigre', 'union', 'velezsarsfield')
              and datos is not null and jsonb_typeof(datos::jsonb) = 'object'
              and case when datos::jsonb ? 'xi' then
                case when jsonb_typeof(datos::jsonb->'xi')='array'
                  then jsonb_array_length(datos::jsonb->'xi') <= 11 else false end
                else true end
              and (not (datos::jsonb ? 'jugadores') or jsonb_typeof(datos::jsonb->'jugadores')='array')
              and octet_length(datos::text) <= 262144);

-- Al editar se exige la versión que leyó el navegador para no revivir borrados.
create or replace function public.version_plantel()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.actualizado_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function public.version_plantel() from public, anon, authenticated;
drop trigger if exists version_plantel on public.planteles_usuario;
create trigger version_plantel before insert or update on public.planteles_usuario
  for each row execute function public.version_plantel();

-- La misma marca de tiempo del servidor protege los cambios de privacidad.
drop trigger if exists version_perfil on public.perfiles;
create trigger version_perfil before insert or update on public.perfiles
  for each row execute function public.version_plantel();

-- Solo se devuelven el alias y los datos consentidos. Sin identificador de cuenta.
create or replace function public.perfil_publico(alias_buscado text)
returns table(username text, equipo_hincha text, votos integer)
language sql stable security definer set search_path = '' as $$
  select p.username, p.equipo_hincha,
         ((select count(*) from public.formaciones f where f.user_id = p.id) +
          (select count(*) from public.puntajes s where s.user_id = p.id))::integer
  from public.perfiles p
  where p.publico is true and p.publicacion_confirmada is true and alias_buscado ~ '^[A-Za-z0-9_.]{3,20}$'
    and lower(p.username) = lower(alias_buscado) limit 1
$$;

-- El resumen nunca devuelve los identificadores ni el club privado.
create or replace function public.resumen_perfil(alias_buscado text)
returns table(username text, avatar text, equipo_hincha text, votos integer)
language sql stable security definer set search_path = '' as $$
  select p.username, p.avatar,
         case when p.publico and p.publicacion_confirmada then p.equipo_hincha end,
         ((select count(*) from public.formaciones f where f.user_id = p.id) +
          (select count(*) from public.puntajes s where s.user_id = p.id))::integer
  from public.perfiles p
  where p.avatar is not null and alias_buscado ~ '^[A-Za-z0-9_.]{3,20}$'
    and lower(p.username) = lower(alias_buscado) limit 1
$$;
revoke all on function public.resumen_perfil(text) from public;
grant execute on function public.resumen_perfil(text) to anon, authenticated;

-- Vista de lectura por alias. Seleccionar sólo campos deportivos, nunca el estado completo.
create or replace function public.actividad_visible(alias_buscado text, pagina integer default 0)
returns table(tipo text, club text, fecha date, detalle jsonb)
language sql stable security definer set search_path = '' as $$
  with titular as (
    select p.id from public.perfiles p where p.avatar is not null
      and p.publico is true and p.publicacion_confirmada is true
      and alias_buscado ~ '^[A-Za-z0-9_.]{3,20}$'
      and lower(p.username) = lower(alias_buscado) limit 1
  ), actividad as (
    select 'Plantel' as tipo, u.club, null::date as fecha, u.datos::jsonb as datos
    from public.planteles_usuario u join titular t on u.user_id=t.id
    union all
    select 'Formación', f.club, f.match_date, f.jugadores
    from public.formaciones f join titular t on f.user_id=t.id
    union all
    select 'Puntajes', s.club, s.match_date, s.puntajes
    from public.puntajes s join titular t on s.user_id=t.id
    order by fecha desc nulls first, club, tipo
    limit 15 offset 15 * least(greatest(pagina,0),10000)
  )
  select a.tipo, a.club, a.fecha,
    case when a.tipo='Puntajes' then (
      select jsonb_object_agg(k,v) from jsonb_each(case when jsonb_typeof(a.datos)='object'
        then a.datos else '{}'::jsonb end) as n(k,v)
      where k ~ '^([0-9]{1,12}|dt)$' and jsonb_typeof(v) in ('number','null')
    ) else (
      select jsonb_agg(jsonb_build_object('nombre',left(j->>'name',96),
        'titular', a.tipo='Formación' or exists (
          select from jsonb_array_elements(case when jsonb_typeof(a.datos->'xi')='array'
            then a.datos->'xi' else '[]'::jsonb end) x where x->>'key'=j->>'key'
        )) order by ord)
      from jsonb_array_elements(case
        when a.tipo='Plantel' and jsonb_typeof(a.datos->'jugadores')='array' then a.datos->'jugadores'
        when a.tipo='Formación' and jsonb_typeof(a.datos)='array' then a.datos
        else '[]'::jsonb end) with ordinality as lista(j,ord)
      where (a.tipo='Formación' or j->>'estado'='cancha') and jsonb_typeof(j->'name')='string'
    ) end
  from actividad a order by a.fecha desc nulls first, a.club, a.tipo
$$;
revoke all on function public.actividad_visible(text,integer) from public;
grant execute on function public.actividad_visible(text,integer) to anon, authenticated;

-- El titular se deriva de su sesión y nunca de un parámetro controlado por la pantalla.
create or replace function public.mi_actividad()
returns table(club text, formaciones integer, puntajes integer)
language sql stable security definer set search_path = '' as $$
  select v.club, count(*) filter (where v.es_formacion)::integer,
         count(*) filter (where not v.es_formacion)::integer
  from (
    select f.club, true as es_formacion from public.formaciones f where f.user_id = (select auth.uid())
    union all
    select s.club, false from public.puntajes s where s.user_id = (select auth.uid())
  ) v group by v.club
$$;

create or replace function public.username_disponible(u text)
returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and u ~ '^[A-Za-z0-9_.]{3,20}$'
    and not exists (select 1 from public.perfiles p where lower(p.username) = lower(u))
$$;
revoke all on function public.username_disponible(text), public.perfil_publico(text), public.mi_actividad()
  from public, anon, authenticated;
grant execute on function public.perfil_publico(text) to anon, authenticated;
grant execute on function public.username_disponible(text), public.mi_actividad() to authenticated;
notify pgrst, 'reload schema';
commit;
