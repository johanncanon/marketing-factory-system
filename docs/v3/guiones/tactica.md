# Guion de Táctica (v3)

*Versión 0.1 · 25 de diciembre de 2026 · Fuente: `docs/v3/ensayos/aprendizajes.md` y `casos.md` (C-22 a C-26) · Reglas: `docs/v3/reglas-entrevista.md`*

Los ejemplos están escritos para el trato USTED. La IA los adapta al trato del proyecto. Las preguntas de botón traen los dos textos porque no usan IA (RE-64).

## 1. Frase de la fase

> «Voy a hablar de ___. Estaré en ___ como red principal y en ___ de apoyo, con ___. Cobro ___, y después del primer mensaje el paso siguiente es ___».

La fase cierra cuando el dueño confirma esta frase en la devolución (RE-06, RE-41). «Voy a hablar de ___» no se pregunta: los temas se proponen en la devolución (RE-09, C-26).

## 2. Preguntas de botón

### B1 · `tactica.presupuestoMes`

Va cuando la agenda llega a O4. Deja una caja de texto opcional, y si el dueño dice una cifra, se guarda la cifra y no solo el rango (C-25).

- **USTED:** «¿Tiene algo de dinero al mes para promocionar publicaciones, aunque sea poco?»
- **TU:** «¿Tienes algo de dinero al mes para promocionar publicaciones, aunque sea poco?»
- **Botones:** «Nada por ahora» · «Menos de 50 mil» · «Entre 50 y 150 mil» · «Más de 150 mil»
- Por ahora, los rangos van en pesos colombianos: los clientes de hoy son de Colombia. A futuro, el sistema puede atender clientes de otros países de Latinoamérica que pagan en dólares, y habrá que sumar rangos en dólares. Eso queda fuera de la v3.

## 3. Agenda de objetivos

En este orden. La agenda empieza por lo que Estrategia dejó como obstáculo, si es de esta fase (RE-10, C-21). Cada objetivo trae su contrato (RE-07).

### O1 · Cuánto cobra, cómo y qué da de más

- **Claves:** `tactica.precio`, `tactica.modeloCobro` y `tactica.extraOferta`
- **Respuesta suficiente:** un precio o un rango, la unidad de cobro (por hora, por trabajo, por mes) y qué incluye y qué no. El extra es opcional; si queda en duda, se guarda con su razón.
- **Ancla:** un trabajo real, empezando por el hecho (cuánto le tomó) y después la decisión (cuánto cobrar) (RE-17).
- **Pregunta de ejemplo:** «Piense en el clóset de su prima: ¿cuántas horas le tomó, y cuánto le habría parecido justo cobrarle por ese trabajo?» (C-22)
- **Rescate:** «Si lo piensa por horas, ¿cuánto quisiera ganar por cada hora de ese trabajo?» (adaptado de C-22)
- **«No sé» probable:** es una decisión pendiente: «no sé si la gente pagaría eso».
- **Ayuda:** un criterio de valor, que el panel propone por sí mismo (RE-44). Muestra lo que gana el cliente con los costos que salieron en Situación (`situacion.costoProblema`) y ofrece un extra en vez de un descuento: «Más que bajar el precio, mostremos lo que gana: su prima perdía tiempo cada mañana y compraba ropa repetida» (C-22). Si no hay precios de referencia confiables para el sector, lo dice y no inventa un número (RE-53).

### O2 · Red principal, red de apoyo y lo que puede producir

- **Claves:** `tactica.redPrincipal`, `tactica.redSecundaria` y `tactica.formatosPuede`
- **Respuesta suficiente:** la red principal con su función, la red de apoyo si la hay, con la suya (por ejemplo, la difusión entre conocidos), y los formatos que puede hacer, con sus límites («videos cortos de pronto, pero sin salir yo»). Con «Las dos», la red principal y la de apoyo van por tipo de cliente, y se guardan con su condición: «Instagram para personas; LinkedIn para empresas» (RE-55, decidido por el usuario).
- **Ancla:** la tarjeta del sector (o del sector parecido), con lo que el dueño hace hoy y la nota de Colombia como contraste (RE-55, C-23). Con un sector nuevo (RE-73) no hay tarjeta: el ancla es dónde le llegan hoy los contactos.
- **Pregunta de ejemplo:** «Viendo esto, ¿en qué red se va a enfocar primero, y qué se siente capaz de hacer: fotos, videos cortos o textos?» (C-23)
- **Rescate:** «¿En cuál de esas redes están hoy las personas que más la recomiendan?» (adaptado de C-23)
- **«No sé» probable:** es una decisión pendiente: «¿las dos?».
- **Ayuda:** un criterio: la recomendación con red principal y red secundaria, la función de cada una y de dónde sale cada punto («Según su sector», «Según su caso») (RE-55, C-23). La entrevista no fija la fórmula de las publicaciones. Con «Las dos», una recomendación por tipo de cliente (decidido por el usuario). Con un sector nuevo, la recomendación sale solo del caso («Según su caso») (Supuesto, RE-73).

