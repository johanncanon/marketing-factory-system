# Reglas de la entrevista v3

*Versión 0.1 · 25 de diciembre de 2026 · V3-0 · Escritas desde cero a partir de `docs/v3/ensayos/aprendizajes.md` y `docs/v3/ensayos/casos.md`*

## Cómo se usa este archivo

- **Ids:** cada regla tiene un id (RE-xx). El código, sus pruebas y los prompts de los proyectos v3 citan ese id.
- **Qué manda:** en la entrevista de los proyectos v3 mandan estas reglas. En lo demás (Fase 2, costos, datos) sigue mandando `docs/reglas-de-negocio.md`. La tabla del final dice qué reglas RN de la entrevista v1 cambian.
- **Estados:** los mismos de `docs/reglas-de-negocio.md`.
  - **Decidida:** la cerró el usuario.
  - **Supuesto:** propuesta que se usa mientras el usuario no la corrija. Todo lo que sale de las simulaciones entra así.
  - **Pendiente:** se decide antes de su rebanada. Mientras siga pendiente, no se implementa.
- **Quién la hace cumplir:**
  - **Código:** una función de `src/dominio/` con su prueba.
  - **Prompt:** el prompt la pide, y uno o más casos de `casos.md` (C-xx) sirven para evaluarla. Ese caso es la eval de la regla (RE-69).
  - **Configuración:** un archivo de `src/config/`, una tarea de `src/ia/tareas.ts` o el plan de rebanadas.
- **Rebanada:** la rebanada V3-x donde se construye. «—» quiere decir que aplica a todas.
- **Dentro del texto,** «Pendiente: …» marca una parte de la regla que falta decidir. El resto de la regla vale como dice su estado.

## Palabras de este documento

| Palabra | Qué es | Nombre propuesto en el código (Supuesto) |
| --- | --- | --- |
| Frase de la fase | La oración con huecos que el dueño debe poder decir y reconocer como cierta al final de la fase | `fraseFase` (en `GuionFase`) |
| Agenda | Los objetivos de información de una fase, en orden | `agenda` (en `GuionFase`) |
| Objetivo | Una cosa que la fase necesita entender, con su contrato | `ObjetivoAgenda` |
| Contrato | Qué es una respuesta suficiente, el ancla, el rescate, el «no sé» probable y su ayuda | campos de `ObjetivoAgenda` |
| Movimiento | Lo que hace el entrevistador después de una respuesta | `Movimiento` |
| «Queda» | La línea con lo confirmado o deducido, que el dueño puede negar | `queda` |
| «Retoma» | La línea con las palabras del dueño de las que parte la pregunta | `retoma` |
| Devolución | El cierre de la fase en 4 partes. Se guarda en el `PropositoRefinado` de la fase | `PropositoRefinado` |
| Nota de trabajo | Las devoluciones confirmadas de las fases anteriores, que recibe la fase siguiente | `notaTrabajo` |
| Punto de guardado | La copia de un proyecto de prueba hasta un turno elegido, sin IA | `puntoGuardado` |

Pendiente: sumar estos nombres al glosario de CLAUDE.md. Se hace en el paso 7 de la V3-0, que es el que toca CLAUDE.md.

## A. Versión y contrato con la Fase 2

### RE-01 · Cada proyecto dice su versión de entrevista

- **Regla:** `Proyecto` tiene el campo `versionEntrevista` (enum `VersionEntrevista`: `V1`, `V3`), que se fija al crear el proyecto y no cambia después. La pantalla de proyectos muestra una etiqueta con la versión, y la de creación trae un selector. El selector trae marcada la V1 hasta que cierre la V3-4, y la V3 desde entonces (decidido por el usuario).
- **Porqué:** las dos entrevistas conviven hasta el retiro de la v1, y un proyecto real no puede cambiar de reglas a mitad de camino.
- **Quién la hace cumplir:** Código (prueba: un proyecto sin versión no se crea, y la versión no se puede editar).
- **Estado:** Supuesto
- **Rebanada:** V3-1

### RE-02 · Un solo resolver decide qué usa cada versión

- **Regla:** una función, `recursosDeVersion(version)`, devuelve el catálogo, los guiones y los prompts de la versión. Ningún otro archivo pregunta por la versión: no hay `if (version === "V3")` repartidos por el código.
- **Porqué:** si la decisión se reparte, retirar la v1 obliga a buscar por todo el código, y es fácil que un proyecto v3 termine usando una pieza de la v1.
- **Quién la hace cumplir:** Código (prueba: cada versión devuelve sus propios recursos, y un `grep` en la prueba de arquitectura no encuentra comparaciones con la versión fuera del resolver).
- **Estado:** Supuesto
- **Rebanada:** V3-1

### RE-03 · Las 11 claves que el código lee por nombre no cambian

- **Regla:** el catálogo v3 incluye estas 11 claves con el mismo nombre, tipo y opciones que el catálogo v1 (`src/config/catalogo.ts`). Su descripción puede cambiar para ajustarse a la pregunta v3.

  | Clave | Tipo | Opciones o unidad | Dónde la lee el código |
  | --- | --- | --- | --- |
  | `situacion.tieneClientes` | opcion | `AUN_NO`, `POCOS_IRREGULARES`, `ESTABLES`, `PRODUCTO_NUEVO` | `src/dominio/plan.ts` (parámetros del plan) y las condiciones del catálogo |
  | `situacion.productos` | lista | — | `src/dominio/piezas.ts` (paquete del redactor) |
  | `situacion.productoEstrella` | texto | — | `src/dominio/piezas.ts` |
  | `situacion.observaciones` | lista | — | `src/dominio/entrevista.ts` (se acumulan) |
  | `objetivos.plazoPlan` | cantidad | meses | `src/dominio/plan.ts` (semanas del plan) |
  | `estrategia.propuestaValor` | texto | — | `src/dominio/piezas.ts` |
  | `estrategia.tonoMarca` | texto | — | `src/dominio/piezas.ts` |
  | `estrategia.tratoMarca` | opcion | `TU`, `USTED` | `src/dominio/piezas.ts` y `src/servicios/piezas.ts` |
  | `estrategia.queEvitar` | texto | — | `src/dominio/piezas.ts` |
  | `accion.fechaInicio` | texto | — | `src/dominio/excel.ts` y `src/servicios/plan.ts` |
  | `accion.frecuencia` | cantidad | publicaciones por semana | `src/dominio/plan.ts` (piezas por semana) |

- **Porqué:** la Fase 2 ya construida lee estas claves por nombre. Si cambian, un proyecto v3 rompe el plan, el calendario o las piezas.
- **Quién la hace cumplir:** Código (prueba: compara las 11 claves del catálogo v3 con las del v1 en nombre, tipo y opciones).
- **Estado:** Supuesto
- **Rebanada:** V3-1

### RE-04 · El catálogo y la agenda v3 viven en `src/config/`

- **Regla:** el catálogo, la frase de cada fase, las preguntas de botón, la agenda con sus contratos y los topes se transcriben de `docs/v3/guiones/` a `src/config/`, en archivos propios de la v3. Si un guion cambia, se transcribe de nuevo y se sube la versión de los prompts afectados.
- **Porqué:** el guion es la fuente; el código lo copia y lo valida con Zod. Así, cambiar una pregunta no exige tocar un prompt.
- **Quién la hace cumplir:** Configuración (`src/config/`, validada con Zod; la prueba revisa que cada clave del catálogo tenga una fase y quién la usa).
- **Estado:** Supuesto
- **Rebanada:** V3-1

### RE-05 · Un proyecto v3 no entra a la Fase 2 hasta que exista la ficha v3

