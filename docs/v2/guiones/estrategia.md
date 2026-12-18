# Guion y catálogo de Estrategia (v2)

*Versión 1 · Borrador para revisar · Mismo formato que `situacion.md` (v2)*

Según PR Smith, es la parte más corta y la más importante. Cada decisión se amarra a un hecho que el dueño ya contó en Situación (RE-20).

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `ESTRATEGIA` |
| `propositoGuion` | Decidir, a partir de lo que ya contó, a quién quiere atraer más, cuál es su sello, qué le impide crecer y cómo suena su marca |
| `maxTurnos` | 7: 4 preguntas base y hasta 3 repreguntas |
| `maxRepreguntas` | 1 por clave |

**Jerga extra prohibida**, además de la base: propuesta de valor, pilares, público objetivo, ROI.

## 2. Pregunta fija (sin IA)

### Pregunta 7 · A quién quiere atraer (`publico`)

| Trato | Con clientes | Sin clientes |
| --- | --- | --- |
| `USTED` | De los clientes que me describió, ¿a cuáles quiere atraer más, y por qué esos? | De las personas que me describió, ¿a cuáles quiere atraer primero, y por qué esas? |
| `TU` | De los clientes que me describiste, ¿a cuáles quieres atraer más, y por qué esos? | De las personas que me describiste, ¿a cuáles quieres atraer primero, y por qué esas? |

Sugerencias:

1. A los que ya me compran, para que vuelvan más seguido.
2. A empresas como mi último cliente, porque compran más.
3. A la gente joven del barrio, porque es la que más pregunta.

*Saca: a quién apunta el plan. Se amarra a lo que contó en Situación; así no se repite el «a quién le gustaría venderle».*

## 3. Temas

| Orden | `id` | Nombre visible | Pregunta | Claves |
| --- | --- | --- | --- | --- |
| 1 | `publico` | A quién quiere atraer | 7 (fija) | `publicoObjetivo` |
| 2 | `sello` | Su sello | 8 (IA) | `propuestaValor` |
| 3 | `obstaculo` | Lo que lo frena | 9 (IA) | `obstaculo` |
| 4 | `voz` | Cómo suena | 10 (IA) | `tonoMarca`, `tratoMarca`, `queEvitar` |

### Pregunta 8 · Su sello (`sello`)

| Trato | Con clientes | Sin clientes |
| --- | --- | --- |
| `USTED` | De las razones por las que lo eligen, ¿cuál quiere que sea su sello, lo que la gente recuerde de usted? | De lo que vio que la gente necesitaba, ¿qué quiere que la gente recuerde de usted? |
| `TU` | De las razones por las que te eligen, ¿cuál quieres que sea tu sello, lo que la gente recuerde de ti? | De lo que viste que la gente necesitaba, ¿qué quieres que la gente recuerde de ti? |

**Guía:** las sugerencias toman las razones que el dueño dio en la pregunta 2 (`situacion.porQueLoEligen`), con sus palabras.

*Saca: la propuesta de valor. Se decide sobre un hecho, no se inventa.*

### Pregunta 9 · Lo que lo frena (`obstaculo`)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿Qué es lo que más le impide hoy conseguir más clientes como esos? |
| `TU` | ¿Qué es lo que más te impide hoy conseguir más clientes como esos? |

**Guía:** «esos» son los clientes que eligió en la pregunta 7. Las sugerencias son obstáculos concretos (poco tiempo para publicar, nadie lo encuentra en Google, se van por precio), no genéricos.

*Saca: el mayor obstáculo. Es un dato nuevo: PR Smith dice que la estrategia debe esquivarlo.*

### Pregunta 10 · Cómo suena (`voz`)

| Trato | Texto |
| --- | --- |
| `USTED` | Cuando le responde a un cliente por mensaje, ¿cómo le habla: de tú o de usted, más serio o más cercano? ¿Así quiere que suene su marca? ¿Hay algo que nunca diría? |
| `TU` | Cuando le respondes a un cliente por mensaje, ¿cómo le hablas: de tú o de usted, más serio o más cercano? ¿Así quieres que suene tu marca? ¿Hay algo que nunca dirías? |

**Guía:** parte de cómo habla hoy y, desde ahí, decide. «Nada en particular» es una respuesta válida para lo que nunca diría.

*Saca: el tono, el trato y lo que la marca evita.*

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `estrategia.publicoObjetivo` | publico | texto | — | Sí | DECISION | Alcance | ficha, personas | A cuáles de los clientes que describió quiere atraer más, y por qué esos; puede ser más de un grupo |
| `estrategia.propuestaValor` (fija) | sello | texto | — | Sí | DECISION | Conversión | ficha, personas, piezas | La razón por la que lo eligen que quiere convertir en su sello: lo que la gente debe recordar de él |
| `estrategia.obstaculo` | obstaculo | texto | — | Sí | HECHO | General | ficha, embudo | Lo que más le impide hoy conseguir más clientes como los que quiere atraer |
| `estrategia.tonoMarca` (fija) | voz | texto | — | Sí | DECISION | General | piezas | Cómo quiere que suene la marca, partiendo de cómo les habla hoy a sus clientes |
| `estrategia.tratoMarca` (fija) | voz | opcion | `TU`, `USTED` | Sí | DECISION | General | piezas | Cómo les habla la marca a sus clientes |
| `estrategia.queEvitar` (fija) | voz | texto | — | Sí | DECISION | General | piezas | Lo que la marca nunca diría: palabras, temas o estilos. Puede ser «nada en particular» |

**Diferencias con la v1:**

- `estrategia.pilares` pasa a Táctica como `tactica.pilares` (pregunta 11). No rompe nada: la Fase 2 no la lee por su nombre (RE-04).
- `queEvitar` pasa a obligatoria y entra en la pregunta 10.
- `obstaculo` es nueva.
