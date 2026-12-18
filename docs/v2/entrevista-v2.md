# Entrevista versión 2: preguntas, tabla de sectores y reglas nuevas

> **Para cualquier IA que lea este archivo (incluido Claude Code):** esto es una idea para trabajar **después de la rebanada 10**. No es una regla vigente ni una rebanada aprobada. No construyas nada de aquí sin que el usuario lo pida. Las reglas que mandan hoy siguen en `docs/reglas-de-negocio.md`.

*Escrito el 15 de diciembre de 2026, a partir de una sesión de análisis del código, investigación (PR Smith, The Mom Test, Jobs to be Done) y conversación con Johann.*

---

## 1. Por qué una versión 2

1. **Hoy salen unas 30 preguntas, y no por culpa de la IA.**
   - El catálogo tiene 37 datos obligatorios.
   - Cada pregunta solo puede apuntar a 1 o 2 datos (lo exige el prompt del entrevistador).
   - Varios guiones dicen «una cosa por pregunta».
   - En Software Factory, Situación tuvo unas 14 preguntas, y muchas no eran profundas.
2. **Se pregunta lo mismo en fases distintas.**
   - «A quién le gustaría venderle» (Situación) y «a quién quiere llegar» (Estrategia).
   - «En qué le gana a la competencia» (Situación) y «por qué elegirlo» (Estrategia).
   - Las redes en Situación y en Táctica; el tiempo en Táctica y en Acción.
3. **La IA completa donde la entrevista se queda corta.**
   - La ficha «mejora» los dolores con su criterio, sin marcar cuáles dijo el dueño.
   - De esos dolores sale todo: buyer personas, embudo, calendario y piezas.
4. **La idea central:** preguntas más profundas = menos necesidad de que la IA complete.

---

## 2. Principios de la versión 2

1. **Qué pregunta cada fase lo dice PR Smith**, el autor de SOSTAC. Nada se pregunta solo porque la Fase 2 lo «necesite».
2. **Cómo se pregunta lo dicen The Mom Test y Jobs to be Done:** primero lo que ya pasó y, desde ahí, se decide.
   - En Situación todo es pasado.
   - En las demás fases, cada decisión se amarra a un hecho que el dueño ya contó.
3. **Cada idea vive en una sola fase.** Lo que se pregunta en una fase no se vuelve a preguntar en otra.
4. **La IA puede dar ideas, pero no inventa respuestas.**
   - Una idea de la IA (sugerencia, sector, hipótesis) nunca entra al plan disfrazada de algo que dijo el dueño.
   - Todo lo que entra dice de dónde viene.
5. **Duración: 20 a 30 minutos**, con el consultor explicando. Unas 18 preguntas: 3 de botón y 15 de conversación.
6. **Los números no se adivinan.**
   - Se piden solo si el dueño los tiene.
   - Si no, quedan «por medir en las primeras semanas» (es el ciclo Control → Situación que propone PR Smith).
   - El plan es de contenido orgánico. La pauta se maneja aparte, y eso se le dice al cliente.

---

## 3. La investigación que sostiene esto

### 3.1 Qué debe cubrir cada fase, según PR Smith

1. **Situación: ¿dónde estamos?** Es la mitad del plan.
   - Clientes: **quién** (en empresas: industria, tamaño, quién decide, ubicación; en personas: datos, intereses y comportamiento), **por qué** (necesidades reales, si están contentos y vuelven) y **cómo** (cómo se enteran, dónde se informan, dónde compran).
   - Competencia: quiénes son, la ventaja propia y **por qué se gana y por qué se pierde** un negocio.
   - El negocio: fortalezas, debilidades y resultados (qué funciona y qué no).
2. **Objetivos: ¿adónde queremos llegar?**
   - Metas de marketing (acciones del cliente: ventas, consultas, visitas) y de comunicación (que lo conozcan, que lo prefieran).
   - Medibles, con número y con fecha (SMART).
3. **Estrategia: ¿cómo llegamos?**
   - La parte más corta y la más importante.
   - A quién se apunta y el posicionamiento.
   - **El mayor obstáculo para la meta y cómo esquivarlo.**
4. **Táctica: los detalles de la estrategia.** La mezcla de marketing, de comunicación y de canales.
5. **Acción: los detalles de la táctica.** Quién hace qué, cuándo, y si existen las habilidades.
6. **Control: ¿vamos bien?** Qué se mide, quién, cada cuánto y cuánto cuesta. Los resultados alimentan la siguiente Situación.

### 3.2 Cómo hacer preguntas profundas

