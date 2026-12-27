# Boceto de la pantalla de la entrevista (v3)

*Versión 0.1 · 27 de diciembre de 2026 · V3-0, paso 5 · Reglas: `docs/v3/reglas-entrevista.md` · Ejemplos: `docs/v3/ensayos/casos.md` · Tarjeta: `docs/v3/sectores.md`*

## Cómo se usa este archivo

- **Qué es:** un boceto en texto de cada estado de la pantalla de la entrevista v3 y de las pantallas de la V3-1. Cada rebanada construye la parte que necesita a partir de aquí, y el pulido visual va en la V3-9 (RE-70).
- **Qué no es:** un diseño visual. Los tamaños, colores y espacios se deciden en cada rebanada, con capturas de la pantalla real.
- **Los ejemplos** están escritos para el trato USTED. Los textos entre corchetes son botones. Debajo de cada boceto se dice de dónde sale:
  - «Tomado de C-xx»: el texto es literal;
  - «Basado en C-xx»: el caso con un ajuste, que se dice.
- **Estados de las decisiones:**
  - lo que manda una regla RE-xx o RN-xx se cita;
  - lo que decidí para el boceto, sin regla que lo diga, va marcado **(Supuesto)**: se usa mientras el usuario no lo corrija;
  - lo que falta decidir va como «Pendiente: …».

| Estado | Sección | Rebanada |
| --- | --- | --- |
| Disposición general y avance | 1 | V3-1 |
| Preguntas de botón | 2 | V3-2 |
| Pregunta de la IA con «Queda» y «Retoma» | 3 | V3-3 |
| Responder y dictar | 4 | V3-2 |
| Corregir un chip | 5 | V3-3 |
| Panel del consultor, ayuda y botón «Ayúdame» | 6 | V3-5 |
| Tarjeta del sector y recomendación | 7 | V3-6 |
| Devolución con «Confirmar» y «Corregir» | 8 | V3-4 |
| Espera, errores y tope de gasto | 9 | V3-3 |
| Pantallas de la V3-1: versión, prueba y punto de guardado | 10 | V3-1 |

## 1. Disposición general y avance

Se conserva la disposición de la v1: desde 1280 px, la conversación a la izquierda y, fija a la derecha, una columna de 22 rem con el avance y el panel del consultor (`app/proyectos/[id]/entrevista/page.tsx`).

```
┌──────────────────────────────────────────────┬──────────────────────────┐
│ ← Proyectos                                   │ Fase 2 de 6              │
│ Organización de espacios  [v3] [Prueba]       │ ■■□□□□                   │
│ Objetivos                                     │ 1 de 2 objetivos         │
│                                               │ ✓ Qué le urge primero    │
│ (mensajes de la fase)                         │ ● La meta, el plazo y    │
│                                               │   cómo sabrá que lo logró│
│ (pregunta en curso)                           ├──────────────────────────┤
│                                               │ Panel del consultor  ▸   │
│ (caja de respuesta)                           │            [Ayúdame]     │
│                                               │                          │
│ Fases anteriores (devoluciones confirmadas)   │                          │
└──────────────────────────────────────────────┴──────────────────────────┘
```

- **El avance** muestra la fase («Fase 2 de 6», RN-25) y los objetivos cubiertos («1 de 2 objetivos»), contando los que quedaron como hipótesis (RE-07, decidido por el usuario). Los nombres son los títulos de la agenda del guion **(Supuesto)**. Cada objetivo se ve en uno de cuatro estados **(Supuesto)**:
  - cubierto (✓);
  - en curso (●);
  - por preguntar (○);
  - hipótesis: cuenta como cubierto y lleva la marca «Por confirmar».
- **Las etiquetas de versión y de prueba** junto al nombre del proyecto **(Supuesto)**. RE-01 y RE-67 las piden en la lista de proyectos (sección 10); aquí se repiten para que el consultor sepa en qué proyecto está.
- **Las fases anteriores** quedan debajo de la conversación, con su devolución confirmada y editable, como en la v1 (RN-25).
- **No hay selector de modelo** (RE-65).

## 2. Preguntas de botón

Son solo para los datos cerrados de los guiones, tienen su texto para USTED y para TU, y no usan IA (RE-64). Cada una deja una caja de texto opcional.

### Primera pantalla de Situación

Las preguntas B1 a B3 van juntas, antes de la primera pregunta de la IA. B4 aparece debajo solo si el dueño eligió «Otro» (guion de Situación).