- **Regla:** hasta la V3-7, un proyecto v3 no puede pasar a la Fase 2. Al completar la entrevista, la pantalla lo dice y no ofrece generar la ficha. Desde la V3-7, la ficha v3 recibe los datos vigentes y las devoluciones confirmadas; las 11 claves de RE-03 se siguen leyendo por nombre.
- **Porqué:** decisión del usuario: la v3 se construye limpia y no pasa por la ficha actual, que no conoce sus claves nuevas.
- **Quién la hace cumplir:** Código (prueba: un proyecto v3 con la entrevista completa no puede generar la ficha mientras no exista la ficha v3).
- **Estado:** Decidida
- **Rebanada:** V3-1 (el bloqueo) y V3-7 (la ficha v3)

## B. Qué resuelve cada fase

### RE-06 · Cada fase tiene una frase y termina cuando el dueño la confirma

- **Regla:** cada guion trae la frase de la fase, con huecos (por ejemplo, «En ___ meses quiero ___, y lo sabré cuando ___»). La fase termina cuando el dueño confirma esa frase en la devolución (RE-41), no cuando se llenan los datos del catálogo.
- **Porqué:** las simulaciones mostraron que llenar datos no es entender. Los datos son un subproducto de la frase.
- **Quién la hace cumplir:** Código (prueba: una fase sin devolución confirmada no está cerrada, aunque tenga todas sus claves) y Configuración (la frase vive en el guion).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-07 · Cada fase sigue una agenda de objetivos, no preguntas fijas

- **Regla:** la agenda es la lista ordenada de objetivos de la fase. Cada objetivo tiene un contrato: qué es una respuesta suficiente, el ancla (el caso real del que parte), una pregunta de rescate, el tipo de «no sé» probable y su ayuda. La IA escribe cada pregunta a partir del contrato y de lo dicho. Solo los datos cerrados tienen pregunta fija (RE-64). La pantalla muestra el avance de la fase como objetivos cubiertos («3 de 5»), contando los que quedaron como hipótesis (decidido por el usuario).
- **Porqué:** las preguntas fijas del primer ensayo dieron respuestas copiadas de las opciones. Las preguntas escritas desde un contrato y un caso dieron historias.
- **Quién la hace cumplir:** Configuración (la agenda en `src/config/`) y Prompt (C-02, C-08, C-17).
- **Estado:** Supuesto
- **Rebanada:** V3-1 (agenda) y V3-3 (uso en el turno)

### RE-08 · La IA decide cuándo la agenda está cubierta; el código pone el tope

- **Regla:** la IA propone el movimiento «devolver» cuando cada objetivo de la agenda tiene una respuesta suficiente o quedó como hipótesis (RE-18). El código obliga a devolver si se llega al tope de turnos del guion (RE-11). La fase no se alarga para llenar claves.
- **Porqué:** en la simulación A, Situación cerró con 5 preguntas y sin repreguntas: la frase ya se podía decir.
- **Quién la hace cumplir:** Prompt (C-05, C-11) y Código (prueba: al llegar al tope, el siguiente movimiento es devolver).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-09 · Lo que se puede deducir no se pregunta: se propone

- **Regla:** lo que ya se puede deducir de lo dicho se anota en «Queda» (RE-19), o se propone en la devolución marcado como propuesta del consultor (por ejemplo, los temas de las publicaciones o lo que la marca evita). El dueño lo confirma o lo corrige.
- **Porqué:** proponer cuesta cero preguntas, y el dueño corrige una propuesta concreta con más precisión que la que tiene respondiendo en abstracto.
- **Quién la hace cumplir:** Prompt (C-21, C-26, C-30).
- **Estado:** Supuesto
- **Rebanada:** V3-3 y V3-4

### RE-10 · Lo que es de otra fase se encamina, y las dependencias se anotan

- **Regla:** si el dueño pregunta algo de otra fase, el entrevistador lo encamina en una línea («eso lo definimos en Táctica») y no lo responde. Si una decisión depende de otra fase (la meta depende del precio), se anota en la nota de trabajo como pendiente para esa fase, y esa fase la retoma.
- **Porqué:** responder fuera de lugar adelanta ideas que influyen en las respuestas. Anotar la dependencia evita forzar una decisión que todavía no se puede tomar.
- **Quién la hace cumplir:** Prompt (C-09, C-10, C-14, C-20, C-26).
- **Estado:** Supuesto
- **Rebanada:** V3-3

## C. Cómo se pregunta

### RE-11 · El número de preguntas no es la medida; el tope es una red de seguridad

- **Regla:** cada guion tiene un tope de turnos por fase. Llegar al tope no es la meta: es el freno si la IA no logra cubrir la agenda. Los topes, sin contar las preguntas de botón, son: Situación 10, Objetivos 6, Estrategia 10, Táctica 10, Acción 10 y Control 8 (decidido por el usuario).
- **Porqué:** más preguntas no dan más profundidad. La calidad sale de anclar en casos reales y de ayudar en el momento justo.
- **Quién la hace cumplir:** Código (prueba: el turno que llega al tope obliga a devolver) y Configuración (el tope en el guion).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-12 · La pregunta ataca la duda que más importa

- **Regla:** el entrevistador lleva un modelo del negocio: qué entendió, de qué está menos seguro y qué cambiaría el plan. La pregunta siguiente ataca esa duda, dentro del objetivo en curso. El modelo se ve en el panel del consultor (RE-44).
- **Porqué:** sin ese modelo, el entrevistador recorre una lista; con él, cada pregunta reduce la incertidumbre que más pesa.
- **Quién la hace cumplir:** Prompt (C-05, C-06).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-13 · La comprensión se muestra con inferencias que el dueño puede negar

- **Regla:** la pregunta muestra un razonamiento que solo tiene quien entendió («Por lo que contó, Sandra no volvió a escribir después del precio»). La inferencia siempre se plantea como algo que el dueño puede negar, nunca como un hecho.
- **Porqué:** repetir lo dicho no demuestra nada. Una inferencia negable invita a corregir, y la corrección trae información nueva.
- **Quién la hace cumplir:** Prompt (C-04, C-20, C-30).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-14 · Cada pregunta va anclada en un caso real

- **Regla:** la pregunta parte de algo que pasó de verdad: la última empresa que llamó, el clóset de la prima, el mensaje a Sandra. Sin clientes, se usa el único caso real que el dueño tenga. No se pregunta por «sus clientes» en abstracto.
- **Porqué:** en abstracto, el dueño responde «a todo el mundo le sirve». Con un caso, cuenta lo que pasa.
- **Quién la hace cumplir:** Prompt (C-02, C-08, C-11, C-22, C-24).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-15 · Máximo dos partes por pregunta, de la misma historia

- **Regla:** una pregunta pide como máximo dos cosas, y las dos son de la misma historia (qué pasaba y qué costaba). Nunca tres.
- **Porqué:** las preguntas de tres partes perdieron datos 4 veces en el primer ensayo.
- **Quién la hace cumplir:** Prompt (C-02, C-08).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-16 · Las opciones solo aparecen después de un intento abierto, y con las palabras del dueño

- **Regla:** fuera de los datos cerrados (RE-64), la IA solo ofrece botones después de que el dueño respondió abierto al mismo objetivo, y los botones usan sus frases, no frases del sistema. Siempre queda una caja de texto.
- **Porqué:** si las opciones van antes, el dueño elige la que suena bien en vez de contar lo que pasa: con «Coherencia», «Ahorro de tiempo» y «Precio justo», la respuesta fue «las 3 anteriores».
- **Quién la hace cumplir:** Prompt (C-18) y Código (prueba: el turno no acepta botones dinámicos si el objetivo en curso no tiene todavía una respuesta abierta).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-17 · Se pide evidencia, no opiniones; y primero los hechos, después las decisiones

- **Regla:**
  - Cuando se puede, la pregunta pide una prueba (un mensaje real, una fecha que pasó, las horas de una semana) en vez de una opinión («¿cómo quiere sonar?»).
  - Dentro de una fase, la agenda pone los hechos antes que las decisiones: primero las horas reales, después los días y al final la frecuencia.
