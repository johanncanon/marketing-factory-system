# Guion y catálogo de Situación (v2)

*Versión 1 · Borrador para revisar · Reglas en `docs/v2/reglas-entrevista.md`*

Este documento es la fuente del `GuionFase` y de las claves de Situación del catálogo v2. Se transcriben en la V2-1. Si algo de aquí cambia, se sube la versión de este documento y la del prompt afectado.

**Situación es la fase que más pesa según PR Smith, y aquí todo se pregunta en pasado (RE-20).** Para cada pregunta se indica qué datos saca y de dónde viene la idea.

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `SITUACION` |
| `propositoGuion` | Entender dónde está hoy el negocio a partir de hechos: qué vende y a quién, por qué lo eligen o no le compran, cómo lo encuentran y por dónde se cierra la venta, y qué le ha funcionado |
| `maxTurnos` | 9: 5 preguntas base y hasta 4 repreguntas (RE-50) |
| `maxRepreguntas` | 1 por clave (RE-50) |

## 2. Preguntas fijas (sin IA)

### Pregunta 0 · Clientes (botones)

| Trato | Texto |
| --- | --- |
| `USTED` | Para empezar, ¿su negocio ya tiene clientes? |
| `TU` | Para empezar, ¿tu negocio ya tiene clientes? |

Botones (las etiquetas las dice el dueño, así que no cambian con el trato). Cada uno guarda `situacion.tieneClientes` con su valor (RE-24):

| Etiqueta | Valor |
| --- | --- |
| Todavía no | `AUN_NO` |
| Sí, pocos o sin regularidad | `POCOS_IRREGULARES` |
| Sí, clientes frecuentes | `ESTABLES` |
| Sí, y voy a lanzar algo nuevo | `PRODUCTO_NUEVO` |

*Saca: si tiene clientes. Decide qué variante de las preguntas siguientes se usa (RE-22).*

### Pregunta 1 · Qué vende y a quién (texto, botones y selector)

| Trato | Con clientes | Sin clientes (`AUN_NO`) |
| --- | --- | --- |
| `USTED` | Cuénteme qué vende, qué es lo que más vende y a quién se lo vende. ¿Sus clientes son personas, empresas o ambos? | Cuénteme qué va a vender, de qué se siente más orgulloso y a quién se lo piensa vender. ¿Serán personas, empresas o ambos? |
| `TU` | Cuéntame qué vendes, qué es lo que más vendes y a quién se lo vendes. ¿Tus clientes son personas, empresas o ambos? | Cuéntame qué vas a vender, de qué te sientes más orgulloso y a quién se lo piensas vender. ¿Serán personas, empresas o ambos? |

Debajo de la pregunta aparecen:

- **Botones del tipo de cliente** (`situacion.tipoCliente`): Personas (`PERSONAS`), Empresas (`EMPRESAS`), Ambos (`AMBOS`).
- **Selector de sector** (`situacion.sector`), con la lista de `docs/v2/sectores.md`, más «Otro». Lo elige el dueño; la IA no lo deduce (RE-40). Si elige «Otro», aparece una caja para escribir su sector, que se guarda en `situacion.sectorOtro` (RE-24).
- **Caja de texto** para qué vende y a quién. De ahí el extractor saca `productos`, `productoEstrella` y `clientesActuales`.

Sugerencias para la caja:

1. Vendo café y postres; lo que más sale es el café de origen. Mis clientes son oficinistas del barrio.
2. Hago software a la medida; lo que más vendo es el soporte mensual, a empresas medianas.
3. Vendo ropa deportiva por Instagram; lo que más se vende son los leggins, a mujeres jóvenes.

*Saca: productos, producto estrella, quién compra, tipo de cliente y sector. PR Smith: el «quién».*

## 3. Temas

El nombre visible aparece en la barra de avance que ve el cliente. Por eso no lleva jerga ni depende del trato.

El código toma el primer tema con claves pendientes y le pasa a la IA todas sus claves pendientes (RE-25). La IA redacta la pregunta a partir de la **pregunta borrador**, adaptada a lo que el dueño ya contó.

