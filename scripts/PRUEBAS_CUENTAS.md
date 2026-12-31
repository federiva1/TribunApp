# Pruebas de las cuentas

## En la compu

Desde la raíz de la rama, con Node y Python, ejecutar los controles.

```powershell
node scripts/check_entradas.mjs
node scripts/check_cuentas.mjs
node scripts/check_seguridad.mjs
node scripts/check_web.mjs
python scripts/check_datos.py
python scripts/check_calendario.py
```

Para probar SQL, instalar `@electric-sql/pglite` solo en una carpeta temporal y copiar allí `scripts/check_permisos.mjs`. Desde la raíz del repo, ejecutar con Node la copia temporal del archivo. Crea PostgreSQL en memoria con dos usuarios ficticios y las tablas de prueba. Repite las migraciones y comprueba las políticas, la baja, la validación del calendario y los duplicados. Nunca requiere credenciales.

## Supabase en la computadora

La copia admite la API local en `http://127.0.0.1:54321` exclusivamente si el sitio usa `http://127.0.0.1:3031`. Elegir una carpeta nueva fuera del repo, sin vínculo a un proyecto remoto. Usar Docker con contenedores Linux y la [CLI de Supabase](https://supabase.com/docs/guides/local-development/cli/getting-started). El ensayo usa la CLI 3.6.0, PostgreSQL 17 y `supabase/config.jsonc`.

1. Desde esa carpeta iniciar la configuración local con `supabase init`. Fijar `auth.site_url` al origen local del sitio. En `auth.additional_redirect_urls` permitir solo `http://127.0.0.1:3031/auth-retorno.html`. Dejar Google inactivo hasta preparar un cliente independiente. Omitir los servicios que no se necesiten.
2. En Docker Desktop para Windows, configurar los puertos para acceso local por defecto antes de arrancar la instancia. La red por sí sola puede dejar puertos abiertos a otras interfaces. Crear una red de Docker con `docker network create --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 tribunapp-local-loopback`. Usar `supabase start --network-id tribunapp-local-loopback` y comprobar con `docker ps` que los puertos publicados estén vinculados únicamente a `127.0.0.1` o `::1`. Confirmar también desde el sistema operativo. Si aparecen `0.0.0.0` o `::`, detener la instancia antes de cargar cualquier dato. No compartir la salida de la CLI, que incluye claves privadas.
3. En una base local vacía seguir los dos primeros pasos del ensayo separado. Para Google, usar un [proyecto de prueba independiente](https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance). El retorno registrado en Google es `http://127.0.0.1:54321/auth/v1/callback`. Configurar el cliente solo en `auth.external.google` mediante variables de entorno locales y reiniciar el entorno de prueba. Nunca incluir el secreto en la web ni en Git.
4. Usar `http://127.0.0.1:54321` como `TRIBUNAPP_PRUEBAS_URL`, la clave pública de la instancia local como `TRIBUNAPP_PRUEBAS_CLAVE` y el mismo origen local del sitio que se usa abajo. Ejecutar el generador desde el repo y servir únicamente la carpeta de salida. Al terminar, detener el servidor web y ejecutar `supabase stop` desde la carpeta aislada para conservar los datos de prueba.

## Proyecto de pruebas separado

1. Usar un proyecto Supabase vacío exclusivo para pruebas, sin datos ni credenciales de la app real. En el editor SQL de ese proyecto ejecutar `scripts/base_pruebas.sql`, luego `db/001_votos.sql` y `db/002_cuentas.sql`. El esquema inicial simula las tablas necesarias. No sirve como migración de producción.
2. Ensayar la transición que se describe más abajo. El generador escribe un archivo SQL nuevo fuera del repo. No se conecta a Supabase. Usar otro nombre para cada ensayo y revisar el contenido antes de ejecutarlo.
3. Registrar un cliente OAuth web de prueba en Google. Usar exactamente la URL de callback que muestra el proyecto de Supabase de pruebas, con ruta `/auth/v1/callback`. El ID del cliente y su secreto se configuran en el proveedor Google de Supabase. El secreto nunca se escribe en el sitio. Limitar las cuentas de Google a las de prueba.
4. En Supabase de pruebas fijar como Site URL el origen elegido y autorizar solo su retorno exacto, por ejemplo `http://127.0.0.1:3031/auth-retorno.html`. Diferenciar el retorno de Google a Supabase del retorno de Supabase a la aplicación. No habilitar comodines. Revisar la [guía de Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).
5. Definir en la sesión local las variables `TRIBUNAPP_PRUEBAS_URL` (URL HTTPS del proyecto de pruebas), `TRIBUNAPP_PRUEBAS_CLAVE` (únicamente la [clave pública](https://supabase.com/docs/guides/getting-started/api-keys) que empieza con `sb_publishable_`) y `TRIBUNAPP_PRUEBAS_ORIGEN` (el mismo origen, sin barra final). No usar archivos .env en la web ni claves de servidor.

```powershell
$env:TRIBUNAPP_PRUEBAS_ORIGEN = 'http://127.0.0.1:3031'
$destino = Join-Path $env:TEMP 'tribunapp-cuentas-ensayo'
python scripts/preparar_pruebas.py $destino
if ($LASTEXITCODE -eq 0) { python -m http.server 3031 --bind 127.0.0.1 --directory $destino }
```

Abrir [Mi cuenta local](http://127.0.0.1:3031/cuenta.html). La carpeta de destino tiene que ser nueva. La copia solo incluye recursos de la web registrados en Git. Excluye analítica, scripts internos, claves de producción y proxies deportivos. Las rutas amigables y el vivo requieren Vercel.

## Ensayo del cambio y la vuelta atrás

Usar solo la base aislada. Subir el código a GitHub no ejecuta SQL.

1. **Compatibilidad.** Con 001 y 002 aplicadas, comprobar que la web anterior pueda enviar puntajes sin `device_id` y la nueva pueda enviar votos con dispositivo o con cuenta. El campo de dispositivo queda oculto en las lecturas. Los índices de 002 evitan repetir un voto identificado por club, día argentino y cuenta o dispositivo. No se pueden deduplicar los puntajes anónimos anteriores sin identificador. Si hay conflictos al crear índices, detener el ensayo y revisar duplicados sin borrar votos.
2. **Web nueva.** Probar ambos tipos de voto. Una cuenta y un invitado en la misma compu tienen historiales distintos y pueden votar por separado. Confirmar que los clientes activos ya manden el formato nuevo. Una pestaña anterior que siga abierta puede necesitar una recarga al pasar a 003.
3. **Reglas por partido.** Generar el SQL con `python scripts/calendario_votos.py "$env:TEMP\activar-ensayo.sql"`. Probarlo en la base aislada. Incluye calendario y reglas en una misma transacción. No ejecutar las plantillas de `db/` a mano. Comprobar que se rechacen los puntajes sin identificador, fuera de plazo o sin todos los participantes y que tampoco se acepten formaciones después del inicio.
4. **Cada actualización.** Usar `python scripts/calendario_votos.py --solo-calendario "$env:TEMP\partidos-ensayo.sql"` y aplicar el archivo revisado en el ensayo. Refrescar antes de cada partido, ante cambios de horario o plantel, al finalizar con la ficha cargada y al extender los plazos. Confirmar las fechas en hora argentina y probar un voto válido. El modo de actualización solo modifica el calendario privado y no reinstala las reglas. Una carga vacía, un retroceso a pendiente o la pérdida de una ficha todavía abierta deben dejar el calendario anterior vigente.
5. **Vuelta atrás.** Antes de volver a la web anterior, probar `db/003_volver_a_compatibilidad.sql`. Se conservan los votos, las cuentas, las políticas de 002 y el calendario. Verificar que se acepten ambos formatos. Se recupera el control de fechas de 001, limitado al día argentino actual y los dos anteriores. Las extensiones más largas requieren 003. Para reactivarla, repetir los pasos 2 y 3 con datos recientes.

## Antes de considerar la salida

- Probar cuenta nueva, volver con la misma cuenta, cancelar el acceso, cambiar de usuario en otra pestaña, cerrar sesión y usar Atrás. El ID debe mantenerse estable para la misma cuenta. El alias y el club se completan una sola vez. No se debe sugerir el nombre de Google ni mostrar correos.
- Probar visibilidad de perfiles nuevos y antiguos, un alias repetido, cambiarlo y revocar la visibilidad. Verificar que en la sesión ajena no aparezcan planteles ni actividad privada. Comprobar edición en dos dispositivos y la baja completa de una cuenta ficticia.
- Verificar que la base permita una formación antes del inicio y puntajes completos después del cierre deportivo. Repetir como invitado y como cuenta. Sincronizar horarios, pasajes a finalizado, cambios de plantel y prórrogas. La muestra actual contiene partidos terminados. Para las pruebas de transición usar partidos ficticios en el entorno aislado.
- Validar el dominio y la marca en [Google](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification), la lista de retornos exactos, los datos del responsable y los textos de privacidad, condiciones y baja. Definir tiempos de conservación y probar el canal de contacto.
- Antes de cualquier pase a producción, comparar esquema, índices y políticas reales, revisar duplicados sin exponer filas, respaldar configuración y probar la reversión. Coordinar el cambio con Fede y revisar el preview antes de fusionar. La actualización del calendario requiere un procedimiento operativo verificado para cada fecha.

## Ensayo local del 13/12/2026

Se cargaron las migraciones de esta rama en PostgreSQL 17.12 y se consultaron a través de PostgREST 16.8 en la misma compu. El calendario tenía 514 combinaciones de club y fecha. Se usaron cuentas ficticias y un partido de prueba con horarios controlados. Google y el servicio de autenticación de Supabase fueron simulados. El navegador usó el cliente de Supabase y el simulador comprobó que el código de vuelta correspondiera al inicio del flujo PKCE.

Para repetir la revisión en una base aislada, probar estas situaciones con dos sesiones de prueba.

1. Cancelar el acceso. La pantalla debe ofrecer seguir como invitado. Volver a entrar con una cuenta sin perfil y completar el alias y el club.
2. Elegir un alias ocupado cambiando solo las mayúsculas. Debe rechazarse. Simular un error de conexión al verificar otro alias. Debe informar el problema de conexión y permitir reintentar.
3. Probar un perfil histórico que ya tenga club, sin alias y con visibilidad pública heredada. Conservar el ID y el club al completar el perfil. Pedir una elección explícita antes de hacerlo público.
4. Cargar una formación y un puntaje con la primera cuenta. Confirmar que la segunda no vea esos votos en su actividad ni pueda leer el plantel de la primera. Volver a entrar y comprobar que cada cuenta conserve su alias.
5. Publicar el perfil y abrir su enlace sin sesión. Comprobar alias, avatar, total, club y detalle de planteles y votos de solo lectura. Volver a privado desde otro dispositivo y abrir el enlace desde fuera. Solo deben quedar alias, avatar y total. Intentar guardar desde la primera pestaña sin recargar. La edición debe rechazarse y el club seguir oculto.
6. Repetir votos como invitado y como usuario, probar el ida y vuelta de los likes y comprobar que un borrado desde una pestaña vieja no elimine una edición posterior del plantel.
7. En una copia local de la final, puntuar como invitado con 7 y un S/P y luego con 9 desde una cuenta. Verificar que el promedio sea 8 para quienes tienen dos notas y 9 para quien recibió S/P. La cuenta debe mostrar un solo puntaje y al salir deben volver las notas del invitado.

Las pruebas locales pasaron. Durante la transición, el regreso a compatibilidad y la reactivación se conservaron los cuatro votos ficticios del ensayo con PostgREST.
## Google real y Supabase local · 13/12/2026

En Chrome para Windows se probó el cliente independiente. Al salir en una pestaña, ambas quedaron sin acceso al perfil. Atrás no recuperó la actividad privada. El segundo ingreso creó otra sesión, conservó la identidad, el alias, el club y la privacidad y dejó una sola cuenta. La consulta pública del alias privado devolvió cero filas. Los votos y bajas se ensayaron con cuentas ficticias.

La copia inicial usaba reglas de baja distintas de las de producción. La base de prueba ahora parte de las referencias anteriores. El control en memoria reproduce la restricción que solo dejaba cambiar los «Me gusta». La 002 reemplaza esa regla. La baja administrativa debe conservar los votos sin cuenta, dispositivo ni equipo de pertenencia, incluso en los registros antiguos con dos identificadores. Una edición manual de la autoría debe fallar.

## Campañas históricas · 30/12/2026

Para probar invitados, después de cargar 005 en la copia aislada aplicar `db/006_campanas_invitados.sql`. Ejecutar `node scripts/test-campanas-ranking.cjs` con PGlite y `python scripts/test-campanas-browser.py` para comprobar los dos recorridos. Abrir dos navegadores con el mismo apodo y verificar filas separadas con la etiqueta Invitado. Al jugar en privado comprobar que no se envían partidas. En ese mismo navegador, elegir «Sumar mis puntos al ranking», cortar la conexión y recargar al recuperarla. Comprobar que aparece una única marca por partido. Nunca cargar partidas de prueba en producción.

1. En una copia aislada con 002, generar fuera del repo un archivo nuevo con `node scripts/campanas-ranking.cjs <ruta-nueva.sql>`. Revisarlo y aplicar ese archivo solo en la copia. Comprobar 760 fichas correspondientes a 40 campañas en `campanas_privado.fichas`. La plantilla vacía de 005 se rechaza. Para Campañas no hace falta activar la validación de calendario 003.
2. Abrir [Racing 2001 en la copia local](http://127.0.0.1:3031/previa-racing.html?equipo=2001), ingresar con Google y completar el perfil si falta. Comprobar el regreso a la campaña. Repetir desde una fecha elegida y verificar el regreso a esa fecha. El preview de Vercel usa cuentas de prueba del navegador.
3. En la primera fecha acertar a Pezzuti, terminar el once y acertar el resultado 2 a 1 y los goles de Arano, Insúa y De Muner sin pistas. Esperar a que termine de guardar. Comprobar 1 partido y 8 puntos en la campaña y su ranking. Cerrar sesión.
4. En una ventana privada entrar con la misma cuenta por [Racing en el Apertura 2001](http://127.0.0.1:3031/apertura-2001.html?equipo=racingclub). Deben figurar el partido y los 8 puntos sin depender del almacenamiento del navegador anterior. Jugar una revancha peor y comprobar que se mantiene el total. Otra cuenta sin partidas debe ver el alias de la primera en la tabla y tener progreso propio en cero.
5. Con otra cuenta de ensayo cortar la conexión después de abrir la fecha y completar las tres etapas. Al reconectar comprobar el reenvío y la recuperación desde un navegador limpio. Revisar los totales por etapa solo en la copia local, sin mostrar identificadores.

En una segunda instancia local con dos cuentas ficticias y sesiones de Supabase se comprobó el recorrido de guardado y recuperación, también sin conexión durante la partida. La base registró 1, 4 y 3 puntos. En la instancia local para Google se confirmó el ingreso y se verificaron las tres marcas del primer partido de Racing 2001 en la base. Desde dos sesiones de invitado sin partidas se cotejaron los rankings de la campaña y de la general en el especial y en el torneo. La recuperación del progreso privado en un navegador limpio se probó con las cuentas ficticias. Al cerrar el ensayo se verificaron la tabla de campaña y la general vacías, el contador de 0 de 19, las 760 fichas y la continuidad de la sesión. Las marcas de prueba se excluyen del archivo generado para 005. El ensayo de permisos de 003 usó un calendario ficticio porque el fixture actual carece de fechas confirmadas.

## Orden de la salida

1. Confirmar la propiedad del dominio en Search Console desde una cuenta con acceso al proyecto de Google. Revisar el correo de asistencia visible para los usuarios.
2. Completar responsable, domicilio y canal de atención. Publicar primero la portada con vínculos a privacidad, condiciones y baja, sin habilitar el login. Revisar en ventana privada que las páginas sean accesibles sin cuenta.
3. En la marca de Google configurar TribunApp, su dominio y vínculos públicos. Revisar los permisos de identidad, correo y perfil. Verificar y publicar la marca siguiendo la [guía de Google](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification). El nombre interno del cliente OAuth no cambia la marca. Conservar el retorno de Google al proveedor con ruta `/auth/v1/callback`.
4. Añadir en Supabase el retorno exacto `https://www.tribunapp.com.ar/auth-retorno.html`. Comprobar otros usos antes de retirar comodines. Mantener las vistas previas separadas de producción.
5. Respaldar y revisar claves foráneas, disparadores, permisos, perfiles y duplicados antes de 002. Para una baja, verificar la solicitud, eliminar administrativamente la cuenta de Auth y comprobar la desvinculación de los votos y el vencimiento de las sesiones.
6. Probar selector y cancelación con Google, retorno desde el plantel y sincronización en dos dispositivos. Confirmar la marca real en la pantalla de Google y revisar el preview con Fede antes de habilitar cuentas.