1. **The Mom Test (Rob Fitzpatrick):** preguntar por hechos concretos del pasado, no por opiniones ni por el futuro. Si la respuesta es vaga, volver a un hecho concreto («¿cuándo fue la última vez?»).
2. **Jobs to be Done (Bob Moesta):**
   - Reconstruir una compra real en el tiempo: primer pensamiento → búsqueda → decisión → compra.
   - Buscar cuatro fuerzas. Encajan con lo que ya usa el sistema:
     - empuje = el dolor;
     - ansiedad = las preocupaciones antes de comprar;
     - hábito = la competencia o la alternativa actual;
     - atracción = la propuesta de valor.
3. **Advertencia honesta:**
   - Estos métodos entrevistan al cliente final. Aquí habla el dueño sobre sus clientes, así que es su percepción, no un hecho comprobado. Aun así, una historia concreta vale más que una opinión.
   - Solo se toma la idea de la línea de tiempo, no la entrevista completa de 45 a 90 minutos.

---

## 4. Las preguntas de la versión 2 (archivadas tal cual)

> Primero lo que ya pasó, y desde ahí se decide. Trato de usted (el que viene por defecto). Debajo de cada pregunta: qué dato saca y de dónde viene.

### Situación: ¿dónde está hoy el negocio?

Aquí todo es pasado. Es la fase que más pesa, según PR Smith.

0. **Fija, con botones:** «Para empezar, ¿su negocio ya tiene clientes?»
   *Saca: si tiene clientes. Decide qué versión de las preguntas siguientes se usa.*

1. «Cuénteme qué vende y a quién se lo vende. ¿Sus clientes son personas, empresas o ambos?» Debajo aparece la lista de sectores para que elija el suyo.
   *Saca: productos, tipo de cliente y sector. Smith: el «quién».*

2. «Piense en el último cliente que le compró. ¿Qué le estaba pasando cuando lo buscó, qué le preocupaba antes de decidirse y por qué terminó eligiéndolo a usted?»
   *Saca: el dolor, las preocupaciones y la razón de compra. Smith: el «por qué». Jobs to be Done: el empuje, la ansiedad y la atracción.*

3. «¿Cómo supo ese cliente de usted: lo vio en una red, lo buscó o se lo recomendaron? ¿Y con quién más lo comparó antes de decidirse?»
   *Saca: los canales reales y la competencia. Smith: el «cómo». Aquí se cruza con la tabla del sector.*

4. «Hasta hoy, ¿qué le ha funcionado para conseguir clientes y qué intentó que no le funcionó? Si tiene cifras a mano, cuéntemelas.»
   *Saca: los resultados, el canal que más vende y las cifras, si las hay. Smith: qué funciona y qué no.*

**Si todavía no tiene clientes,** la 2 cambia a algo que también es pasado y no una suposición: «¿Qué vio que la gente necesitaba y le hizo decidir montar este negocio?».

### Objetivos: ¿adónde quiere llegar?

5. «De todo lo que me contó, ¿qué es lo que más le urge cambiar?» Con cuatro opciones fijas: que más gente lo conozca, que le escriban más, vender más o que sus clientes vuelvan.
   *Saca: la meta principal y la etapa prioritaria. Las elige el dueño; nadie las deduce.*

6. «¿En cuánto tiempo le gustaría verlo, y cómo se daría cuenta de que lo logró? Por ejemplo: pasar de 5 a 10 consultas por semana.»
   *Saca: el plazo y una meta con número. Si no tiene el número, queda «se mide en las primeras semanas».*

### Estrategia: ¿cómo va a llegar?

7. «De los clientes que me describió, ¿a cuáles quiere atraer más, y por qué esos?»
   *Saca: a quién apunta el plan. Amarrado a lo que contó en Situación, así no se repite.*

8. «De las razones por las que lo eligen, ¿cuál quiere que sea su sello, lo que la gente recuerde de usted?»
   *Saca: la propuesta de valor. Se decide sobre un hecho, no se inventa.*

9. «¿Qué es lo que más le impide hoy conseguir más clientes como esos?»
   *Saca: el mayor obstáculo. Es nuevo; Smith dice que la estrategia debe esquivarlo.*

10. «Cuando le responde a un cliente por mensaje, ¿cómo le habla: de tú o de usted, más serio o más cercano? ¿Así quiere que suene su marca?»
    *Saca: el tono y el trato. Parte de cómo habla hoy y desde ahí decide.*

### Táctica: ¿con qué herramientas?

11. «¿Qué le preguntan sus clientes una y otra vez antes de comprar?»
    *Saca: los temas de contenido (pilares). Lo que ya le preguntan es lo que quieren saber.*