| Orden | `id` | Nombre visible | Pregunta | Claves |
| --- | --- | --- | --- | --- |
| 1 | `clientes` | Clientes actuales | 0 (botones) | `tieneClientes` |
| 2 | `negocio` | Qué vende y a quién | 1 (fija) | `productos`, `productoEstrella`, `tipoCliente`, `sector`, `clientesActuales` |
| 3 | `historia` | Por qué le compran | 2 (IA) | `problemaClientes`, `preocupacionesCompra`, `porQueLoEligen` |
| 4 | `llegada` | Cómo lo encuentran | 3 (IA) | `comoLoDescubren`, `dondeSeInforman`, `competidores`, `porQueNoLeCompran` |
| 5 | `resultados` | Qué le ha funcionado | 4 (IA) | `queFunciona`, `queNoFunciona`, `canalCierre` |

### Pregunta 2 · Por qué le compran (`historia`)

Pregunta borrador:

| Trato | Con clientes | Sin clientes |
| --- | --- | --- |
| `USTED` | Piense en el último cliente que le compró. ¿Qué le estaba pasando cuando lo buscó, qué le preocupaba antes de decidirse y por qué terminó eligiéndolo a usted? | ¿Qué vio que la gente necesitaba y le hizo decidir montar este negocio? ¿Qué le preguntan cuando les cuenta su idea? |
| `TU` | Piensa en el último cliente que te compró. ¿Qué le estaba pasando cuando te buscó, qué le preocupaba antes de decidirse y por qué terminó eligiéndote a ti? | ¿Qué viste que la gente necesitaba y te hizo decidir montar este negocio? ¿Qué te preguntan cuando les cuentas tu idea? |

**Guía para el entrevistador:**

- Es una sola historia: la de un cliente real y reciente.
- Si el dueño habla en general («a la gente le gusta…»), la repregunta vuelve a un hecho concreto («¿cuándo fue la última vez que pasó?»).
- Sugerencias: tres historias cortas de ejemplo, en primera persona.

*Saca: el dolor, las preocupaciones y la razón de compra. PR Smith: el «por qué». JTBD: empuje, ansiedad y atracción.*

### Pregunta 3 · Cómo lo encuentran (`llegada`)

Pregunta borrador:

| Trato | Con clientes | Sin clientes |
| --- | --- | --- |
| `USTED` | ¿Cómo supo ese cliente de usted: lo vio en una red, lo buscó o se lo recomendaron? ¿Con quién más lo comparó? Y cuando alguien no le compra, ¿por qué se va con otro? | ¿Cómo se ha enterado la gente de su idea hasta ahora, dónde buscaría algo así y a quién le compra hoy? |
| `TU` | ¿Cómo supo ese cliente de ti: te vio en una red, te buscó o te recomendaron? ¿Con quién más te comparó? Y cuando alguien no te compra, ¿por qué se va con otro? | ¿Cómo se ha enterado la gente de tu idea hasta ahora, dónde buscaría algo así y a quién le compra hoy? |

**Guía para el entrevistador:**

- Sigue la historia del mismo cliente de la pregunta 2.
- Separa dos momentos: cómo lo descubrió (una red, una recomendación, el local) y dónde se informó o lo comparó (Google, reseñas, su perfil, preguntar a conocidos).
- Sugerencias: ejemplos que nombran redes y lugares concretos.

*Saca: los canales reales por momento, la competencia y por qué se pierde un cliente. PR Smith: el «cómo» y por qué se gana y se pierde. JTBD: el hábito. Estos datos se cruzan después con la tabla del sector (RE-41).*

### Pregunta 4 · Qué le ha funcionado (`resultados`)

Pregunta borrador:

| Trato | Con clientes | Sin clientes |
| --- | --- | --- |
| `USTED` | Hasta hoy, ¿qué le ha funcionado para conseguir clientes y qué intentó que no funcionó? ¿Por dónde se concreta la venta? Si tiene cifras, cuéntemelas. | ¿Qué ha hecho hasta ahora para darse a conocer, qué resultó y qué no? ¿Por dónde piensa cerrar las ventas: WhatsApp, local o web? |
| `TU` | Hasta hoy, ¿qué te ha funcionado para conseguir clientes y qué intentaste que no funcionó? ¿Por dónde se concreta la venta? Si tienes cifras, cuéntamelas. | ¿Qué has hecho hasta ahora para darte a conocer, qué resultó y qué no? ¿Por dónde piensas cerrar las ventas: WhatsApp, local o web? |

**Guía para el entrevistador:**

