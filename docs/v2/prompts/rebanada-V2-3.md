# Rebanada V2-3 · Entrevistador y extractor v2

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V2-2. Si en la V2-2 cambió algo del guion ampliado o de la elección del tema, ajusta antes este prompt.

```
Rebanada V2-3. Requiere la V2-2 cerrada. Lee CLAUDE.md y, en
docs/v2/reglas-entrevista.md, RE-20 a RE-22, RE-25, RE-26, RE-28,
RE-30 y RE-32. Lee la sección 3 (preguntas borrador y guías) de cada
archivo de docs/v2/guiones/ y las secciones 5 y 6 de
docs/v2/guiones/situacion.md. Usa la skill tarea-de-ia.
Revisa src/ia/prompts/entrevista-siguiente-pregunta.ts y
entrevista-extraer.ts, src/ia/esquemas/entrevista-*.ts,
src/ia/tareas.ts, src/servicios/entrevista.ts (siguientePregunta y
extraerDatos), src/dominio/entrevista.ts (revisarPregunta),
scripts/evaluar-extraccion.ts y
src/ia/evaluaciones/extraccion-situacion.json.

OBJETIVO
Que en la v2 la IA solo redacte la pregunta del tema que eligió el
código, con un esquema fijo que deje funcionar el caché, y que el
extractor marque como desconocido solo lo que el dueño dice no saber.
Hoy el entrevistador escribe unos 2.100 tokens de caché en cada
pregunta y no lee ninguno, porque el esquema cambia en cada turno.

ENTRA
1. RE-25 (segunda parte): las claves de cada pregunta de la IA son
   todas las pendientes del tema que eligió el código. Las pone el
   código, no la IA.
2. Prompt nuevo del entrevistador v2, con id propio y versión 1, que
   entrega el resolver:
   - recibe el tema, sus claves pendientes, la pregunta borrador y la
     guía (o su variante sin clientes);
   - primero el pasado, un tema y una historia, hasta 35 palabras
     (RE-20, RE-21);
   - 3 sugerencias de hasta 20 palabras, como ejemplos de hechos
     (RE-26);
   - meta sin número: una repregunta con rangos que salen de lo dicho
     en Situación (RE-32);
   - esquema de salida fijo: { pregunta, sugerencias }.
3. Extractor v2: las mismas reglas de hoy, salvo la del "no sé"
   (RE-28 y RE-30): marca DESCONOCIDO solo en lo que el dueño dice no
   saber. Revisa si el máximo de tokens alcanza para respuestas largas.
4. RE-21: revisarPregunta usa 35 palabras en la v2 y 25 en la v1.
5. Evaluación v2: src/ia/evaluaciones/extraccion-situacion-v2.json con
   8 casos, como dice la sección 6 de situacion.md v2, y el script
   acepta la versión. Correrla gasta: pide permiso.
6. Las mismas tareas de src/ia/tareas.ts; la versión del prompt las
   distingue en LlamadaIa.

NO ENTRA
La tabla de sectores y la tarjeta (V2-4). La ficha (V2-5). Cambios en
la v1.

CÓMO LO COMPRUEBO
- Hago Situación en un proyecto v2 como dueño de una cafetería con
  clientes: son 9 preguntas o menos, y la 3 sigue al mismo cliente de
  la 2.
- En una respuesta larga digo "eso no lo sé" sobre una sola cosa: solo
  esa clave queda desconocida.
- En LlamadaIa, desde la segunda pregunta de la IA en una fase,
  entrevista.siguientePregunta tiene tokensLecturaCache > 0.
- Respondo la meta sin número: me ayuda una vez con rangos. Si sigo
  sin número, el propósito dice "Pendiente: el número de la meta".
- evaluar:extraccion v2 pasa 7 de 8 casos (con permiso).
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md y sus reglas de IA. Alcance mínimo. Si una RE no se
puede cumplir tal como está escrita, detente y pregúntame. Presenta el
plan y espera mi aprobación.
```