Hasta la V3-6 no hay tarjeta. Mientras tanto, O2 se pregunta sin tarjeta, anclado en dónde le llegan hoy los contactos.

### O3 · Qué pasa después del primer mensaje

- **Claves:** `tactica.pasoSiguiente`
- **Respuesta suficiente:** un paso concreto que la persona puede dar (mandar una foto, elegir un día, pedir una visita), con las dudas que tenga el dueño y el remedio que él mismo proponga.
- **Ancla:** la última persona que le escribió y lo que pasó (C-24).
- **Pregunta de ejemplo:** «La próxima vez que alguien le escriba preguntando, ¿qué le va a pedir o proponer para que la conversación siga?» (C-24)
- **Rescate:** «Con Sandra, ¿qué le habría podido pedir para que la conversación no quedara ahí?» (adaptado de C-24)
- **«No sé» probable:** es una decisión pendiente.
- **Ayuda:** un criterio con ejemplos que ya salieron en la devolución de Estrategia: pedir una foto o proponer una visita (C-21). La pregunta no pide un «llamado a la acción».

### O4 · Dinero para promocionar

- **Claves:** `tactica.presupuestoMes`
- **Respuesta suficiente:** el botón y, si la dice, la cifra.
- **Ancla:** lo que contó de sus ingresos actuales con el negocio.
- **Pregunta de ejemplo:** «¿Tiene algo de dinero al mes para promocionar publicaciones, aunque sea poco?» (C-25)
- **Rescate:** «Aunque sea poco, ¿cuánto podría poner al mes sin que le haga falta?» (adaptado de C-25)
- **«No sé» probable:** nunca lo ha observado: no sabe cómo se promociona una publicación.
- **Ayuda:** no se explica a mitad de la fase (C-25). La devolución aclara que el plan es de contenido orgánico y que promocionar se maneja aparte (C-26).

### En la devolución, sin preguntar: los temas

`tactica.temas` no se pregunta. La devolución propone temas, marcados como propuesta del consultor, cada uno con la fase de donde sale (por ejemplo, las preocupaciones antes de comprar de Situación), y el dueño los confirma (C-26, RE-09). Propone entre 3 y 5 (decidido por el usuario); en la simulación fueron 4.

## 4. Variantes sin clientes

Cuando `situacion.tieneClientes` vale `AUN_NO`:

- **O1** ancla el precio en el único trabajo real, aunque haya sido gratis (C-22).
- **O3** ancla el paso siguiente en la última persona que preguntó y no contrató (C-24).
- **La observación de la devolución** cruza el precio con la meta de Objetivos, citando la meta con sus condiciones (C-26, RE-33).

La variante con clientes no se probó en simulación (sección 12 de aprendizajes).

## 5. Catálogo

| Clave | Tipo | Opciones o unidad | Obligatoria | Naturaleza | Quién la usa |
| --- | --- | --- | --- | --- | --- |
| `tactica.precio` | cantidad | moneda local por unidad de cobro | Sí | DECISION | Ficha (V3-7); observación de la meta en la devolución (RE-33); piezas de oferta |
| `tactica.modeloCobro` | texto | — | Sí | DECISION | Ficha (V3-7); piezas |
| `tactica.extraOferta` | texto | — | No | DECISION | Ficha y piezas (V3-7) |
| `tactica.redPrincipal` | texto | — | Sí | DECISION | Calendario (canal principal, V3-8; Pendiente: cómo lo lee con una red por tipo de cliente, RE-55); ficha y embudo (V3-7) |
| `tactica.redSecundaria` | texto | — | No | DECISION | Calendario (V3-8); ficha (V3-7) |
| `tactica.formatosPuede` | lista | — | Sí | HECHO | Calendario y piezas: formatos permitidos |
| `tactica.pasoSiguiente` | texto | — | Sí | DECISION | Piezas: lo que pide el texto al final de cada publicación (V3-8); embudo (V3-7) |
| `tactica.presupuestoMes` | cantidad | moneda local al mes | Sí | DECISION | Ficha; primer cambio de Control |
| `tactica.temas` | lista | — | Sí | DECISION | Pilares de la ficha y calendario (V3-7) |

Los usos marcados V3-6, V3-7 o V3-8 son propuestas: quedan Pendiente hasta los prompts de esas rebanadas, donde las decide el usuario.

Notas:

- `tactica.formatosPuede` y `tactica.presupuestoMes` conservan el nombre de la v1.
- La v1 tenía `tactica.canalesQuiere` (una lista). La v3 lo separa en red principal y red de apoyo, cada una con su función (RE-55).
- Quién produce y cuántas horas tiene pasan a Acción (`accion.quienProduce` y `accion.horasSemana`), porque son parte de su frase.

## 6. Topes de turnos

- **Tope de turnos de la IA:** 10. Decidido por el usuario (RE-11). La simulación usó 4 preguntas, 2 ayudas y 1 recomendación.
- **Ayudas por objetivo:** máximo 2; después, hipótesis (RE-18).