12. Primero aparece la tarjeta del sector: qué suele funcionar en su sector frente a cómo le llegan hoy sus clientes. Luego: «Viendo esto, ¿en qué redes quiere enfocarse y qué se siente capaz de hacer: fotos, videos cortos o textos?»
    *Saca: los canales y los formatos. La tabla da ideas y el dueño decide.*

13. «¿Alguna vez ha pagado anuncios o promociones? ¿Cuánto podría invertir al mes, aunque sea nada por ahora?»
    *Saca: el presupuesto. Aquí el consultor aclara que el plan es orgánico y que la pauta va aparte.*

### Acción: ¿quién hace qué y cuándo?

14. **Fija, con botones:** «¿Cuándo le gustaría empezar?»

15. «La semana pasada, ¿cuánto tiempo le dedicó a sus redes y quién lo hizo? Con eso en mente, ¿cuántas publicaciones por semana puede sostener sin agotarse?»
    *Saca: las horas, quién produce y la frecuencia. Lo real primero, la decisión después.*

16. «¿Alguien tiene que aprobar las publicaciones antes de salir? ¿Y hay fechas o temporadas en que vende más?»
    *Saca: quién aprueba y las fechas especiales.*

### Control: ¿cómo sabremos si va bien?

17. «Hoy, ¿cómo se da cuenta de si le está yendo bien? ¿Y cada cuánto podría sentarse a revisar cómo va el plan?»
    *Saca: qué mide, con qué lo mide y cada cuánto revisa.*

### Notas sobre estas preguntas

1. Son 18: tres de botón (0, 5 y 14) y quince de conversación.
2. Cuatro pasan de 25 palabras: la 2 (28), la 3 (26), la 10 (27) y la 15 (26). Ninguna pasa de 35. **Decidido:** en la v2, cada pregunta trata un solo tema y una sola historia, en hasta 35 palabras. Lo fija la regla v2 nueva, no un cambio a la RN-04.
3. Ya no se preguntan sueltos los seguidores, los mensajes ni el gasto por compra. Entran solo si el dueño los menciona en la 4.
4. La redacción exacta es un borrador. Hay que probarla con un cliente real.
5. **Decidido:** la primera pregunta de cada fase sigue siendo fija y sin IA, como hoy: la 0, la 5, la 7, la 11, la 14 y la 17. Sirven para cualquier negocio.

### Huecos encontrados al validar contra el código (15 de diciembre)

Las preguntas de arriba quedan tal cual. Estos son los huecos que hay que resolver antes de escribir los guiones v2:

1. **Dos datos que usa el redactor no los pide ninguna pregunta:** el producto estrella (`situacion.productoEstrella`) y qué no quiere usar la marca (`estrategia.queEvitar`). Hoy los dos son opcionales («solo si lo dice»). Opciones: dejarlos opcionales o sumar una frase corta a la 1 («¿qué es lo que más vende?») y a la 10 («¿hay algo que nunca diría?»).
2. **«Por qué pierde clientes» no lo pide ninguna pregunta,** aunque PR Smith lo pide y figura como dato nuevo (punto 6.2). La 2 solo cubre por qué lo eligieron. Opción: sumarlo a la 3 («y cuando alguien no le compra, ¿con quién se va?»).
3. **El momento de decidir no lo pide ninguna pregunta.** La 3 cubre cómo lo descubren y cómo lo buscan, pero no dónde se cierra la venta (mensaje, llamada, visita). Hoy lo cubre en parte la 4 («el canal que más vende»).

---

## 5. La tabla de sectores y cómo entra en la entrevista

### 5.1 La tabla (archivada tal cual)