```
Para empezar, ¿su negocio ya tiene clientes?
[Todavía no] [Sí, pero pocos o de vez en cuando]
[Sí, clientes frecuentes] [Sí, y voy a lanzar algo nuevo]
( caja opcional )

¿Le vende a personas o a empresas?
[Personas] [Empresas] [Las dos]
( caja opcional )

¿En qué sector está su negocio?
[Servicios técnicos para empresas y software] [Bienes raíces]
[Restaurantes y comida] [Belleza, salones y spa] … [ONG y fundaciones]
[Otro]
( caja opcional; con «Otro»: «¿Qué hace su negocio?» )

De la lista, ¿a cuál se parece más lo que usted hace?      ← solo con «Otro»
[Servicios técnicos para empresas y software] … [ONG y fundaciones]
[Ninguno se parece]
( caja opcional )

                                                        [Continuar]
```

- **Un botón elegido** queda marcado y se puede cambiar antes de «Continuar» **(Supuesto)**.
- **Con «Otro»,** la caja de B3 pide qué hace el negocio y es obligatoria para continuar, porque de ahí sale el nombre de un sector nuevo (guion de Situación, RE-73). El rótulo «¿Qué hace su negocio?» es **(Supuesto)**.
- **«Continuar»** se habilita cuando están respondidas las preguntas obligatorias y envía, en un solo paso, cada botón con su caja **(Supuesto)**.
- **«Ninguno se parece»** va al final de B4, separado de los sectores (RE-73) **(Supuesto: la posición)**. Con ese botón, el sector se nombra en el primer «Queda» de la fase (sección 3).
- **Los 15 sectores** van en una cuadrícula de botones, en el orden de `docs/v3/sectores.md` **(Supuesto)**.
- **En la conversación** queda el botón elegido y, debajo, lo escrito en la caja **(Supuesto)**, como se transcribieron C-13 y C-25.

### En las demás fases

Van solas, en su momento de la agenda: la pregunta, sus botones, la caja opcional y «Enviar» **(Supuesto: el botón «Enviar»)**.

- **Objetivos, B1:** es la primera pantalla de la fase. «Que mis clientes vuelvan» aparece solo si el negocio tiene clientes (C-13).
- **Táctica, B1:** cuando la agenda llega a O4. Si el dueño dice una cifra en la caja, se guarda la cifra (C-25).
- **Estrategia, B1:** solo si el trato no quedó claro con el mensaje real de O3.

## 3. Pregunta de la IA con «Queda» y «Retoma»

La pregunta tiene hasta cuatro partes, en este orden (RE-27):

```
┌─ Queda en Acción ──────────────────────────────────────────────────┐
│ [a veces le muestra las publicaciones a su hermana antes de        │
│  subirlas ✎]                                                       │
│ [El segundo trabajo para fotos: el clóset de su tía o el suyo ✎]   │
│ [Su hermana puede grabar hasta febrero ✎]                          │
└────────────────────────────────────────────────────────────────────┘
Retoma de Objetivos: «que me escriban unas 5 personas al mes que no me conocen, y que 1 o 2 contraten».
Cuando le escriba alguien, ¿cómo va a saber si es una desconocida y por dónde la encontró (Instagram, Facebook, alguien que la recomendó)? ¿Dónde lo anotaría?
```

*Tomado de C-36: el primer turno de Control, que trae las correcciones de la devolución de Acción (RE-50).*

- **«Queda»** va solo cuando hay algo que confirmar (RE-19). Cada elemento es un chip que se puede corregir (sección 5).
  - Un chip **dicho** tiene borde continuo. Un chip **deducido** tiene borde punteado y su invitación a negarlo (C-30, sección 5) **(Supuesto: la forma del borde)**.
  - Si el dato es de otra fase, la cabecera lo dice: «Queda en Acción» (C-36).
  - Una fecha corregida es un chip con su motivo: «empieza el martes 12 de enero de 2027. (El lunes 11 es festivo de Reyes.)» (C-28, RE-54).
  - Con «Ninguno se parece» en B4, el primer «Queda» de Situación trae el sector nuevo como chip deducido: «Su sector: organización de espacios (si no es así, dígalo)» (RE-73, adaptado de C-07).
  - Una tarea previa va como chip, en su propia línea: «Pendiente antes de publicar: pedirle permiso a su prima para usar las fotos» (C-28, RE-38). Que se pueda corregir como los demás chips es **(Supuesto)**.
