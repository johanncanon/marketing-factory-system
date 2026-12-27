# Guion de Acción (v3)

*Versión 0.1 · 25 de diciembre de 2026 · Fuente: `docs/v3/ensayos/aprendizajes.md` y `casos.md` (C-27 a C-35) · Reglas: `docs/v3/reglas-entrevista.md`*

Los ejemplos están escritos para el trato USTED. La IA los adapta al trato del proyecto.

## 1. Frase de la fase

> «Empiezo ___; produzco yo con ___ horas por semana; publico ___ veces por semana; aprueba ___; fechas que importan: ___».

La fase cierra cuando el dueño confirma esta frase en la devolución (RE-06, RE-41). La frase va en primera persona y conserva los matices y las condiciones ya confirmados (RE-32, C-32).

## 2. Preguntas de botón

Acción no tiene preguntas de botón. Todos sus datos se piden en orden, primero los hechos y después las decisiones (RE-17). En la simulación, ese orden hizo que no apareciera ningún «no sé».

## 3. Agenda de objetivos

En este orden. Cada objetivo trae su contrato (RE-07).

### O1 · El inicio, desde el material que ya tiene

- **Claves:** `accion.fechaInicio`, `accion.materialDisponible` y `accion.tareasPrevias`
- **Respuesta suficiente:** una fecha con su razón, el material para las primeras publicaciones con su estado («del antes no me acuerdo») y las tareas previas que aparezcan (pedir un permiso, hacer otro trabajo). La fecha se revisa contra el calendario de Colombia antes de anotarla (RE-54).
- **Ancla:** el contenido principal que salió en Táctica, en una línea de «Retoma», y el único trabajo real que tiene (C-27).
- **Pregunta de ejemplo:** «¿Tiene fotos del clóset de su prima para publicar la primera semana? Con eso, ¿qué día le pondría al inicio del plan?» (adaptado de C-27)
- **Rescate:** «¿Qué tendría que estar listo antes de su primera publicación?» (adaptado de C-27)
- **«No sé» probable:** es una decisión pendiente: la fecha.
- **Ayuda:** no suele hacer falta: anclar el inicio en el material da la fecha con su razón. No se pregunta «¿cuándo quiere empezar?», que da una fecha sin razón ni tareas (C-27).

Si la fecha dicha choca con el calendario (un día de la semana que no corresponde, un festivo), la pregunta siguiente lo muestra en «Queda», con el motivo, para que el dueño confirme: «Queda: empieza el martes 12 de enero de 2027. (El lunes 11 es festivo de Reyes.)» (C-28).

### O2 · Las horas de su semana y quién le ayuda

- **Claves:** `accion.horasSemana`, `accion.ratosContenido` y `accion.quienProduce`
- **Respuesta suficiente:** qué días y en qué momento tiene un rato para el contenido, cuántas horas son en total, más o menos, y quién le ayuda con qué.
- **Ancla:** una semana normal del mes en que empieza, con todo lo que ya hace (C-28).
- **Pregunta de ejemplo:** «Piense en una semana normal de enero, con todo lo que ya hace. ¿Qué días y en qué momento tendría un rato para sus redes?» (adaptado de C-28)
- **Rescate:** «¿Alguien le ayudaría a tomar las fotos o a grabar los videos?» (C-28)
- **«No sé» probable:** ninguno de verdad. «No sé si es poquito» es una duda que el orden de la agenda resuelve después (RE-26, C-28).
- **Ayuda:** no hace falta. Los datos que aparecen sin preguntarse (un empleo, una persona que ayuda) se guardan.

### O3 · Cuándo haría los trabajos

- **Claves:** `accion.capacidadAtencion`
- **Respuesta suficiente:** qué días y a qué horas puede atender a los clientes, con sus condiciones. Si choca con sus ratos de contenido, el choque lo encuentra el dueño, no el entrevistador (C-29).
- **Ancla:** cuánto le tomó su trabajo real (C-29).
- **Pregunta de ejemplo:** «Por lo que contó, el clóset de su prima tomó unas 6 horas. Cuando le lleguen clientas, ¿qué días y a qué horas haría esos trabajos?» (C-29)
- **Rescate:** «Si le salieran dos trabajos en la misma semana, ¿cuándo haría cada uno?» (adaptado de C-29)
- **«No sé» probable:** nunca lo ha observado: todavía no ha tenido dos trabajos seguidos.
- **Ayuda:** en la simulación no hizo falta: la pregunta anclada en las 6 horas bastó (C-29). Pendiente: la ayuda si no sabe; las simulaciones no la probaron.

### O4 · Cuántas publicaciones por semana y quién aprueba

