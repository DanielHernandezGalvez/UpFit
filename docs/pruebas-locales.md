# Pruebas de UpFit

Abre Docker Desktop y ejecuta `npm run pruebas` desde el repositorio con las dependencias instaladas. El primer arranque descarga la CLI y las imágenes de Supabase. Las migraciones de `supabase/migrations` crean el esquema al inicializar la base.

- [Ver la landing](http://127.0.0.1:3100/)
- [Entrar con la cuenta de prueba](http://127.0.0.1:3100/auth/login)

La franja superior identifica la instancia local. El formulario de acceso incluye los datos ficticios de Alex. Usa solo información inventada. La rutina inicial contiene tres ejercicios y una serie de 42.5 kg por 10 repeticiones. Si la sesión deja de estar activa puedes iniciar otra desde Rutinas.

La aplicación escucha en 127.0.0.1:3100 y utiliza la API local 127.0.0.1:54321. El script reemplaza las variables públicas de Supabase solo para el proceso de pruebas. No edites .env.local. El comando habitual npm run dev sigue usando la configuración habitual. Ejecuta un solo servidor Next de desarrollo por copia del repositorio.

Para detener Next usa Ctrl+C en la consola donde lo iniciaste. Para detener los servicios de este proyecto conservando los datos ejecuta `npx --yes supabase@2.122.1 stop`. No se habilitan envío real de correos, almacenamiento de archivos ni Studio.

## Recorrido sugerido

1. Pulsa Entrar y luego Continuar entrenamiento.
2. Introduce 47,5 kg y 8 repeticiones. Registra la serie y corrígela a 9.
3. Cambia de ejercicio y vuelve para revisar la corrección.
4. Agrega cardio, comprueba el resumen y termina.
5. Consulta el historial y abre el editor de la rutina.

## Antes de publicar

1. Trabaja en `codex/pruebas`. Con Docker y Supabase local en ejecución, actualiza la base de pruebas con `npx --yes supabase@2.122.1 migration up --local`.
2. Ejecuta `npm run test:db`. Las pruebas SQL crean datos ficticios dentro de una transacción que se revierte al terminar.
3. Ejecuta `npm run verificar` para las pruebas unitarias, TypeScript y la compilación de Next.js. La compilación descarga Poppins.
4. Al subir la rama a GitHub, revisa los dos trabajos del flujo Tests y prueba la interfaz antes de integrar los cambios a main. El flujo no publica la aplicación ni aplica migraciones remotas.
5. Antes de publicar esta versión, aplica en la base de destino la migración pendiente `20261218181500_workout_seconds.sql`. El historial y el cierre de sesión de entrenamiento requieren la columna `duracion_segundos`.
