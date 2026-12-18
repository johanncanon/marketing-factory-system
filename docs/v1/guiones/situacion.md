# Guion y catálogo de Situación

*Versión 3 · Problemas y preocupaciones de los clientes, la fuente de los dolores (rebanada 9, RN-64; extractor en versión 4 y entrevistador en versión 3) · Negocio de ejemplo: una cafetería de barrio ficticia*

Este documento es la fuente de dos archivos de datos, y Claude Code los transcribe tal cual:

- `src/config/guiones/situacion.ts`, con el `GuionFase` de Situación;
- `src/config/catalogo.ts`, con las claves de Situación del `CatalogoDatos`.

Si algo de aquí cambia, se sube la versión de este documento y la del prompt afectado.

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `SITUACION` |
| `propositoGuion` | Entender dónde está hoy el negocio: qué vende, a quién, frente a quién, por dónde y con qué números, en cada etapa del cliente |
| `maxTurnos` | 17 preguntas, contando la primera |
| `maxRepreguntas` | 2 por clave. Una clave se puede preguntar como máximo 3 veces (1 + 2). Si sigue sin respuesta, queda **agotada** (RN-16) |

## 2. Primera pregunta (fija, sin IA)

La primera pregunta no la escribe la IA: sale de este guion y apunta a la clave `situacion.tieneClientes` (RN-20).

| Trato | Texto |
| --- | --- |
| `USTED` | Para empezar, ¿su negocio ya tiene clientes? |
| `TU` | Para empezar, ¿tu negocio ya tiene clientes? |

Las sugerencias son las mismas con cualquier trato, porque las dice el dueño:

1. Todavía no, estoy por empezar a vender.
2. Sí, pero son pocos y no compran muy seguido.
3. Sí, tengo clientes que compran con frecuencia.

## 3. Temas

El nombre visible es el que aparece en la barra de avance que ve el cliente. Por eso no depende del trato y no lleva jerga.

| Orden | `id` | Nombre visible | Guía para el entrevistador |
| --- | --- | --- | --- |
| 1 | `clientes` | Clientes actuales | La cubre la primera pregunta. Si la respuesta es ambigua, pregunta si hoy ya vende |
| 2 | `oferta` | Lo que vende | Primero qué vende. Después, cuánto gasta en promedio un cliente por compra, con sugerencias en rangos de dinero |
| 3 | `publico` | Quién compra | Primero quién le compra hoy, si aplica. Después, a quién le gustaría venderle. Después, qué problema tienen sus clientes cuando llegan y qué les preocupa antes de comprar, con sus palabras |
| 4 | `competencia` | Competencia | A dónde va el cliente si no le compra a él |
| 5 | `canales` | Dónde está presente | Dónde lo encuentran hoy (redes, mapas, local, web). Después, por dónde le llega la mayoría de las ventas |
| 6 | `numeros` | Números del negocio | Un número por pregunta, en este orden: seguidores, mensajes al mes, ventas al mes y clientes que vuelven. Sugerencias en rangos. Si no lo sabe, no insistas |

El orden es una sugerencia. El entrevistador puede adelantar un tema si el dueño ya empezó a hablar de él.

## 4. Catálogo de Situación

**Tipos de dato:**

- `texto`: las palabras del dueño.
- `lista`: varios textos cortos.
- `cantidad`: `{ min, max }`. Una cifra exacta usa el mismo valor en `min` y `max`. "Más de 200" es `{ min: 200, max: null }`.
- `opcion`: un valor de una lista cerrada.

**Columnas de la tabla:**

