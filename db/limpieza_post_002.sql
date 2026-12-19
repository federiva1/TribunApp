-- Opcional, después de 002. No requiere 003 ni modifica datos.
-- Revisar el inventario de producción antes de aplicarlo. Para el ensayo reemplazar
-- el COMMIT final por ROLLBACK. No eliminar el resguardo en esta transacción.
begin;
set local lock_timeout = '3s';
do $$
declare
  regla record;
begin
  if exists (
    select 1 from (values
      ('perfiles','cuenta_propia','PERMISSIVE'), ('perfiles','limitar_cuenta','RESTRICTIVE'),
      ('planteles_usuario','plantel_propio','PERMISSIVE'), ('planteles_usuario','limitar_plantel','RESTRICTIVE'),
      ('puntajes','identidad_puntajes','RESTRICTIVE'), ('formaciones','identidad_formaciones','RESTRICTIVE')
    ) as requerida(tabla,nombre,modo)
    where not exists (
      select 1 from pg_catalog.pg_policies p
      where p.schemaname='public' and p.tablename=requerida.tabla
        and p.policyname=requerida.nombre and p.permissive=requerida.modo
    )
  ) then raise exception 'Faltan políticas de la migración 002'; end if;

  if to_regclass('public.votos_cruzados') is not null then
    if not exists (select 1 from pg_catalog.pg_views where schemaname='public' and viewname='votos_cruzados')
      then raise exception 'votos_cruzados no es una vista'; end if;
    revoke all privileges on table public.votos_cruzados from public, anon, authenticated;
  end if;

  -- Sólo reglas permisivas identificadas, nunca quitar una restricción.
  for regla in
    select tablename, policyname from pg_catalog.pg_policies
    where schemaname='public' and permissive='PERMISSIVE' and (
      (tablename='formaciones' and policyname='formaciones_delete_own' and cmd='DELETE')
      or (tablename='puntajes' and policyname='puntajes_delete_own' and cmd='DELETE')
      or (tablename='perfiles' and (policyname,cmd) in (
           ('insert propio','INSERT'), ('select propio','SELECT'),
           ('perfil_propio_insert','INSERT'), ('perfil_propio_update','UPDATE'), ('perfil_propio_select','SELECT'),
           ('perfiles_select_own','SELECT'), ('perfiles_insert_own','INSERT'), ('perfiles_update_own','UPDATE')))
      or (tablename='planteles_usuario' and (policyname,cmd) in (
           ('planteles_usuario_insert_own','INSERT'), ('planteles_usuario_select_own','SELECT'),
           ('planteles_usuario_update_own','UPDATE'), ('planteles_usuario_delete_own','DELETE')))
    )
  loop
    execute format('drop policy %I on public.%I',regla.policyname,regla.tablename);
  end loop;

  -- La 001 valida cada INSERT. La regla heredada también cubría UPDATE:
  -- mantener ese control, sin ejecutar dos veces la validación de una nota nueva.
  if exists (select 1 from pg_catalog.pg_trigger where tgrelid='public.puntajes'::regclass
             and tgname='trg_validate_puntajes') then
    if not exists (select 1 from pg_catalog.pg_trigger where tgrelid='public.puntajes'::regclass
        and tgname='validar_voto_tribunapp' and tgfoid='public.validar_voto_tribunapp()'::regprocedure
        and tgtype=7 and tgenabled in ('O','A') and tgqual is null) then
      raise exception 'No está activo el control de INSERT de 001';
    end if;
    if not exists (select 1 from pg_catalog.pg_trigger t join pg_catalog.pg_proc p on p.oid=t.tgfoid
        where t.tgrelid='public.puntajes'::regclass and t.tgname='trg_validate_puntajes'
        and t.tgfoid='public.validate_puntajes_scores()'::regprocedure
        and t.tgtype in (23,19) and t.tgenabled='O' and t.tgqual is null and t.tgnargs=0
        and btrim(regexp_replace(p.prosrc, '[[:space:]]+', ' ', 'g')) =
          $func$DECLARE v text; BEGIN FOR v IN SELECT value::text FROM jsonb_each(NEW.puntajes) LOOP IF v NOT IN ('null','1','2','3','4','5','6','7','8','9','10') THEN RAISE EXCEPTION 'score invalido'; END IF; END LOOP; RETURN NEW; END;$func$) then
      raise exception 'La validación anterior cambió. Revisar antes de continuar';
    end if;
    if exists (select 1 from pg_catalog.pg_trigger where tgrelid='public.puntajes'::regclass
               and tgname='trg_validate_puntajes' and tgtype=23) then
      create or replace trigger trg_validate_puntajes before update on public.puntajes
        for each row execute function public.validate_puntajes_scores();
    end if;
  end if;
end $$;
commit;
