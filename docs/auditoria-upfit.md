# UpFit · Auditoría de rutinas y entrenamiento

Revisión de código de a02199c y prueba de maquetación en Chrome. El alcance cubre la selección de rutina, la edición, el registro y el cierre de sesión de entrenamiento. No se accedió a cuentas ni a datos de producción. Las observaciones sobre facilidad de uso son hipótesis para validar con los usuarios actuales.

[Abrir el prototipo interactivo](./upfit.html). Empieza con una serie registrada. Prueba escribir 47,5 kg, registrar, editar esa serie y volver a la rutina para elegir otro ejercicio. Recargar reinicia los datos.

## 1. Corregir el registro antes de migrar

En `features/workouts/exercise-logger.tsx` cada selector reserva dos botones de 44 px de `components/step-button.tsx`, un valor de al menos 48 px y dos huecos de 16 px. Con 24 px entre grupos, los dos suman 360 px. Los márgenes, rellenos y bordes de la página y la tarjeta consumen otros 66 px. El mínimo teórico es 426 px con raíz de 16 px. Los valores largos pueden exigir más.

| Pantalla | Interior de tarjeta | Exceso por el borde derecho del contenido en réplica | Propuesta |
|---|---|---|---|
| 320 px | 254 px | 53 px | 0 px |
| 360 px | 294 px | 33 px | 0 px |
| 375 px | 309 px | 26 px | 0 px |
| 390 px | 324 px | 18 px | 0 px |
| 430 px | 364 px | 0 px | 0 px |

Se reprodujo la geometría del control nuevo de serie de la versión actual con un valor corto en HTML aislado. La primera mitad del déficit invade el espacio entre grupos y la segunda rebasa la fila. Las cifras miden el borde del área de contenido, no el borde físico del teléfono.

**Solución inmediata en la PWA.** Apilar ambos selectores según el ancho disponible. Aplicar lo mismo a las series guardadas, que tienen un borde y relleno adicionales. Conservar el tamaño táctil. Ocultar el desbordamiento dejaría controles inaccesibles.

**Diseño propuesto.** Dos filas con botones de 46 px alineados, entrada numérica directa, coma y punto decimales, y una sola acción amarilla. Por debajo de 360 px la etiqueta sube encima del control. Las series terminadas se condensan en filas editables.

## 2. Reducir decisiones durante el entrenamiento

| Prioridad | Observación | Cambio y criterio de aceptación |
|---|---|---|
| Alta | En `app/workout/[sessionId]/page.tsx` se montan todos los registradores y al final se muestran los extras. | Mostrar un ejercicio activo y el avance. Permitir saltar a cualquier otro si el equipo está ocupado y volver sin perder series. Finalizar abre un resumen con opción de volver. |
| Alta | En `exercise-logger.tsx` cada toque en una serie anterior envía una modificación. | Editar en borrador, guardar una vez y permitir cancelar. Si falla el guardado mantener los valores y ofrecer reintento. |
| Alta | En `app/routines/page.tsx` generar e importar preceden a las rutinas. Crear queda al final y compartir se repite en cada tarjeta. | Poner primero la rutina en curso y después las propias. Usar “Crear rutina” con opciones manual y generada. Mover compartir y publicar a un menú secundario. |
| Media | En `features/routines/routine-form.tsx` la altura fija y el texto truncado dificultan distinguir variantes. Guardar queda después del catálogo. | Nombre en varias líneas, grupo muscular debajo y selección con marca y texto. Mantener “Guardar rutina · 5 ejercicios” visible sobre el teclado sin cubrir el último resultado. |
| Media | En `components/app-nav.tsx` se mantiene “Iniciar” incluso durante una sesión. | Cambiar a “Continuar” cuando haya sesión abierta. En entrenamiento sustituir la barra por volver a rutina y finalizar. |

## 3. Sistema visual y estados

Mantener Poppins en producción, fondo claro, texto carbón y amarillo con texto oscuro. El prototipo usa tipografía del sistema para abrir sin red. Reservar amarillo sólido para la acción principal, usar marcas y texto para indicar series guardadas. Mantener el orden de lectura al ampliar la fuente. En web amplia usar una columna lateral con el listado y otra con el ejercicio activo.

En el primer uso explicar “Tus entrenamientos se guardan en este teléfono. Si lo pierdes o borras la app, puedes perder tu historial”. Mostrar después el estado real de almacenamiento en Inicio. Distinguir “Solo en este teléfono”, “Pendiente de sincronizar” y “Sincronizado”. Evitar ofertas durante una sesión.

En Premium solicitar confirmación antes de combinar historiales y mostrar cuántas sesiones se importaron. Si se interrumpe la copia, conservar los datos locales y reanudar sin duplicar. Identificar las cuentas regaladas con el mismo acceso Premium y la etiqueta “Acceso de por vida”. Nunca mostrarles vencimientos ni pedirles una tarjeta.

## 4. Validación antes de publicar

En Chrome se comprobaron siete estados por ancho en el prototipo, incluidos edición, 9999.99 kg, 999 repeticiones, nombre largo, resumen y ejercicio completo. Se verificó que corregir una serie reemplaza su valor. El prototipo no implementa persistencia, teclado nativo, pagos, sincronización ni el editor de rutinas.

Probar con tres usuarios actuales en iOS y Android. Sin dar pistas, pedir iniciar una rutina, registrar 47.5 kg × 8, corregir a 9, cambiar de ejercicio y finalizar. Observar dónde dudan, si pueden volver y si entienden dónde se guardaron sus datos. Comprobar también texto ampliado, lector de pantalla, teclado abierto, modo avión y recuperación tras cerrar la app. La prioridad es completar el entrenamiento sin perder datos ni tocar controles equivocados.