- **«Retoma»** es una línea con las palabras del dueño, entre comillas, solo cuando la pregunta depende de algo dicho (RE-27). Si viene de otra fase, la nombra: «Retoma de Objetivos» (C-36).
- **La entrada** nombra la fuente de la suposición: «Por lo que contó…» o «En negocios como el suyo…». Nunca dice «hipótesis» (RE-27).
- **La pregunta** tiene 35 palabras o menos (RE-28). Si se pasa o trae jerga, el aviso va al panel y no a esta pantalla.
- **Las ideas no aparecen aquí:** ni observaciones ni consejos a mitad de la fase (RE-37).
- **Encaminar** (RE-10): cuando el dueño preguntó algo de otra fase y el turno publica una pregunta, una línea antes de la pregunta lo encamina, después de «Retoma» **(Supuesto: la posición)**. Si el mismo turno es «ayudar», no hay pregunta nueva, y el encaminamiento va dentro de la ayuda del panel, como en C-10 (sección 6).

### Variante: la suposición del sector

Situación, O4, desde la V3-6. Los botones son siempre los mismos, con caja de texto (RE-64). Se arma con la fila del sector (`sectores.md`, sección 5):

```
En negocios del hogar parecidos al suyo, antes de contratar la gente
pide recomendaciones en Google, en Facebook o a herramientas de IA.
Suele cerrarse por WhatsApp después de una visita a la casa
(criterio del consultor).
¿Así espera que la encuentren y la contraten a usted?
[Así mismo] [Parecido, pero…] [Es distinto]
( caja opcional )
```

*Basado en C-10, ajustado a la tabla de `sectores.md`:*

- *En Construcción para personas, Instagram es «Sin fuente», así que la suposición no dice que ahí lo descubren. El consultor lo decide en la sesión.*
- *El cierre no tiene fuente, así que va marcado como criterio del consultor (decidido por el usuario, `sectores.md` sección 5).*
- *No hay botón «No sé» (RE-25).*

La marca «(criterio del consultor)» va en la misma línea, con letra más tenue **(Supuesto)**.

### Variante: opciones con las palabras del dueño

Solo después de un intento abierto, y con las frases que el dueño ya dijo (RE-16). Los botones son dinámicos: los escribe el turno.

```
Dijo tres cosas que su prima diría de usted. Si la gente solo pudiera
recordar una, ¿cuál quiere que sea?
[Que ahora encuentran todo] [Que no se sienten juzgadas por el desorden]
[Que las ayudo a soltar cosas sin pesar] [Otra]
( caja opcional )
```

*Tomado de C-18.*

- **Tocar un botón dinámico** agrega su texto al final de la caja, sin borrar lo escrito, y se guarda qué botón se usó (RN-13, que la v3 conserva).
- **«Otra»** solo pone el cursor en la caja para que el dueño diga la suya **(Supuesto)**.

## 4. Responder y dictar

```
┌────────────────────────────────────────────────────────────────────┐
│ Respuesta del dueño…                                               │
│                                                                    │
│ Para dictar, use el dictado del equipo (Fn dos veces)     [Enviar] │
└────────────────────────────────────────────────────────────────────┘
```

- **No hay botón «No sé»** (RE-25). El dueño dice lo que pasa, y la IA clasifica el «no sé» (RE-24).
- **Enter envía y Shift+Enter hace salto de línea** (RN-13).
- **El dictado es el del sistema operativo** (decidido por el usuario):
  - la caja recibe el texto como cualquier escritura, sin código de dictado en la app;
  - la pantalla solo recuerda el atajo. El texto exacto del recordatorio es **(Supuesto)**, porque el atajo depende de cómo esté configurado el equipo;
  - el texto llega con sus muletillas y autocorrecciones (RE-22). El consultor puede arreglar una palabra mal reconocida, pero no resume la respuesta (RE-46) **(Supuesto: que se pueda arreglar)**;
  - antes de usarlo con clientes, el consultor revisa en la configuración del equipo que el dictado procese el audio en el equipo y no lo envíe afuera **(Supuesto)**.

## 5. Corregir un chip

Tocar un chip de «Queda» lo abre para corregirlo (RE-63):

