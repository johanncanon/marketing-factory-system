# Guion de Objetivos (v3)

*Versión 0.1 · 25 de diciembre de 2026 · Fuente: `docs/v3/ensayos/aprendizajes.md` y `casos.md` (C-13 a C-15) · Reglas: `docs/v3/reglas-entrevista.md`*

Los ejemplos están escritos para el trato USTED. La IA los adapta al trato del proyecto. Las preguntas de botón traen los dos textos porque no usan IA (RE-64).

## 1. Frase de la fase

> «En ___ meses quiero ___, y lo sabré cuando ___».

La fase cierra cuando el dueño confirma esta frase en la devolución (RE-06, RE-41). La devolución trae la frase completa, no solo la lista de decisiones (C-15).

## 2. Preguntas de botón

### B1 · `objetivos.etapaPrioritaria`

Es la primera pantalla de la fase. Deja una caja de texto opcional para que diga por qué.

- **USTED:** «De todo lo que me contó, ¿qué es lo que más le urge lograr primero?»
- **TU:** «De todo lo que me contaste, ¿qué es lo que más te urge lograr primero?»
- **Botones:** «Que más gente me conozca» (`ALCANCE`) · «Que me escriban más» (`INTERACCION`) · «Vender más» (`CONVERSION`) · «Que mis clientes vuelvan» (`FIDELIZACION`, solo si tiene clientes)

## 3. Agenda de objetivos

En este orden. Cada objetivo trae su contrato (RE-07).

### O1 · Qué le urge primero

- **Claves:** `objetivos.etapaPrioritaria`
- **Respuesta suficiente:** el botón elegido y, si escribió o dictó algo, lo que decidió al final.
- **Ancla:** lo que contó en Situación, que llega en la nota de trabajo.
- **Pregunta de ejemplo:** «De todo lo que me contó, ¿qué es lo que más le urge lograr primero?» (C-13)
- **Rescate:** «Si solo pudiera lograr una de esas este año, ¿cuál elegiría?» (adaptado de C-13)
- **«No sé» probable:** ninguno de verdad. «Todo me urge» con una autocorrección («no, más bien primero que me conozcan») ya es una decisión (RE-26).
- **Ayuda:** no hace falta. El extractor se queda con lo decidido al final, sin limpiar la cita (C-13, RE-22).

### O2 · La meta, el plazo y cómo sabrá que lo logró

- **Claves:** `objetivos.plazoPlan`, `objetivos.metaPrincipal` y `objetivos.indicador`
- **Respuesta suficiente:**
  - un plazo en meses;
  - una señal que el dueño pueda ver, dicha con sus palabras;
  - la meta con sus niveles y condiciones, si los hay («1 o 2 clientas para empezar, y unos 4 al mes más adelante»).
- **Ancla:** la frase con que respondió O1, en una línea de «Retoma» («nadie sabe que yo hago esto, fuera de la familia»).
- **Pregunta de ejemplo:** «¿En cuántos meses quiere ver un cambio, y cómo se daría cuenta de que lo logró?» (C-14)
- **Rescate:** «Por ejemplo: ¿cuántas personas que no son de su familia le escriben al mes?» (C-14)
- **«No sé» probable:** es una decisión pendiente: «no sé si cinco es poquito o es mucho».
- **Ayuda:** un criterio, no un número. El panel toma el criterio curado del sector (RE-52) y lo convierte en consecuencia: «En servicios para el hogar, más o menos 1 de cada 3 personas que escriben termina contratando. Con 5 al mes serían 1 o 2 clientes. ¿Eso le sirve para empezar?» (C-14). El sistema no ofrece una meta. Si no hay criterio para el sector, lo dice (RE-53).

Si la meta depende de algo que no se ha decidido (el precio, la capacidad), se anota en la nota de trabajo como pendiente para Táctica y para Acción (RE-10, C-14). No se fuerza aquí.

## 4. Variantes sin clientes

Cuando `situacion.tieneClientes` vale `AUN_NO`:

- **B1** no muestra «Que mis clientes vuelvan» (C-13).
- **La señal de O2** suele ser que le escriba gente que no conoce, «que no sea ni la tía ni la prima» (C-14). La pregunta de rescate ya va en esa dirección.
- **La meta** casi siempre es una decisión pendiente, así que la ayuda de criterio es la más probable.

La variante con clientes no se probó en simulación (sección 12 de aprendizajes).

## 5. Catálogo

| Clave | Tipo | Opciones o unidad | Obligatoria | Naturaleza | Quién la usa |
| --- | --- | --- | --- | --- | --- |
| `objetivos.etapaPrioritaria` | opcion | `ALCANCE`, `INTERACCION`, `CONVERSION`, `FIDELIZACION` | Sí | DECISION | Embudo (pesos de las etapas); ficha |
| `objetivos.plazoPlan` | cantidad | meses | Sí | DECISION | Fija (RE-03). Código: semanas del plan (`src/dominio/plan.ts`). Ficha, embudo y calendario |
| `objetivos.metaPrincipal` | texto | — | Sí | DECISION | Ficha e indicadores del embudo (RN-48); observaciones de Táctica, Acción y Control (RE-33) |
| `objetivos.indicador` | texto | — | Sí | DECISION | Indicadores del embudo (RN-48); variante de Control (RE-56) |

Los usos marcados V3-6, V3-7 o V3-8 son propuestas: quedan Pendiente hasta los prompts de esas rebanadas, donde las decide el usuario.

Notas:

- `objetivos.metaPrincipal` conserva el nombre de la v1, pero guarda la meta con sus niveles y condiciones, tal como las dijo el dueño (C-15, RE-33).
- La v1 pedía una meta por etapa (`objetivos.metaAlcance` y las otras tres). La v3 no las pregunta: la ficha v3 las deduce de `objetivos.metaPrincipal` y `objetivos.indicador`, marcadas como propuesta, y el consultor las aprueba con la ficha (V3-7) (decidido por el usuario).

## 6. Topes de turnos

- **Tope de turnos de la IA:** 6, sin contar la pregunta de botón. Decidido por el usuario (RE-11). La simulación usó 2 preguntas y 1 ayuda.
- **Ayudas por objetivo:** máximo 2; después, hipótesis (RE-18).