- **Porqué:** el mensaje a Sandra dio el trato, el tono, el sello en práctica y dos tensiones; «¿cómo quiere sonar?» da un adjetivo. Con los hechos primero, el «no sé» casi no aparece: en Acción no hubo ninguno.
- **Quién la hace cumplir:** Prompt (C-19, C-22, C-28, C-30) y Configuración (el orden de la agenda).
- **Estado:** Supuesto
- **Rebanada:** V3-3

## D. Movimientos

### RE-18 · La IA califica la respuesta y propone el movimiento; el código pone los límites

- **Regla:** después de cada respuesta, la IA la califica y propone uno de estos movimientos:

  | La respuesta… | Movimiento |
  | --- | --- |
  | Es concreta y suficiente | **Avanzar**, enlazando con lo dicho |
  | No se entiende o es ambigua | **Aclarar:** dice qué no entendió y ofrece las lecturas posibles |
  | Es vaga o trae varias cosas | **Profundizar:** el último caso, lo que cuesta el problema, o elegir entre sus propias frases |
  | El dueño no sabe | **Ayudar,** a través del consultor (RE-43) |
  | Sigue sin saber después de la ayuda | **Dejar como hipótesis** y seguir |
  | Pregunta algo de otra fase | **Encaminar** (RE-10) |
  | La agenda está cubierta | **Devolver** (RE-08) |
  | Recibió ayuda para un criterio | **Completar la frase** con sus palabras (RE-20) |

  «Queda» no es un movimiento aparte: acompaña a cualquiera de ellos (RE-19).

  El código aplica los límites:
  - máximo 2 ayudas por objetivo; con la tercera, el objetivo pasa a hipótesis y se sigue con el siguiente;
  - una hipótesis no se vuelve a preguntar en la fase;
  - al llegar al tope de turnos, el movimiento es devolver (RE-11).
- **Porqué:** una IA sola profundiza poco o de más. Que la IA califique y el código ponga los límites junta el criterio con la seguridad.
- **Quién la hace cumplir:** Prompt (C-01, C-02, C-05, C-10, C-18) y Código (prueba: la tercera ayuda en el mismo objetivo se convierte en hipótesis; una hipótesis no vuelve a la lista de objetivos abiertos).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-19 · «Queda» anota lo confirmado y lo deducido, para que el dueño lo niegue

- **Regla:** cuando hay algo confirmado o deducible, la pregunta siguiente empieza con una línea «Queda: …». Lo deducido se marca como negable («Las aprueba usted misma (si alguien más las revisa, dígalo)»). Cada elemento de «Queda» se muestra como un chip que el dueño puede corregir (RE-63). Si no hay nada que confirmar, no hay línea «Queda».
- **Porqué:** anotar lo deducido costó cero preguntas, y la dueña corrigió sola una inferencia imprecisa.
- **Quién la hace cumplir:** Prompt (C-28, C-30, C-31) y Código (prueba: cada chip guarda su clave y si es dicho o deducido).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-20 · Después de una ayuda de criterio, el dueño completa la frase con sus palabras

- **Regla:** cuando el consultor dio un criterio, la pregunta siguiente le pide al dueño completar la parte de la frase de la fase que ese criterio resuelve («Al principio miro ___, y empiezo a fijarme en quién me escribe cuando ___»). Se guarda lo que él diga, no el criterio.
- **Porqué:** así la decisión queda en sus palabras («100 seguidores o un mes, lo que llegue primero») y no es la del consultor.
- **Quién la hace cumplir:** Prompt (C-38).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-21 · Lo que queda como hipótesis va a «Por confirmar»

- **Regla:** un objetivo que sigue sin respuesta después de las ayudas queda como hipótesis: no se insiste, y la devolución lo lista en «Por confirmar». Se guarda como en la v1: `DESCONOCIDO` si es un hecho y `SUPUESTO` sin valor si es una decisión (decidido por el usuario).
- **Porqué:** insistir desgasta al dueño y no mejora la respuesta. La hipótesis se revisa con calma después.
- **Quién la hace cumplir:** Código (prueba: un objetivo en hipótesis aparece en la lista de «Por confirmar» que recibe la devolución). Sin caso: ninguna ayuda falló en las simulaciones (sección 12 de aprendizajes).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-22 · El extractor se queda con lo que el dueño decidió al final

- **Regla:** el dueño habla y dicta, así que la respuesta trae muletillas y autocorrecciones («no, más bien…»). El extractor guarda lo que el dueño decidió al final y conserva la cita sin limpiarla. Una cifra con duda intermedia queda con su valor final.
- **Porqué:** limpiar la cita hace que deje de ser del dueño. Quedarse con la primera cifra guarda lo que él mismo corrigió.
- **Quién la hace cumplir:** Prompt (C-13, C-27, C-30).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-23 · Lo que se conserva de la extracción v1

- **Regla:** de RN-22 se conserva todo lo de la extracción:
  - el extractor usa solo claves del catálogo;
  - la cita es literal y el código la valida (`citaValida`);
  - si una clave se repite, manda el último valor;
  - las observaciones se acumulan;
  - cada dato se guarda en la fase de su clave, aunque se diga en otra fase.

  Cambia una sola cosa: en la v1 el extractor recibía las claves que pedía la pregunta; en la v3 recibe las claves del objetivo en curso. Sigue extrayendo solo lo que el dueño dijo.
- **Porqué:** esa parte funcionó en la v1 y la Fase 2 depende de ella.
- **Quién la hace cumplir:** Código (las pruebas de `src/dominio/entrevista.ts` siguen valiendo para la v3).
- **Estado:** Supuesto
- **Rebanada:** V3-3

## E. Tipos de «no sé»

### RE-24 · Hay tres tipos de «no sé», y cada uno pide una ayuda distinta

- **Regla:** la IA clasifica cada «no sé» en uno de tres tipos y propone la ayuda que le corresponde:

  | Tipo | Ejemplo | Ayuda |
  | --- | --- | --- |
  | **No sabe decirlo** | El sello del negocio | Un **marco**: «Si su prima la recomendara, ¿qué frase diría de usted?» |
  | **Nunca lo ha observado** | Dónde la revisaría un cliente antes de contratarla | Un **método**: «¿Cómo verificaría usted a un desconocido antes de dejarlo entrar a su casa?» |
  | **Es una decisión pendiente** | La meta, el precio, la red principal | Un **criterio, no un número**: «Si 1 de cada 3 contrata, con 5 al mes serían 1 o 2 clientes» |

- **Porqué:** marcar todo «no sé» como desconocido pierde la respuesta. En los negocios sin clientes, casi todos los «no sé» son decisiones pendientes o cosas nunca observadas, no falta de memoria.
- **Quién la hace cumplir:** Prompt (C-10, C-14, C-17, C-36, C-37).
- **Estado:** Supuesto
- **Rebanada:** V3-3 (clasificación) y V3-5 (la ayuda en el panel)

### RE-25 · No hay botón «No sé»

- **Regla:** la pantalla no tiene botón «No sé». El dueño escribe o dicta lo que pasa, y la IA clasifica el «no sé» según RE-24.
- **Porqué:** el botón guardaba un `DESCONOCIDO` sin saber de qué tipo era, y la ayuda depende del tipo.
- **Quién la hace cumplir:** Código (prueba: la pregunta v3 no ofrece «No sé»; el servicio de la v3 no tiene el atajo de `datosPorNoSe`).
- **Estado:** Supuesto
- **Rebanada:** V3-2

### RE-26 · Una duda dentro de una respuesta no es un «no sé»