- **Oblig.:** si el entrevistador debe preguntar esa clave. Las claves opcionales solo se guardan si el dueño las menciona.
- **Se aplica si:** cuando no se cumple, el código marca la clave como `NO_APLICA` sin preguntar.
- **Naturaleza:** todas las claves de Situación son hechos (`HECHO`). Por eso "No sé" las marca como `DESCONOCIDO` y la IA nunca propone un supuesto (RN-12).

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Se aplica si | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `situacion.tieneClientes` | clientes | opcion | `AUN_NO`, `POCOS_IRREGULARES`, `ESTABLES`, `PRODUCTO_NUEVO` | Sí | Siempre | General | ficha, embudo | `AUN_NO`: todavía no vende. `POCOS_IRREGULARES`: vende, pero poco o sin regularidad. `ESTABLES`: tiene clientes fijos o frecuentes. `PRODUCTO_NUEVO`: ya tiene clientes y va a lanzar un producto o servicio nuevo |
| `situacion.productos` | oferta | lista | — | Sí | Siempre | General | ficha, personas, piezas | Productos o servicios principales que vende o venderá |
| `situacion.productoEstrella` | oferta | texto | — | No | Siempre | General | ficha, piezas | El producto que más vende o del que más se enorgullece |
| `situacion.ticketPromedio` | oferta | cantidad | moneda local por compra | Sí | Siempre | Conversión | ficha, embudo | Lo que gasta (o espera que gaste) un cliente en una compra |
| `situacion.clientesActuales` | publico | texto | — | Sí | `tieneClientes` ≠ `AUN_NO` | General | ficha, personas | Quién le compra hoy |
| `situacion.clienteDeseado` | publico | texto | — | Sí | Siempre | Alcance | ficha, personas | A quién le gustaría venderle |
| `situacion.problemaClientes` | publico | lista | — | Sí | Siempre | General | ficha, personas | Problema que tienen sus clientes (o quienes buscan lo que vende) cuando llegan a él, con sus palabras |
| `situacion.preocupacionesCompra` | publico | lista | — | Sí | Siempre | General | ficha, personas | Lo que les preocupa a sus clientes antes de comprarle, con sus palabras |
| `situacion.competidores` | competencia | lista | — | Sí | Siempre | General | ficha, personas | Negocios o alternativas a los que va el cliente si no le compra a él |
| `situacion.comparacionCompetencia` | competencia | texto | — | No | Siempre | General | ficha | En qué le gana o le ganan a la competencia, solo si lo dice |
| `situacion.canalesActuales` | canales | lista | — | Sí | Siempre | Alcance, Interacción | ficha, calendario | Dónde tiene presencia hoy: redes, mapas, local, web, etc. |
| `situacion.canalPrincipalVentas` | canales | texto | — | Sí | `tieneClientes` ≠ `AUN_NO` | Conversión | ficha, embudo | Por dónde le llega la mayoría de las ventas o pedidos |
| `situacion.seguidores` | numeros | cantidad | personas | Sí | Siempre | Alcance | ficha, embudo | Seguidores en su red principal |
| `situacion.interaccionesMes` | numeros | cantidad | mensajes o consultas al mes | Sí | Siempre | Interacción | ficha, embudo | Mensajes, consultas o comentarios que recibe en un mes |
| `situacion.ventasMes` | numeros | cantidad | ventas o pedidos al mes | Sí | `tieneClientes` ≠ `AUN_NO` | Conversión | ficha, embudo | Ventas o pedidos en un mes normal |
| `situacion.clientesQueRepiten` | numeros | cantidad | % de clientes | Sí | `tieneClientes` ≠ `AUN_NO` | Fidelización | ficha, embudo | Porcentaje aproximado de clientes que vuelven a comprar |
| `situacion.observaciones` | — | lista | — | No | Siempre | General | ficha | Datos útiles que no encajan en otra clave, con las palabras del dueño (ej.: "las redes las maneja mi sobrino") |

Una condición solo excluye una clave cuando `tieneClientes` vale exactamente `AUN_NO`. Si `tieneClientes` todavía no tiene respuesta o es `DESCONOCIDO`, la clave se aplica.

## 5. Reglas para el extractor y el entrevistador

**Extractor** (`entrevista.extraer`, RN-22):