```
Queda:
[Los trabajos, los sábados de 8 a 2 ✎]
[Cuando trabaje un sábado, las redes pasan al domingo por la tarde ✎]
┆Las publicaciones las aprueba usted misma (si alguien más las revisa,
 dígalo) ✎┆   ← tocado
┌─ Corregir ─────────────────────────────────────────────────────────┐
│ las apruebo yo, sí, aunque de pronto le muestro a mi hermana antes  │
│                                              [Cancelar] [Guardar]   │
└─────────────────────────────────────────────────────────────────────┘
```

*Basado en C-30: los chips son su «Queda», y la corrección es un recorte de su respuesta, donde llegó dentro de la respuesta y no en un chip.*

- **Lo que se escribe** se guarda como un mensaje corto del dueño, marcado como corrección de chip, y de ahí sale el dato nuevo (RE-63).
- **«Cancelar» y «Guardar»** **(Supuesto)**. Al guardar, el chip muestra el valor nuevo con la marca «corregido» **(Supuesto)**.
- **La pregunta sigue igual:** corregir un chip no gasta un turno (RE-63).
- **Se pueden corregir los chips de cualquier pregunta de la fase en curso,** no solo los de la última **(Supuesto)**.
- **Las respuestas anteriores** siguen de solo lectura (RN-18): lo que se corrige es el dato.

## 6. Panel del consultor, ayuda y botón «Ayúdame»

### Cerrado

El panel está cerrado por defecto (RN-06). Se abre solo cuando el movimiento es «ayudar» (RE-43).

```
Panel del consultor  ▸                [Ayúdame]
```

- **«Ayúdame»** va en la cabecera del panel, para tocarlo sin abrirlo **(Supuesto: la ubicación)**. Pide una ayuda para el objetivo en curso, sin respuesta nueva del dueño, y cuenta para el límite de 2 ayudas (RE-45).

### Abierto, con una ayuda

```
Panel del consultor  ▾                [Ayúdame]
┌─ Ayuda ──────────────────────────────────────────────────────┐
│ Qué falta: cómo la revisaría un cliente antes de contratarla. │
│ Para qué sirve: saber dónde tiene que verse seria.            │
│ Tipo de «no sé»: nunca lo ha observado · Ayuda: un método     │
│ Ayuda sugerida:                                               │
│ «Lo de la visita lo definimos más adelante, buena pregunta.   │
│ Ahora piense en usted: si fuera a dejar entrar a su casa a    │
│ alguien que no conoce, como un técnico o una empleada por     │
│ días, ¿cómo lo verificaría antes?»                            │
│ Ayudas en este objetivo: 1 de 2                               │
│                                       [Mostrar al dueño…]     │
└───────────────────────────────────────────────────────────────┘
Lectura de la respuesta: «no sé» sobre algo que nunca ha observado,
y una pregunta de otra fase (si la visita se cobra) · Movimiento: ayudar
Modelo del negocio                                       ▸
Nota de trabajo y pistas                                 ▸
Tensiones (solo para usted)                              ▸
Por confirmar                                            ▸
Datos · Observaciones · Respuestas sin anotar · Avisos · Costo   ▸
```

*Basado en C-10. La ayuda sugerida es la que dijo el consultor, con el encaminamiento de la visita; «Qué falta» y «Para qué sirve» son ilustrativos.*

- **Arriba, la ayuda:** qué falta, para qué sirve y la ayuda sugerida, del tipo que pide el «no sé» (RE-24, RE-44). En las decisiones de precio, la ayuda propone por sí misma el argumento de valor y un extra en vez de un descuento. En Control, propone lo que se mide según la etapa del negocio (RE-44).
- **El conteo de ayudas** del objetivo («1 de 2») **(Supuesto)**. Con «2 de 2», el panel avisa que la próxima ayuda, también con «Ayúdame», deja el objetivo como hipótesis y sigue con el siguiente (RE-18, RE-45) **(Supuesto: el aviso)**. El dueño solo ve la pregunta del objetivo siguiente, y el avance marca el anterior como hipótesis.
- **La pantalla del dueño no cambia:** un turno con «ayudar» no publica una pregunta nueva (RE-43). El consultor dice la ayuda con su voz o la adapta, y el dueño responde en la misma caja. La respuesta queda marcada como llegada con ayuda (RE-47).
- **«Mostrar al dueño…»** abre la ayuda en una caja editable, para que el consultor la adapte antes de mostrarla (RE-43, C-36). Al confirmarla, aparece en la pantalla del dueño marcada como idea del consultor, no del sistema **(Supuesto: el botón y la caja editable)**.
- **Debajo,** en secciones plegables **(Supuesto)**:
  - «Lectura de la respuesta»: cómo la calificó la IA y el movimiento (RE-44);
  - «Modelo del negocio»: qué entendió, de qué está menos seguro y qué cambiaría el plan (RE-12).

  Los títulos van en forma neutra, sin «leí» ni «entiendo», para que el panel no hable como una persona (RE-29, decidido por el usuario). La lista sigue:

  - la línea del tiempo de la última pregunta, «La pregunta empezó a aparecer a los … s» (sección 9);
  - la nota de trabajo y las pistas (RE-48, RE-49);
  - las tensiones, que son para el consultor: él decide si las plantea (RE-44);
  - «Por confirmar», con los objetivos que quedaron como hipótesis (RE-21) **(Supuesto: que se vea durante la fase)**.
