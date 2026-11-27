# Mejoras pendientes

Notas del usuario sobre ideas para revisar más adelante. No son instrucciones ni parte del plan vigente: no se implementan hasta que el usuario las lleve a una rebanada.

## 1. Una sola fuente para cada regla
*Anotada el 26 de noviembre de 2026, rebanada 1a.*

Hoy una misma regla vive en tres lugares: el documento (`docs/reglas-de-negocio.md`, `docs/guiones/`), el código (`src/config/`, `src/dominio/`) y el texto de los prompts. Cada cambio obliga a actualizar los tres y es fácil que se desalineen.

Opciones a revisar:
- que el documento sea la única fuente y el código lo lea;
- que el código sea la fuente y el documento solo apunte a él;
- en cualquiera de los dos casos, una prueba que avise cuando se desalinean.

## 2. Caso c03 del extractor
*Anotada el 26 de noviembre de 2026.*

Haiku guarda `ESTABLES` cuando el dueño tiene clientela fija y además va a lanzar algo nuevo; debería ser `PRODUCTO_NUEVO`. La evaluación pasa con 13 de 14 casos igual. Se decidió no tocar el prompt por ahora.

## 3. Evaluación del entrevistador
*Anotada el 26 de noviembre de 2026.*

Un juego de casos para medir si una nueva versión del prompt del entrevistador mejora o empeora, como el que ya tiene el extractor. Se descartó por ahora para no complicar el sistema.

## 4. Guion rígido
*Anotada el 27 de noviembre de 2026, rebanada 1a.*

La entrevista se siente como un formulario. Causas:
- cada pregunta debe apuntar a 1 o 2 claves del catálogo; no hay preguntas para profundizar;
- el catálogo supone un negocio que vende al público (seguidores, gasto por compra, local); a un negocio que vende a empresas le suena raro;
- las 3 sugerencias obligatorias estorban en las preguntas abiertas;
- la repregunta tras un "no sé" llega en el turno siguiente y se siente insistente;
- orden y ritmo fijos: un dato por pregunta, en el orden de los temas.

Es el precio de que el código controle el *qué* (predecible, se prueba y cierra solo). Palancas a revisar:
- unas pocas preguntas de profundización sin clave;
- catálogo o redacción que se adapte al tipo de negocio;
- sugerencias opcionales en preguntas abiertas;
- que la repregunta espere al menos un turno.

Aparte: Ctrl+C en `scripts/entrevista-consola.ts` deja el error completo en pantalla.

En la prueba de la 1b, con trato "tú" la conversación se sintió mucho menos rígida. Revisar si el tono del trato "usted" (por defecto, RN-05) puede ser más cercano.

## 5. Duración total de la entrevista
*Anotada el 27 de noviembre de 2026, rebanada 1b.*

Situación tiene tope de 15 preguntas y suele cerrar con 8 a 12. Con las 6 fases y la ronda de huecos, la entrevista completa podría llegar a 40–55 preguntas (cerca de una hora y 0,3–0,5 USD; estimación). Conviene fijar una duración objetivo para toda la sesión y repartir desde ahí los topes de cada fase al escribir sus guiones (antes de la rebanada 3), junto con el tope de la ronda de huecos (RN-34, Pendiente).

## 6. Entrada de la Fase 2 (RN-42)
*Anotada el 27 de noviembre de 2026, rebanada 1b.*

RN-42 propone que la ficha aprobada sea la única entrada de las capas 2 a 7. Sigue Pendiente y define cómo se arman todos los prompts de la Fase 2: decidirla antes de la rebanada 4. El catálogo ya declara qué capas usa cada clave, así que lo que no se pregunta en la entrevista no llega a la Fase 2.