- **Regla:** si el dueño duda pero termina decidiendo («todo me urge… no, más bien primero que me conozcan»), o duda de algo que el orden de la agenda va a resolver («no sé si es poquito»), no se trata como «no sé». Se guarda lo decidido.
- **Porqué:** tratarlo como «no sé» dispara una ayuda que el dueño no necesita y alarga la fase.
- **Quién la hace cumplir:** Prompt (C-13, C-28).
- **Estado:** Supuesto
- **Rebanada:** V3-3

## F. Formato de la pregunta y tono

### RE-27 · Una pregunta tiene hasta cuatro partes, cada una con su función

- **Regla:** la pantalla del dueño muestra, en este orden:
  1. **Queda:** solo cuando hay algo que confirmar (RE-19).
  2. **Retoma:** una línea con las palabras del dueño, solo cuando la pregunta depende de algo dicho. No va en todas las preguntas.
  3. **La entrada, que nombra la fuente de la suposición:** «Por lo que contó…», si sale de lo que dijo el dueño; «En negocios como el suyo…», si sale de la tabla de sectores. Nunca usa la palabra «hipótesis».
  4. **La pregunta:** directa y con bordes (un caso, una razón, un número aproximado).

  El esquema de salida del turno trae cada parte en un campo separado.
- **Porqué:** la comprensión se nota por estructura. Si «Retoma» va en todas las preguntas, se vuelve un tic.
- **Quién la hace cumplir:** Prompt (C-04, C-14, C-16, C-17) y Código (prueba: el esquema rechaza una pregunta vacía y una «Queda» sin elementos).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-28 · Largo y lenguaje de la pregunta

- **Regla:** la pregunta (la parte 4 de RE-27) tiene como máximo 35 palabras, en lenguaje llano y sin la jerga de `src/config/guiones/jerga.ts`. «Queda» y «Retoma» no cuentan para el largo. Si la pregunta se pasa o usa jerga, el código guarda un aviso para el consultor y no bloquea el turno.
- **Porqué:** el dueño lee la pregunta en voz alta o la oye del consultor. Las preguntas buenas de las simulaciones caben en ese largo.
- **Quién la hace cumplir:** Código (prueba: `revisarPregunta` avisa por más de 35 palabras y por jerga).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-29 · La herramienta no imita a una persona

- **Regla:** sin giros de charla: nada de «me llama la atención», «me imagino», interjecciones ni halagos. La respuesta a una pregunta del dueño («¿sí me hago entender?») cabe en una línea que retoma lo que dijo. Lo humano en la sala lo pone el consultor. El código avisa si aparece una frase de la lista de giros prohibidos, que vive en `src/config/`.
- **Porqué:** esos giros suenan a guion y no aportan comprensión. Fueron los errores más repetidos de la simulación A.
- **Quién la hace cumplir:** Prompt (C-02, C-03, C-07, C-08) y Código (prueba: el aviso por giros prohibidos).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-30 · El tono del entrevistador no es la voz de la marca

- **Regla:** la voz de la marca sale de evidencia (un mensaje real a un cliente), nunca del estilo de las respuestas del dueño a la entrevista.
- **Porqué:** la forma de la pantalla influye en cómo responde el dueño, así que sus respuestas no muestran cómo le habla a un cliente.
- **Quién la hace cumplir:** Prompt (C-19, C-21).
- **Estado:** Supuesto
- **Rebanada:** V3-3

## G. Devolución

### RE-31 · La devolución tiene cuatro partes

- **Regla:** cada fase cierra con una devolución, escrita como documento (no como discurso), que el consultor lee con el dueño:
  1. **Lo que entendí:** la frase de la fase, completa, en primera persona del dueño y con sus datos.
  2. **Lo que más pesa:** algo que el dueño no había dicho junto («el cliente no compra electricidad, compra no parar la producción»).
  3. **Observaciones del consultor:** las tensiones y las propuestas, marcadas como del consultor y no como datos del dueño.
  4. **Por confirmar:** lo que quedó como hipótesis, lo que no se preguntó y las tareas previas.
- **Porqué:** lo que más aclara un negocio es mostrar dónde no cuadra. La frase en primera persona es la que el dueño puede decir y reconocer como cierta.
- **Quién la hace cumplir:** Prompt (C-06, C-12, C-32, C-39) y Código (prueba: el esquema de la devolución exige las cuatro partes).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-32 · La frase conserva los matices que el dueño ya confirmó

- **Regla:** lo que el dueño confirmó o corrigió en un «Queda» llega a la frase con su matiz y su condición («Apruebo yo; a veces se las muestro antes a mi hermana»; «el domingo, solo si trabajo el sábado»; «videos cortos de pronto»).
- **Porqué:** si el matiz se pierde, el dueño tiene que volver a decirlo, y deja de confiar en la frase.
- **Quién la hace cumplir:** Prompt (C-26, C-32).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-33 · Un dato ya dicho se retoma con sus condiciones

- **Regla:** cada vez que se retoma un dato ya dicho, en esta fase o en otra, va completo, con sus condiciones. Vale para la pregunta, «Retoma», «Queda» y las observaciones de la devolución: «1 o 2 clientas al principio y 4 más adelante», no «4»; «el sábado, o el domingo si trabajó el sábado», no «el domingo».
- **Porqué:** usar el 4 como si fuera la meta de enero dio una observación falsa. Retomar el domingo sin su condición hizo que la dueña tuviera que corregirlo.
- **Quién la hace cumplir:** Prompt (C-15, C-33, C-37, C-38).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-34 · Lo que va entre comillas es literal

- **Regla:** en la devolución, todo lo que va entre comillas como dicho por el dueño es una cita literal de sus respuestas. Una tensión basada en una cita usa la cita completa. El código revisa cada texto entre comillas contra todas las respuestas del dueño en el proyecto (una observación puede citar otra fase) y avisa al consultor si no aparece.
- **Porqué:** «no se vive» no lo dijo ella; ella dijo «si me pregunta si con eso vivo, no, eso no». Una cita inexacta pone en boca del dueño algo que no dijo.
- **Quién la hace cumplir:** Prompt (C-15, C-21, C-26) y Código (prueba: una cita que no aparece en las respuestas genera un aviso).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-35 · Las sugerencias parten de datos ciertos y de la fecha de hoy

- **Regla:** antes de proponer algo concreto (un segundo trabajo para fotos, una fecha), la devolución lo revisa contra la fecha de la sesión y contra lo ya dicho. El prompt recibe la fecha de hoy.
- **Porqué:** «el clóset de su mamá» falló porque ella ya había ordenado antes de las novenas. Aun así, una sugerencia concreta hace que el dueño responda con lo verdadero: salió la tía, que no había aparecido en cuatro fases.
- **Quién la hace cumplir:** Prompt (C-34).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-36 · Lenguaje llano; lo que es de las piezas va a la Fase 2

- **Regla:** la devolución nombra la cosa concreta («el texto que va debajo de la foto»), no la palabra técnica («la invitación»). Si el dueño pregunta cómo se hace algo que es de las piezas, se encamina a la Fase 2.
- **Porqué:** «cambiar la invitación» no se entendió.
- **Quién la hace cumplir:** Prompt (C-41) y Código (el aviso de jerga de RE-28 también revisa la devolución).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-37 · Las ideas van solo en la devolución

- **Regla:** las observaciones, las tensiones y los consejos no aparecen a mitad de la fase, ni en la pregunta ni en «Queda». Se anotan en el panel (RE-44) y salen en la devolución.
- **Porqué:** una idea a mitad de la fase influye en las respuestas siguientes (The Mom Test).
- **Quién la hace cumplir:** Prompt (C-03, C-04, C-05, C-19).
- **Estado:** Supuesto
- **Rebanada:** V3-3 y V3-4

### RE-38 · Acción produce tareas previas al inicio