| Sector | Red principal → apoyo | Pieza que mejor funciona | Cómo armarla | Evidencia |
| --- | --- | --- | --- | --- |
| Servicios técnicos B2B, software | LinkedIn → correo, YouTube | Carrusel tipo documento; post de opinión con dato o experiencia propia | Una idea por pieza; mostrar que entiendes el problema específico del cliente | Alta |
| Bienes raíces | Instagram y Facebook → TikTok, YouTube | Reel de recorrido; guía del barrio; actualización de mercado con 3 cifras | Gancho visual en 1–3 s (fachada, detalle o precio); 30–60 s; barrio en el texto; CTA a mensaje | Alta en la red, media en el formato |
| Restaurantes | Facebook e Instagram → TikTok (público joven) | Fotos y videos del plato; contenido de clientes | La comida primero; mostrar por qué vale la visita | Alta |
| Belleza, salones y spa | Instagram → TikTok | Antes y después; proceso en Reel; reseñas | Resultado en los primeros segundos; enlace a reservar fácil | Media-alta |
| Gimnasios y fitness | Instagram → TikTok | Reel de clase o rutina; transformación de miembros | Persona real, movimiento, una enseñanza por video | Alta |
| Salud (clínicas, odontología) | YouTube → Facebook, Instagram | Video educativo del profesional | Quién habla y su credencial al inicio; una pregunta por video; sin prometer resultados | Media |
| Educación (academias, cursos) | Instagram y Facebook → TikTok | Carrusel educativo; álbum en Facebook | Enseñar algo útil en pocas diapositivas | Alta |
| Servicios legales | LinkedIn → Facebook | Artículo o post explicativo; video de 60 s o menos | Explicar un tema común; cuidar las normas de publicidad del gremio | Media-alta |
| Finanzas, contabilidad, seguros | LinkedIn e Instagram → Facebook | Carrusel explicativo; video corto | Traducir un tema complejo a un paso práctico | Media |
| Construcción, remodelación, hogar | Instagram → Facebook y reseñas en Google | Antes y después; avance de obra | Mostrar el cambio; pedir reseñas | Media |
| Turismo y hoteles | Instagram → Facebook, YouTube, TikTok | Video, no foto: corto para inspirar, largo para destino o aventura | Experiencia real; que se vea el lugar | Alta |
| Tiendas, moda, e-commerce | Instagram y TikTok (con tienda) → Facebook | Demostración, tutorial, reseña, en vivo | El producto en uso real, no en estudio | Media |
| Automotriz | Facebook → YouTube | Recorrido o reseña del vehículo en video | Mostrar el vehículo en detalle; comparar | Media-baja |
| Mascotas | YouTube → Instagram, TikTok | Video del animal y consejos | Contenido real y cercano | Media |
| ONG y fundaciones | Facebook e Instagram → LinkedIn | Historias; recaudación en Facebook | Una historia concreta y una forma clara de ayudar | Alta |

**Evidencia de cada sector** (fuentes de la investigación anterior):

1. B2B: el 76% de los marketers B2B considera LinkedIn un canal eficaz para el liderazgo de pensamiento. En el estudio de Edelman-LinkedIn, el 85% de los compradores valora que se demuestre entender sus retos. Según Socialinsider (1,3 millones de posts), los PDF tipo carrusel logran la mayor interacción en LinkedIn (7%).
2. Bienes raíces: en la encuesta de NAR, las redes fueron la tecnología que más contactos de calidad generó (39%), por encima del CRM (23%). Instagram recibe el doble de interacciones diarias que Facebook en el sector. El tipo de pieza sale de recopilaciones menos rigurosas.
3. Restaurantes: según Toast, Facebook (27%), Instagram (15%), YouTube (15%) y TikTok (14%) son las redes de descubrimiento; para la generación Z, TikTok es la primera (38%). El 84% prefiere ver fotos de la comida.
4. Belleza: según Boulevard, el 55% de la generación Z y el 47% de los millennials dicen que Instagram o TikTok pesan mucho al decidir dónde reservar.
5. Fitness: según Mindbody, Instagram es el principal canal de captación (63%); TikTok, 7%.
6. Salud: según KFF, la mayoría desconfía de la información de salud en redes; YouTube, TikTok y Reddit tienen algo más de confianza que Facebook, Instagram y X.
7. Educación: según Hootsuite, los carruseles son lo que mejor funciona en Instagram (5,4%) y los álbumes en Facebook (5,2%).
8. Legal: según la ABA, el 70% de los abogados independientes está en LinkedIn y el 63% en Facebook. El colegio de abogados de Nueva York señala que los videos de 60 segundos o menos son los preferidos.
9. Finanzas: las redes son un punto de partida común para buscar servicios financieros (20%).
10. Construcción y hogar: Hootsuite da 5,2% en Instagram y 4,0% en LinkedIn. Para negocios locales, Google, Facebook y las herramientas de IA son lo más usado para pedir recomendaciones (BrightLocal).
11. Turismo: al planear un viaje, Instagram (65%), Facebook (48%), YouTube (40%) y TikTok (37%). El video influye en el 71% de los viajeros, frente al 24% de las imágenes.
12. Tiendas: el 72% de las marcas que descubrieron los usuarios de TikTok Shop fueron pequeños negocios. En España, Instagram es la principal fuente de inspiración de compra (45%).
13. Automotriz: según Cox Automotive, el 26% de los compradores usó redes en su búsqueda; los sitios de terceros llegan al 75%. Aquí las redes apoyan, pero no deciden.
14. Mascotas: en el benchmark de Rival IQ, el sector quedó muy por encima de la mediana en YouTube.
15. ONG: según M+R, casi todas están activas en Facebook e Instagram. Los anuncios de recaudación en Meta devuelven 0,76 dólares por dólar, frente a 0,04 en TikTok.

