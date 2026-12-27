# Guion de Control (v3)

*Versión 0.1 · 25 de diciembre de 2026 · Fuente: `docs/v3/ensayos/aprendizajes.md` y `casos.md` (C-36 a C-41) · Reglas: `docs/v3/reglas-entrevista.md`*

Los ejemplos están escritos para el trato USTED. La IA los adapta al trato del proyecto.

## 1. Frase de la fase

> «Al principio miro ___, y empiezo a fijarme en quién me escribe cuando ___. Lo anoto en ___. Reviso cada ___. Si no funciona, lo primero que pruebo es ___».

La fase cierra cuando el dueño confirma esta frase en la devolución (RE-06, RE-41). Es la frase de la variante sin clientes, la única probada. Pendiente: la frase de la variante con clientes (RE-56).

## 2. Preguntas de botón

Control no tiene preguntas de botón. `control.frecuenciaRevision` es un dato de opciones cerradas, pero se pregunta anclado en los ratos de contenido del dueño, y el extractor lo traduce a una de sus opciones (C-37). La pregunta fija con sugerencias («¿cada cuánto podría sentarse a revisar?») dio la sugerencia copiada tal cual (C-36).

## 3. Agenda de objetivos

El código elige la variante según `situacion.tieneClientes` (RE-56). Esta es la agenda sin clientes. La fase abre con un «Queda» que trae lo que se corrigió en la devolución de Acción (RE-50, C-36). Cada objetivo trae su contrato (RE-07).

### O1 · De dónde llega cada contacto y dónde lo anota

- **Claves:** `control.origenContactos` y `control.herramientas`
- **Respuesta suficiente:** cómo sabrá de dónde llegó cada persona que le escriba (por cada red y por recomendación) y un lugar concreto donde anotarlo, con lo que anota.
- **Ancla:** la meta de Objetivos con sus condiciones, en una línea de «Retoma», y la red principal de Táctica (C-36).
- **Pregunta de ejemplo:** «Cuando le escriba alguien, ¿cómo va a saber si es una desconocida y por dónde la encontró? ¿Dónde lo anotaría?» (adaptado de C-36)
- **Rescate:** «Si alguien le escribe al WhatsApp, ¿cómo sabría si viene de Instagram o de una recomendación?» (adaptado de C-36)
- **«No sé» probable:** nunca lo ha observado: «a veces se me va a olvidar preguntar».
- **Ayuda:** un método que cubre las dos vías: el enlace de WhatsApp de cada red trae un mensaje ya escrito distinto, y el mensaje de respuesta (el paso siguiente de Táctica) suma una línea fija, «¿cómo supiste de mí?». Se muestra como idea del consultor (C-36, RE-43).

### O2 · Cada cuánto revisa y qué cambia primero

- **Claves:** `control.frecuenciaRevision` y `control.primerCambio`
- **Respuesta suficiente:** cada cuánto mira lo que anotó (semana, quincena o mes) y un primer cambio concreto si no funciona. Si el dueño duda de la causa, la duda se guarda para la devolución (C-37).
- **Ancla:** sus ratos de contenido de Acción, con su condición («el sábado, o el domingo si trabajó el sábado»), y el dinero para promocionar de Táctica (C-37, RE-33).
- **Pregunta de ejemplo:** «¿Cada cuánto usaría su rato de redes para mirar la lista? Y si no le escribe nadie desconocido, ¿qué cambiaría primero?» (adaptado de C-37)
- **Rescate:** «Si en un mes no le escribe nadie que no conozca, ¿qué haría distinto primero?» (adaptado de C-37)
- **«No sé» probable:** es una decisión pendiente: cuánto esperar antes de cambiar («¿cuántas semanas serían "pocas"?»).
- **Ayuda:** un criterio, que el panel propone a partir de `situacion.tieneClientes`: un negocio que empieza mide primero si lo ven y lo siguen, y los mensajes después. «Que no te escriban en la segunda semana es normal, no significa que no sirva» (C-37, RE-44).

### O3 · Qué mira al principio y cuándo empieza a fijarse en los mensajes