- **Se conserva de la v1:**
  - los datos con sus citas, las observaciones, las respuestas sin anotar, los avisos y el costo (RN-06, RN-23);
  - los avisos suman los de la v3: la pregunta de más de 35 palabras, la jerga, los giros prohibidos (RE-28, RE-29), la cita que no aparece en las respuestas y la devolución de más de 300 palabras (RE-34, RE-41).

### La ayuda mostrada al dueño

```
┌─ Idea del consultor ─────────────────────────────────────────┐
│ Para que no dependa de tu memoria: el enlace de WhatsApp que  │
│ pongas en Instagram puede traer un mensaje ya escrito, como   │
│ "Hola, te vi en Instagram", y el de Facebook otro distinto.   │
└───────────────────────────────────────────────────────────────┘
```

*Fragmento de C-36, que la simulación hizo con trato TU. En C-36, el consultor armó la ayuda juntando dos ayudas: por eso la caja editable.*

## 7. Tarjeta del sector y recomendación (Táctica, O2)

Desde la V3-6. Antes, O2 se pregunta sin tarjeta (guion de Táctica). El contenido de cada línea sale de `docs/v3/sectores.md` (sección 4).

### La tarjeta

Va en la pantalla del dueño, encima de la pregunta, porque es el ancla de O2 (RE-55, C-23).

```
┌────────────────────────────────────────────────────────────────────────┐
│ Negocios del hogar (parecido al suyo), clientes personas:             │
│ - Para que la conozcan: Instagram como principal, Facebook de apoyo.  │
│ - Lo que mejor funciona: el antes y el después, mostrando el cambio.  │
│ - Antes de contratar, la gente busca recomendaciones y reseñas.       │
│ - Usted hoy: sus contactos le llegan por la familia y por WhatsApp.   │
│ - En Colombia, Facebook y TikTok llegan a más adultos que Instagram.  │
└────────────────────────────────────────────────────────────────────────┘
Viendo esto, ¿en qué red se va a enfocar primero, y qué se siente capaz de hacer: fotos, videos cortos o textos?
```

*Tomado de C-23. Con la tabla de `sectores.md`, «Instagram como principal» va sin función, porque en Construcción para personas su función es «Sin fuente».*

- **Con «Las dos»,** la tarjeta muestra las dos filas cuando las hay, una debajo de la otra (decidido por el usuario; el orden es Supuesto).
- **Si el sector no tiene fila** para lo que eligió en «Vende a», la tarjeta muestra la que hay y avisa: «En este sector, la evidencia es de negocios que venden a [empresas o personas]», según la fila que se muestra (decidido por el usuario, `sectores.md`).
- **Una red sin función con fuente** se muestra sin función, y el consultor la decide en la sesión (decidido por el usuario, `sectores.md`).
- **Un sector nuevo** (RE-73) no tiene tarjeta: O2 se pregunta anclado en dónde le llegan hoy los contactos (guion de Táctica). La recomendación, si la hay, sale solo del caso («Según su caso») **(Supuesto)**.
- **El sector se nombra** con su nombre en pantalla, como «Negocios del hogar» (decidido por el usuario, `sectores.md` sección 1).

### La recomendación

Es la ayuda de O2: aparece primero en el panel (RE-43), y el consultor la muestra con «Mostrar al dueño…», como cualquier ayuda. Al mostrarse, se titula «Recomendación», y cada punto dice de dónde sale: «Según su sector» o «Según su caso» (decidido por el usuario).

