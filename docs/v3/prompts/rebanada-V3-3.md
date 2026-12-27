# Rebanada V3-3 · El motor de la entrevista v3

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-2.

```
Rebanada V3-3. Requiere la V3-2 cerrada. Lee CLAUDE.md,
docs/arquitectura.md y, en docs/v3/reglas-entrevista.md, las
secciones B a F, I, J (sin RE-52 ni RE-55) y L, más:
- de V3-3: RE-07 (uso en el turno), RE-08, RE-09, RE-10, RE-11,
  RE-12, RE-13, RE-14, RE-15, RE-16, RE-17, RE-18, RE-19, RE-20,
  RE-21, RE-22, RE-23, RE-24 (la clasificación), RE-26, RE-27,
  RE-28, RE-29, RE-30, RE-37, RE-47 (el movimiento), RE-48, RE-49,
  RE-50, RE-53, RE-54, RE-56 (la variante de la agenda), RE-59,
  RE-60, RE-61, RE-62, RE-63, RE-68, RE-69 y RE-73 (el chip);
- RE-51, RE-65 y RE-70, que valen para todas.
Lee los 6 guiones de docs/v3/guiones/, docs/v3/ensayos/casos.md
(el set de evaluación), docs/v3/ensayos/aprendizajes.md (secciones
2 a 7) y, en docs/v3/pantalla.md, las secciones 3, 5 y 9 (la parte
de la pantalla que construye esta rebanada, RE-70).
Consulta la skill tarea-de-ia y la skill claude-api antes de tocar
la IA, y la skill regla-de-negocio antes de tocar src/dominio/.
Revisa src/ia/tareas.ts, src/ia/puerta.ts,
src/ia/prompts/entrevista-siguiente-pregunta.ts,
src/ia/prompts/entrevista-extraer.ts,
src/ia/esquemas/entrevista-siguiente-pregunta.ts,
src/ia/esquemas/entrevista-extraer.ts, src/servicios/entrevista.ts,
src/dominio/entrevista.ts, src/dominio/fases.ts,
src/config/guiones/jerga.ts, src/bd/mensajes.ts,
src/bd/datos-estructurados.ts, prisma/schema.prisma,
app/api/entrevista/route.ts, app/acciones/entrevista.ts,
components/entrevista/chat.tsx, components/entrevista/avance.tsx,
components/entrevista/panel-consultor.tsx,
scripts/evaluar-extraccion.ts y
src/ia/evaluaciones/extraccion-situacion.json.

OBJETIVO
Que la entrevista v3 converse: una llamada de Opus por turno califica
la respuesta, propone el movimiento y escribe «Queda», «Retoma», la
entrada y la pregunta, siguiendo la agenda del guion. El extractor
(Haiku) guarda los datos en paralelo, el código pone los límites y
las fechas se revisan contra los festivos de Colombia.

PRIMER PASO, ANTES DE CONECTAR NADA A LA APP (RE-68)
1. Escribe el prompt del turno y su esquema.
2. Pruébalo con agentes de Claude Code, que no gastan la llave del
   proyecto:
   - un agente de Opus que solo vea ese prompt hace de entrevistador;
   - otro agente hace de dueño simulado nuevo, sin ver el diseño:
     vende a personas y ya tiene clientes (aprendizajes, sección 12).
     Con ese dueño se prueban la variante con clientes de las 6 fases
     y Control con clientes.
3. Evalúa la conversación con los casos C-xx de abajo: el «Qué debe
   pasar» de cada caso es su eval (RE-69).
4. En la misma pasada, escribe en casos.md los casos nuevos, desde
   C-42 y con el formato de los demás («Lo que ya se sabía», «En
   pantalla», «Respuesta del dueño», «Movimiento correcto» y «Qué
   debe pasar»):
   - el chip del sector nuevo con «Ninguno se parece» (RE-73);
   - un negocio que vende a «Las dos», para la recomendación por
     tipo de cliente que construye la V3-6 (RE-55);
   - la variante de Control con clientes (RE-56);
   - las 4 ayudas que ninguna simulación probó: Situación O2 (el
     dueño no da ningún costo), Estrategia O1 (no decide en quién
     enfocarse), Estrategia O3 (no hay ningún mensaje real) y Acción
     O3 (no sabe cuándo haría los trabajos);
   - una ayuda que no funcione, para ver cómo queda la hipótesis
     (aprendizajes, sección 12).
   Muéstrame los casos nuevos y lo que propongas para los guiones
   antes de seguir: los decido yo.

ENTRA
1. Tareas (RE-59, RE-61): entrevista.turno con Opus y
   entrevista.extraer, que sigue en Haiku. Ninguna declara búsqueda
   (RE-51). No hay selector de modelo (RE-65).
2. Esquema fijo del turno (RE-27, RE-60), el mismo en las 6 fases,
   con cada parte en su campo: calificación, movimiento, objetivo en
   curso, «Queda» (cada elemento con su clave y si es dicho o
   deducido), «Retoma», entrada, pregunta, botones dinámicos y lo que
   va al panel (el modelo del negocio de RE-12, tensiones y pistas).
   El prompt pone primero lo estable (reglas, guion de la fase, nota
   de trabajo) y al final lo del turno (RE-60).
3. Agenda y movimientos (RE-07, RE-08, RE-18): la IA propone el
   movimiento; el código aplica los límites, en src/dominio/:
   - máximo 2 ayudas por objetivo; con la tercera, el objetivo pasa a
     hipótesis y se sigue con el siguiente;
   - una hipótesis no se vuelve a preguntar en la fase, y se guarda
     como en la v1: DESCONOCIDO si es un hecho, SUPUESTO sin valor si
     es una decisión (RE-21);
   - el tope de turnos del guion obliga a devolver (RE-11). En esta
     rebanada, «devolver» deja la fase lista para la devolución de la
     V3-4 (ver PENDIENTE).
   - la variante de cada agenda la elige el código con
     situacion.tieneClientes. De Situación a Acción, la variante sin
     clientes es solo para AUN_NO, y Situación O6 se pregunta con
     cualquier otro valor (sección 4 de cada guion). En Control,
     AUN_NO y POCOS_IRREGULARES usan la variante sin clientes, y
     ESTABLES y PRODUCTO_NUEVO la variante con clientes (RE-56).
   - el motor lanza las preguntas de botón que dependen de la agenda:
     Táctica B1 al llegar a O4 y Estrategia B1 si O3 no dejó claro el
     trato.
   - Situación O4 se pregunta sin suposición del sector y Táctica O2
     sin tarjeta hasta la V3-6, como dicen sus guiones.
   - En esta rebanada, el movimiento «ayudar» publica la ayuda en la
     pantalla del dueño como cualquier pregunta: llevarla al panel
     es de la V3-5 (Supuesto: el reparto entre la V3-3 y la V3-5).
4. Cómo se pregunta (RE-09, RE-10, RE-12 a RE-17, RE-20, RE-24,
   RE-26, RE-29, RE-30, RE-37, RE-49, RE-53): lo pide el prompt y lo
   miden los casos.
5. Avisos de la pregunta (RE-28, RE-29): revisarPregunta avisa por
   más de 35 palabras, por jerga (src/config/guiones/jerga.ts) y por
   giros prohibidos (lista nueva en src/config/). El aviso va al
   panel y no bloquea el turno.
6. «Queda» con chips (RE-19, RE-63): cada chip guarda su clave y si
   es dicho o deducido. Tocar un chip lo abre para corregirlo: lo
   escrito se guarda como un mensaje corto del dueño, marcado como
   corrección de chip; de ahí sale el dato nuevo con una cita válida,
   y el anterior queda en el historial. Corregir no gasta un turno
   (pantalla.md, sección 5).
   - Una tarea previa va como chip en su propia línea («Pendiente
     antes de publicar: …», RE-38); que se corrija como los demás es
     Supuesto de pantalla.md, sección 3.
   - Una fecha corregida es un chip con su motivo (RE-54).
   - Botones dinámicos (pantalla.md, sección 3): tocar uno agrega su
     texto al final de la caja sin borrar lo escrito, y se guarda qué
     botón se usó (RN-13, que la v3 conserva); «Otra» solo pone el
     cursor en la caja (Supuesto).
   - Encaminar (RE-10): una línea antes de la pregunta, después de
     «Retoma» (Supuesto: la posición, pantalla.md, sección 3).
7. Sector nuevo (RE-73): con NINGUNO en B4, el primer «Queda» de
   Situación trae el nombre del sector como chip deducido, con las
   palabras de la caja de «Otro». El extractor lo guarda en
   situacion.sectorNuevo con esa caja como cita.
8. Extractor en paralelo (RE-22, RE-23, RE-62): arranca junto con el
   turno y recibe las claves del objetivo en curso. Se conserva todo
   lo de RN-22; se suma quedarse con lo que el dueño decidió al final
   (autocorrecciones del dictado) sin limpiar la cita. La pregunta no
   espera a la extracción.
9. Nota de trabajo (RE-48, RE-49, RE-50): las devoluciones
   confirmadas de las fases anteriores, más los pendientes anotados
   para esta fase (RE-10), en la parte estable del prompt. Hasta la
   V3-4 no hay devoluciones v3: la nota trae solo los pendientes.
10. Fechas (RE-54): revisarFecha, función de dominio, revisa la fecha
    contra el calendario y los festivos de Colombia, incluidos los
    que se pasan al lunes y los móviles. Si hay choque, «Queda»
    muestra la fecha corregida con su motivo. La IA no calcula
    fechas.
11. Registro (RE-47): cada turno guarda el movimiento y el objetivo
    en curso.
12. Avance (RE-07): «3 de 5 objetivos», contando las hipótesis
    (pantalla.md, sección 1).
13. Espera y errores (pantalla.md, sección 9): las partes de la
    pregunta llegan en streaming; no se muestra «Anotando la
    respuesta…» (Supuesto); si falla el turno, «Reintentar» con la
    respuesta ya guardada (RN-23); si falla la extracción, la respuesta va a
    «Respuestas sin anotar». La línea de los segundos va al panel
    (decidido por el usuario).

NO ENTRA
La devolución y el cierre por confirmación (V3-4). La ayuda en el
panel, «Ayúdame» y conAyuda (V3-5). La tabla de sectores, la
suposición de O4 y la tarjeta (V3-6). La Fase 2.

EVALS
Casos de casos.md que corren contra el turno y el extractor
(RE-69), con su «Qué debe pasar»:
C-01, C-02, C-03, C-04, C-05, C-06, C-07, C-08, C-09, C-10, C-11,
C-13, C-14, C-16, C-17, C-18, C-19, C-20, C-21, C-22, C-24, C-25,
C-26, C-27, C-28, C-30, C-31, C-36, C-37, C-38, C-39.
Más los casos nuevos del primer paso (C-42 en adelante), entre
ellos el del chip del sector nuevo, que RE-73 evalúa por prompt.
C-06, C-21, C-26 y C-39 son devoluciones: aquí solo se mira lo que
piden al turno (RE-09, RE-10, RE-12, RE-30, RE-53 y RE-56); la
devolución se evalúa en la
V3-4.
Pruebas que piden las reglas:
- RE-08 y RE-11: al llegar al tope, el siguiente movimiento es
  devolver.
- RE-16: el turno no acepta botones dinámicos si el objetivo no
  tiene todavía una respuesta abierta.
- RE-18: la tercera ayuda en el mismo objetivo se vuelve hipótesis;
  una hipótesis no vuelve a la lista de objetivos abiertos.
- RE-19: cada chip guarda su clave y si es dicho o deducido.
- RE-21: un objetivo en hipótesis aparece en «Por confirmar».
- RE-23: las pruebas de src/dominio/entrevista.ts siguen valiendo.
- RE-27: el esquema rechaza una pregunta vacía y una «Queda» sin
  elementos.
- RE-28 y RE-29: avisos por largo, jerga y giros prohibidos.
- RE-47: cada turno guarda su movimiento y su objetivo.
- RE-48: la nota de trabajo trae solo devoluciones confirmadas de
  fases anteriores.
- RE-54: «lunes 12 de enero de 2027» devuelve martes 12 y avisa que
  el lunes 11 es festivo de Reyes; los festivos móviles de un año.
- RE-56: en Control, AUN_NO y POCOS_IRREGULARES dan la variante sin
  clientes; ESTABLES y PRODUCTO_NUEVO, la variante con clientes.
  En las demás fases, solo AUN_NO da la variante sin clientes
  (guiones, sección 4; prueba propuesta, no la pide la regla).
- RE-60: el esquema del turno es el mismo para las 6 fases.
- RE-62: con modelos simulados, el turno se publica aunque la
  extracción siga en curso.
- RE-63: corregir un chip crea un dato nuevo y deja el anterior en
  el historial.
Ninguna prueba automática llama a la API real.

CÓMO LO COMPRUEBO (30 segundos, desde un punto de guardado)
- En un proyecto v3 de prueba, respondo los botones y la primera
  pregunta: aparece la siguiente, con «Queda» cuando hay algo que
  confirmar, y el avance marca los objetivos.
- Corrijo un chip: el dato cambia en el panel y la pregunta sigue
  igual.
- Escribo «empiezo el lunes 12 de enero de 2027»: «Queda» muestra el
  martes 12 con el motivo del festivo.
- En LlamadaIa veo entrevista.turno (Opus) y entrevista.extraer
  (Haiku) en el mismo turno.
- Una pasada completa en la app solo al cerrar, porque esta rebanada
  cambia todos los turnos (RE-68).
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- Esfuerzo y máximo de tokens de entrevista.turno: propónlos en el
  plan, con margen para que el JSON no llegue cortado (CLAUDE.md).
- Qué pasa al llegar a «devolver» mientras no exista la devolución
  de la V3-4, y cómo se pasa de fase en esta rebanada.
- La agenda y la frase de Control con clientes (control.md, sección
  4, propone control.queMideHoy). La pregunta de ejemplo de
  Situación O6 tampoco tiene caso (situacion.md). Salen del primer
  paso y las decido yo.
- Las ayudas de las 4 que no se probaron, y si la ayuda que no
  funcione cambia algo de RE-18 o RE-21.

REGLAS
Sigue CLAUDE.md. No hagas commit. Presenta el plan y espera mi
aprobación. Pide permiso antes de cualquier comando que gaste.
```
