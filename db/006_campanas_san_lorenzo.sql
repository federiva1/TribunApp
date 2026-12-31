-- Requiere la 005. Generar con scripts/campanas-ampliacion.cjs fuera del sitio.
-- Agrega únicamente las referencias del Clausura 2007 y de la Libertadores 2014.
begin;
set local lock_timeout = '3s';
do $carga$
declare datos jsonb := $fichas$[]$fichas$;
begin
  if jsonb_array_length(datos) <> 430 then raise exception 'Generar las 430 fichas antes de ejecutar'; end if;
  insert into campanas_privado.fichas select * from jsonb_populate_recordset(null::campanas_privado.fichas, datos)
    on conflict (partido) do nothing;
  if exists (
    select * from jsonb_populate_recordset(null::campanas_privado.fichas, datos)
    except select * from campanas_privado.fichas
  ) then raise exception 'Las fichas cambiaron. Revisar las marcas antes de actualizar'; end if;
end $carga$;
commit;
