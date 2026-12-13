# Pruebas de las cuentas

## En la compu

Desde la raíz de la rama, con Node y Python, ejecutar los controles.

```powershell
node scripts/check_cuentas.mjs
node scripts/check_seguridad.mjs
node scripts/check_web.mjs
python scripts/check_datos.py
```

Para probar SQL, instalar `@electric-sql/pglite` solo en una carpeta temporal y copiar allí `scripts/check_permisos.mjs`. Desde la raíz del repo, ejecutar con Node la copia temporal del archivo. Crea PostgreSQL en memoria con dos usuarios ficticios y las tablas de prueba. Repite las migraciones y comprueba las políticas, la baja, la validación del calendario y los duplicados. Nunca requiere credenciales.

## Proyecto de pruebas separado

1. Usar un proyecto Supabase vacío exclusivo para pruebas, sin datos ni credenciales de la app real. En el editor SQL de ese proyecto ejecutar `scripts/base_pruebas.sql`, luego `db/001_votos.sql` y `db/002_cuentas.sql`. El esquema inicial simula las tablas necesarias. No sirve como migración de producción.
2. Ejecutar `python scripts/calendario_votos.py "$env:TEMP\calendario-ensayo.sql"` con un nombre de salida nuevo. Revisar el SQL generado y probarlo solo en esa base. Incluye `003` y reemplaza únicamente el calendario privado en una transacción. Al repetirlo usar otra ruta. Los índices únicos abortan la operación si hay duplicados. No borrar votos para resolverlos.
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

## Antes de considerar la salida

- Probar cuenta nueva, volver con la misma cuenta, cancelar el acceso, cambiar de usuario en otra pestaña, cerrar sesión y usar Atrás. El ID debe mantenerse estable para la misma cuenta. El alias y el club se completan una sola vez. No se debe sugerir el nombre de Google ni mostrar correos.
- Probar visibilidad de perfiles nuevos y antiguos, un alias repetido, cambiarlo y revocar la visibilidad. Verificar que en la sesión ajena no aparezcan planteles ni actividad privada. Comprobar edición en dos dispositivos y la baja completa de una cuenta ficticia.
- Verificar que la base permita una formación antes del inicio y puntajes completos después del cierre deportivo. Repetir como invitado y como cuenta. Sincronizar horarios, pasajes a finalizado, cambios de plantel y prórrogas. La muestra actual contiene partidos terminados. Para las pruebas de transición usar partidos ficticios en el entorno aislado.
- Validar el dominio y la marca en [Google](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification), la lista de retornos exactos, los datos del responsable y los textos de privacidad, condiciones y baja. Definir tiempos de conservación y probar el canal de contacto.
- Antes de cualquier pase a producción, comparar esquema, índices y políticas reales, revisar duplicados sin exponer filas, respaldar configuración y probar la reversión. El frontend nuevo necesita 002 y la columna de dispositivo de 003. El frontend viejo no envía esa columna en puntajes. Evitar que quede activo un trigger incompatible durante un despliegue o una vuelta atrás. Coordinar el cambio y revisar el preview con Fede.

## Ensayo local del 13/12/2026

Se cargaron las migraciones de esta rama en PostgreSQL 17.12 y se consultaron a través de PostgREST 16.8 en la misma compu. El calendario tenía 514 combinaciones de club y fecha. Se usaron cuentas ficticias y un partido de prueba con horarios controlados. Google y el servicio de autenticación de Supabase fueron simulados. El navegador usó el cliente de Supabase y el simulador comprobó que el código de vuelta correspondiera al inicio del flujo PKCE.

Para repetir la revisión en una base aislada, probar estas situaciones con dos sesiones de prueba.

1. Cancelar el acceso. La pantalla debe ofrecer seguir como invitado. Volver a entrar con una cuenta sin perfil y completar el alias y el club.
2. Elegir un alias ocupado cambiando solo las mayúsculas. Debe rechazarse. Simular un error de conexión al verificar otro alias. Debe informar el problema de conexión y permitir reintentar.
3. Probar un perfil histórico que ya tenga club, sin alias y con visibilidad pública heredada. Conservar el ID y el club al completar el perfil. Pedir una elección explícita antes de hacerlo público.
4. Cargar una formación y un puntaje con la primera cuenta. Confirmar que la segunda no vea esos votos en su actividad ni pueda leer el plantel de la primera. Volver a entrar y comprobar que cada cuenta conserve su alias.
5. Publicar el perfil y abrir su enlace sin sesión. Deben verse únicamente el alias, club y total de votos. Volver a privado y abrir el mismo enlace desde fuera. Debe quedar oculto.
6. Repetir votos como invitado y como usuario, probar el ida y vuelta de los likes y comprobar que un borrado desde una pestaña vieja no elimine una edición posterior del plantel.

Las pruebas locales pasaron. Queda pendiente probar las credenciales de un cliente OAuth independiente, el consentimiento de Google y los retornos reales de Supabase. El esquema de prueba no comprueba las políticas ni los datos históricos de producción.