- **Regla:** las tareas que deben estar hechas antes del inicio (pedir permiso para usar unas fotos, armar el enlace, hacer otro trabajo para tener material) se guardan en `accion.tareasPrevias` en cuanto aparecen, en cualquier fase. Cada devolución las lista en «Por confirmar», con su fecha límite cuando la hay.
- **Porqué:** sin esas tareas, el plan no arranca el día previsto. En la simulación, tres de ellas aparecieron en Acción y una en Control.
- **Quién la hace cumplir:** Prompt (C-28, C-35, C-41).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-39 · Una referencia externa se muestra con su fuente y como criterio

- **Regla:** si la devolución usa un dato externo, dice su fuente y su límite (país, tipo de negocio, qué mide) y lo marca como criterio, no como dato del negocio.
- **Porqué:** un número de EE. UU. no es la meta del dueño. Mostrado como criterio, le ayudó a decidir la suya.
- **Quién la hace cumplir:** Prompt (C-15).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-40 · Opus escribe la devolución

- **Regla:** la devolución la escribe Opus, con su propia tarea en `src/ia/tareas.ts` (`fase.devolucion`).
- **Porqué:** decisión del usuario: la devolución es la parte que más pesa en la calidad de la entrevista.
- **Quién la hace cumplir:** Configuración (`src/ia/tareas.ts`).
- **Estado:** Decidida
- **Rebanada:** V3-4

### RE-41 · La fase se cierra cuando el dueño confirma la devolución

- **Regla:** la devolución usa el flujo del propósito refinado (RN-17 y RN-18):
  - se guarda como `PropositoRefinado` de la fase, en `BORRADOR`, y llega en streaming;
  - la pantalla ofrece «Confirmar» y «Corregir». «Corregir» abre la caja de respuesta: el dueño dice qué cambia, y Opus reescribe la devolución con esa corrección;
  - solo «Confirmar» la deja en `CONFIRMADO` y habilita «Continuar con <siguiente fase>» (RN-25);
  - el consultor puede seguir editándola después, como en la v1.

  La devolución tiene como máximo 300 palabras (decidido por el usuario). Si se pasa, el código guarda un aviso para el consultor, como en RE-28.
- **Porqué:** el flujo ya existe y funciona. Lo nuevo es que la confirmación del dueño, y no la cobertura de claves, es lo que cierra la fase.
- **Quién la hace cumplir:** Código (prueba: una fase cierra solo con su `PropositoRefinado` confirmado; «Corregir» genera un borrador nuevo).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-42 · Lo que el dueño dice ante la devolución también se extrae

- **Regla:** la respuesta del dueño a la devolución (sus correcciones y los datos nuevos que traiga) pasa por el extractor como cualquier respuesta. Lo que corrigió abre la fase siguiente, en su primer «Queda».
- **Porqué:** al corregir la devolución aparecieron datos que nadie había preguntado: la tía como interesada, la hermana de vacaciones hasta febrero.
- **Quién la hace cumplir:** Prompt (C-34, C-35, C-36) y Código (prueba: la respuesta a la devolución genera una extracción).
- **Estado:** Supuesto
- **Rebanada:** V3-4

## H. Roles

### RE-43 · Cuando el dueño se traba, la ayuda va al consultor

- **Regla:** la IA conduce mientras la conversación fluye. Si el movimiento es «ayudar», la ayuda aparece en el panel del consultor y no en la pantalla del dueño. El consultor la dice con su voz, o la adapta. Lo que se muestra al dueño como idea del consultor se marca así, no como idea del sistema.
  El panel, cerrado por defecto según RN-06, se abre solo cuando el movimiento es «ayudar» (decidido por el usuario).
- **Porqué:** la IA respalda al consultor, no lo reemplaza. En la sala, una ayuda dicha por una persona funciona mejor que un texto en pantalla.
- **Quién la hace cumplir:** Código (prueba: un turno con movimiento «ayudar» no publica una pregunta nueva al dueño) y Prompt (C-10, C-36).
- **Estado:** Supuesto
- **Rebanada:** V3-5

### RE-44 · El panel muestra el razonamiento, y la ayuda cabe en segundos

- **Regla:** el panel del consultor muestra:
  - **arriba, cuando hay que ayudar:** qué falta, para qué sirve y una ayuda sugerida, del tipo que pide el «no sé» (RE-24);
  - **debajo:** cómo calificó la IA la respuesta, el movimiento elegido, la nota de trabajo y las tensiones. Las tensiones van primero al consultor, y él decide si las plantea.

  El panel propone por sí mismo:
  - en las decisiones de precio, el argumento de valor, conectado con los costos del problema que salieron en Situación, y un extra en vez de un descuento;
  - en Control, lo que se mide según la etapa del negocio (RE-56).
- **Porqué:** en una sesión en vivo, el consultor tiene segundos para ayudar. La mejor ayuda de precio la dio el consultor, y el panel debe poder proponerla sin él.
- **Quién la hace cumplir:** Prompt (C-19, C-22, C-37) y Código (prueba: el panel recibe los tres campos de la ayuda cuando el movimiento es «ayudar»).
- **Estado:** Supuesto
- **Rebanada:** V3-5

### RE-45 · El botón «ayúdame»

- **Regla:** el consultor tiene un botón «ayúdame» en el panel. Lo toca cuando ve en la cara del dueño que no entendió, aunque el texto parezca suficiente. La IA prepara una ayuda para el objetivo en curso, como si el movimiento fuera «ayudar». «Ayúdame» cuenta para el límite de 2 ayudas por objetivo (RE-18) (decidido por el usuario).
- **Porqué:** la IA solo ve el texto; el consultor ve a la persona.
- **Quién la hace cumplir:** Código (prueba: «ayúdame» produce una ayuda para el objetivo en curso, sin respuesta nueva del dueño).
- **Estado:** Supuesto
- **Rebanada:** V3-5

### RE-46 · Las respuestas quedan con las palabras del dueño

- **Regla:** la respuesta se dicta, para que llegue tal como la dijo el dueño. El consultor no la resume al escribirla. Se usa el dictado del sistema operativo, sin código de dictado en la app: la caja lo recibe como cualquier texto, y la pantalla recuerda el atajo (decidido por el usuario: el dictado del navegador puede mandar el audio de un cliente a un servicio externo).
- **Porqué:** si el consultor escribe un resumen, la cita deja de ser del dueño y la voz de la marca se pierde.
- **Quién la hace cumplir:** Código (el recordatorio del atajo en la caja de respuesta; la prueba de 30 segundos de la rebanada comprueba que el texto dictado llega a la caja).
- **Estado:** Supuesto
- **Rebanada:** V3-2

### RE-47 · Se registra el movimiento y si la respuesta llegó con ayuda

- **Regla:** cada turno guarda el movimiento elegido, el objetivo en curso y si la respuesta del dueño llegó después de una ayuda. Registrar quién habló (dueño, consultor o IA) queda para una rebanada futura, fuera de la v3.
- **Porqué:** así un análisis futuro no confunde lo que dijo el dueño con lo que sugirió el consultor.
- **Quién la hace cumplir:** Código (prueba: un mensaje del dueño después de una ayuda queda marcado `conAyuda`).
- **Estado:** Supuesto
- **Rebanada:** V3-3 (movimiento) y V3-5 (ayuda)

## I. Conexión entre fases

### RE-48 · Las devoluciones confirmadas forman la nota de trabajo

- **Regla:** el turno de cada fase recibe la nota de trabajo: las devoluciones confirmadas de las fases anteriores, más los pendientes anotados para esta fase (RE-10). Va en la parte estable del prompt, para aprovechar el caché. La pregunta de apertura de una fase parte de esa nota, no desde cero.
- **Porqué:** Estrategia empezó desde la prima, y no desde cero, porque la nota de Situación la tenía.
- **Quién la hace cumplir:** Prompt (C-16, C-36) y Código (prueba: la nota de trabajo de una fase trae solo devoluciones confirmadas de fases anteriores).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-49 · Las pistas sirven para entender, no se ponen en la pregunta

