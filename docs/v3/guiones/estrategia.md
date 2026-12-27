# Guion de Estrategia (v3)

*Versión 0.1 · 25 de diciembre de 2026 · Fuente: `docs/v3/ensayos/aprendizajes.md` y `casos.md` (C-16 a C-21) · Reglas: `docs/v3/reglas-entrevista.md`*

Los ejemplos están escritos para el trato USTED. La IA los adapta al trato del proyecto. Las preguntas de botón traen los dos textos porque no usan IA (RE-64).

## 1. Frase de la fase

> «Me enfoco primero en ___ porque ___. Me van a recordar por ___. Lo que más me frena es ___. Mi marca suena ___».

La fase cierra cuando el dueño confirma esta frase en la devolución (RE-06, RE-41). La devolución separa la promesa (por qué lo recuerdan) de la voz (cómo suena) (C-18, C-21).

## 2. Preguntas de botón

La fase no empieza con botones: arranca desde la nota de trabajo (C-16). Los botones de O2 son dinámicos y se arman con las frases del dueño (RE-16).

### B1 · `estrategia.tratoMarca` (solo si O3 no lo dejó claro)

Normalmente el trato se deduce del mensaje real de O3 y se confirma en «Queda» (RE-09, C-19). Esta pregunta aparece solo si el mensaje no lo muestra.

- **USTED:** «Cuando le escribe a un cliente, ¿lo trata de tú o de usted?»
- **TU:** «Cuando le escribes a un cliente, ¿lo tratas de tú o de usted?»
- **Botones:** «De tú» (`TU`) · «De usted» (`USTED`)

## 3. Agenda de objetivos

En este orden. Cada objetivo trae su contrato (RE-07).

### O1 · En quién se enfoca primero, y por qué

- **Claves:** `estrategia.publicoObjetivo`
- **Respuesta suficiente:** un grupo concreto, con su razón en las palabras del dueño. Si dejó otro grupo para después, se guarda con su motivo («nunca lo he hecho»).
- **Ancla:** el caso más claro de Situación, con la entrada «Por lo que contó…» (C-16).
- **Entrada de ejemplo:** «Por lo que contó, su caso más claro es el de su prima: trabaja, llega tarde y compra ropa repetida.» (C-16)
- **Pregunta de ejemplo:** «¿Quiere enfocarse primero en personas como ella, o en otro tipo de cliente? ¿Por qué?» (C-16)
- **Rescate:** «¿Con qué tipo de cliente se siente más segura hoy, y por qué?» (adaptado de C-16)
- **«No sé» probable:** es una decisión pendiente, entre lo que conoce y lo que podría pagar más.
- **Ayuda:** en la simulación no hizo falta: la dueña decidió con su propia razón (C-16). Pendiente: la ayuda si no decide; las simulaciones no la probaron.

### O2 · Por qué lo van a recordar

- **Claves:** `estrategia.propuestaValor`
- **Respuesta suficiente:** una frase elegida por el dueño, con sus palabras, que diga qué gana el cliente. Si sale también cómo le habla, se separa: la promesa va aquí y la voz va a O3 (C-18).
- **Ancla:** la voz de alguien real que ya lo recomendó o que lo recomendaría (C-17). La pista que tenga la IA (por ejemplo, «esto sí, esto no») no se pone en la pregunta (RE-49).
- **Pregunta de ejemplo:** «Si su prima la recomendara a una amiga suya, ¿qué frase diría de usted?» (C-17)
- **Rescate:** «Dijo tres cosas que su prima diría de usted. Si la gente solo pudiera recordar una, ¿cuál quiere que sea?» (C-18), con sus tres frases como botones.
- **«No sé» probable:** no sabe decirlo: preguntado en abstracto («¿qué la hace diferente?»), no tiene respuesta.
- **Ayuda:** un marco, que ya va en la pregunta de ejemplo. Si pregunta si puede quedarse con dos frases, el consultor separa promesa y voz: «Encontrar todo es lo que usted promete; no juzgarlas es cómo les habla» (C-18).

### O3 · Cómo suena la marca, desde un mensaje real

- **Claves:** `estrategia.evidenciaVoz`, `estrategia.tonoMarca` y `estrategia.tratoMarca`
- **Respuesta suficiente:** un mensaje real que el dueño le escribió a alguien que preguntó por el servicio, copiado o leído tal cual. El tono y el trato se deducen del mensaje y se confirman en «Queda» (RE-09, RE-19).
- **Ancla:** la voz que salió en O2, en una línea de «Retoma» («no juzgarlas es cómo les habla») (C-19).
- **Pregunta de ejemplo:** «Busque en su WhatsApp el último mensaje que le escribió a alguien que le preguntó por el servicio, y léalo tal cual.» (C-19)
- **Rescate:** «Puede ser el mensaje a cualquier persona que le preguntó por el servicio, aunque no la haya contratado.» (adaptado de C-19)
- **«No sé» probable:** nunca lo ha observado: no tiene ningún mensaje de ese tipo.
- **Ayuda:** Pendiente: qué ayuda se da si no hay ningún mensaje real. Ninguna simulación lo probó. No se pregunta «¿cómo quiere sonar?», que solo da adjetivos (C-19, RE-17).

