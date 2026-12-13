-- Desplegar el frontend sin device_id en lecturas ANTES de esta migración.
-- Ejecutar como dueño de la base. No modifica los votos históricos.
begin;

alter table public.formaciones enable row level security;
alter table public.puntajes enable row level security;
alter table public.formacion_likes enable row level security;
revoke all on public.formacion_likes from public, anon, authenticated;

-- Una concesión de tabla no se anula revocando una columna. Quitar ambas.
revoke all on public.formaciones, public.puntajes from public, anon, authenticated;
revoke all (id, created_at, club, rival, jugadores, likes, dislikes, device_id,
            user_id, equipo_hincha, match_date) on public.formaciones from public, anon, authenticated;
revoke all (id, created_at, club, rival, puntajes, user_id, equipo_hincha,
            match_date) on public.puntajes from public, anon, authenticated;
grant select (id, created_at, club, rival, jugadores, likes, match_date),
      insert (club, rival, jugadores, device_id, match_date) on public.formaciones to anon, authenticated;
grant select (created_at, club, rival, puntajes, match_date),
      insert (club, rival, puntajes, match_date) on public.puntajes to anon, authenticated;
grant insert (user_id) on public.formaciones, public.puntajes to authenticated;

-- Las reglas públicas anteriores se reemplazan sin alterar operaciones de otros roles.
drop policy if exists lectura_publica on public.formaciones;
drop policy if exists "public select" on public.formaciones;
drop policy if exists formaciones_select_public on public.formaciones;
create policy formaciones_select_public on public.formaciones for select to anon, authenticated using (true);
drop policy if exists lectura_publica on public.puntajes;
drop policy if exists "public select" on public.puntajes;
drop policy if exists puntajes_select_public on public.puntajes;
create policy puntajes_select_public on public.puntajes for select to anon, authenticated using (true);

-- IS NOT DISTINCT FROM también cubre al invitado (ambos nulos).
drop policy if exists formaciones_insert on public.formaciones;
create policy formaciones_insert on public.formaciones for insert to anon, authenticated
  with check (user_id is not distinct from (select auth.uid()) and
    (user_id is not null or (device_id is not null and length(device_id) between 6 and 64)));
drop policy if exists puntajes_insert on public.puntajes;
create policy puntajes_insert on public.puntajes for insert to anon, authenticated
  with check (user_id is not distinct from (select auth.uid()));

-- Validaciones estructurales para escrituras nuevas. Las fechas son días de Argentina.
create or replace function public.validar_voto_tribunapp()
returns trigger language plpgsql security invoker set search_path = '' as $$
declare
  hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  distintos integer;
begin
  if new.match_date is null or new.club is null or new.club !~ '^[a-z0-9]{2,48}$'
     or length(trim(coalesce(new.rival, ''))) not between 1 and 96 then
    raise exception 'Partido incompleto' using errcode = '23514';
  end if;
  if tg_table_name = 'formaciones' then
    if new.match_date < hoy or new.jugadores is null or jsonb_typeof(new.jugadores) <> 'array'
       or jsonb_array_length(new.jugadores) <> 11 or octet_length(new.jugadores::text) > 8192 then
      raise exception 'Formación inválida' using errcode = '23514';
    end if;
    select count(distinct j->>'fid') into distintos from jsonb_array_elements(new.jugadores) j
      where j->>'fid' ~ '^[1-9][0-9]{0,11}$' and j->>'x' ~ '^([0-9]{1,2}|100)$'
        and j->>'y' ~ '^([0-9]{1,2}|100)$' and length(trim(j->>'name')) between 1 and 96
        and jsonb_typeof(j->'name') = 'string' and length(coalesce(j->>'num','')) <= 4
        and (j - array['fid','num','x','y','name']) = '{}'::jsonb;
    if distintos <> 11 then raise exception 'Once inválido' using errcode = '23514'; end if;
    new.likes := 0;
    new.dislikes := 0;
  else
    if new.match_date not between hoy - 2 and hoy or new.puntajes is null
       or jsonb_typeof(new.puntajes) <> 'object' or new.puntajes = '{}'::jsonb
       or octet_length(new.puntajes::text) > 4096
       or (select count(*) from jsonb_each(new.puntajes)) > 32
       or exists (select 1 from jsonb_each(new.puntajes) p where length(p.key) not between 1 and 96
                    or p.value::text not in ('null','1','2','3','4','5','6','7','8','9','10')) then
      raise exception 'Puntaje inválido' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.validar_voto_tribunapp() from public, anon, authenticated;
drop trigger if exists validar_voto_tribunapp on public.formaciones;
create trigger validar_voto_tribunapp before insert on public.formaciones
  for each row execute function public.validar_voto_tribunapp();
drop trigger if exists validar_voto_tribunapp on public.puntajes;
create trigger validar_voto_tribunapp before insert on public.puntajes
  for each row execute function public.validar_voto_tribunapp();

-- La función debe ser del dueño de la tabla. Serializar los cambios de una misma formación.
create or replace function public.toggle_formacion_like(p_formacion_id uuid, p_device_id text)
returns table (likes int, liked boolean)
language plpgsql security definer set search_path = '' as $$
declare
  activo boolean;
  n integer;
begin
  if p_device_id is null or length(p_device_id) not between 6 and 64 then
    raise exception 'Dispositivo inválido';
  end if;
  perform 1 from public.formaciones where id = p_formacion_id for update;
  if not found then raise exception 'Formación inexistente'; end if;
  delete from public.formacion_likes where formacion_id = p_formacion_id and device_id = p_device_id;
  activo := not found;
  if activo then
    insert into public.formacion_likes(formacion_id, device_id) values (p_formacion_id, p_device_id);
  end if;
  select count(*)::int into n from public.formacion_likes where formacion_id = p_formacion_id;
  update public.formaciones set likes = n where id = p_formacion_id;
  return query select n, activo;
end;
$$;
revoke all on function public.toggle_formacion_like(uuid, text) from public, anon, authenticated;
grant execute on function public.toggle_formacion_like(uuid, text) to anon, authenticated;
commit;
