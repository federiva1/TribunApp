-- Volver al formato de transición de 002 antes de restaurar la web de invitados.
-- Conserva cuentas, votos, índices, permisos privados y calendario.
begin;
set local lock_timeout = '3s';
-- Mantener el mismo orden de bloqueo que en 003 y no dejar un intervalo sin validación.
drop trigger if exists verificar_partido_tribunapp on public.formaciones;
drop trigger if exists verificar_partido_tribunapp on public.puntajes;
drop trigger if exists validar_voto_tribunapp on public.puntajes;
create trigger validar_voto_tribunapp before insert on public.puntajes
  for each row execute function public.validar_voto_tribunapp();
commit;