```
┌─ Recomendación ───────────────────────────────────────────────────────┐
│ Para negocios del hogar que venden a personas, recomendamos:          │
│ 1. Principal: Instagram, para que la descubran las mujeres como su    │
│    prima. Ejemplo de publicación: el antes y el después de un clóset. │
│    Según su sector. Evidencia: media.                                 │
│ 2. Secundaria: Facebook, para que la recomienden quienes ya la        │
│    conocen. El mismo contenido, fácil de compartir. Según su caso.    │
│ Puede subir lo mismo en las dos. El plan le propondrá más tipos de    │
│ publicación, además del antes y el después.                           │
└────────────────────────────────────────────────────────────────────────┘
```

*Tomado de C-23 y de `aprendizajes.md`, sección 9. Con la tabla de `sectores.md`, «para que la descubran» no sale de la fila, porque Instagram es «Sin fuente» en este sector: esa función la decide el consultor en la sesión, y el punto no diría «Según su sector».*

### La recomendación con «Las dos»

Una recomendación por tipo de cliente, cada una con su red principal y su secundaria (decidido por el usuario, `sectores.md` sección 4):

```
┌─ Recomendación ───────────────────────────────────────────────────────┐
│ Para [nombre en pantalla] que venden a personas, recomendamos:        │
│ 1. Principal: [red], para [función]. Ejemplo de publicación: […].     │
│    Según su sector. Evidencia: [nivel].                               │
│ 2. Secundaria: [red], para [función]. [Origen].                       │
│ Para [nombre en pantalla] que venden a empresas, recomendamos:        │
│ 1. Principal: [red], para [función]. […]                              │
│ 2. Secundaria: [red], para [función]. […]                             │
│ El plan le propondrá más tipos de publicación, además de […].         │
└────────────────────────────────────────────────────────────────────────┘
```

*Sin caso: las simulaciones no tuvieron un negocio que le vendiera a los dos. El orden de los bloques es Supuesto. Pendiente: un caso de eval nuevo (RE-69).*

## 8. Devolución con «Confirmar» y «Corregir»

Usa el flujo del propósito refinado (RE-41).

```
Devolución de Acción                                         Borrador
1. Lo que entendí
«Empiezo el martes 12 de enero de 2027. Produzco yo, con unas 4 horas
por semana (…). Publico 2 veces por semana, y 3 cuando la semana dé.
Apruebo yo; a veces se las muestro antes a mi hermana. (…)»
2. Lo que más pesa
Su límite no es el tiempo para publicar: son los sábados y el material
para las fotos.
3. Observaciones del consultor
(…)
4. Por confirmar
(…)
( caja opcional: algo más que quiera agregar )
                                            [Corregir]  [Confirmar]
```

*Basado en C-32. La frase ya trae el matiz de la hermana, que en la simulación se perdió (RE-32).*

- **Llega en streaming** y se guarda como borrador (RE-41). Se escribe como documento, con sus cuatro partes (RE-31). La cabecera «Devolución de <fase>» y la etiqueta «Borrador» son **(Supuesto)**.
- **«Corregir»** abre la caja de respuesta: el dueño dice qué cambia, y Opus reescribe la devolución con esa corrección (RE-41).
- **«Confirmar»** la deja confirmada y muestra «Continuar con <siguiente fase>» (RE-41, RN-25).
- **La caja opcional** recoge lo que el dueño agrega al confirmar, sin pedir que se reescriba la devolución: datos nuevos, como la tía de C-34 o la hermana de vacaciones de C-35. Se envía con «Confirmar» y pasa por el extractor (RE-42) **(Supuesto: la caja junto a «Confirmar»)**.
- **Después de confirmada,** el consultor la puede editar, como en la v1 (RE-41).
- **Los avisos** de la devolución (más de 300 palabras, una cita que no aparece) van al panel, no a esta pantalla (RE-34, RE-41).
- **Al confirmar Control** se muestra «Entrevista completa» (RN-25). Hasta la V3-7, un proyecto v3 no ofrece «Ir al plan» y la pantalla lo dice (RE-05). El texto, «La Fase 2 para proyectos v3 llega en una próxima versión», es **(Supuesto)**.

## 9. Espera, errores y tope de gasto

```
(respuesta del dueño)
Preparando la pregunta…
┌─ Queda ─ (aparece mientras llega) ─────────────────────────────────┐
Retoma: «…»
Cuando le escriba alguien, ¿cómo va a saber si es una desc▌
```