**Colombia (DataReportal, alcance publicitario en adultos):** Facebook 89,3%, TikTok 93,0%, Instagram 52,3%, LinkedIn 44,4%. Aquí Facebook y TikTok alcanzan a más gente que Instagram, aunque los estudios de EE. UU. pongan a Instagram primero.

### 5.2 Qué es la tabla y qué no es

1. **Es evidencia del sector:** lo que suele funcionar en negocios parecidos, casi siempre con datos de EE. UU.
2. **No es evidencia del negocio.** Esa sale de la entrevista: cómo le llegan de verdad sus clientes.
3. **Sirve para dar ideas y para comparar,** nunca para calificar al dueño. Las cifras se contradicen hasta 8 veces entre fuentes.

### 5.3 Dónde entra en las preguntas

1. **Pregunta 1 (Situación):** el dueño elige su sector de la lista de la tabla, más «Otro», y dice si vende a personas, a empresas o a ambos. Lo elige él; la IA no lo deduce.
2. **Pregunta 3 (Situación):** el dueño cuenta cómo le llegó su último cliente. Es la evidencia propia (The Mom Test: hechos del pasado, no opiniones).
3. **Pregunta 12 (Táctica):** antes de preguntar, aparece una tarjeta que compara las dos cosas. Por ejemplo:
   > **Para negocios de bienes raíces**
   > Su sector suele descubrir negocios en: Instagram y Facebook, con videos de recorrido de 30 a 60 segundos.
   > Sus clientes le llegan hoy por: recomendación y Facebook.
   > Evidencia: alta en la red, media en el formato.
   - La tarjeta la arma el código; no usa IA.
   - No cuenta en el límite de palabras de la pregunta.
   - Si coinciden, bien. Si no, ninguna «gana» sola: ahí hay una conversación para el consultor.
4. **Ficha y Excel:** una sección corta, «Redes: recomendación y elección», con lo que recomienda el sector, lo que eligió el dueño y en qué difieren. La arma el código.

### 5.4 Ajustes que necesita la tabla antes de usarla

1. **Separar los momentos (hallazgo de Jobs to be Done).** Hoy una sola columna mezcla tres momentos:
   - descubrir (Alcance): Instagram, TikTok, Facebook;
   - buscar (Interacción): Google, reseñas, mapas, IA;
   - decidir (Conversión): mensaje, llamada, visita.
   La tabla solo cubre bien el primero. Buscar conecta con el futuro Módulo 2 de Presencia.
2. **Separar personas y empresas,** como pide PR Smith. Hoy solo hay una fila claramente B2B, y legal o finanzas mezclan las dos.
3. **Ajustar el peso de las redes para Colombia.**
4. **Agregar el canal donde se cierra la venta.** En Colombia probablemente pesa WhatsApp, pero no está verificado: lo debe confirmar Johann con sus clientes.
5. **Guardar la fuente y el nivel de evidencia de cada fila** en la configuración.

### 5.5 Las piezas de la tabla, vistas con las cuatro fuerzas

Esto es interpretación, no lo dice ninguna fuente:

1. El antes y después (belleza, construcción) responde a la ansiedad: «¿quedará bien?».
2. El video del profesional (salud) responde a la desconfianza.
3. El recorrido (bienes raíces) trabaja la atracción.
4. Conecta con la intención que ya usa el calendario: convencer, educar o inspirar.

---

## 6. Cambios en los datos de la entrevista (catálogo v2)

1. **La condición que no se negocia:** la versión 2 entrega, con el mismo nombre, los datos que la Fase 2 lee directo por su clave:
   - `situacion.tieneClientes`, `objetivos.plazoPlan`, `accion.frecuencia` y `accion.fechaInicio` (los usa el código);
   - `estrategia.tonoMarca`, `estrategia.tratoMarca`, `estrategia.queEvitar`, `estrategia.propuestaValor`, `situacion.productos` y `situacion.productoEstrella` (los recibe el redactor).
   - Ojo: `estrategia.queEvitar` y `situacion.productoEstrella` son opcionales hoy, y ninguna de las 18 preguntas los pide (ver «Huecos encontrados al validar», punto 1).
   - Los demás datos llegan a la Fase 2 solo a través de la ficha, que los lee con la descripción del catálogo, no por su nombre. Por eso esos sí pueden cambiar de nombre o de fase.
2. **Datos nuevos:**
   - tipo de cliente: personas, empresas o ambos;
   - sector (opción de la tabla, más «Otro»);
   - cómo le llegan los clientes, por momento (descubrir, buscar, decidir);
   - por qué gana y por qué pierde clientes;
   - el mayor obstáculo (Estrategia).
