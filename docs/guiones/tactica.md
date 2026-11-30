# Guion y catálogo de Táctica

*Versión 1 · Rebanada 3 · Mismo formato y reglas que `situacion.md` (secciones 4 y 5)*

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `TACTICA` |
| `propositoGuion` | Saber dónde quiere estar el negocio y con qué recursos reales cuenta: dinero, personas, tiempo y formatos que puede producir |
| `maxTurnos` | 10 |
| `maxRepreguntas` | 2 por clave |

## 2. Primera pregunta (fija, sin IA)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿En qué redes o medios le gustaría que estuviera el negocio? |
| `TU` | ¿En qué redes o medios te gustaría que estuviera el negocio? |

Sugerencias:

1. En Instagram y WhatsApp.
2. En Facebook y Google Maps.
3. En los que mejor me funcionen, no sé cuáles.

La primera pregunta apunta a la clave `tactica.canalesQuiere`.

## 3. Temas

| Orden | `id` | Nombre visible | Guía para el entrevistador |
| --- | --- | --- | --- |
| 1 | `canales` | Dónde va a estar | La cubre la primera pregunta. Si menciona canales que no quiere usar, se guardan solos |
| 2 | `recursos` | Con qué cuenta | Una cosa por pregunta: cuánto dinero puede invertir al mes (incluye "nada por ahora" como sugerencia), quién hará el contenido y cuántas horas a la semana le puede dedicar |
| 3 | `formatos` | Qué puede producir | Qué puede hacer de verdad: fotos, videos cortos, textos, historias… |

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `tactica.canalesQuiere` | canales | lista | — | Sí | DECISION | Alcance, Interacción | embudo, calendario, piezas | Redes o medios donde quiere estar |
| `tactica.canalesDescarta` | canales | lista | — | No | DECISION | General | calendario | Redes o medios que no quiere usar, solo si lo dice |
| `tactica.presupuestoMes` | recursos | cantidad | moneda local al mes | Sí | DECISION | General | ficha, calendario | Dinero que puede invertir al mes en promoción; 0 si dice "nada" |
| `tactica.quienProduce` | recursos | texto | — | Sí | HECHO | General | ficha, calendario | Quién hará el contenido |
| `tactica.horasSemana` | recursos | cantidad | horas por semana | Sí | HECHO | General | calendario | Horas a la semana que puede dedicarle al contenido |
| `tactica.formatosPuede` | formatos | lista | — | Sí | HECHO | General | calendario, piezas | Formatos que puede producir de verdad |
