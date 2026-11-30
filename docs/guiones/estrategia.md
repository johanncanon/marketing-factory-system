# Guion y catálogo de Estrategia

*Versión 1 · Rebanada 3 · Mismo formato y reglas que `situacion.md` (secciones 4 y 5)*

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `ESTRATEGIA` |
| `propositoGuion` | Definir a quién le habla el negocio, por qué deberían elegirlo, de qué temas va a hablar y cómo quiere sonar |
| `maxTurnos` | 10 |
| `maxRepreguntas` | 2 por clave |

**Jerga extra prohibida** en esta fase, además de la lista de `situacion.md`: propuesta de valor, pilares, público objetivo, ROI.

## 2. Primera pregunta (fija, sin IA)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿A qué tipo de personas quiere llegar con este plan? |
| `TU` | ¿A qué tipo de personas quieres llegar con este plan? |

Sugerencias:

1. A las personas que ya me compran, para que vengan más.
2. A gente nueva que todavía no me conoce.
3. Todavía no lo tengo claro.

La primera pregunta apunta a la clave `estrategia.publicoObjetivo`.

## 3. Temas

| Orden | `id` | Nombre visible | Guía para el entrevistador |
| --- | --- | --- | --- |
| 1 | `publico` | A quién le habla | La cubre la primera pregunta. Usa lo que se dijo en Situación sobre quién compra y a quién le gustaría venderle |
| 2 | `valor` | Por qué elegirlo | Por qué alguien debería comprarle a él y no a la competencia |
| 3 | `contenido` | De qué va a hablar | De qué temas puede hablar siempre en sus redes. Las sugerencias son temas concretos de su negocio. Se buscan entre 3 y 5 temas |
| 4 | `estilo` | Cómo quiere sonar | Primero cómo quiere sonar (cercano, divertido, experto…). Después si la marca les habla de tú o de usted a sus clientes |

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `estrategia.publicoObjetivo` | publico | texto | — | Sí | DECISION | Alcance | ficha, personas | A qué personas quiere llegar con el plan; puede ser más de un grupo |
| `estrategia.propuestaValor` | valor | texto | — | Sí | DECISION | Conversión | ficha, personas, piezas | Por qué elegirlo a él y no a otro |
| `estrategia.pilares` | contenido | lista | — | Sí | DECISION | General | embudo, calendario, piezas | Temas de los que el negocio puede hablar siempre |
| `estrategia.tonoMarca` | estilo | texto | — | Sí | DECISION | General | piezas | Cómo quiere que suene la marca |
| `estrategia.tratoMarca` | estilo | opcion | `TU`, `USTED` | Sí | DECISION | General | piezas | Cómo les habla la marca a sus clientes |
| `estrategia.queEvitar` | estilo | texto | — | No | DECISION | General | piezas | Temas o estilos que no quiere usar, solo si lo dice |