Las tensiones que muestre el mensaje (por ejemplo, una frase que contradice el sello) van al panel y después a la devolución, no a la pregunta siguiente (C-19, RE-37).

### O4 · Lo que más lo frena

- **Claves:** `estrategia.obstaculo`
- **Respuesta suficiente:** un obstáculo concreto, anclado en un caso, con las dudas que trae.
- **Ancla:** un hecho que el dueño contó: la persona que no volvió a escribir y lo último que se le dijo (C-20).
- **Entrada de ejemplo:** «Por lo que contó, Sandra no volvió a escribir después de "lo del precio todavía lo estoy cuadrando".» (C-20)
- **Pregunta de ejemplo:** «¿Qué cree que la frenó? ¿Es eso mismo lo que más la frena hoy para conseguir clientes?» (C-20)
- **Rescate:** «Piense en la última persona que le preguntó y no contrató: ¿qué pasó justo antes de que dejara de escribir?» (adaptado de C-20)
- **«No sé» probable:** no sabe decirlo: «¿qué le impide conseguir más clientes?», preguntado en abstracto, da una frase de opciones («nadie me conoce»).
- **Ayuda:** un marco: el caso. La inferencia va como algo que el dueño puede negar, y su matiz se guarda (C-20, RE-13).

Si el obstáculo es una decisión de otra fase (no tener precio), se anota en la nota de trabajo como lo primero de Táctica (RE-10, C-21).

### En la devolución, sin preguntar: lo que la marca evita

`estrategia.queEvitar` no se pregunta. Si una tensión de la evidencia lo muestra, la devolución lo propone como observación del consultor, con la cita literal, y el dueño lo confirma (C-21, RE-09, RE-34).

## 4. Variantes sin clientes

Cuando `situacion.tieneClientes` vale `AUN_NO`:

- **O1** parte del único caso real de Situación (C-16).
- **O2** usa a la persona de ese caso como voz que recomienda (C-17).
- **O3** acepta el mensaje a alguien que preguntó y no contrató (C-19).
- **O4** ancla el obstáculo en esa conversación (C-20).

La variante con clientes no se probó en simulación (sección 12 de aprendizajes).

## 5. Catálogo

| Clave | Tipo | Opciones o unidad | Obligatoria | Naturaleza | Quién la usa |
| --- | --- | --- | --- | --- | --- |
| `estrategia.publicoObjetivo` | texto | — | Sí | DECISION | Ficha y buyer personas |
| `estrategia.propuestaValor` | texto | — | Sí | DECISION | Fija (RE-03). Código: paquete del redactor (`src/dominio/piezas.ts`). Ficha, buyer personas y piezas |
| `estrategia.evidenciaVoz` | texto | — | Sí | HECHO | Voz y tono de marca de la muestra (RN-49), desde la V3-7; tensiones de la devolución |
| `estrategia.tonoMarca` | texto | — | Sí | DECISION | Fija (RE-03). Código: paquete del redactor (`src/dominio/piezas.ts`). Voz y tono de marca y piezas |
| `estrategia.tratoMarca` | opcion | `TU`, `USTED` | Sí | DECISION | Fija (RE-03). Código: `src/dominio/piezas.ts` y `src/servicios/piezas.ts`. Piezas |
| `estrategia.queEvitar` | texto | — | No | DECISION | Fija (RE-03). Código: paquete del redactor (`src/dominio/piezas.ts`). Piezas |
| `estrategia.obstaculo` | texto | — | Sí | HECHO | Nota de trabajo de Táctica (RE-48); ficha (V3-7) |

Los usos marcados V3-6, V3-7 o V3-8 son propuestas: quedan Pendiente hasta los prompts de esas rebanadas, donde las decide el usuario.

Notas:

- `estrategia.tonoMarca` sale de la evidencia de O3 y de la voz separada en O2, no del estilo de las respuestas a la entrevista (RE-30).
- `estrategia.publicoObjetivo` conserva el nombre de la v1 y guarda el grupo con su razón.
- La v1 preguntaba los pilares en Estrategia (`estrategia.pilares`). En la v3, los temas se proponen en la devolución de Táctica (`tactica.temas`).

## 6. Topes de turnos

- **Tope de turnos de la IA:** 10. Decidido por el usuario (RE-11). La simulación usó 5 preguntas y 1 respuesta del consultor.
- **Ayudas por objetivo:** máximo 2; después, hipótesis (RE-18).