3. **Datos que dejan de repetirse:**
   - «A quién le gustaría venderle» (`situacion.clienteDeseado`) sale de Situación; lo cubre la pregunta 7 en Estrategia, con `estrategia.publicoObjetivo`.
   - Las horas (`tactica.horasSemana`) y quién produce (`tactica.quienProduce`) pasan a Acción (pregunta 15), junto a la frecuencia, como en PR Smith. Al cambiar de fase cambia el prefijo de la clave. No rompe nada, porque la Fase 2 no los lee por nombre.
4. **Datos que pasan a opcionales** (se guardan si el dueño los dice; no se persiguen): seguidores, mensajes al mes, ventas al mes, clientes que repiten, gasto por compra, las cuatro metas por etapa y redes que descarta. La herramienta de medición (`control.herramientas`) también es opcional: se guarda si el dueño la nombra en la 17.
5. **Variante para negocios sin clientes:** las preguntas de historia cambian a hechos del pasado del dueño (por qué montó el negocio, quién le ha preguntado), nunca a clientes imaginados.

---

## 7. Qué implica en el código (sin tocar la versión 1)

### 7.1 La versión se elige al crear el proyecto

1. Un selector en el formulario de creación, al lado del trato (tú o usted), y un solo botón de crear.
2. Por defecto: versión 1, la estable. La 2 la marca el consultor a propósito para probar.
3. La versión queda fija desde que se crea. No se cambia a mitad de la entrevista.
4. Siempre visible: una etiqueta en la lista de proyectos y en la entrevista.
5. Los proyectos que ya existen, como Software Factory, quedan como versión 1.
6. Es un campo nuevo en `Proyecto`, así que necesita una migración.
7. Es una herramienta temporal del consultor, no una función del producto.

### 7.2 La versión 2 vive aparte

1. Guiones, catálogo y prompts de la entrevista v2 en archivos nuevos. Los de la v1 no se tocan.
2. **Un único lugar del código decide** qué guiones, catálogo y prompts usar según la versión del proyecto.
3. Hay que evitar condiciones del tipo «si es v1 haz esto» regadas por la pantalla, los prompts y la Fase 2.
4. A favor: las funciones de `src/dominio/entrevista.ts` ya reciben el catálogo y el guion como parámetros, así que sirven para las dos versiones.

### 7.3 Lo que cambia solo en la versión 2

1. **El entrevistador pregunta por tema, no por dato.** Una pregunta puede apuntar a todos los datos pendientes de su tema, no solo a 1 o 2.
2. **El extractor casi no cambia:** ya recibe el catálogo completo, ya saca varios datos de una respuesta y ya exige una cita literal. Cambia su catálogo y hay que probarlo con respuestas largas.
3. **Las sugerencias pasan a ser ejemplos de cómo responder** en las preguntas de historia, no respuestas listas para tocar.
4. **Preguntas fijas con botones:** tiene clientes (0), urgencia con 4 opciones (5) y fecha de inicio (14). Más el selector de sector en la 1.
5. **Topes de turnos nuevos por fase,** acordes a las 18 preguntas. Hoy son 17, 12, 10, 10, 8 y 6 (63 en total), con 2 repreguntas por dato.
6. **La tarjeta del sector** antes de la pregunta 12.
7. **Sin botón «No sé» (decidido).**
   - Por qué: hoy el botón cierra todos los datos que pedía la pregunta, sin llamar a la IA (RN-12). En una pregunta de historia que pide 4 o 5 datos, un solo toque los cerraría todos.
   - En la v2, el dueño dice con sus palabras qué no sabe, y el extractor marca como desconocido solo eso.
   - Ojo: el extractor de hoy hace lo mismo que el botón. Su regla 6 marca como desconocidas todas las claves de la pregunta cuando el dueño dice «no sé». El extractor v2 tiene que cambiar esa regla.
8. **Sin ronda de huecos.** La ronda antes de la Fase 2 (RN-34) sigue aplazada. La línea «Pendiente:» de cada propósito cumple esa función, igual que en la v1.
9. **Temas de la v1 que las reglas v2 escriben de nuevo.** No se reemplaza ni se modifica ninguna regla de la v1: siguen vigentes mientras exista. Estos temas se redactan otra vez, más claros y livianos, solo para la entrevista v2:
   - RN-04: una sola cosa y 25 palabras;
   - RN-11: 3 sugerencias siempre;
   - RN-13: la sugerencia se pega como texto del dueño;
   - RN-14: el guion y la primera pregunta;
   - RN-15: 1 o 2 claves por pregunta;
   - RN-16: los topes de turnos.

   - RN-12: el botón «No sé», que la v2 quita.

   Las ideas que se mantienen también se reescriben en las reglas v2, pero con el mismo fondo: cita literal (RN-22), supuestos cuando el dueño no sabe una decisión (RN-12), propósito confirmado (RN-17) y trato elegido al crear el proyecto (RN-05).

