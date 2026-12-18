# Guion y catálogo de Táctica (v2)

*Versión 1 · Borrador para revisar · Mismo formato que `situacion.md` (v2)*

Según PR Smith, la táctica es el detalle de la estrategia: la mezcla de comunicación y de canales. Aquí el dueño decide su **ruta de canales**, con ayuda de la tabla de sectores (RE-40 a RE-45).

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `TACTICA` |
| `propositoGuion` | Decidir de qué temas va a hablar el negocio, en qué redes y con qué formatos, con cuál red como principal, y cuánto puede invertir en promoción |
| `maxTurnos` | 6: 3 preguntas base y hasta 3 repreguntas |
| `maxRepreguntas` | 1 por clave |

**Jerga extra prohibida**, además de la base: pilares, orgánico, pauta.

## 2. Preguntas fijas (sin IA)

### Pregunta 11 · De qué va a hablar (`temas`)

| Trato | Con clientes | Sin clientes |
| --- | --- | --- |
| `USTED` | ¿Qué le preguntan sus clientes una y otra vez antes de comprar? | ¿Qué le pregunta la gente cuando le cuenta de su negocio? |
| `TU` | ¿Qué te preguntan tus clientes una y otra vez antes de comprar? | ¿Qué te pregunta la gente cuando le cuentas de tu negocio? |

Sugerencias:

1. Cuánto cuesta y si hay descuento por cantidad.
2. Cuánto se demora y si hacen domicilios.
3. Si sirve para su caso y si tiene garantía.

*Saca: los temas de contenido. Lo que ya le preguntan es lo que la gente quiere saber.*

### Pregunta 12 · Ruta de canales (`ruta`), después de la tarjeta del sector

**Primero aparece la tarjeta del sector (RE-41).** La arma el código, no cuenta en el límite de palabras y no usa IA. Ejemplo para bienes raíces que vende a personas:

> **Para negocios de bienes raíces (personas)**
> **Para que lo conozcan, su sector suele usar:** Instagram y Facebook, con videos de recorrido de 30 a 60 segundos.
> **Para decidir, sus clientes suelen:** escribir por WhatsApp y visitar el inmueble.
> **Sus clientes le llegan hoy por:** recomendación y Facebook. **Cierra la venta por:** WhatsApp.
> **Evidencia:** alta en la red, media en el formato.
> *En Colombia, Facebook y TikTok llegan a más adultos que Instagram.*

**Después, la pregunta:**

| Trato | Texto |
| --- | --- |
| `USTED` | Viendo esto, ¿en qué redes quiere enfocarse, cuál sería la principal y qué se siente capaz de hacer: fotos, videos cortos o textos? |
| `TU` | Viendo esto, ¿en qué redes quieres enfocarte, cuál sería la principal y qué te sientes capaz de hacer: fotos, videos cortos o textos? |

Sugerencias:

1. Instagram como principal y Facebook de apoyo; puedo hacer fotos y videos cortos.
2. Facebook como principal y WhatsApp para responder; sé hacer fotos y textos.
3. LinkedIn como principal; puedo escribir textos y armar carruseles.

**Guía para la repregunta:**

- Si no dijo cuál es la principal, pregunta solo eso, con las redes que ya nombró como sugerencias.
- Si eligió una red que su sector no recomienda, se respeta, sin comentarios (RE-44).

*Saca: las redes, la principal y los formatos. La tabla da ideas y el dueño decide. Con esto, más el canal de cierre de Situación, el código arma la ruta por etapa (RE-42).*

## 3. Temas

| Orden | `id` | Nombre visible | Pregunta | Claves |
| --- | --- | --- | --- | --- |
| 1 | `temas` | De qué va a hablar | 11 (fija) | `pilares` |
| 2 | `ruta` | Dónde va a estar | 12 (fija, tras la tarjeta) | `canalesQuiere`, `redPrincipal`, `formatosPuede` |
| 3 | `presupuesto` | Cuánto puede invertir | 13 (IA) | `presupuestoMes` |

### Pregunta 13 · Cuánto puede invertir (`presupuesto`)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿Alguna vez ha pagado anuncios o promociones? ¿Cuánto podría invertir al mes, aunque sea nada por ahora? |
| `TU` | ¿Alguna vez has pagado anuncios o promociones? ¿Cuánto podrías invertir al mes, aunque sea nada por ahora? |

**Guía:**

- Las sugerencias son rangos en moneda local, e incluyen «Nada por ahora».
- Aquí el consultor aclara que el plan es de contenido orgánico y que la pauta se maneja aparte (RE-31).

*Saca: el presupuesto.*

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `tactica.pilares` | temas | lista | — | Sí | DECISION | General | embudo, calendario, piezas | Lo que sus clientes le preguntan una y otra vez antes de comprar. De ahí salen los temas de los que el negocio puede hablar siempre |
| `tactica.canalesQuiere` | ruta | lista | — | Sí | DECISION | Alcance, Interacción | ficha, embudo, calendario, piezas | Redes o medios en los que quiere enfocarse, incluida la principal |
| `tactica.redPrincipal` | ruta | texto | — | Sí | DECISION | Alcance | ficha, calendario | La red en la que más se va a enfocar para que lo conozcan |
| `tactica.formatosPuede` | ruta | lista | — | Sí | HECHO | General | calendario, piezas | Lo que se siente capaz de hacer de verdad: fotos, videos cortos, textos, carruseles… |
| `tactica.canalesDescarta` | ruta | lista | — | No | DECISION | General | calendario | Redes o medios que no quiere usar, solo si lo dice |
| `tactica.presupuestoMes` | presupuesto | cantidad | moneda local al mes | Sí | DECISION | General | ficha, calendario | Lo que podría invertir al mes en anuncios o promociones; 0 si dice «nada por ahora» |

**Diferencias con la v1:**

- `tactica.pilares` llega desde Estrategia.
- `tactica.redPrincipal` es nueva.
- `quienProduce` y `horasSemana` pasan a Acción (RE-11).

**La ruta de canales no es una clave del catálogo:** la arma el código con estas claves, `situacion.canalCierre`, `situacion.dondeSeInforman` y la fila del sector (RE-42).