- **Regla:** lo que la IA deduce como pista (por ejemplo, «esto sí, esto no» como posible sello) queda en la nota de trabajo y en el panel, y no se escribe en la pregunta. La pista sí puede ir en la devolución de la fase en que aparece, marcada como observación del consultor, y la fase siguiente la confirma (decidido por el usuario); así la traía C-12.
- **Porqué:** sin la pista, la dueña llegó a algo mejor que no estaba en ella: «no me hizo sentir juzgada».
- **Quién la hace cumplir:** Prompt (C-11, C-17).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-50 · La fase empieza con lo que se corrigió en la anterior

- **Regla:** si el dueño corrigió la devolución anterior o trajo datos nuevos al confirmarla, la primera pregunta de la fase siguiente empieza con un «Queda» que los trae.
- **Porqué:** muestra que la corrección quedó y la conecta con la fase que sigue.
- **Quién la hace cumplir:** Prompt (C-36).
- **Estado:** Supuesto
- **Rebanada:** V3-3

## J. Referencias y fechas

### RE-51 · No hay búsqueda en vivo

- **Regla:** ninguna tarea de la entrevista busca en internet durante la sesión. Las referencias externas son criterios curados por sector, con su fuente, en `docs/v3/sectores.md` (RE-52).
- **Porqué:** decisión del usuario.
- **Quién la hace cumplir:** Configuración (ninguna tarea de `src/ia/tareas.ts` declara la herramienta de búsqueda).
- **Estado:** Decidida
- **Rebanada:** —

### RE-52 · Los criterios por sector son curados, con su fuente y sus límites

- **Regla:** cada sector de la tabla trae sus criterios (por ejemplo, la conversión en servicios para el hogar) con su fuente, su país y lo que mide. Se usan solo para decisiones con números (metas, precios y frecuencia), como criterio y nunca como meta, y nunca para hechos del negocio. Un negocio de sector «Otro» usa los criterios de su sector parecido, salvo con «Ninguno se parece» (RE-73). Esa elección, hecha al inicio, reemplaza a la búsqueda que hicieron las simulaciones (RE-51).
- **Porqué:** convertido en criterio, el dato de conversión ayudó a decidir la meta. Como meta, habría reemplazado la decisión del dueño.
- **Quién la hace cumplir:** Configuración (`docs/v3/sectores.md`, transcrito a `src/config/`) y Prompt (C-14).
- **Estado:** Supuesto
- **Rebanada:** V3-6

### RE-53 · Si no hay referencia, se dice; y el número del dueño queda como suyo

- **Regla:**
  - si no hay un criterio confiable para la decisión, la IA lo dice y no inventa un número;
  - si el dueño da un número propio (100 seguidores), queda marcado como suyo, con una fecha de revisión, y no se valida con un número inventado.
- **Porqué:** no hay precios publicados de organizadoras en Bogotá. Un número inventado se vuelve dato del plan sin que nadie lo haya decidido.
- **Quién la hace cumplir:** Prompt (C-22, C-38, C-39).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-54 · Las fechas se revisan contra los festivos de Colombia

- **Regla:** cuando el dueño da una fecha con día de la semana, o una fecha que cae en festivo, una función de dominio (`revisarFecha`) la revisa contra el calendario y los festivos de Colombia, incluidos los que se pasan al lunes. Si hay un choque, «Queda» muestra la fecha corregida con su motivo, y el dueño confirma. La IA no calcula fechas.
- **Porqué:** la dueña dijo «el lunes 12 de enero». El 12 de enero de 2027 es martes, y el lunes 11 es festivo de Reyes.
- **Quién la hace cumplir:** Código (prueba: «lunes 12 de enero de 2027» devuelve martes 12 y avisa que el lunes 11 es festivo de Reyes; las pruebas cubren los festivos móviles de un año) y Prompt (C-27, C-28).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-55 · La tarjeta del sector y la recomendación de redes

- **Regla:**
  - En Táctica se muestra la tarjeta del sector del negocio (o del sector parecido, si eligió «Otro», y lo dice). La tarjeta nombra el sector con su nombre corto en pantalla, como «Negocios del hogar» (decidido por el usuario; los nombres están en `docs/v3/sectores.md`).
  - La recomendación dice red principal y red secundaria, con la función de cada una (descubrir, confiar, decidir, recomendar o difundir entre conocidos) y de dónde sale cada punto («Según su sector», «Según su caso»).
  - Con «Las dos», hay una recomendación por tipo de cliente: un bloque para personas y otro para empresas, cada uno con su red principal y su secundaria (decidido por el usuario). La decisión del dueño se guarda con su condición en `tactica.redPrincipal` y `tactica.redSecundaria` («Instagram para personas; LinkedIn para empresas», RE-33). Pendiente para la V3-8: cómo lee el calendario una red principal por tipo de cliente.
  - Un sector nuevo (RE-73) no tiene tarjeta. Su recomendación, si la hay, sale solo del caso («Según su caso») (Supuesto).
  - La nota de Colombia se muestra como contraste.
  - El ejemplo de publicación se marca como una fórmula entre varias (RN-67): la entrevista no fija la fórmula.
  - Si la IA adapta un dato de la tabla al negocio («visita técnica» por «reunión»), lo marca como criterio del consultor.

  El detalle de la tabla se escribe en `docs/v3/sectores.md`.
- **Porqué:** en la simulación B, Facebook no era la vitrina sino el canal donde la familia la recomienda. La nota de Colombia hizo que la dueña lo reconsiderara.
- **Quién la hace cumplir:** Configuración (la tabla de sectores) y Prompt (C-04, C-23).
- **Estado:** Supuesto
- **Rebanada:** V3-6

### RE-73 · Si ningún sector se parece, el sector nuevo se nombra con las palabras del dueño

- **Regla:**
  - B4 suma el botón «Ninguno se parece» (`NINGUNO`) (decidido por el usuario).
  - Con ese botón, el primer turno de Situación propone el nombre del sector en su primer «Queda», como chip deducido, a partir de lo que el dueño escribió en la caja de «Otro»: «Su sector: organización de espacios (si no es así, dígalo)». Como todo «Queda», el dueño lo niega o lo corrige tocando el chip (RE-19, RE-63); si no lo corrige, queda confirmado (Supuesto).
  - El nombre sale de las palabras del dueño y es el nombre común de su actividad. La IA no inventa una categoría, ni una fila de la tabla con datos inventados (decidido por el usuario).
  - El extractor guarda el nombre en `situacion.sectorNuevo`, con la caja de «Otro» como cita: por eso el nombre usa palabras que el dueño escribió (`citaValida`, RE-23). Si el dueño corrige el chip, manda la corrección (RE-63) (Supuesto).
  - Con «Otro», la caja de B3 es obligatoria para continuar, porque de ahí sale el nombre (Supuesto).
  - Mientras el sector no tenga fila en la tabla:
    - no hay suposición del sector: O4 de Situación se pregunta abierto, anclado en el último cliente;
    - no hay tarjeta: O2 de Táctica se pregunta anclado en dónde le llegan hoy los contactos, y la recomendación, si la hay, sale solo del caso («Según su caso») (Supuesto);
    - no hay criterios: la IA dice que no hay referencia (RE-53).
  - El sector entra a la tabla de `docs/v3/sectores.md` solo con evidencia curada, con su fuente (RE-52).
- **Porqué:** decisión del usuario. Obligar a elegir un sector que no se parece daría una tarjeta y unos criterios que no son del negocio. En C-07, la dueña nombró su actividad con sus palabras («organización de espacios»), aunque eligió un sector parecido.
- **Quién la hace cumplir:** Configuración (el botón en el guion de Situación, B4), Prompt (Pendiente: un caso nuevo de `casos.md` para el chip del sector nuevo, que exige RE-69; ninguna simulación eligió «Ninguno se parece») y Código (prueba: con `NINGUNO`, la tarjeta y la suposición del sector no se arman).
- **Estado:** Supuesto
- **Rebanada:** V3-2 (el botón), V3-3 (el chip del turno) y V3-6 (sin tarjeta)