- **Claves:** `control.queMiraPrimero` y `control.reglaEspera`
- **Respuesta suficiente:** lo que mira al principio y la condición para empezar a fijarse en quién le escribe, con sus palabras. Si da un número propio, queda marcado como suyo, con fecha de revisión (RE-53).
- **Ancla:** el criterio que acaba de dar el consultor (C-38).
- **Pregunta de ejemplo:** «Con lo que dijo el consultor, ¿cómo lo diría usted? Complete: "Al principio miro ___, y empiezo a fijarme en quién me escribe cuando ___".» (C-38)
- **Rescate:** «¿Cuántas semanas esperaría antes de preocuparse porque nadie le escribe?» (adaptado de C-37)
- **«No sé» probable:** es una decisión pendiente: «no sé si cien es mucho o poquito».
- **Ayuda:** no se valida con un número inventado. El número queda como del dueño, para revisarlo en la primera revisión (C-38, C-39).

## 4. Variantes sin clientes

La agenda de arriba es la variante sin clientes: la usan `AUN_NO` y `POCOS_IRREGULARES`. `ESTABLES` y `PRODUCTO_NUEVO` usan la variante con clientes (decidido por el usuario), RE-56. Lo que la distingue:

- **No empieza con** «Hoy, ¿cómo se da cuenta de si le va bien?», que sin clientes solo da «nada» (C-36).
- **Mide primero el alcance** (si lo ven y lo siguen) y el origen de los contactos. Los mensajes se miden después de la regla de espera (RE-56).
- **La meta de Objetivos** empieza a contar después de la regla de espera, no el día del inicio. La devolución lo dice (C-39).
- **Las recomendaciones** cuentan desde el primer día. Las categorías propias del dueño (por ejemplo, «familia») se guardan con su razón (C-40, RE-57).
- **El riesgo de abandonar** se nombra en la devolución, con la regla de espera como protección (C-37, C-39, RE-58).

**Con clientes** (no se probó en simulación, sección 12 de aprendizajes): la fuente solo dice que puede medir quién escribe desde el inicio. Pendiente: la agenda de esta variante, que se prueba en la V3-3 con un dueño simulado que ya tiene clientes. Proponemos sumar al principio un objetivo para saber qué mide hoy (`control.queMideHoy`).

## 5. Catálogo

| Clave | Tipo | Opciones o unidad | Obligatoria | Naturaleza | Quién la usa |
| --- | --- | --- | --- | --- | --- |
| `control.origenContactos` | texto | — | Sí | DECISION | Control del plan (V3-8); tareas previas (por ejemplo, armar el enlace) |
| `control.herramientas` | lista | — | Sí | HECHO | Indicadores del embudo (RN-48); control del plan |
| `control.frecuenciaRevision` | opcion | `SEMANAL`, `QUINCENAL`, `MENSUAL` | Sí | DECISION | Indicadores del embudo (RN-48); control del plan |
| `control.primerCambio` | texto | — | Sí | DECISION | Control del plan (V3-8); ficha (V3-7) |
| `control.queMiraPrimero` | texto | — | Sí | DECISION | Control por etapa (V3-8); indicadores del embudo |
| `control.reglaEspera` | texto | — | Sí, en la variante sin clientes | DECISION | Control por etapa y fecha desde la que cuenta la meta (V3-8) |
| `control.queMideHoy` | texto | — | Sí, en la variante con clientes (propuesta) | HECHO | Control del plan; ficha |

Notas:

- `control.herramientas`, `control.frecuenciaRevision` y `control.queMideHoy` conservan el nombre de la v1. `control.herramientas` guarda dónde anota y con qué datos («nombre, de dónde vino y si me contrató»).
- `control.reglaEspera` aplica en la variante sin clientes, y `control.queMideHoy` en la variante con clientes. `POCOS_IRREGULARES` usa la variante sin clientes y `PRODUCTO_NUEVO`, la variante con clientes (RE-56).
- Los usos marcados V3-6, V3-7 o V3-8 son propuestas: quedan Pendiente hasta los prompts de esas rebanadas, donde las decide el usuario.

## 6. Topes de turnos

- **Tope de turnos de la IA:** 8. Decidido por el usuario (RE-11). La simulación usó 3 preguntas y 2 ayudas.
- **Ayudas por objetivo:** máximo 2; después, hipótesis (RE-18).
