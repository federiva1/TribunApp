-- Solo cambia el calendario privado. Nunca se escriben votos desde este proceso.
lock table tribunapp_privado.partidos in share row exclusive mode;
create temporary table calendario_nuevo (like tribunapp_privado.partidos including all) on commit drop;
insert into pg_temp.calendario_nuevo
select * from jsonb_populate_recordset(null::tribunapp_privado.partidos, $datos$__FILAS__$datos$::jsonb);
do $$ begin
  if not exists (select from pg_temp.calendario_nuevo) then
    raise exception 'El calendario está vacío';
  end if;
  -- Un archivo desactualizado no puede volver a abrir una formación cerrada
  -- ni quitarle a un partido todavía puntuable la ficha que ya tenía.
  if exists (
    select from tribunapp_privado.partidos a
    left join pg_temp.calendario_nuevo n on n.club=a.club and n.partido=a.partido
    where a.terminado and (
      (n.partido is not null and not n.terminado)
      or (a.cierre > now() and cardinality(a.participantes)>0
          and (n.partido is null or cardinality(n.participantes)=0 or n.fecha<>a.fecha))
    )
  ) then
    raise exception 'El calendario retrocede o perdería un partido con puntajes abiertos';
  end if;
end $$;
-- Retirar los cruces que ya no figuran en el fixture, por ejemplo tras una reprogramación.
delete from tribunapp_privado.partidos a where not exists (
  select from pg_temp.calendario_nuevo n where n.club=a.club and n.fecha=a.fecha
);
insert into tribunapp_privado.partidos as a
  (club, fecha, partido, inicio, cierre, terminado, plantel, participantes)
select club, fecha, partido, inicio, cierre, terminado, plantel, participantes
from pg_temp.calendario_nuevo
on conflict (club, fecha) do update set
  partido=excluded.partido, inicio=excluded.inicio, cierre=excluded.cierre,
  terminado=excluded.terminado, plantel=excluded.plantel, participantes=excluded.participantes
where (a.partido,a.inicio,a.cierre,a.terminado,a.plantel,a.participantes) is distinct from
      (excluded.partido,excluded.inicio,excluded.cierre,excluded.terminado,excluded.plantel,excluded.participantes);