- Las cifras se piden solo si el dueño las tiene. No se persiguen (RE-31).
- Si el dueño dice una, el extractor la guarda en su clave opcional (seguidores, mensajes, ventas, clientes que repiten o gasto por compra).
- Sugerencias: ejemplos con y sin cifras.

*Saca: qué funciona y qué no, el canal de cierre y, si las hay, las cifras. PR Smith: los resultados.*

## 4. Catálogo de Situación (v2)

**Tipos de dato:** los mismos de la v1 (`texto`, `lista`, `cantidad` y `opcion`; ver `docs/v1/guiones/situacion.md`, sección 4).

**Columnas:**

- **Oblig.:** si el código la persigue. Las opcionales solo se guardan si el dueño las dice.
- **Se aplica si:** cuando no se cumple, la clave queda `NO_APLICA` sin preguntarse.
- **Fija:** el código la lee por su nombre (RE-04). No se le puede cambiar el nombre, el tipo ni las opciones.
- **Naturaleza:** todas las claves de Situación son hechos (`HECHO`). Si el dueño no sabe algo, queda `DESCONOCIDO`, nunca `SUPUESTO`.

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Se aplica si | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `situacion.tieneClientes` (fija) | clientes | opcion | `AUN_NO`, `POCOS_IRREGULARES`, `ESTABLES`, `PRODUCTO_NUEVO` | Sí | Siempre | General | ficha, embudo | Igual que en la v1. Se responde con botones |
| `situacion.productos` (fija) | negocio | lista | — | Sí | Siempre | General | ficha, personas, piezas | Productos o servicios principales que vende o venderá |
| `situacion.productoEstrella` (fija) | negocio | texto | — | Sí | Siempre | General | ficha, piezas | Lo que más vende o, si todavía no vende, aquello de lo que más se enorgullece |
| `situacion.tipoCliente` | negocio | opcion | `PERSONAS`, `EMPRESAS`, `AMBOS` | Sí | Siempre | General | ficha, personas | Si le vende a personas, a empresas o a ambos. Se responde con botones |
| `situacion.sector` | negocio | opcion | Los `id` de `docs/v2/sectores.md`, más `OTRO` | Sí | Siempre | General | ficha, calendario | Sector del negocio, elegido por el dueño en el selector |
| `situacion.sectorOtro` | negocio | texto | — | No | Siempre | General | ficha | El sector con las palabras del dueño, cuando eligió «Otro» en el selector. Se guarda tal cual, sin extractor |
| `situacion.clientesActuales` | negocio | texto | — | Sí | `tieneClientes` ≠ `AUN_NO` | General | ficha, personas | Quién le compra hoy |
| `situacion.ticketPromedio` | negocio | cantidad | moneda local por compra | No | Siempre | Conversión | ficha, embudo | Lo que gasta un cliente en una compra, solo si lo dice |
| `situacion.problemaClientes` | historia | lista | — | Sí | Siempre | General | ficha, personas | Qué le estaba pasando al cliente cuando lo buscó o, sin clientes, qué vio el dueño que la gente necesitaba, con sus palabras |
| `situacion.preocupacionesCompra` | historia | lista | — | Sí | Siempre | General | ficha, personas | Lo que le preocupaba al cliente antes de decidirse o, sin clientes, lo que la gente le pregunta sobre su idea, con sus palabras |
| `situacion.porQueLoEligen` | historia | lista | — | Sí | `tieneClientes` ≠ `AUN_NO` | Conversión | ficha, personas | Por qué el cliente terminó eligiéndolo a él, con sus palabras |
| `situacion.comoLoDescubren` | llegada | lista | — | Sí | Siempre | Alcance | ficha, calendario | Cómo supo el cliente de él: una red, una recomendación, una búsqueda, el local… |
| `situacion.dondeSeInforman` | llegada | lista | — | Sí | Siempre | Interacción | ficha | Dónde lo buscó, se informó o lo comparó el cliente antes de decidirse: Google, reseñas, su perfil en redes, conocidos… |
| `situacion.competidores` | llegada | lista | — | Sí | Siempre | General | ficha, personas | Con quién más lo comparó el cliente o a quién le compra hoy la gente |
| `situacion.porQueNoLeCompran` | llegada | lista | — | Sí | `tieneClientes` ≠ `AUN_NO` | Conversión | ficha, personas | Por qué alguien no le compra o se va con otro, con sus palabras |
| `situacion.queFunciona` | resultados | lista | — | Sí | Siempre | General | ficha, embudo | Lo que le ha funcionado hasta hoy para conseguir clientes o darse a conocer |
| `situacion.queNoFunciona` | resultados | lista | — | Sí | Siempre | General | ficha | Lo que intentó y no le funcionó; puede ser «nada todavía» |
| `situacion.canalCierre` | resultados | lista | — | Sí | Siempre | Conversión | ficha, embudo, calendario | Por dónde se concreta (o piensa concretar) la venta: WhatsApp, el local, la web… |
| `situacion.canalesActuales` | resultados | lista | — | No | Siempre | Alcance, Interacción | ficha | Dónde tiene presencia hoy (redes, mapas, web), solo si lo dice |
| `situacion.seguidores` | resultados | cantidad | personas | No | Siempre | Alcance | ficha, embudo | Seguidores en su red principal, solo si lo dice |
| `situacion.interaccionesMes` | resultados | cantidad | mensajes o consultas al mes | No | Siempre | Interacción | ficha, embudo | Mensajes, consultas o comentarios que recibe en un mes, solo si lo dice |
| `situacion.ventasMes` | resultados | cantidad | ventas o pedidos al mes | No | `tieneClientes` ≠ `AUN_NO` | Conversión | ficha, embudo | Ventas o pedidos en un mes normal, solo si lo dice |
| `situacion.clientesQueRepiten` | resultados | cantidad | % de clientes | No | `tieneClientes` ≠ `AUN_NO` | Fidelización | ficha, embudo | Porcentaje aproximado de clientes que vuelven a comprar, solo si lo dice |
| `situacion.observaciones` (fija) | — | lista | — | No | Siempre | General | ficha | Igual que en la v1: datos útiles que no encajan en otra clave, con las palabras del dueño |

