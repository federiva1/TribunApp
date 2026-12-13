-- Ensayar con el frontend integrado y el calendario de scripts/calendario_votos.py.
-- 001 y 002 deben estar aplicadas. Preparar el calendario ANTES de activar la regla.
begin;
set local lock_timeout = '3s';
create schema if not exists tribunapp_privado;
revoke all on schema tribunapp_privado from public, anon, authenticated;
create table if not exists tribunapp_privado.partidos (
  club text not null, fecha date not null, partido text not null,
  inicio timestamptz not null, cierre timestamptz not null,
  terminado boolean not null, plantel text[] not null, participantes text[] not null,
  primary key(club, fecha), check (inicio < cierre),
  check (fecha = (inicio at time zone 'America/Argentina/Buenos_Aires')::date)
);
revoke all on tribunapp_privado.partidos from public, anon, authenticated;
alter table tribunapp_privado.partidos enable row level security;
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

create or replace function tribunapp_privado.habilitar_voto()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  p tribunapp_privado.partidos%rowtype;
  ahora timestamptz := statement_timestamp();
begin
  if new.user_id is distinct from (select auth.uid())
     or (new.user_id is null and (new.device_id is null or length(new.device_id) not between 6 and 64))
     or (new.user_id is not null and new.device_id is not null) then
    raise exception 'Identidad de voto inválida' using errcode='23514';
  end if;
  select * into p from tribunapp_privado.partidos where club=new.club and fecha=new.match_date;
  if not found then
    raise exception 'Partido no habilitado' using errcode='23514';
  end if;
  if tg_table_name='formaciones' then
    if p.terminado or ahora >= p.inicio or exists (
        select from jsonb_array_elements(new.jugadores) j
        where not (j->>'fid' = any(p.plantel))
    ) then raise exception 'Formación fuera de plazo o plantel' using errcode='23514'; end if;
  else
    if not p.terminado or ahora < p.inicio or ahora >= p.cierre or cardinality(p.participantes)=0
       or (select count(*) from jsonb_object_keys(new.puntajes)) <> cardinality(p.participantes)
       or not (new.puntajes ?& p.participantes) then
      raise exception 'Puntajes fuera de plazo o incompletos' using errcode='23514';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function tribunapp_privado.habilitar_voto() from public,anon,authenticated;
-- No activar los controles sobre un calendario vacío. La carga se hace en la misma transacción.
-- CALENDARIO_GENERADO
do $$ begin
  if not exists (select from tribunapp_privado.partidos) then
    raise exception 'Generá el SQL con scripts/calendario_votos.py antes de aplicar';
  end if;
end $$;
drop trigger if exists verificar_partido_tribunapp on public.formaciones;
create trigger verificar_partido_tribunapp before insert on public.formaciones
  for each row execute function tribunapp_privado.habilitar_voto();
drop trigger if exists verificar_partido_tribunapp on public.puntajes;
create trigger verificar_partido_tribunapp before insert on public.puntajes
  for each row execute function tribunapp_privado.habilitar_voto();
notify pgrst,'reload schema';
commit;