- Recibe el catálogo completo disponible (no solo el de la fase), la pregunta con sus claves y la respuesta.
- Extrae solo lo que la respuesta dice. Si algo no se dijo, no se extrae.
- Cada dato lleva una `cita`: un fragmento literal de la respuesta que lo respalda. El código descarta los datos cuya cita no aparece en la respuesta.
- Los textos usan las palabras del dueño, sin parafrasear.
- **No convierte unidades.** Si el dueño dice "15 ventas al día" y la clave pide ventas al mes, no extrae `ventasMes`: guarda la frase en `observaciones`.
- "No sé" (o equivalente) es `DESCONOCIDO`. "No aplica" (o equivalente) es `NO_APLICA`.
- Si el dueño explica por qué no sabe algo ("eso lo maneja mi sobrino", "depende del producto"), la explicación va a `observaciones`, con sus palabras.
- Marca un dato como `tentativo` solo cuando el dueño muestra duda ("quizá", "creo que", "todavía no lo tengo claro"). Una cifra aproximada ("unos 80") no es duda.

**Entrevistador** (`entrevista.siguientePregunta`, RN-04 y RN-12):

Principios (guían el criterio del entrevistador; no son reglas que revise el código):

1. Su objetivo es entender el negocio, no llenar casillas. Cada pregunta debe tener sentido a partir de lo que el dueño ya contó.
2. Usa lo ya dicho. Si un dato depende de otro que el dueño no sabe (por ejemplo, el gasto por compra cuando todavía no sabe qué vender), lo deja para después.
3. Si el dueño no sabe algo, lo ayuda una sola vez: cuando vuelve a esa clave, la pregunta es más fácil, con opciones amplias o ejemplos. Si sigue sin saberlo, sigue adelante.
4. Si el dueño responde con duda, no lo presiona.
5. Va directo a la pregunta: no comenta, no agradece ni tranquiliza.

Forma:

- Elige 1 o 2 claves de la lista de claves permitidas que le pasa el código. Nunca elige otras.
- Pregunta una sola cosa, en lenguaje llano y con un máximo de 25 palabras, usando el trato del proyecto.
- Escribe 3 sugerencias en primera persona, como las diría el dueño, de máximo 15 palabras cada una. Si pide un número, las sugerencias son rangos. Ninguna sugerencia es "no sé", porque para eso está el botón.
- **Jerga prohibida** en preguntas y sugerencias: RACE, SOSTAC, embudo, funnel, CTA, buyer persona, KPI, engagement, lead, leads, conversión, fidelización, segmento, target. Si aparece alguna, el código guarda un aviso en el mensaje y el consultor lo ve en su panel.

## 6. Evaluación de la extracción

**Casos:** están en `src/ia/evaluaciones/extraccion-situacion.json`. Son 14 respuestas de la cafetería ficticia y el script `npm run evaluar:extraccion` los pasa por el extractor real.

**Qué se compara:** lo que quedaría guardado, es decir, después de aplicar el mismo filtro de citas que usa el servicio.

**Un caso pasa** si se cumplen las tres condiciones:

1. Cada dato esperado aparece con el mismo estado. Si el estado es `RESPONDIDO`, su valor coincide según el tipo:
   - `texto`: basta con que exista;
   - `lista`: cada elemento esperado está contenido en algún elemento extraído (sin distinguir mayúsculas ni tildes);
   - `cantidad`: `min` y `max` son exactos (`null` significa sin límite);
   - `opcion`: el valor es igual.
2. Ninguna clave de `prohibido` aparece, en ningún estado.
3. Todas las citas forman parte literal de la respuesta (sin distinguir mayúsculas, tildes ni espacios).

Los datos extra que no estaban esperados no penalizan.

**Umbral:** deben pasar al menos 13 de los 14 casos. Si no se alcanza, se ajusta el prompt del extractor, se sube su versión y se vuelve a correr.