## K. Control según la etapa del negocio

### RE-56 · Lo que se mide depende de si el negocio ya tiene clientes

- **Regla:** el código elige la variante de la agenda de Control según `situacion.tieneClientes`:
  - **`AUN_NO` y `POCOS_IRREGULARES`:** primero se mide si lo ven y lo siguen, y de dónde llega cada contacto. Los mensajes se miden después de una regla de espera que pone el dueño. La meta de Objetivos empieza a contar después de esa regla, no el día del inicio.
  - **`ESTABLES` y `PRODUCTO_NUEVO`:** se puede medir quién escribe desde el inicio. Esta variante no se probó en simulación (sección 12 de aprendizajes).

  Con pocos clientes todavía hay que construir alcance, y quien lanza algo nuevo ya tiene seguidores y clientes (decidido por el usuario).
- **Porqué:** sin clientes, la pregunta «Hoy, ¿cómo se da cuenta de si le va bien?» solo da «nada». Y sin saber de dónde llega cada persona, no se puede saber si la red principal funcionó.
- **Quién la hace cumplir:** Código (prueba: `AUN_NO` y `POCOS_IRREGULARES` dan la variante sin clientes; `ESTABLES` y `PRODUCTO_NUEVO`, la variante con clientes) y Prompt (C-36, C-37, C-39).
- **Estado:** Supuesto
- **Rebanada:** V3-3 (variante de la agenda) y V3-8 (Control en el plan)

### RE-57 · Las recomendaciones cuentan desde el primer día

- **Regla:** en la variante sin clientes, los contactos que llegan por recomendación se cuentan desde el inicio, aunque los demás mensajes esperen la regla de espera. Las categorías que cree el dueño (por ejemplo, «familia») se guardan como suyas, con su razón.
- **Porqué:** las primeras clientas pueden llegar por recomendación antes de que haya seguidores. Si solo mira seguidores, el dueño puede creer que nada funciona.
- **Quién la hace cumplir:** Prompt (C-40).
- **Estado:** Supuesto
- **Rebanada:** V3-4

### RE-58 · El riesgo de abandonar se nombra

- **Regla:** si el dueño dice que se va a desesperar o a dejar el plan, se guarda en sus palabras y la devolución de Control lo nombra en «Lo que más pesa», con la regla de espera como protección.
- **Porqué:** el riesgo principal de un negocio que empieza no es medir mal, sino abandonar antes de tiempo.
- **Quién la hace cumplir:** Prompt (C-37, C-39).
- **Estado:** Supuesto
- **Rebanada:** V3-4

## L. Fluidez

### RE-59 · Opus conduce el turno

- **Regla:** una sola llamada de Opus por turno califica la respuesta, propone el movimiento y escribe «Queda», «Retoma», la entrada, la pregunta y lo que va al panel. Su tarea en `src/ia/tareas.ts` es `entrevista.turno`.
- **Porqué:** decisión del usuario: la calidad de la pregunta pesa más que el costo del turno.
- **Quién la hace cumplir:** Configuración (`src/ia/tareas.ts`).
- **Estado:** Decidida
- **Rebanada:** V3-3

### RE-60 · El turno usa un esquema de salida fijo y el prompt pone lo estable primero

- **Regla:** el turno responde con un esquema Zod fijo, el mismo en todas las fases. El prompt pone primero lo que no cambia (las reglas, el guion de la fase y la nota de trabajo) y al final lo del turno.
- **Porqué:** con un esquema y un comienzo de prompt estables, el caché funciona y el turno es más rápido y más barato.
- **Quién la hace cumplir:** Código (prueba: el esquema del turno es el mismo para las 6 fases) y Configuración (el prompt en `src/ia/prompts/`).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-61 · Haiku extrae

- **Regla:** la extracción sigue en Haiku (`entrevista.extraer`).
- **Porqué:** decisión del usuario.
- **Quién la hace cumplir:** Configuración (`src/ia/tareas.ts`).
- **Estado:** Decidida
- **Rebanada:** V3-3

### RE-62 · La extracción corre en paralelo con el turno

- **Regla:** el extractor (Haiku) y el turno (Opus) arrancan juntos con la respuesta del dueño. La pregunta siguiente no espera a la extracción. Los chips de «Queda» los escribe el turno, y los datos los guarda el extractor.
- **Porqué:** con Opus, esperar a la extracción alarga cada turno sin mejorar la pregunta.
- **Quién la hace cumplir:** Código (prueba con modelos simulados: el turno se publica aunque la extracción siga en curso).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-63 · Los chips de «Queda» se pueden corregir

- **Regla:** tocar un chip de «Queda» permite corregirlo. Lo que escribe el dueño se guarda como un mensaje suyo, corto y marcado como corrección de chip. De ese mensaje sale el dato nuevo, con una cita que sí aparece en él (`citaValida` sigue valiendo), y reemplaza al anterior (manda el último valor, RE-23). Las respuestas siguen siendo de solo lectura (RN-18): lo que se corrige es el dato, no la respuesta.
- **Porqué:** el dueño corrige una inferencia sin gastar un turno.
- **Quién la hace cumplir:** Código (prueba: corregir un chip crea un dato nuevo y deja el anterior en el historial).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-64 · Botones solo para los datos cerrados

- **Regla:** las preguntas fijas, con botones y una caja de texto opcional, son solo para los datos de opciones cerradas que traen los guiones (si ya tiene clientes, a quién le vende, el sector, el sector parecido, la prioridad, el dinero para promocionar y, si hace falta, el trato de la marca). Un dato cerrado que funciona mejor anclado en un hecho (cada cuánto revisa) se pregunta abierto, y el extractor lo traduce a sus opciones (C-36). Tienen su texto para USTED y para TU y no usan IA. Los botones de confirmación de una suposición del sector son siempre «Así mismo», «Parecido, pero…» y «Es distinto», con caja de texto. Los demás botones son dinámicos (RE-16).
- **Porqué:** un dato cerrado se responde más rápido con un botón, y su texto no necesita IA.
- **Quién la hace cumplir:** Configuración (las preguntas de botón en el guion) y Prompt (C-04, C-13, C-25).
- **Estado:** Supuesto
- **Rebanada:** V3-2

### RE-65 · No hay selector de modelo en la pantalla

- **Regla:** la pantalla de la entrevista no ofrece elegir modelo ni esfuerzo. Cambiar de modelo es cambiar `src/ia/tareas.ts`.
- **Porqué:** decisión del usuario.
- **Quién la hace cumplir:** Configuración (`src/ia/tareas.ts` es el único lugar donde se elige el modelo).
- **Estado:** Decidida
- **Rebanada:** —

## M. Pruebas y forma de construir

### RE-66 · Hay un punto de guardado

- **Regla:** desde un proyecto de prueba, el consultor puede crear una copia hasta el turno que elija (mensajes, datos y devoluciones hasta ese turno), sin llamar a la IA, y seguir la entrevista desde ahí.
- **Porqué:** decisión del usuario: probar un cambio del turno 12 no debe obligar a pagar otra vez los 11 turnos anteriores.
- **Quién la hace cumplir:** Código (prueba: la copia trae exactamente lo anterior al turno elegido y no crea filas en `LlamadaIa`).
- **Estado:** Decidida
- **Rebanada:** V3-1

### RE-67 · Los proyectos de prueba se marcan y tienen tope bajo

