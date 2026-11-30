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

## 7. Botón "Continuar con la fase" poco visible
*Anotada el 30 de noviembre de 2026, rebanada 4.*

Al terminar Situación y Objetivos en Software Factory, el usuario no notó el botón "Continuar con <fase>" y creyó que la entrevista solo tenía esas fases. Revisar en la rebanada 7 (pulido visual) que el paso a la fase siguiente y el aviso "Entrevista completa" (con su enlace al plan) sean evidentes.

## 8. Paquete del redactor (rebanada 5)
*Anotada el 30 de noviembre de 2026, rebanada 4.*

El redactor de piezas (`plan.piezas`, Haiku) escribe fluido solo si recibe una orden concreta. Al diseñar la rebanada 5, que reciba:
- la fila del esqueleto (su tema ya es la orden de trabajo);
- la buyer persona completa;
- la muestra del mismo canal y formato (Sonnet);
- los ganchos ya usados (RN-50);
- además de la ficha, los datos originales de tono y trato de marca, qué evitar, propuesta de valor y productos, con sus citas. Lo piden RN-54 (trazabilidad) y RN-55 (tono). RN-42 solo limita las capas 2 a 4, así que se permite.

## 9. Skills para los entregables de marketing
*Anotada el 30 de noviembre de 2026, rebanada 4.*

Buscar skills para refinar los entregables de marketing (ficha, buyer personas, embudo, calendario y piezas), sin tener que poner a pensar todo a la IA, sino con skills que ya los sepan generar. Así no gastamos tanto en razonamiento en cada desarrollo, y la podemos usar en cada consulta.

## 10. Excel por módulos (rebanada 6)
*Anotada el 30 de noviembre de 2026, rebanada 5.*

Algunos clientes quieren solo lo esencial del estudio (ficha, buyer personas y embudo) y redactar ellos mismos sus publicaciones. Otros quieren además el esqueleto del calendario, las piezas por mes o todo redactado y verificado. Por eso el Excel se arma por módulos (RN-62): Esencial siempre, y Calendario y Piezas como agregados opcionales. Así se puede ofrecer lo esencial y cobrar los agregados aparte.

- Se descarga desde la página del plan, junto al esqueleto, con casillas para Calendario y Piezas. Cada casilla está activa solo si su módulo está disponible.
- No cambia nada de las rebanadas 4 y 5. Sin IA: ningún módulo gasta tokens.
- Decisiones abiertas (en RN-62):
  1. ¿Las piezas salen con su estado, aunque no estén todas revisadas, o hay un modo "solo verificadas"?
  2. ¿El calendario lleva la fecha de inicio de cada semana?
  3. ¿La muestra va como guía de tono cuando no se incluyen las piezas?
  4. ¿El nombre del archivo dice qué módulos incluye?