### 7.4 La Fase 2: qué no cambia y qué sí

**No cambia nada de esto:**

1. Los entregables y su orden: ficha, buyer personas, embudo, calendario, muestra, piezas, voz y tono, y el Excel.
2. Los prompts y esquemas de buyer personas, embudo, calendario, muestra, piezas, voz y tono, chequeo y reescritura.
3. Las reglas de la Fase 2.
4. Los 10 datos que la Fase 2 lee por su nombre (punto 6.1). La v2 los entrega con el mismo nombre.
5. Los proyectos que ya tienen la entrevista terminada.

**Por qué mover datos de fase no rompe nada:**

1. La Fase 2 solo lee por su nombre esos 10 datos.
2. Todos los demás le llegan a través de la ficha, que los lee con su descripción y no con su nombre.
3. Así que si un dato cambia de fase o de nombre (por ejemplo, las horas pasan de Táctica a Acción), la ficha lo sigue leyendo igual.
4. Y las buyer personas, el embudo y el calendario leen solo la ficha.

**Lo único que cambia:**

1. **El prompt de la ficha,** para que entienda los datos nuevos (tipo de cliente, sector, cómo llegan, por qué gana o pierde, obstáculo) y use el catálogo de la versión del proyecto.
2. **Una sección nueva,** «Redes: recomendación y elección», en la ficha y en la hoja Ficha del Excel.

### 7.5 Pruebas

1. Pruebas de Vitest para la v2 con modelos simulados, como exige `CLAUDE.md`.
2. Casos nuevos para `npm run evaluar:extraccion` con respuestas largas de historia. Gasta: pedir permiso.
3. Una entrevista real de prueba con la v2 para comparar con la v1: preguntas, minutos y costo (ya se registran en `LlamadaIa` y en los mensajes).

### 7.6 Pantalla

1. Selector de versión y etiqueta visible.
2. Tarjeta del sector en Táctica.
3. Botón para eliminar un proyecto, con confirmación. Hoy solo hay entrevistas de prueba, pero después habrá clientes reales.

---

## 8. Reglas versión 2 (solo para la entrevista)

1. **Alcance:** solo las reglas de la Fase 1. Las de la Fase 2 siguen como están.
2. **Nacen de las preguntas,** no de las reglas viejas. Se escriben a partir de lo que cada fase necesita saber y de cómo se pregunta.
3. **Cómo se escriben:**
   - Sin historial: nada de «versión 5», «rebanada 9» ni fechas. El historial vive en git.
   - Cada regla dice qué se hace, por qué (con su fuente: PR Smith, The Mom Test o Jobs to be Done) y cómo la vigila el código.
   - Claras para dos lectores: el consultor que se las explica al cliente y la IA que arma la documentación de la Fase 2.
4. **Temas que deben cubrir, como mínimo:**
   - qué necesita saber cada fase;
   - cómo se pregunta (primero el pasado, luego la decisión; un tema y una historia por pregunta; límite de palabras);
   - las preguntas fijas y la variante sin clientes;
   - el origen de cada dato (lo dijo el dueño, lo eligió de una idea, viene del sector, es hipótesis);
   - el uso de la tabla de sectores (ideas y contraste, nunca calificación);
   - los números (solo si los tiene; si no, «por medir»);
   - cobertura, repreguntas y cierre de fase;
   - el propósito de cada fase como punto de confirmación con el dueño.
5. **Dónde viven:** por decidir. Una opción es un archivo propio de la entrevista v2, con ids propios, que convive con `docs/reglas-de-negocio.md` mientras exista la v1.

---

## 9. Riesgos y cómo se controlan

1. **Respuestas largas, más difíciles de extraer.**
   - El extractor solo guarda lo que respalda con una cita literal; el código descarta el resto.
   - Al cerrar cada fase, el consultor y el dueño leen juntos el propósito y corrigen.
   - Lo que falte se repregunta, y lo elige el código, no la IA.
2. **La IA completando a escondidas.** Tres puntos encontrados en el código de hoy:
   - **Los dolores de la ficha:** la IA los «mejora» sin marcar cuáles dijo el dueño (prompt de la ficha, versión 5).
   - **Las sugerencias tocadas:** se guarda qué sugerencia usó el dueño (`sugerenciasUsadas`), pero nada lo lee después. Una idea de la IA tocada queda como «lo dijo el dueño».
   - **El propósito gana a los datos:** la ficha tiene la regla «si un dato y el propósito no coinciden, manda el propósito». Si el resumen de la IA dice algo mal y nadie lo nota, el error le gana a la cita del dueño.
