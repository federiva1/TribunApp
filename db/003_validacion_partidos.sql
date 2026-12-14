-- Ensayar con el frontend integrado y el calendario de scripts/calendario_votos.py.
-- 001 y 002 deben estar aplicadas. Preparar el calendario ANTES de activar la regla.
begin;
set local lock_timeout = '3s';
-- El cliente ya debe enviar device_id para todos los puntajes de invitado.
do $$ begin
  if not exists (select from pg_policies where schemaname='public'
                 and tablename='puntajes' and policyname='identidad_puntajes') then
    raise exception 'Preparar la compatibilidad con 002_cuentas.sql antes de activar 003';
  end if;
end $$;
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
create or replace function tribunapp_privado.habilitar_voto()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  p tribunapp_privado.partidos%rowtype;
  ahora timestamptz := statement_timestamp();
begin
  if new.match_date is null or new.club is null or new.club !~ '^[a-z0-9]{2,48}$'
     or length(trim(coalesce(new.rival, ''))) not between 1 and 96 then
    raise exception 'Partido incompleto' using errcode='23514';
  end if;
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
    -- Conservar los límites de formato de 001. Para la fecha se usa el cierre
    -- exacto del calendario, incluidas las extensiones que pasan del tercer día.
    if new.puntajes is null or jsonb_typeof(new.puntajes) <> 'object'
       or octet_length(new.puntajes::text) > 4096 then
      raise exception 'Puntaje inválido' using errcode='23514';
    end if;
    if cardinality(p.participantes) > 32 or exists (
        select from jsonb_each(new.puntajes) j where length(j.key) not between 1 and 96
          or j.value::text not in ('null','1','2','3','4','5','6','7','8','9','10')
    ) then raise exception 'Puntaje inválido' using errcode='23514'; end if;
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
  raise exception 'Generá el SQL con scripts/calendario_votos.py antes de aplicar';
end $$;
-- FIN_CALENDARIO
drop trigger if exists verificar_partido_tribunapp on public.formaciones;
create trigger verificar_partido_tribunapp before insert on public.formaciones
  for each row execute function tribunapp_privado.habilitar_voto();
-- La validación de formaciones de 001 sigue vigente. En puntajes se sustituye
-- dentro de esta transacción para no aplicar dos ventanas horarias distintas.
drop trigger if exists validar_voto_tribunapp on public.puntajes;
drop trigger if exists verificar_partido_tribunapp on public.puntajes;
create trigger verificar_partido_tribunapp before insert on public.puntajes
  for each row execute function tribunapp_privado.habilitar_voto();
notify pgrst,'reload schema';
commit;