- **Regla:** un proyecto puede marcarse como de prueba al crearlo. La marca se ve en la lista y el proyecto tiene un tope de gasto menor que el normal. El punto de guardado (RE-66) solo existe en proyectos de prueba. El tope bajo es de 1 USD (decidido por el usuario).
- **Porqué:** las pruebas con Opus no deben gastar como un proyecto real, ni confundirse con los proyectos de clientes.
- **Quién la hace cumplir:** Código (prueba: un proyecto de prueba usa el tope bajo; uno normal no ofrece punto de guardado).
- **Estado:** Supuesto
- **Rebanada:** V3-1

### RE-68 · El prompt se itera primero sin gastar la llave del proyecto

- **Regla:** antes de conectar un prompt nuevo del turno o de la devolución a la app, se prueba con agentes de Claude Code: uno con solo ese prompt hace de entrevistador, y otro hace de dueño simulado sin ver el diseño. En la app, una pasada completa se hace solo al cerrar una rebanada que cambia los turnos anteriores; lo demás se prueba desde un punto de guardado.
- **Porqué:** iterar el prompt en la app gasta la llave del proyecto en cada intento.
- **Quién la hace cumplir:** Configuración (el plan de cada rebanada V3-3 y V3-4 trae este paso).
- **Estado:** Supuesto
- **Rebanada:** V3-3 y V3-4

### RE-69 · Cada regla de prompt tiene su caso, y ese caso es su eval

- **Regla:** toda regla de este archivo que se cumple por prompt cita al menos un caso de `casos.md`. Las evaluaciones del turno y de la devolución corren esos casos y revisan su «Qué debe pasar». Un caso nuevo se agrega a `casos.md` con el siguiente número.
- **Porqué:** así se sabe qué comprobar cuando cambia un prompt, y ninguna regla de prompt queda sin forma de medirse.
- **Quién la hace cumplir:** Configuración (`casos.md` es el set de evaluación de la V3-3 y la V3-4).
- **Estado:** Supuesto
- **Rebanada:** V3-3

### RE-70 · La pantalla va dentro de cada rebanada

- **Regla:** cada rebanada construye la parte de la pantalla que necesita, a partir del boceto de `docs/v3/pantalla.md`. El pulido visual va al final, en la V3-9.
- **Porqué:** decisión del usuario: cada rebanada se prueba en la pantalla real, no solo en pruebas automáticas.
- **Quién la hace cumplir:** Configuración (el plan de rebanadas).
- **Estado:** Decidida
- **Rebanada:** —

## N. Retiro de la v1

### RE-71 · La v1 se retira cuando la v3 está completa

- **Regla:** en la V3-10:
  - no se pueden crear proyectos v1;
  - se borran los guiones, los prompts y las tareas de la entrevista v1;
  - antes de borrar nada, se corre `npm run respaldo`.

  Un proyecto v1 con la entrevista a medias queda en solo lectura: se ven sus datos, pero la entrevista no sigue (decidido por el usuario).
- **Porqué:** dos entrevistas vivas duplican el mantenimiento, y la v1 ya no es el diseño vigente.
- **Quién la hace cumplir:** Código (prueba: la creación de proyectos rechaza `V1`).
- **Estado:** Supuesto
- **Rebanada:** V3-10

### RE-72 · El catálogo v1 se conserva

- **Regla:** al retirar la v1, `src/config/catalogo.ts` (el catálogo v1) se conserva. Los proyectos v1 existentes siguen mostrando sus datos, su ficha y su Excel.
- **Porqué:** los proyectos v1 son de clientes reales, y sus datos guardados usan esas claves.
- **Quién la hace cumplir:** Código (prueba: un proyecto v1 existente se sigue resolviendo con el catálogo v1 después del retiro).
- **Estado:** Supuesto
- **Rebanada:** V3-10

## Reglas v1 que la v3 cambia

Estas reglas de `docs/reglas-de-negocio.md` siguen valiendo para los proyectos v1. Para los proyectos v3, las reemplaza lo que dice la columna «En la v3».

| RN | Qué decía | Qué pasa en la v3 | En la v3 |
| --- | --- | --- | --- |
| RN-04 | Una sola cosa por pregunta, máximo 25 palabras y sin jerga, con aviso del código | Cambia: hasta dos cosas de la misma historia y 35 palabras, sin contar «Queda» ni «Retoma». Se conserva el aviso de jerga | RE-15, RE-28 |
| RN-06 | Avance «3 de 6 temas» y panel del consultor, cerrado por defecto, con datos, avisos y costos | Cambia: el panel suma la ayuda, el razonamiento y el botón «ayúdame». El avance muestra los objetivos cubiertos, y el panel se abre solo cuando hay que ayudar | RE-07, RE-43, RE-44, RE-45 |
| RN-11 | Cada pregunta trae 3 sugerencias | Reemplazada: no hay sugerencias fijas. Solo botones de datos cerrados, o dinámicos después de un intento abierto | RE-16, RE-64 |
| RN-12 | Botón «No sé», `DESCONOCIDO`, una repregunta y `SUPUESTO` para decisiones | Reemplazada: no hay botón; tres tipos de «no sé» con su ayuda, máximo 2 ayudas y después hipótesis | RE-18, RE-21, RE-24, RE-25 |
| RN-13 | Tocar una sugerencia agrega su texto a la caja; Enter envía y Shift+Enter hace salto de línea; se guarda qué sugerencias se usaron | Cambia: un botón responde y la caja de texto sirve para matizar. Se conservan Enter y Shift+Enter, y se guarda qué botón se usó | RE-47, RE-64 |
| RN-14 | Guion con temas y primera pregunta fija sin IA | Reemplazada: agenda de objetivos con contrato; solo los datos cerrados tienen pregunta fija | RE-07, RE-64 |
| RN-15 | Cinco pasos: extraer con Haiku, después Sonnet escribe la pregunta | Reemplazada: Opus conduce el turno y Haiku extrae en paralelo | RE-59, RE-61, RE-62 |
| RN-16 | Cobertura de claves y cierre por claves o por tope | Reemplazada: la fase cierra cuando el dueño confirma la frase; el tope solo obliga a devolver | RE-06, RE-08, RE-11 |
| RN-17 | Propósito refinado de 150 palabras, en tercera persona, solo con datos de la fase, sin proponer nada, con «Pendiente: …» y con los botones «Redactar de nuevo» y editar | Cambia el contenido y se conserva el flujo (borrador en streaming, confirmación y edición del consultor). La devolución tiene 4 partes, la escribe Opus, lleva la frase en primera persona del dueño, cita datos de otras fases con sus condiciones y propone lo deducible marcado como del consultor. «Corregir» reemplaza a «Redactar de nuevo» | RE-09, RE-31, RE-33, RE-40, RE-41, RE-48 |
| RN-18 | Respuestas de solo lectura; propósito editable | Se conserva. Los chips de «Queda» corrigen datos, no respuestas | RE-63 |
| RN-20 | Primera pregunta: ¿ya tiene clientes?, con 4 valores y `NO_APLICA` por condición | Cambia: la pregunta va con las otras preguntas de botón de Situación. Se conservan los 4 valores y las condiciones | RE-03, RE-64 |
| RN-21 | En Acción y Control solo se preguntan límites reales | Cambia: Acción pregunta además el material, las fechas, los momentos de vida y las tareas previas; Control, el origen de los contactos y la regla de espera | RE-17, RE-38, RE-56 |
| RN-22 | Reglas de la extracción, con la cita literal validada por el código | Cambia en parte: se conserva todo, y se suman la autocorrección del dictado, las claves del objetivo en curso y la corrección de chips, que se guarda como mensaje para que su cita sea válida | RE-22, RE-23, RE-63 |
| RN-05, RN-23, RN-24 y RN-25 | Trato, fallos que no bloquean, retomar donde quedó y avance entre fases | Se conservan sin cambios | — |
| RN-64 | Situación pregunta los problemas y las preocupaciones del cliente | Se conserva: las claves `situacion.problemaClientes` y `situacion.preocupacionesCompra` siguen en el catálogo v3 | — |
