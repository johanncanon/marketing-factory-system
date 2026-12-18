# Mejoras pendientes

Notas del usuario sobre ideas para revisar más adelante. No son instrucciones ni parte del plan vigente: no se implementan hasta que el usuario las lleve a una rebanada.

## 1. Una sola fuente para cada regla
*Anotada el 26 de noviembre de 2026, rebanada 1a.*

Hoy una misma regla vive en tres lugares: el documento (`docs/reglas-de-negocio.md`, `docs/v1/guiones/`), el código (`src/config/`, `src/dominio/`) y el texto de los prompts. Cada cambio obliga a actualizar los tres y es fácil que se desalineen.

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
*Anotada el 30 de noviembre de 2026, rebanada 4. **Cerrada el 3 de diciembre de 2026.***

**Cierre:** no se suman skills ni agentes de validación. Dentro de la app, la calidad entra por lo que recibe cada fila (voz y tono de marca, dolor y escena) y por el estándar del revisor. Eso lo cubren las rebanadas 8 a 11.

Nota original:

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

## 11. Experiencia real del dueño
*Anotada el 3 de diciembre de 2026, al planear las rebanadas 8 a 11. Pendiente, sin rebanada.*

Sin hechos propios del dueño (casos vividos, errores que ve en sus clientes, lo que aprendió del oficio), el texto no puede sonar genuino ni defender una postura con criterio. La voz y tono de marca escribe "sin dato" en vez de inventar una postura. Idea: preguntarlo en la entrevista (una o dos claves nuevas en el catálogo y en el guion) y sumarlo a `clavesPaqueteRedactor`.

## 12. App en Docker
*Rescatada el 3 de diciembre de 2026 de la antigua rebanada 8, que salió del plan.*

Si algún día la app corre en Docker:
- la imagen de la app usa el modo `standalone` de Next.js;
- la imagen base de Node es tipo `slim`, no `alpine`, porque Prisma da menos problemas;
- las migraciones corren al arrancar;
- la llave va en `.env` y nunca dentro de la imagen;
- un solo `docker compose` levanta la app y la base de datos.

Quedaron fuera también la restauración de copias y la prueba completa.

## 13. Voz y tono de marca en el Excel
*Anotada el 3 de diciembre de 2026, rebanada 8.*

La rebanada 8 no lleva la voz y tono de marca al Excel. Pero hay clientes que compran solo lo Esencial y redactan ellos mismos (nota 10): para ellos, la voz y tono de marca sería lo más útil del entregable. Decidir si entra en el módulo Esencial.

## 14. Costo de un plan frente al tope
*Anotada el 3 de diciembre de 2026, rebanadas 8 y 10.*

Estimación gruesa: 105 piezas con Sonnet en directo cuestan entre 2 y 3,5 USD solo en redacción, más 1 a 2 USD de chequeo, más la muestra con Opus y las capas. Con la entrevista, un plan queda cerca del tope de 5 USD (RN-71). Las pruebas repetidas sobre Software Factory lo pueden bloquear. Medirlo en la rebanada 10 con `LlamadaIa` y, si hace falta, revisar el tope.

## 15. Formato de los textos dentro de las capas del plan
*Anotada el 3 de diciembre de 2026, rebanada 8. Se hace después de la prueba de 30 segundos de la rebanada 8, sobre el contenido regenerado de Software Factory.*

Hoy los textos largos de las capas se pintan como un solo bloque corrido. La IA ya escribe con estructura (numerales, "Etiqueta: texto", ";", comillas), pero la pantalla no la muestra. Es solo presentación: no cambia prompts, esquemas ni reglas.

**Pieza que ya existe y se debe reutilizar:** `components/plan/bloques-texto.ts` (`bloquesDeTexto`, `partesConCitas`) y `components/plan/texto-pieza.tsx` (`TextoPieza`, `ConCitas`). Los usa la rebanada 7 en el cuerpo de las piezas: separan párrafos, listas y secciones "Etiqueta: texto", convierten en lista una sección con 3 o más ";" y resaltan lo que va entre comillas. Hoy solo reconocen numerales cuando cada uno está en su propia línea. Cada cambio a `bloques-texto.ts` lleva su prueba en `bloques-texto.test.ts`, con los ejemplos de abajo.

### 15.1 Buyer personas (`components/plan/vista-personas.tsx`)
**Hoy:** el componente `Linea` pinta "**Necesidades:** a · b · c · d" en un solo párrafo. Las 5 objeciones de Software Factory (preguntas largas) quedan pegadas con " · ". `descripcion` (3 frases) y `tono` (4 frases) son un solo párrafo cada uno.

**Cambio:**
- Cada título (Necesidades, Dolores, Objeciones, Canales, Tono) va en su propia línea, en negrita y algo más pequeño que el texto (estilo de subtítulo de sección). El contenido va debajo, no a continuación de los dos puntos.
- Necesidades, dolores y objeciones se pintan como lista con viñetas, un elemento por línea y separación entre elementos (`gap-1`).
- Las objeciones van en itálica: son lo que piensa el cliente con sus palabras.
- Canales se pintan como etiquetas pequeñas (badge), no como texto separado por puntos.
- `descripcion` y `tono` usan `TextoPieza`. Si un texto tiene más de 2 frases, cada frase va como párrafo aparte, con ancho máximo de unos 65 caracteres para que no queden líneas largas en la tarjeta.