3. **Un «no sé» que borra demasiado.** Se resuelve quitando el botón y cambiando la regla 6 del extractor, para que marque desconocido solo lo que el dueño no sabe (punto 7.3).
4. **Percepción del dueño, no hechos.** Lo que cuenta de sus clientes es su visión. Lo que no se pueda confirmar queda como hipótesis, para validar después.
5. **Tabla genérica y de otro país.** Solo da ideas y sirve para comparar.
6. **Doble mantenimiento.** Mientras convivan las dos versiones, cada arreglo se prueba con ambas. Por eso la v1 tiene fecha de salida (punto 10).

---

## 10. Cómo se retira la versión 1

1. **Condición:** ninguna entrevista puede quedar abierta con la v1. Hoy solo hay entrevistas de prueba, así que se pueden eliminar.
2. Los proyectos con la entrevista terminada no dependen de las preguntas: la Fase 2 lee los datos guardados. Siguen funcionando.
3. **Se borran** los guiones, el catálogo y los prompts de la v1, y la decisión del punto único.
4. **Desaparece el selector.** La pantalla queda igual, sin esa opción.

---

## 11. Decisiones

### Ya decididas (15 de diciembre)

1. **Sin botón «No sé»** en la v2. El dueño lo dice con sus palabras y solo se marca desconocido lo que no sabe.
2. **Las reglas v2 se escriben de nuevo,** solo para la entrevista. Las de la v1 no se reemplazan ni se tocan.
3. **Hasta 35 palabras** por pregunta, con un solo tema y una sola historia.
4. **La primera pregunta de cada fase sigue fija y sin IA,** como hoy.
5. **El plan dice con precisión qué no cambia en la Fase 2** (punto 7.4).

### Pendientes para cuando se retome

1. **Origen de cada dolor en la ficha:** ¿cada dolor dice si lo dijo el dueño o si es una hipótesis por confirmar?
2. **Metas que el dueño no da:** ¿«por definir después de medir» o «meta propuesta» por el embudo, marcada?
3. **Sugerencia tocada:** ¿cuenta como respuesta del dueño o como «eligió una idea de la IA»?
4. **Tus clientes:** ¿venden más a personas o a empresas, y de qué sectores vienen? ¿Dónde se cierra la venta en Colombia (WhatsApp, llamada, visita, web)?
5. **Dónde viven las reglas v2** y con qué ids.
6. **Orden respecto a la rebanada 11** y a la revisión de los chequeos.
7. **Producto estrella y qué evitar:** ¿se quedan opcionales o se suman a las preguntas 1 y 10?
8. **Por qué pierde clientes y dónde se cierra la venta:** ¿se suman a la 3, o se cubren con la 4?

---

## 12. Orden sugerido (después de la rebanada 10)

1. Resolver las decisiones pendientes del punto 11.
2. Ajustar la tabla de sectores (punto 5.4).
3. Escribir las reglas v2 de la entrevista a partir de las preguntas (punto 8).
4. Escribir los guiones y el catálogo v2 (puntos 4 y 6).
5. Partir el trabajo en rebanadas pequeñas. Una posible división:
   - selector de versión y punto único que decide;
   - entrevista v2 (guiones, catálogo, prompts y preguntas fijas);
   - tabla de sectores y tarjeta en Táctica;
   - ficha que entiende los datos nuevos y la sección de redes.
6. Probar con una entrevista real y comparar con la v1.
7. Retirar la v1.

---

## Fuentes

- PR Smith, SOSTAC: https://prsmith.org/sostac/
- SOSTAC Basic Manual v4.5 (abril de 2024): https://sostac.org/wp-content/uploads/2024/05/BASIC_Manual_V4.5_April_2024.pdf
- SOSTAC Summary Plan Template: https://sostac.org/wp-content/uploads/2020/09/SOSTAC%C2%AE-Summary-Plan-Template.pdf
- Smart Insights, SOSTAC y RACE: https://www.smartinsights.com/digital-marketing-strategy/sostac-model/
- Rob Fitzpatrick, The Mom Test: https://theforge.mcmaster.ca/wp-content/uploads/2024/02/The-Mom-Test.pdf
- Jobs to be Done, la entrevista de cambio: https://jobstobedone.org/switch-interview/
- Jobs to be Done, la línea de tiempo: https://jobstobedone.org/the-timeline/