- **Mientras el turno trabaja,** la caja queda bloqueada, se ve «Preparando la pregunta…» y las partes de la pregunta llegan en streaming, como en la v1 (`components/entrevista/chat.tsx`). La línea del tiempo en que empezó a aparecer («La pregunta empezó a aparecer a los 2,4 s») ya no va en la pantalla del dueño: pasa al panel del consultor (decidido por el usuario).
- **No se muestra «Anotando la respuesta…»,** porque la extracción corre en paralelo y la pregunta no la espera (RE-62) **(Supuesto)**.
- **Si falla el turno,** se ve el aviso y el botón «Reintentar», y la respuesta del dueño ya está guardada (RN-23).
- **Si falla la extracción,** la entrevista sigue y la respuesta queda en «Respuestas sin anotar», en el panel, para reprocesarla, como en la v1 (RN-23). Vale también para la corrección de un chip y para lo que el dueño agrega al confirmar la devolución.
- **Si falla o se corta la devolución** (respuesta truncada o rechazo), no se guarda como válida y se ve «Reintentar» en su lugar **(Supuesto: el botón)**.
- **Si falla «Ayúdame»,** el aviso va en el panel, con «Reintentar», y el intento no cuenta para el límite de ayudas **(Supuesto)**.
- **Si la llamada supera el tope de gasto,** se bloquea antes de hacerse (CLAUDE.md). El panel muestra el aviso de gasto, como en la v1, y la pregunta en curso queda sin respuesta nueva hasta que el consultor suba el tope **(Supuesto: cómo se sube el tope)**. Con el tope de 1 USD de los proyectos de prueba (RE-67), este estado es probable.

## 10. Pantallas de la V3-1: versión, prueba y punto de guardado

### Crear un proyecto y la lista

La pantalla de proyectos de la v1 (`app/page.tsx`) suma el selector de versión y la marca de prueba:

```
Nuevo proyecto
Nombre del proyecto          Trato con el dueño   Entrevista
[Ej.: Ferretería El Tornillo…] [Usted ▾]          [v1 ▾]
[ ] Proyecto de prueba (tope de 1 USD)                    [Crear proyecto]

Proyecto                                             Creado
Organización de espacios   [v3] [Prueba]             27/12/2026
Ferretería El Tornillo     [v1]                      20/12/2026
```

- **El selector de versión** se fija al crear el proyecto y no cambia después. Trae marcada la v1 hasta que cierre la V3-4, y la v3 desde entonces (RE-01, decidido por el usuario). La forma de selector, igual a la del trato, es **(Supuesto)**.
- **La lista** muestra la etiqueta de la versión (RE-01) y la de prueba (RE-67).
- **La casilla «Proyecto de prueba»** marca el proyecto al crearlo, con el tope de 1 USD (RE-67, decidido por el usuario). La casilla y su texto son **(Supuesto)**.

### El punto de guardado

Solo en proyectos de prueba (RE-67). Copia el proyecto hasta un turno, sin llamar a la IA (RE-66):

```
(pregunta de la IA)
(respuesta del dueño)                                [Copiar hasta aquí]
→ Se crea «Organización de espacios · copia hasta el turno 12» y se abre.
```

- **«Copiar hasta aquí»** va junto a cada respuesta del dueño **(Supuesto)**. La copia trae los mensajes, los datos y las devoluciones hasta esa respuesta incluida (RE-66). Al abrirla, el turno siguiente se genera con el prompt vigente, y así se prueba un cambio en ese turno sin pagar los anteriores **(Supuesto: que la copia termine en una respuesta)**.
- **La copia** también es de prueba, con su tope bajo, y su nombre dice hasta dónde llega **(Supuesto)**.

## 11. Pendientes

No quedan Pendientes de diseño. Las decisiones que tocan la pantalla quedaron así:

**Decidido por el usuario el 27 de diciembre de 2026:**

- el dictado es el del sistema operativo, sin código de dictado en la app (sección 4);
- la recomendación se muestra como «Recomendación», con el origen de cada punto (sección 7);
- las pantallas de la V3-1 tienen su boceto aquí (sección 10);
- «Ninguno se parece» en B4, con el sector nuevo nombrado en «Queda» (secciones 2 y 3, RE-73);
- el sector se nombra con su nombre corto en pantalla (sección 7);
- con «Las dos», una recomendación por tipo de cliente (sección 7);
- la línea de los segundos pasa al panel (secciones 6 y 9);
- los títulos del panel van en forma neutra (sección 6).