### 15.2 Embudo (`components/plan/vista-embudo.tsx`)
**Columna "Qué se busca".**
- **Hoy:** `{e.queSeBusca}` se pinta tal cual. El texto real llega con numerales en línea:
  `1. A quién: fundadores de startups… 2. Qué deben pensar al terminar: que es el experto… 3. Mensaje central: "le explico con claridad…" 4. Qué se hace: publicar la oferta…`
- **Cambio:**
  - Enseñar a `bloquesDeTexto` a cortar numerales **en línea**: un "N. " precedido de un espacio y seguido de mayúscula abre un elemento nuevo. Así sale una lista ordenada, un numeral por línea.
  - En cada elemento, la etiqueta antes de ":" ("A quién", "Qué deben pensar al terminar", "Mensaje central", "Qué se hace") va en negrita, y el resto en texto normal con mayúscula inicial.
  - Lo que va entre comillas (el mensaje central) se ve como cita: comillas tipográficas e itálica.
  - Si el texto trae ";" dentro de un elemento, cada parte va en su propia línea, sin perder la etiqueta.
  - Pintar la celda con `TextoPieza`.

**Columna "Pilares".**
- **Hoy:** `pilares.join(", ")`, todo en una línea ("Cuándo un sistema no escala, Errores al modernizar").
- **Cambio:** un pilar por línea, como etiqueta pequeña (badge) o lista sin viñeta. Que se lea a primera vista cuántos pilares tiene la etapa.

**Columna "Indicador".**
- **Hoy:** el nombre va en negrita y debajo vienen "Meta: …", "Herramienta: …" y "Revisión: …" en el mismo estilo. La meta real trae dos ideas pegadas: "Pasar de 1.200 a unos 2.000 seguidores… Fecha propuesta: semana 14."
- **Cambio:**
  - Las etiquetas (Meta, Herramienta, Revisión) van en texto pequeño y apagado (`text-muted-foreground text-xs`), en su propia línea sobre su valor.
  - Dentro de la meta, "Fecha propuesta: semana N" se separa en su propia línea, con la etiqueta en negrita. Sirve la misma regla de "Etiqueta:" tras un punto que ya tiene `bloquesDeTexto`.
  - Separar los grupos (nombre, meta, herramienta, revisión) con `gap-2`, no `gap-0.5`.

### 15.3 Esqueleto del calendario (`components/plan/vista-esqueleto.tsx`)
**Hoy:** tema, objetivo y llamado a la acción son texto plano en su celda.

**Cambio:**
- **Tema:** muchos traen "Título: desarrollo" (por ejemplo, "Presentación del servicio: saco la lógica de negocio…"). La parte antes de ":" va en negrita y el resto en texto normal. Si no hay ":", no cambia.
- **Objetivo:** el texto real trae dos partes separadas por ";" (por ejemplo, "Que el responsable técnico identifique el síntoma en su propio equipo; suma a seguidores en LinkedIn"). La primera parte va normal. La segunda, a qué indicador suma, va en su propia línea, más pequeña y apagada.
- **Llamado a la acción:** es texto que se publica tal cual (redacción directa), así que va en **itálica** y entre comillas tipográficas, para distinguirlo de las instrucciones. Ejemplo: *“Guarde la publicación y compártala con su equipo de desarrollo”*.
- No cambia el ancho de las columnas ni la línea gruesa al final de cada semana.

### Cómo se verifica
1. Pruebas en `bloques-texto.test.ts` con los textos reales de arriba (numerales en línea, "Fecha propuesta:", "Título: desarrollo", objetivo con ";").
2. `npm run verificar` en verde.
3. A ojo, en el plan de Software Factory: en personas, cada objeción en su línea; en el embudo, los 4 numerales de "Qué se busca" en 4 líneas con su etiqueta en negrita; en el esqueleto, el CTA en itálica y entre comillas.
4. Revisión con la skill `web-design-guidelines` sobre los tres componentes.

## 16. Ideas por decidir sobre pilares e indicadores
*Anotada el 3 de diciembre de 2026, rebanada 8, al revisar el embudo y el esqueleto regenerados de Software Factory.*

- **Medir por pilar.** Hoy el indicador es por etapa (RN-48) y no hay relación entre pilares e indicador, así que no se sabe qué pilar funciona mejor. Medirlo exigiría que el dueño etiquete cada publicación por pilar, y cambiaría RN-48 y la columna Indicador que trae la rebanada 9. Por decidir.
- **Pilar que pide casos sin clientes.** En Software Factory, el pilar "Casos monolito a microservicios" carga 41 de las 105 filas (todo Fidelización y la mayor parte de Interacción y Conversión), aunque `situacion.tieneClientes` es `AUN_NO`. Sin casos reales, el redactor rellena con "cómo lo haría". Ideas: que la ficha lo marque como supuesto o pendiente, o que el consultor lo cambie al regenerar la ficha con una instrucción (RN-44). Hoy solo se corrige a mano. Por decidir.
- **Pocos pilares para muchas piezas.** La entrevista dio 3 pilares para 105 piezas, y el embudo usa 1 o 2 por etapa (Alcance: 42 filas en 2 pilares). Decidido el 3 de diciembre de 2026: la variedad viene de los dolores del cliente, que pasan a ser el fundamento de la estrategia (se preguntan en la entrevista, van en la ficha, las buyer personas y el embudo, y el calendario debe cubrirlos todos). Eso entra en la rebanada 9. Revisar después de la 9 si además hacen falta más pilares.