**Diferencias con la v1:**

- **Salen:**
  - `situacion.clienteDeseado`: lo cubre `estrategia.publicoObjetivo` (RE-11).
  - `situacion.comparacionCompetencia`: lo cubren `porQueLoEligen` y `porQueNoLeCompran`.
  - `situacion.canalPrincipalVentas`: lo cubre `canalCierre`.
- **Cambian:**
  - `productoEstrella` pasa a obligatoria.
  - Las cifras pasan a opcionales (RE-31).

## 5. Notas para el entrevistador v2

Principios. Guían el criterio de la IA; no los revisa el código:

1. Su objetivo es entender el negocio con historias reales, no llenar casillas.
2. Pregunta por el último caso concreto. Si la respuesta es vaga, vuelve a un hecho («¿cuándo fue la última vez?»).
3. Usa lo ya dicho: la pregunta 3 sigue al cliente de la pregunta 2.
4. Si el dueño no sabe algo, lo ayuda una vez con ejemplos o rangos. Si sigue sin saberlo, sigue adelante.
5. Si el dueño respondió solo una parte de la pregunta, la repregunta pide solo la parte que faltó, sin repetir lo ya respondido.
6. Va directo a la pregunta: no comenta, no agradece ni repite lo que dijo el dueño.

Forma:

- Hasta 35 palabras, un tema y una historia (RE-21).
- 3 sugerencias de hasta 20 palabras, como ejemplos de respuesta concretos (RE-26).
- Ninguna sugerencia es «no sé».
- **Jerga prohibida:** la misma de la v1 (`docs/v1/guiones/situacion.md`, sección 5).

## 6. Evaluación de la extracción (v2)

- **Casos:** un archivo nuevo, `src/ia/evaluaciones/extraccion-situacion-v2.json`, con 8 respuestas largas de historia de negocios ficticios. Al menos uno vende a empresas y otro todavía no tiene clientes.
- **Qué se prueba:** que de una sola respuesta salgan varios datos, cada uno con su cita, y que un «no sé» parcial marque `DESCONOCIDO` solo en lo que el dueño no sabe (RE-28).
- **Cómo pasa un caso:** con el mismo criterio de la v1 (`docs/v1/guiones/situacion.md`, sección 6).
- **Umbral:** 7 de 8 casos. *Supuesto.*
- La evaluación corre con `npm run evaluar:extraccion` y gasta: se pide permiso antes.