- **Claves:** `accion.frecuencia` y `accion.quienAprueba`
- **Respuesta suficiente:** las publicaciones que sostiene seguro y las que hará cuando la semana dé, con su razón. Quién aprueba se deduce y va en «Queda» como algo que puede negar; su matiz se guarda (C-30).
- **Ancla:** las horas de O2 y el material de O1.
- **Pregunta de ejemplo:** «Con esas 4 horas por semana, ¿cuántas publicaciones por semana cree que puede sostener desde enero sin agotarse?» (C-30)
- **Rescate:** «¿Cuántas podría sostener seguro, aunque una semana le vaya mal?» (adaptado de C-30)
- **«No sé» probable:** es una decisión pendiente.
- **Ayuda:** un criterio con sus propios hechos: las horas que tiene y el material que alcanza. Se guardan «2 seguras, 3 cuando la semana dé», y no la cifra más alta (C-30).

`accion.frecuencia` es una cantidad: lo seguro va en el mínimo y lo posible en el máximo. El plan usa el mínimo (`src/dominio/plan.ts`).

### O5 · Las fechas y los momentos en que lo necesitan

- **Claves:** `accion.fechasEspeciales` y `accion.momentosVida`
- **Respuesta suficiente:** las fechas del calendario (enero, Semana Santa, diciembre antes de las novenas) y los momentos de vida (un trasteo, un bebé nuevo), por separado, cada uno con algo que pasó de verdad.
- **Ancla:** la razón que dio para la fecha de inicio, en una línea de «Retoma» (C-31).
- **Pregunta de ejemplo:** «Además de enero, ¿en qué momentos del año usted o sus conocidas han sentido que tenían que ordenar la casa?» (adaptado de C-31)
- **Rescate:** «Piense en alguien que conoce y que le pidió ayuda con eso: ¿qué le estaba pasando en ese momento?» (adaptado de C-31)
- **«No sé» probable:** nunca lo ha observado, si se pregunta «¿en qué fechas vende más?» a un negocio sin clientes.
- **Ayuda:** un método: preguntar por algo que pasó de verdad, a él o a sus conocidos (C-31).

## 4. Variantes sin clientes

Cuando `situacion.tieneClientes` vale `AUN_NO`:

- **O1** ancla el inicio en el material de los trabajos gratis que haya hecho (C-27).
- **O3** ancla la capacidad en lo que le tomó ese trabajo (C-29).
- **O5** pregunta por los momentos que vivieron él o sus conocidos, no por las fechas en que vende más (C-31).
- **La devolución** sugiere un segundo trabajo para tener material, revisado contra la fecha y lo ya dicho (C-34, RE-35).

La variante con clientes no se probó en simulación (sección 12 de aprendizajes).

## 5. Catálogo

| Clave | Tipo | Opciones o unidad | Obligatoria | Naturaleza | Quién la usa |
| --- | --- | --- | --- | --- | --- |
| `accion.fechaInicio` | texto | — | Sí | DECISION | Fija (RE-03). Código: fecha del Excel (`src/dominio/excel.ts`) y del plan (`src/servicios/plan.ts`). Revisada con `revisarFecha` (RE-54) |
| `accion.materialDisponible` | lista | — | Sí | HECHO | Calendario: qué se puede publicar primero (V3-8); tareas previas |
| `accion.tareasPrevias` | lista | — | No | HECHO | «Por confirmar» de cada devolución (RE-38); ficha (V3-7) |
| `accion.horasSemana` | cantidad | horas por semana | Sí | HECHO | Calendario (V3-8); observaciones de la devolución |
| `accion.ratosContenido` | texto | — | Sí | HECHO | Revisión de Control (cada cuánto mira la lista); calendario (V3-8) |
| `accion.quienProduce` | texto | — | Sí | HECHO | Ficha y calendario |
| `accion.capacidadAtencion` | texto | — | Sí | HECHO | Observación de la meta frente a la capacidad (RE-33); ficha (V3-7) |
| `accion.frecuencia` | cantidad | publicaciones por semana | Sí | DECISION | Fija (RE-03). Código: piezas por semana (`src/dominio/plan.ts`). Calendario (como techo, V3-8) |
| `accion.quienAprueba` | texto | — | Sí | HECHO | Calendario |
| `accion.fechasEspeciales` | lista | — | Sí | HECHO | Calendario: fechas y temporadas (V3-8) |
| `accion.momentosVida` | lista | — | No | HECHO | Temas y buyer personas: disparadores (V3-7 y V3-8) |

Los usos marcados V3-6, V3-7 o V3-8 son propuestas: quedan Pendiente hasta los prompts de esas rebanadas, donde las decide el usuario.

Notas:

- `accion.quienAprueba` y `accion.fechasEspeciales` conservan el nombre de la v1. En la v3, `accion.fechasEspeciales` guarda solo fechas del calendario; los momentos de vida van aparte (aprendizajes, sección 11).
- `accion.tareasPrevias` se llena en cualquier fase en que aparezca una tarea, no solo en Acción (RE-38).

## 6. Topes de turnos

- **Tope de turnos de la IA:** 10. Decidido por el usuario (RE-11). La simulación usó 5 preguntas, ninguna ayuda y 1 devolución con 3 correcciones.
- **Ayudas por objetivo:** máximo 2; después, hipótesis (RE-18).
