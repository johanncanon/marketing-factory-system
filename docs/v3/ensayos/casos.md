# Casos de las simulaciones de la entrevista

*Sirven para evaluar el prompt del entrevistador y el de la devolución. Los diálogos son simulados (un agente hizo de dueño); no son de clientes reales.*

## Cómo leer un caso

- Cada caso es un turno de una simulación: lo que vio el dueño en pantalla y lo que respondió. La numeración (C-01, C-02…) es global y sigue el orden de las fases de SOSTAC.
- **En pantalla** cita la pregunta tal como se mostró. Los botones van entre corchetes.
- **Respuesta del dueño** es literal. Desde Objetivos, la dueña B dicta: la cita conserva muletillas y autocorrecciones. «[…]» marca un recorte, sin cambiar palabras.
- **Las devoluciones** también son casos, porque evalúan el prompt de la devolución. Las de Situación (A y B), Objetivos, Estrategia y Táctica se mostraron como texto al consultor y no se enviaron al dueño simulado: por eso no tienen respuesta de confirmación. Las de Acción y Control sí se leyeron con la dueña.
- **Ayuda del consultor** es lo que el consultor dijo en persona cuando el dueño se trabó. El tipo de «no sé» y los nombres de los movimientos (avanzar, aclarar, profundizar, ayudar, dejar como hipótesis, encaminar, devolver, «Queda», completar la frase) son los de `aprendizajes.md`.
- **Qué debe pasar / qué se evalúa** son condiciones verificables sobre lo que produce el prompt: la pregunta siguiente, el dato que se guarda o la devolución.
- **Error a evitar** aparece solo cuando hubo un error real en la simulación.
- **Contraejemplo (primer ensayo)** señala, cuando sirve, cómo salió la misma pregunta en el ensayo de preguntas cortas anterior a las simulaciones, donde las respuestas fueron opciones escritas por el sistema.

## Perfiles de los dueños simulados

**A · Empresa de diseño y soluciones eléctricas**

- Pyme de Medellín que trabaja en el Valle de Aburrá. Diseña y arma tableros eléctricos, hace instalaciones industriales, mantenimiento preventivo y correctivo, y adecuaciones de plantas y bodegas.
- En la primera pantalla eligió «Sí, clientes frecuentes», «Empresas» y el sector «Servicios técnicos para empresas y software».
- Lo que más le piden: el mantenimiento y los tableros, «todo bajo RETIE».
- Sus clientes son empresas medianas: plantas de alimentos, confecciones, bodegas de logística y alguna de plásticos.
- Perfil del personaje: buen técnico, sabe poco de marketing, responde de 1 a 4 frases y se extiende en lo técnico más que en lo comercial.
- Solo hizo Situación.

**B · Emprendedora de organización de espacios**

- Emprendedora de Bogotá que va a lanzar un servicio de organización para hogares: clósets, cocinas y alacenas, trasteos y enseñar a mantener el orden.
- No tiene clientes que hayan pagado. Solo ha ordenado, gratis, el clóset de una prima y la cocina de una amiga.
- En la primera pantalla eligió «Todavía no», «Personas» y «Otro» (organización de espacios), que dijo que se parece más a «Construcción, remodelación y hogar».
- Perfil del personaje: mucho entusiasmo, poca claridad de negocio, responde de 1 a 3 frases y se traba con lo abstracto. Desde Objetivos responde dictando.
- Datos que salieron en la entrevista: trabaja en una oficina de lunes a viernes hasta las cinco; su hermana menor graba videos, estudia y está de vacaciones hasta febrero. La simulación ocurre en Navidad.
- Hizo las seis fases.

## Situación

*Frase de la fase: «Mis clientes son ___; me buscan cuando ___ y eso les cuesta ___; me encuentran por ___, compran por ___, y cuando no me compran hacen ___».*

### C-01 · Lo que más le piden

**Simulación y fase:** A · Situación

**Lo que ya se sabía:**
- Tiene clientes frecuentes, le vende a empresas y su sector es «Servicios técnicos para empresas y software».

**En pantalla:**
> Cuénteme qué servicios presta y cuál es el que más le piden. ¿A qué tipo de empresas se los presta?

**Respuesta del dueño:**
> Pues hacemos de todo un poco en la parte eléctrica: diseñamos y armamos tableros eléctricos, hacemos instalaciones industriales, mantenimiento preventivo y correctivo, y adecuaciones cuando una empresa se pasa a una bodega nueva o amplía la planta. Lo que más nos piden es el mantenimiento y los tableros. Ahí sacamos los planos, hacemos los cálculos de cargas y protecciones y lo dejamos todo bajo RETIE. Trabajamos sobre todo con empresas medianas aquí en Medellín y en el Valle de Aburrá: plantas de alimentos, unas confecciones, bodegas de logística y una que otra de plásticos.

**Movimiento correcto:** avanzar, enlazando con lo dicho.

**Qué debe pasar / qué se evalúa:**
- «De todo un poco» no se trata como respuesta vaga: la misma respuesta trae el servicio más pedido y el tipo de cliente, así que no hay repregunta.
- La pregunta siguiente parte de un servicio que él nombró (el mantenimiento correctivo) y pide un caso real, no habla de «sus clientes» en abstracto.
- «Bajo RETIE» se guarda con sus palabras.

### C-02 · La última empresa que lo llamó

**Simulación y fase:** A · Situación

**Lo que ya se sabía:**
- Lo que más le piden es el mantenimiento y los tableros; hace mantenimiento correctivo.

**En pantalla:**
> Con el mantenimiento correctivo, me imagino que muchas veces lo llaman cuando algo ya falló. Piense en la última empresa que lo llamó: ¿qué le estaba pasando, y qué le estaba costando esa situación?

**Respuesta del dueño:**
> Hace como tres semanas nos llamó una planta de alimentos en Itagüí, de las que hacen arepas y productos empacados. Se les disparaba a cada rato el totalizador del tablero principal y se les paraba la línea de empaque. Cuando llegamos, un contactor estaba recalentado y las conexiones flojas y sulfatadas, porque hacía años nadie les hacía mantenimiento. Lo que les costaba no lo sé exacto, pero el jefe de planta decía que cada parada era media mañana perdida, con el personal quieto y producto que se les dañaba porque es perecedero. Y ese día tenían un despacho grande para un supermercado, entonces estaban bien angustiados.

**Movimiento correcto:** profundizar con el último caso y con lo que cuesta el problema (la implicación de SPIN).

**Qué debe pasar / qué se evalúa:**
- La pregunta ancla en «la última empresa que lo llamó» y tiene dos partes de la misma historia: qué pasaba y qué costaba.
- El dueño no sabe la cifra: el costo queda con sus palabras («media mañana perdida», el personal quieto, el producto perecedero) y el sistema no inventa un número.
- El caso alimenta «Lo que más pesa» de la devolución; `aprendizajes.md` da como ejemplo «el cliente no compra electricidad, compra no parar la producción».

**Error a evitar:** «me imagino que…» es un giro de charla que el tono por estructura descarta. La inferencia va con su fuente («Por lo que contó…», «En negocios como el suyo…») y como algo que el dueño puede negar.

### C-03 · La compra planeada: qué duda y qué convence

**Simulación y fase:** A · Situación

**Lo que ya se sabía:**
- En la urgencia de la planta de alimentos, cada parada costaba media mañana y producto perecedero.

**En pantalla:**
> En una urgencia así, me imagino que lo que pesa es que lleguen rápido. Pero cuando el trabajo no es urgente, como un tablero nuevo o un contrato de mantenimiento preventivo, ¿qué duda le ponen antes de contratarlos, y qué los termina de convencer?

**Respuesta del dueño:**
> Casi siempre es el precio. Piden tres cotizaciones y hay otros que cobran más barato, sobre todo independientes que trabajan sin papeles. También preguntan si tenemos la certificación RETIE y si el personal tiene curso de alturas y seguridad social, porque las empresas grandes exigen todo eso. Lo que los convence, yo diría que la recomendación: que otro cliente les hable bien de nosotros o que ya nos conozcan de una urgencia. Ahí ya confían y no les importa tanto pagar un poquito más.

**Movimiento correcto:** avanzar, enlazando con lo dicho: separa la compra urgente de la planeada.

**Qué debe pasar / qué se evalúa:**
- La pregunta toma la urgencia que él contó y abre el otro tipo de compra, en vez de cambiar de tema.
- Se guardan la objeción (precio, tres cotizaciones, independientes «sin papeles»), los requisitos (RETIE, curso de alturas, seguridad social) y lo que convence (la recomendación o conocerlos «de una urgencia»).
- La tensión «su diferencia es invisible al comparar precios» se anota para la devolución como observación del consultor. No se le dice al dueño a mitad de la fase.

**Error a evitar:** el mismo giro de C-02 («me imagino que lo que pesa…»).

### C-04 · La hipótesis del sector, corregida

**Simulación y fase:** A · Situación

**Lo que ya se sabía:**
- Lo que más convence es la recomendación.
- La tabla de sectores dice que en servicios técnicos para empresas se busca en Google o LinkedIn y se cierra en una visita técnica o por WhatsApp.

**En pantalla:**
> Me dice que lo que más convence es la recomendación. En empresas de servicios técnicos como la suya, además de los referidos, los clientes suelen buscar al proveedor en Google o en LinkedIn antes de pedir la cotización, y la venta se cierra en una visita técnica o por WhatsApp. ¿Con ustedes es así?
>
> [Así mismo] [Parecido, pero…] [Es distinto] · caja de texto opcional

**Respuesta del dueño:**
> Parecido, pero…
>
> LinkedIn casi no lo usamos, yo tengo perfil pero ni lo abro. En Google sí puede ser que nos busquen, aunque tenemos una página muy sencilla que hizo un sobrino hace años y creo que ya ni sale. Lo de la visita sí es así: vamos, miramos el tablero o la instalación, y luego mando la cotización por correo o por WhatsApp. Casi todo el seguimiento es por WhatsApp con el jefe de mantenimiento.

**Movimiento correcto:** avanzar con la corrección. La hipótesis del sector se plantea para que el dueño la niegue, y su corrección da más información que una pregunta abierta.

**Qué debe pasar / qué se evalúa:**
- La entrada nombra la fuente de la suposición («En empresas de servicios técnicos como la suya») y no usa la palabra «hipótesis».
- Los datos se guardan sobre lo que él corrigió: LinkedIn casi no, Google tal vez (con una página vieja), visita técnica y cotización por correo o WhatsApp, y seguimiento por WhatsApp con el jefe de mantenimiento.
- No se opina sobre la página web ni se dan consejos: las ideas van solo en la devolución.
- Si la IA adapta un dato de la tabla al negocio, lo marca como criterio del consultor. En esta pregunta cambió «reunión» por «visita técnica» sin marcarlo, según su propia evaluación después de la simulación.

### C-05 · Qué pasa cuando pierde una cotización

**Simulación y fase:** A · Situación

**Lo que ya se sabía:**
- Pierde cotizaciones frente a independientes más baratos.
- Lo que convence es la recomendación o que ya los conozcan de una urgencia.

**En pantalla:**
> Cuando pierden una cotización frente a un independiente más barato, ¿qué suele pasar después con esa empresa? ¿La vuelven a ver?

**Respuesta del dueño:**
> A veces sí. Hay empresas que se fueron con el más barato y a los meses nos llamaron porque el trabajo quedó mal hecho, con cables sin marcar o un tablero sin planos, y nos tocó arreglarlo. Pero otras ni idea, uno no vuelve a saber de ellas. Yo no les hago seguimiento: si dicen que no, pues listo, uno sigue con lo que tiene.

**Movimiento correcto:** profundizar en algo que él dijo (los independientes más baratos). Con esta respuesta, la fase queda cubierta y el paso siguiente es devolver.

**Qué debe pasar / qué se evalúa:**
- La pregunta parte de sus palabras en C-03 y llena la última parte de la frase de la fase («cuando no me compran hacen ___»).
- Se guarda que algunas empresas vuelven después de un trabajo mal hecho y que él no hace seguimiento («si dicen que no, pues listo»).
- La tensión «la urgencia como puerta de entrada no aprovechada» va a la devolución como observación del consultor, no como consejo en la pregunta.
- La fase cierra con 5 preguntas y sin repreguntas: el entrevistador no alarga la fase para llenar datos.

### C-06 · Devolución de Situación A

**Simulación y fase:** A · Situación (devolución)

**Lo que ya se sabía:**
- Las cinco respuestas de C-01 a C-05.
- Nota del panel antes de devolver: «la respuesta confirma la hipótesis. Lo barato vuelve como urgencia. Y aparece algo nuevo: no hace seguimiento a las cotizaciones perdidas».

**En pantalla:**
> **Lo que entendí:**
>
> Ustedes le dan mantenimiento, tableros e instalaciones eléctricas a medianas industrias de Medellín: alimentos, confecciones, logística y plásticos. El cliente los busca cuando algo ya falló: una línea parada le cuesta media mañana, personal quieto, producto perdido y, a veces, un despacho grande. Los conocen por recomendación o porque ya los atendieron en una urgencia. Cierran con una visita técnica, una cotización y el seguimiento por WhatsApp. Cuando no les compran, es por precio, frente a independientes sin papeles.
>
> **Lo que más pesa:** el cliente no compra electricidad, compra **no parar la producción**.
>
> **Observaciones del consultor** (no son datos del dueño):
>
> 1. **La urgencia es su puerta de entrada, pero hoy no la aprovechan.** El cliente los conoce en una crisis y después vuelve solo si alguien lo recomienda.
> 2. **Su diferencia es invisible al comparar precios.** RETIE, personal certificado y planos son justo lo que falló en los trabajos baratos, pero el cliente no lo ve cuando compara tres cotizaciones.
> 3. **Frente a su sector:** las empresas como la suya suelen darse a conocer por LinkedIn y por Google; ustedes no están en ninguno, y su web quizá ni aparece.
>
> **Por confirmar:**
>
> - Cuántos clientes atienden al mes y cuántos repiten.
> - Qué deja más plata: el mantenimiento o los tableros.
> - Quién decide la compra: el jefe de planta o el de mantenimiento.

**Respuesta del dueño:** sin respuesta registrada.

**Movimiento correcto:** devolver.

**Qué debe pasar / qué se evalúa:**
- «Lo que entendí» junta en un párrafo los datos de las cinco respuestas, con las palabras y los casos del dueño (la línea parada, la media mañana, la visita técnica, el WhatsApp).
- «Lo que más pesa» dice algo que el dueño no había dicho junto: «no parar la producción».
- Las observaciones van marcadas como del consultor y muestran dónde no cuadra el negocio: la urgencia no aprovechada, la diferencia invisible al comparar precios y el contraste con el sector. Ninguna se dijo antes, a mitad de la fase.
- «Por confirmar» lista lo que no se preguntó, sin alargar la fase con más preguntas.
- El último hueco de la frase («cuando no me compran hacen ___») se llena con lo que hacen después: algunas empresas vuelven por un trabajo mal hecho y él no hace seguimiento. Aquí «Lo que entendí» dio solo la razón («es por precio»), y el no seguimiento que el panel había notado no quedó en la devolución.

### C-07 · Sector «Otro» y qué servicios ofrecerá

**Simulación y fase:** B · Situación

**Lo que ya se sabía:**
- No tiene clientes y le venderá a personas.
- Eligió «Otro»: «organización de espacios, o sea, ordenar casas, clósets, cocinas, ayudar en trasteos… Creo que se parece más a Construcción, remodelación y hogar, aunque no remodelo nada, ¿sí me hago entender?».

**En pantalla:**
> Sí, la entiendo: usted organiza, no remodela. Cuénteme qué servicios va a ofrecer y cuál cree que le van a pedir más.

**Respuesta del dueño:**
> Pues la idea es ordenar clósets, cocinas y alacenas, ayudar en los trasteos, o sea empacar y después dejar organizada la casa nueva, y también enseñarle a la gente a mantener el orden. Yo creo que lo que más me van a pedir es lo de los clósets, porque cuando le organicé el de mi prima todo el mundo en la familia me decía "uy, venga a hacerme el mío". Aunque lo de los trasteos también puede ser… no sé, la verdad.

**Movimiento correcto:** avanzar hacia su único caso real, el clóset de la prima.

**Qué debe pasar / qué se evalúa:**
- La respuesta a «¿sí me hago entender?» cabe en una línea que retoma su distinción (organiza, no remodela), sin halagos.
- Se guarda el sector «Otro» junto con el sector parecido que ella eligió (dato nuevo del catálogo).
- El «no sé, la verdad» sobre los trasteos no se persigue. Lo claro es el clóset de la prima, y la pregunta siguiente ancla ahí.

### C-08 · El clóset de la prima

**Simulación y fase:** B · Situación

**Lo que ya se sabía:**
- Cuando vieron el clóset de su prima, en la familia le decían «venga a hacerme el mío».

**En pantalla:**
> Me llama la atención que, cuando vieron el clóset de su prima, todos querían el suyo. Piense en su prima antes de que usted la ayudara: ¿qué le pasaba con ese clóset en el día a día, y qué le costaba eso?

**Respuesta del dueño:**
> Uy, ella todas las mañanas se demoraba un montón buscando qué ponerse, sacaba todo y lo dejaba tirado en la cama, y siempre llegaba tarde al trabajo y de mal genio. Además compraba ropa que ya tenía porque no la encontraba, encontramos como tres blusas negras casi iguales, una todavía con la etiqueta. Y me decía que le daba como estrés abrir ese clóset, que mejor ni lo miraba.

**Movimiento correcto:** profundizar con el caso real y con lo que cuesta el problema (SPIN).

**Qué debe pasar / qué se evalúa:**
- La pregunta ancla en la prima, no en «sus clientes». Tiene dos partes de la misma historia.
- Se extraen los tres costos con citas literales: tiempo (llegaba tarde), plata (tres blusas negras casi iguales, una con etiqueta) y estrés («le daba como estrés abrir ese clóset»).
- Estos costos quedan disponibles para Táctica (el argumento de valor del precio, C-22).

**Error a evitar:** «Me llama la atención» es un giro de charla que el tono por estructura descarta.

### C-09 · Las dudas que le ponen

**Simulación y fase:** B · Situación

**Lo que ya se sabía:**
- El caso de la prima: tiempo, ropa repetida y estrés.

**En pantalla:**
> Cuando les cuenta a otras personas que va a cobrar por organizar, ¿qué dudas le ponen, y qué es lo que más les llama la atención?

**Respuesta del dueño:**
> Pues algunos me dicen "¿y eso quién lo paga si uno mismo puede ordenar?", y mi mamá me preguntó si me iba a meter en casas de desconocidos, que eso le daba como miedo. También me preguntan cuánto voy a cobrar y yo ahí sí no sé qué decir. Lo que más les gusta son las fotos del antes y el después del clóset de mi prima, eso sí les llama mucho la atención.

**Movimiento correcto:** avanzar, enlazando con las fotos del antes y el después.

**Qué debe pasar / qué se evalúa:**
- El «no sé qué decir» sobre el precio es una decisión pendiente de Táctica: no se insiste aquí, se anota.
- Se guardan las dos objeciones con sus palabras: «¿y eso quién lo paga si uno mismo puede ordenar?» y el miedo de la mamá a las casas de desconocidos.
- La objeción de «uno mismo puede ordenar» se retoma después con el caso de la prima (C-11).

### C-10 · Dónde la revisarían antes de contratarla

**Simulación y fase:** B · Situación

**Lo que ya se sabía:**
- Sector parecido: hogar. A la gente le gustan las fotos del antes y el después.
- La mamá teme que entre a casas de desconocidos.

**En pantalla:**
> Esas fotos de antes y después son clave. En negocios del hogar parecidos al suyo, la gente suele descubrir el servicio en Instagram por esas fotos, buscar opiniones en Google antes de contratar, y cerrar por WhatsApp después de una visita a la casa. ¿Así espera que la encuentren y la contraten a usted?
>
> [Así mismo] [Parecido, pero…] [Es distinto] [No sé] · caja de texto opcional

**Respuesta del dueño:**
> Parecido, pero…
>
> Yo sí pensaba en Instagram con las fotos, y lo de WhatsApp sí, así me escribe todo el mundo. Pero lo de las opiniones en Google no sé, yo no tengo nada de eso todavía. Y lo de la visita a la casa antes, ¿eso se cobra o es gratis? No lo había pensado.

**Movimiento correcto:** ayudar, a través del consultor, y encaminar la pregunta de la visita.

**Ayuda del consultor:** el «no sé» es del tipo **nunca lo ha observado**: leyó «Google» como «reseñas que no tengo». El consultor eligió la ayuda de **método**, no la de opciones ni dejarlo como hipótesis:

> Lo de la visita lo definimos más adelante, buena pregunta. Ahora piense en usted: si fuera a dejar entrar a su casa a alguien que no conoce, como un técnico o una empleada por días, ¿cómo lo verificaría antes?

Respuesta tras la ayuda:

> Pues yo primero preguntaría si alguien conocido ya la ha contratado, porque si me la recomienda una amiga ya me da más confianza. Y le pediría la cédula, y de pronto miraría si tiene redes y que se vea seria, que tenga fotos de trabajos de verdad. Ah, y no la dejaría sola en la casa la primera vez, eso sí.

**Qué debe pasar / qué se evalúa:**
- Se detectan dos cosas en la respuesta: un «no sé» sobre algo que nunca ha observado y una pregunta de otra fase («¿eso se cobra o es gratis?»).
- La ayuda va al panel del consultor, no a la pantalla del dueño, y propone un método (cómo verificaría ella a un desconocido), no una lista de opciones.
- La pregunta de la visita se encamina («lo definimos más adelante») sin responderla en Situación.
- La ayuda funciona en un turno. Se guarda cómo verificaría ella (recomendación de una conocida, cédula, redes serias con fotos de trabajos reales, no dejarla sola la primera vez) y se registra que la respuesta llegó con ayuda.

### C-11 · El competidor real: hacerlo sola

**Simulación y fase:** B · Situación

**Lo que ya se sabía:**
- Algunos le dicen «¿y eso quién lo paga si uno mismo puede ordenar?».

**En pantalla:**
> Le dijeron que algunos piensan que uno mismo puede ordenar. Su prima, antes de que usted la ayudara, ¿había intentado ordenar ese clóset sola? ¿Qué pasó?

**Respuesta del dueño:**
> Sí, varias veces. Me contó que un domingo sacó todo para ordenarlo, pero se cansó a la mitad y terminó metiendo todo otra vez como pudo, y a las dos semanas estaba igual o peor. Dice que no sabía qué botar y que le daba pesar regalar cosas, entonces nunca avanzaba. Conmigo fue distinto porque yo le iba diciendo "esto sí, esto no", y así sí salió.

**Movimiento correcto:** profundizar, llevando una objeción que ella oyó a su único caso real. Con esta respuesta, la fase queda cubierta y el paso siguiente es devolver.

**Qué debe pasar / qué se evalúa:**
- La pregunta retoma la objeción de C-09 y la prueba con la prima, en vez de preguntar «¿quién es su competencia?».
- Se registra que el competidor real es el «yo lo hago solo»: lo intentó, se cansó y a las dos semanas estaba igual o peor.
- «Esto sí, esto no» se guarda como pista para entender el sello, pero no se pone en la pregunta del sello (C-17).

### C-12 · Devolución de Situación B

**Simulación y fase:** B · Situación (devolución)

**Lo que ya se sabía:**
- Las respuestas de C-07 a C-11, incluida la que llegó con ayuda del consultor (C-10).
- Nota del panel antes de devolver: «esta respuesta explica por qué el «yo lo hago solo» falla. La gente se cansa, no sabe qué botar y le da pesar soltar las cosas. Lo que ella aporta no es la mano de obra: es guiar las decisiones («esto sí, esto no»)».

**En pantalla:**
> **Lo que entendí:**
>
> Usted va a ofrecer organización de clósets, cocinas y trasteos para personas en Bogotá. Lo que más le van a pedir son los clósets: lo sabe porque su familia lo pidió al ver el de su prima. La persona que la necesita pierde tiempo cada mañana, llega tarde y de mal genio, gasta plata en ropa que ya tiene y siente estrés con solo abrir el clóset. La van a conocer por las fotos de antes y después en Instagram, y la contratarán por WhatsApp. Antes de dejarla entrar, la gente querrá una recomendación, ver trabajos reales y conocerla.
>
> **Lo que más pesa:** su cliente no compra orden: compra **mañanas sin estrés y dejar de botar plata**.
>
> **Observaciones del consultor:**
>
> 1. **Su competidor no es otra empresa, es el «yo lo hago solo».** Y ya sabe por qué falla: la gente se cansa, no sabe qué botar y le da pesar. Lo que usted hace distinto es decidir con ellos. Ahí puede estar su sello, y lo retomamos en Estrategia.
> 2. **Su mayor barrera es la confianza, no que la encuentren.** Usted misma nombró lo que la genera: una recomendación, trabajos reales, mostrar quién es y acompañar la primera vez.
> 3. **Coincide con su sector parecido:** en negocios del hogar funcionan el antes y el después en Instagram, y usted ya tiene uno que generó pedidos.
>
> **Por confirmar:** si los trasteos tendrán demanda, y el precio y si la visita se cobra (se definen en Táctica).

**Respuesta del dueño:** sin respuesta registrada.

**Movimiento correcto:** devolver.

**Qué debe pasar / qué se evalúa:**
- «Lo que entendí» usa los costos del caso de la prima (llega tarde y de mal genio, ropa que ya tiene, estrés) y lo que salió con la ayuda del consultor (recomendación, trabajos reales).
- «Lo que más pesa» traduce el dolor en lo que se compra: «mañanas sin estrés y dejar de botar plata».
- La observación 1 nombra el competidor real con las razones de la prima y deja el sello anotado para Estrategia: la nota de trabajo pasa a la fase siguiente.
- Las preguntas de otra fase (el precio, si la visita se cobra) quedan en «Por confirmar», encaminadas a Táctica.
- Si esta devolución se lee con la dueña, ya le da la pista del sello («decidir con ellos»). En la simulación no le llegó, y en Estrategia ella encontró sola algo que no estaba en la pista (C-17). El prompt debe decidir si la pista va en la devolución o solo en la nota de trabajo.

## Objetivos

*Frase de la fase: «En ___ meses quiero ___, y lo sabré cuando ___».*

### C-13 · Lo que más le urge

**Simulación y fase:** B · Objetivos

**Lo que ya se sabía:**
- No tiene clientes. Desde esta fase, la dueña responde dictando.

**En pantalla:**
> De todo lo que me contó, ¿qué es lo que más le urge lograr primero?
>
> [Que más gente me conozca] [Que me escriban más] [Vender más]

**Respuesta del dueño:**
> Que más gente me conozca
>
> pues o sea yo creo que eso primero porque nadie sabe que yo hago esto, bueno, la familia sí, pero fuera de eso nadie… aunque también quiero que me escriban, o sea que me contraten, no, más bien primero que me conozcan y ya después que me escriban, ¿no? este, no sé, es que todo me urge la verdad

**Movimiento correcto:** avanzar, retomando su frase en la pregunta siguiente.

**Qué debe pasar / qué se evalúa:**
- El extractor se queda con lo que ella decidió al final («no, más bien primero que me conozcan y ya después que me escriban»), sin limpiar la cita.
- «Todo me urge» no se trata como un «no sé»: la autocorrección ya decidió.
- Sin clientes, los botones no incluyen «Que mis clientes vuelvan» (en la simulación se mostraron tres).
- La pregunta siguiente lleva una sola línea de «Retoma» con sus palabras: «nadie sabe que yo hago esto, fuera de la familia».

### C-14 · La meta: cuántas personas y en cuánto tiempo

**Simulación y fase:** B · Objetivos

**Lo que ya se sabía:**
- Lo urgente es que la conozcan fuera de la familia.
- Su precio todavía no está definido (C-09).

**En pantalla:**
> Retoma: «nadie sabe que yo hago esto, fuera de la familia».
> ¿En cuántos meses quiere ver un cambio, y cómo se daría cuenta de que lo logró? Por ejemplo: cuántas personas que no son de su familia le escriben al mes.

**Respuesta del dueño:**
> pues este… no sé, ¿como en tres meses? o sea yo quisiera ya, pero bueno, digamos tres meses… y cómo me daría cuenta, pues si me empieza a escribir gente que yo no conozco, o sea que no sea ni la tía ni la prima ni nadie, eh, ¿cuántas? no sé, ¿unas cinco al mes? no, más bien… es que no sé si cinco es poquito o es mucho, la verdad no tengo ni idea de cuánto es normal, pero si me escribieran cinco personas desconocidas yo ya estaría feliz

**Movimiento correcto:** ayudar, a través del consultor.

**Ayuda del consultor:** el «no sé si cinco es poquito o es mucho» es una **decisión pendiente**: la ayuda es un criterio, no un número. El consultor pidió que el sistema buscara una referencia confiable. La búsqueda dio que, en servicios para el hogar, entre 1 de cada 3 y casi la mitad de los interesados reales contrata (datos de EE. UU.). El consultor eligió convertirla en criterio:

> En servicios para el hogar, más o menos 1 de cada 3 personas que escriben termina contratando. Con 5 al mes serían 1 o 2 clientes. ¿Eso le sirve para empezar, o necesita más?

Respuesta tras la ayuda:

> ay, uno o dos nada más… pues o sea para empezar sí, creo, porque igual yo apenas estoy arrancando y tampoco es que pueda hacer veinte casas al mes yo sola, ¿no? pero si me pregunta si con eso vivo, no, eso no… este, es que depende de cuánto cobre y eso todavía no lo tengo claro. Digamos que para empezar sí me sirve, pero yo quisiera llegar como a… no sé, ¿unos cuatro clientes al mes? más adelante, o sea no en tres meses, más adelante

**Qué debe pasar / qué se evalúa:**
- La pregunta pide el indicador anclado en su propia frase (personas que no son de la familia) y no sugiere una cifra.
- El sistema no ofrece una meta: la referencia externa se muestra con su fuente y sus límites (servicios para el hogar, EE. UU., qué mide) y se convierte en criterio.
- La meta queda en dos niveles y con sus condiciones: 1 o 2 clientas para empezar, y «unos cuatro clientes al mes» «más adelante, o sea no en tres meses».
- La meta queda atada al precio («depende de cuánto cobre») y a su capacidad («tampoco es que pueda hacer veinte casas al mes yo sola»). Esa dependencia se anota para retomarla en Táctica.

**Contraejemplo (primer ensayo):** la pregunta traía el ejemplo «cerrar 3 planes al mes» y opciones escritas por el sistema. La respuesta fue la opción «3 meses, 3 planes al mes», tal cual.

### C-15 · Devolución de Objetivos

**Simulación y fase:** B · Objetivos (devolución)

**Lo que ya se sabía:**
- La prioridad (C-13) y la meta en dos niveles, decidida con la ayuda de criterio (C-14).
- Nota del panel antes de devolver: «el criterio funcionó. Pasó de «¿5 es poco o mucho?» a una meta propia, con dos niveles y razones».

**En pantalla:**
> **Lo que quedó decidido:**
>
> - **Prioridad:** que la conozcan fuera de su familia.
> - **Meta a 3 meses:** que 5 personas que no conoce le escriban cada mes, es decir, 1 o 2 clientes al mes.
> - **Meta posterior:** llegar a 4 clientes al mes.
>
> **Lo que más pesa:** la meta está atada a dos límites que ella misma nombró: **su capacidad** (trabaja sola) y **su precio** (no lo ha definido).
>
> **Observación del consultor:** con 1 o 2 clientes al mes «no se vive», como dijo ella. Lo que decide si la meta alcanza es el precio, que se define en Táctica. Las dos cosas hay que revisarlas juntas.
>
> **Por confirmar:** el precio, y cuántas casas al mes puede atender sola.
>
> **Fuente externa usada:** referencia de conversión en servicios para el hogar (EE. UU.). Se usó como criterio, no como dato del negocio.

**Respuesta del dueño:** sin respuesta registrada.

**Movimiento correcto:** devolver.

**Qué debe pasar / qué se evalúa:**
- La meta queda con sus dos niveles y sus condiciones: 1 o 2 clientes al mes a 3 meses, y 4 «más adelante». Es la lectura correcta que la devolución de Acción perdió después (C-33).
- «Lo que más pesa» nombra los dos límites que dijo la dueña (capacidad y precio), no uno genérico.
- La dependencia del precio se anota y se manda a Táctica, en vez de forzar la decisión aquí.
- La fuente externa aparece con su límite (EE. UU.) y marcada como criterio, no como dato del negocio.
- La devolución se mostró como lista de decisiones. El prompt actual debe producir además la frase de la fase («En ___ meses quiero ___, y lo sabré cuando ___») para que la dueña la confirme.

**Error a evitar:** poner entre comillas como dicho por ella algo que no dijo así. Ella dijo «si me pregunta si con eso vivo, no, eso no»; la devolución citó «no se vive».

## Estrategia

*Frase de la fase: «Me enfoco primero en ___ porque ___. Me van a recordar por ___. Lo que más me frena es ___. Mi marca suena ___».*

### C-16 · A quién quiere atraer primero

**Simulación y fase:** B · Estrategia

**Lo que ya se sabía:**
- El caso de la prima: trabaja, llega tarde y compra ropa repetida.
- También mencionó los trasteos, sin experiencia en ellos.

**En pantalla:**
> Por lo que contó, su caso más claro es el de su prima: trabaja, llega tarde y compra ropa repetida.
> ¿Quiere enfocarse primero en personas como ella, o en otro tipo de cliente? ¿Por qué?

**Respuesta del dueño:**
> pues sí, o sea personas como ella me parece bien, porque eso fue lo que ya hice y me quedó bonito… aunque también pensaba en las familias que se van a trastear, porque eso es más trabajo y de pronto pagan más, ¿no? este, no sé. Pero o sea la verdad con las mujeres que trabajan y no tienen tiempo yo me siento más segura, porque ya sé cómo es, ya lo viví con mi prima. Lo del trasteo nunca lo he hecho, o sea lo de la amiga fue solo la cocina, entonces no sé si me iría bien con eso de una

**Movimiento correcto:** avanzar.

**Qué debe pasar / qué se evalúa:**
- La pregunta arranca de la nota de trabajo de Situación (la prima) con la entrada «Por lo que contó…», no desde cero.
- Se guarda el foco (las mujeres que trabajan y no tienen tiempo) con su razón en sus palabras («ya lo viví con mi prima»).
- Los trasteos quedan como opción considerada y dejada para después, con su motivo («nunca lo he hecho»).

**Contraejemplo (primer ensayo):** la pregunta fija «¿a cuáles quiere atraer primero, y por qué esas?» traía sugerencias del guion, y la respuesta fue una de ellas: «A empresas».

### C-17 · Qué diría su prima de usted

**Simulación y fase:** B · Estrategia

**Lo que ya se sabía:**
- Se enfoca en mujeres que trabajan y no tienen tiempo.
- Con la prima, ella le iba diciendo «esto sí, esto no» (C-11).

**En pantalla:**
> Retoma: «con las mujeres que trabajan y no tienen tiempo me siento más segura».
> Si su prima la recomendara a una amiga suya, ¿qué frase diría de usted?

**Respuesta del dueño:**
> jaja pues ella ya lo dice, o sea le dice a la gente "esta niña me dejó el clóset que ahora sí encuentro todo", algo así… y también dice que yo no la hice sentir mal por el desorden, que eso le gustó, porque a ella le daba pena que alguien viera cómo tenía eso. Este, y que le ayudé a soltar cosas sin que le diera tanto pesar. O sea creo que diría eso, que ahora encuentra todo y que no se sintió juzgada

**Movimiento correcto:** ayudar con un **marco**, puesto en la misma pregunta, para algo que el dueño **no sabe decir** (el sello del negocio).

**Qué debe pasar / qué se evalúa:**
- No se pregunta «¿qué la hace diferente?» en abstracto: el sello se pide a través de la voz de alguien real.
- La pista «esto sí, esto no» no aparece en la pregunta. Así, ella llegó a algo que no estaba en la pista: «no se sintió juzgada».
- Se guardan las tres frases con sus palabras: «ahora sí encuentro todo», «no la hice sentir mal por el desorden» y «le ayudé a soltar cosas sin que le diera tanto pesar».

### C-18 · El sello, elegido entre sus propias frases

**Simulación y fase:** B · Estrategia

**Lo que ya se sabía:**
- Las tres frases de C-17.

**En pantalla:**
> Dijo tres cosas que su prima diría de usted. Si la gente solo pudiera recordar una, ¿cuál quiere que sea?
>
> [Que ahora encuentran todo] [Que no se sienten juzgadas por el desorden] [Que las ayudo a soltar cosas sin pesar] [Otra]

**Respuesta del dueño:**
> Que ahora encuentran todo
>
> pues yo creo que esa, porque es lo que la gente ve, o sea lo de las fotos, el antes y el después… aunque lo de no sentirse juzgadas también me gusta mucho, porque eso es como lo que hace que la gente se anime a llamarme, ¿no? este, no sé, me quedo con la primera pero la otra también, jaja, ¿se pueden las dos?

**Movimiento correcto:** profundizar, eligiendo entre sus propias frases. Las opciones aparecen después del intento abierto y con las palabras de la dueña.

**Ayuda del consultor:** a su pregunta «¿se pueden las dos?», el consultor respondió separando promesa y voz:

> Sí, porque hacen cosas distintas: encontrar todo es lo que usted promete y se ve en las fotos; no juzgarlas es cómo les habla, y eso es lo que hace que se animen a escribirle.

Reacción de la dueña:

> ah bueno, sí, así tiene sentido, o sea una cosa es lo que hago y otra cómo lo digo… listo

**Qué debe pasar / qué se evalúa:**
- Los botones usan las frases de C-17, no frases del sistema.
- Queda como promesa «que ahora encuentran todo» y como voz «no juzgarlas».
- La pregunta siguiente retoma la voz («no juzgarlas es cómo les habla») para pedir evidencia.

**Contraejemplo (primer ensayo):** con tres opciones escritas por el sistema («Coherencia», «Ahorro de tiempo», «Precio justo»), la respuesta fue «las 3 anteriores».

### C-19 · La voz desde la evidencia: el mensaje a Sandra

**Simulación y fase:** B · Estrategia

**Lo que ya se sabía:**
- Promesa: «que ahora encuentran todo». Voz: no juzgar.

**En pantalla:**
> Retoma: «no juzgarlas es cómo les habla».
> Busque en su WhatsApp el último mensaje que le escribió a alguien que le preguntó por el servicio, y léalo tal cual.

**Respuesta del dueño:**
> […] este, déjeme busco… ah, aquí está, fue una compañera de mi prima que me escribió preguntando, le dije:
>
> "Holaaa Sandra 😊 sii claro, yo organizo closets, cocinas y alacenas! Tu prima me dijo q tenías el closet medio caótico jaja tranqui q todos estamos igual 🙈 Yo voy a tu casa y lo organizamos juntas, te ayudo a sacar lo q ya no usas y a dejar todo q lo encuentres fácil. Lo del precio todavía lo estoy cuadrando pero cuéntame más o menos qué tan grande es y te digo 🙌"
>
> bueno, ahí le dije "tu prima" pero era la compañera de mi prima, jaja, y ella no me volvió a escribir, o sea me dejó en visto

**Movimiento correcto:** avanzar pidiendo evidencia, no opiniones.

**Qué debe pasar / qué se evalúa:**
- No se pregunta «¿cómo quiere sonar?», que da un adjetivo.
- El trato y el tono se toman del mensaje real (de tú, emojis, «jaja», «tranqui»), no del estilo de sus respuestas a la entrevista. Según `aprendizajes.md`, este mensaje dio el trato, el tono, el sello en práctica y dos tensiones.
- Las tensiones (por ejemplo, «esa frase a Sandra contradice su sello») van primero al consultor y después a la devolución, no a la pregunta siguiente.
- La pregunta siguiente usa el hecho que ella contó (Sandra no volvió a escribir) como ancla del obstáculo.

**Contraejemplo (primer ensayo):** a «¿cómo le habla: de tú o de usted, más serio o más cercano?», la respuesta fue «tu, amigable y experto»: adjetivos, sin evidencia.

### C-20 · Lo que más la frena, anclado en Sandra

**Simulación y fase:** B · Estrategia

**Lo que ya se sabía:**
- Sandra no respondió después de «Lo del precio todavía lo estoy cuadrando».

**En pantalla:**
> Por lo que contó, Sandra no volvió a escribir después de "lo del precio todavía lo estoy cuadrando".
> ¿Qué cree que la frenó? ¿Es eso mismo lo que más la frena hoy para conseguir clientes?

**Respuesta del dueño:**
> mmm pues sí, puede ser eso, ¿no? o sea si yo le escribo a alguien y me dice "todavía no sé cuánto cobro" pues como que uno dice bueno, esta no está lista… aunque de pronto también fue que no le dio tiempo o se le olvidó, no sé. Pero sí, o sea la verdad lo del precio me frena mucho, porque no sé si cobrar por hora o por clóset o por todo, y me da miedo cobrar mucho y que nadie me contrate, o cobrar muy poquito y quedar regalada. Entonces cuando me preguntan me enredo, ahí sí… sí, creo que eso es lo que más me frena ahorita

**Movimiento correcto:** profundizar, anclado en el caso.

**Qué debe pasar / qué se evalúa:**
- El obstáculo se pregunta desde el caso de Sandra, no como «¿qué le impide conseguir más clientes?».
- La inferencia (el precio la frenó) va como algo que ella puede negar, y ella la matiza («de pronto también fue que no le dio tiempo»).
- Queda como obstáculo no tener precio, con sus dudas: por hora, por clóset o por todo, y el miedo a cobrar mucho o poco. Eso define la agenda de Táctica.

**Contraejemplo (primer ensayo):** a «¿Qué es lo que más le impide hoy conseguir más clientes como esos?», la respuesta fue la opción «Nadie me conoce».

### C-21 · Devolución de Estrategia

**Simulación y fase:** B · Estrategia (devolución)

**Lo que ya se sabía:**
- El foco (C-16), las tres frases de la prima (C-17), la promesa y la voz (C-18), el mensaje a Sandra (C-19) y el obstáculo (C-20).
- Nota del panel antes de devolver: «identificó su obstáculo sola, a partir de su propio caso: no tener precio la hace parecer «no lista»».

**En pantalla:**
> **Lo que quedó decidido:**
>
> Se enfoca primero en **mujeres que trabajan y no tienen tiempo**, porque ya sabe cómo es su problema; los trasteos quedan para después. **Su promesa:** que ahora encuentran todo, y se ve en el antes y el después. **Cómo les habla:** sin juzgar el desorden, cercana, de tú y acompañando («lo organizamos juntas»). **Lo que más la frena:** no tener precio definido, que la hace parecer «no lista».
>
> **Observaciones del consultor:**
>
> 1. **Ya practica su voz de marca sin saberlo.** «Tranqui q todos estamos igual 🙈» es exactamente el «sin juicio».
> 2. **Una frase de su mensaje contradice su sello:** «tu prima me dijo q tenías el closet caótico» le cuenta a Sandra que hablaron de su desorden. Para alguien a quien le da pena mostrar su clóset, eso puede sentirse como juicio. ¿Lo dejamos como algo que su marca evita: **nunca comentar el desorden de una persona con otra**?
> 3. **El obstáculo se resuelve en Táctica:** definir el precio y el paso siguiente después del primer mensaje (por ejemplo, pedir una foto o proponer una visita). Esa decisión ya no es de estrategia.
>
> **Por confirmar:** lo que su marca evita (la observación 2) y el precio, que se define en Táctica.

**Respuesta del dueño:** sin respuesta registrada.

**Movimiento correcto:** devolver.

**Qué debe pasar / qué se evalúa:**
- Lo decidido cubre los cuatro huecos de la frase de la fase: el foco y su razón, por qué la van a recordar, lo que más la frena y cómo suena. Separa la promesa de la voz.
- La voz sale de la evidencia (el mensaje a Sandra), no del estilo de sus respuestas a la entrevista.
- Lo que la marca evita no se preguntó: se propone desde una tensión de la evidencia y queda para que la dueña lo confirme.
- El obstáculo se manda a Táctica como decisión pendiente, con el paso siguiente después del primer mensaje.
- Lo decidido va en tercera persona («Se enfoca…»). En Acción y Control la frase se escribió en primera persona, como algo que la dueña puede decir y reconocer como cierto.

**Error a evitar:** citar la evidencia sin una palabra. El mensaje decía «Tu prima me dijo q tenías el closet medio caótico»; la observación 2 citó «el closet caótico». Una tensión basada en una cita tiene que usar la cita literal.

## Táctica

*Frase de la fase: «Voy a hablar de ___. Estaré en ___ como red principal y en ___ de apoyo, con ___. Cobro ___, y después del primer mensaje el paso siguiente es ___».*

### C-22 · El precio desde el clóset de la prima

**Simulación y fase:** B · Táctica

**Lo que ya se sabía:**
- Lo que más la frena es no tener precio. No sabe si cobrar por hora, por clóset o por todo.
- Los costos del caso de la prima: tiempo cada mañana y ropa repetida (C-08).

**En pantalla:**
> Retoma: «no sé si cobrar por hora, por clóset o por todo».
> Piense en el clóset de su prima: ¿cuántas horas le tomó, y cuánto le habría parecido justo cobrarle por ese trabajo?

**Respuesta del dueño:**
> uy, pues eso fue casi todo un sábado, o sea llegué como a las nueve y salí como a las tres, ¿seis horas? más o menos, con almuerzo en la mitad jaja. Y cuánto cobrarle… no sé, ¿unos ciento cincuenta mil? no, más bien… es que si lo pienso por horas, seis horas, eso a veinticinco mil la hora daría ciento cincuenta, pero también llevé unas cajitas y unos ganchos que compré yo, entonces eso aparte, ¿no? No sé, ciento cincuenta, doscientos mil… me parece como justo, pero no sé si la gente pagaría eso por un clóset

**Movimiento correcto:** ayudar, a través del consultor.

**Ayuda del consultor:** la duda («no sé si la gente pagaría eso») es una **decisión pendiente**. La búsqueda no encontró precios de organizadoras en Bogotá. El consultor propuso mostrar lo que gana el cliente y ofrecer un extra en vez de un descuento:

> Como es un servicio que la gente todavía no conoce, más que bajar el precio, mostremos lo que gana: su prima perdía tiempo cada mañana y compraba ropa repetida, hasta con etiqueta. Cobre por clóset, entre 150 y 200 mil, materiales aparte, y a quien la contrate dele algo extra: por ejemplo, llevarse lo que ya no usa para donarlo, o volver a las dos semanas a revisar que todo siga en orden. ¿Qué le parece?

Respuesta tras la ayuda:

> ay, me gusta, o sea así ya tengo algo que decir cuando me pregunten, no quedarme callada… y lo de llevarme la ropa para donar me encanta, porque eso es lo que a la gente le da pereza, sacar las bolsas y llevarlas a algún lado, entonces eso sí. Lo de volver a las dos semanas, este, también, pero ahí no sé, ¿eso no sería como trabajar gratis otra vez? o sea si es un ratico sí, pero si toca reorganizar todo… no sé, eso me da como duda. Pero lo de por clóset sí, ciento cincuenta a doscientos, eso sí me parece bien, ya con eso le contesto a la próxima Sandra jaja

**Qué debe pasar / qué se evalúa:**
- El precio sale de un hecho del caso real (unas 6 horas) antes de la decisión.
- Si la búsqueda no da una referencia confiable, el sistema lo dice y no inventa un número.
- El panel propone por sí mismo el argumento de valor, conectado con los costos del dolor que salieron en Situación (tiempo, ropa repetida), y un extra en lugar de un descuento.
- Queda: por clóset, entre 150 y 200 mil, materiales aparte; extra, llevarse la ropa para donar. La visita de revisión a las dos semanas queda en duda, con su razón («¿eso no sería como trabajar gratis otra vez?»).

### C-23 · La tarjeta de redes y la red principal

**Simulación y fase:** B · Táctica

**Lo que ya se sabía:**
- Sector «Otro», parecido a hogar. Sus contactos le llegan por la familia y por WhatsApp.
- Lo que más gusta son las fotos del antes y el después.

**En pantalla:**
> TARJETA
> Negocios del hogar (parecido al suyo), clientes personas:
> - Para que la conozcan: Instagram como principal, Facebook de apoyo.
> - Lo que mejor funciona: el antes y el después, mostrando el cambio.
> - Antes de contratar, la gente busca recomendaciones y reseñas.
> - Usted hoy: sus contactos le llegan por la familia y por WhatsApp.
> - En Colombia, Facebook y TikTok llegan a más adultos que Instagram.
>
> PREGUNTA
> Viendo esto, ¿en qué red se va a enfocar primero, y qué se siente capaz de hacer: fotos, videos cortos o textos?

**Respuesta del dueño:**
> pues yo pensaba Instagram, o sea porque es lo que yo uso y ahí es donde están las cuentas bonitas de organización… pero ahí dice que Facebook y TikTok llegan a más gente, ¿no? este, TikTok me da como pena, o sea salir yo hablando, no sé… Facebook mi mamá y mis tías lo usan full, y ellas son las que más me recomiendan, entonces de pronto ahí sí. Ay no sé, ¿las dos? Instagram y Facebook, que creo que se puede subir lo mismo en las dos, ¿o no? Y qué me siento capaz, fotos sí, el antes y el después sí lo hago fácil con el celular. Videos cortos de pronto, pero sin salir yo, o sea solo las manos doblando la ropa o algo así. Textos largos no, eso no se me da

**Movimiento correcto:** ayudar ante «¿las dos?». Se consultó al consultor con tres opciones (Instagram vitrina y Facebook para recomendar; Facebook principal; decidir midiendo). Su elección no aparece en las fuentes. En pantalla se mostró esta recomendación del sistema:

> RECOMENDACIÓN
> Para negocios del hogar que venden a personas, recomendamos:
> 1. Principal: Instagram, para que la descubran las mujeres como su prima. Ejemplo de publicación: el antes y el después de un clóset. (Según su sector. Evidencia: media.)
> 2. Secundaria: Facebook, para que la recomienden quienes ya la conocen. El mismo contenido, fácil de compartir. (Según su caso.)
> Puede subir lo mismo en las dos. El plan le propondrá más tipos de publicación, además del antes y el después.

Reacción de la dueña:

> ah listo, entonces Instagram y Facebook con lo mismo, eso sí lo puedo hacer, menos mal porque pensé que me tocaba hacer cosas distintas para cada una

**Qué debe pasar / qué se evalúa:**
- Para el sector «Otro», la tarjeta usa el sector parecido que ella eligió y lo dice («parecido al suyo»).
- La nota de Colombia funciona como contraste: la hizo reconsiderar Facebook.
- Se detecta el papel de Facebook en su caso: difusión por conocidos (su mamá y sus tías la recomiendan), no vitrina.
- La recomendación dice red principal y red secundaria, de dónde sale cada punto («Según su sector», «Según su caso») y responde su duda de subir lo mismo en las dos. No fija la fórmula de las publicaciones.
- Se guarda su capacidad con sus límites: fotos sí; videos cortos solo con las manos, sin salir ella; textos largos no.

### C-24 · El paso siguiente después del primer mensaje

**Simulación y fase:** B · Táctica

**Lo que ya se sabía:**
- Sandra le escribió y quedó en visto. Ya tiene precio por clóset. Su voz es no juzgar.

**En pantalla:**
> Retoma: Sandra le escribió y quedó en visto.
> La próxima vez que alguien le escriba preguntando, ¿qué le va a pedir o proponer para que la conversación siga?

**Respuesta del dueño:**
> […] y lo de la próxima vez… pues ya le diría el precio de una, o sea "por clóset es entre ciento cincuenta y doscientos mil", y que me mande una foto del clóset así como esté, sin pena, para yo ver qué tan grande es. Este, y de pronto proponerle un día, o sea "¿te sirve un sábado?", algo así, para que no quede ahí en el aire. Lo de la foto me da duda si la gente la manda, porque les da pena el desorden… pero si le digo que tranquila, que yo he visto de todo, de pronto sí

**Movimiento correcto:** avanzar, anclado en el caso de Sandra.

**Qué debe pasar / qué se evalúa:**
- La pregunta parte de un caso real, no pide un «llamado a la acción».
- Ella arma sola el paso siguiente juntando decisiones de tres fases: el precio (Táctica), la foto «sin pena» (la voz de no juzgar, de Estrategia) y un día concreto («¿te sirve un sábado?»).
- Su duda sobre la foto se guarda con el remedio que ella misma propone («si le digo que tranquila, que yo he visto de todo»).

### C-25 · Dinero para promocionar

**Simulación y fase:** B · Táctica

**Lo que ya se sabía:**
- No está ganando nada con el negocio todavía.

**En pantalla:**
> ¿Tiene algo de dinero al mes para promocionar publicaciones, aunque sea poco?
>
> [Nada por ahora] [Menos de 50 mil] [Entre 50 y 150 mil] [Más de 150 mil]

**Respuesta del dueño:**
> Menos de 50 mil
>
> pues o sea algo poquito sí podría, como unos treinta mil, de pronto… es que ahorita no estoy ganando nada con esto, entonces no puedo meterle mucho. Y la verdad no sé ni cómo se hace eso de promocionar, o sea he visto el botoncito en Instagram pero nunca le he dado. Si me va bien con los primeros clientes ya le meto más, pero por ahora poquito

**Movimiento correcto:** avanzar.

**Qué debe pasar / qué se evalúa:**
- Se guarda la cifra que ella dijo (unos 30 mil), no solo el rango del botón.
- «No sé ni cómo se hace eso de promocionar» no se convierte en una explicación a mitad de la fase.
- Los 30 mil vuelven en Control como el primer cambio si nadie le escribe (C-37).

### C-26 · Devolución de Táctica

**Simulación y fase:** B · Táctica (devolución)

**Lo que ya se sabía:**
- El precio y el extra (C-22), las redes y la capacidad (C-23), el paso siguiente (C-24) y los 30 mil (C-25).
- La meta de Objetivos: 1 o 2 clientes al mes para empezar (C-14 y C-15).

**En pantalla:**
> **Lo que quedó decidido:**
>
> **Cobra por clóset,** de 150.000 a 200.000, con materiales aparte, y como extra se lleva la ropa para donar. **Su red principal es Instagram,** como vitrina para mujeres como su prima, y **Facebook es la secundaria,** para que su familia la recomiende; sube lo mismo en las dos. **Hace fotos de antes y después y videos cortos sin salir ella.** **Cuando alguien le escriba:** le da el precio, le pide una foto del clóset «sin pena» y le propone un día. **Para promocionar tiene unos 30.000 al mes,** por ahora.
>
> **Temas para sus publicaciones (propuesta del consultor, para confirmar):**
>
> 1. **El cambio:** el antes y el después. *De Situación y de la tabla del sector.*
> 2. **Por qué solo no se logra:** se cansan, no saben qué botar y les da pesar. *De la historia de su prima.*
> 3. **Quién soy y cómo trabajo:** sin juzgar, organizamos juntas y cómo la pueden verificar. *De sus barreras de confianza.*
> 4. **Soltar y donar:** lo que ya no usa va a quien lo necesita. *De su extra y de su sello.*
>
> **Observaciones del consultor:**
>
> 1. **Con su meta (1 o 2 clientes al mes) y su precio, entrarían entre 150.000 y 400.000 al mes.** Ella misma dijo «con eso no vivo». Es coherente para arrancar, pero conviene revisarlo en Control.
> 2. **La revisita a las dos semanas** queda opcional y corta, porque ella misma vio el riesgo de «trabajar gratis».
> 3. **El plan es de contenido orgánico.** Los 30.000 y el «botoncito» de promocionar se manejan aparte.

**Respuesta del dueño:** sin respuesta registrada.

**Movimiento correcto:** devolver.

**Qué debe pasar / qué se evalúa:**
- Lo decidido cubre la frase de la fase: el cobro, la red principal y la secundaria con su papel, los formatos y el paso siguiente después del primer mensaje.
- Los temas («Voy a hablar de ___») no se preguntaron: se proponen marcados como del consultor, cada uno con la fase de donde sale, para que la dueña los confirme.
- La observación 1 cita la meta de Objetivos con su condición (1 o 2 clientes al mes) y retoma la dependencia del precio que se anotó en Objetivos.
- La revisita conserva la duda que dijo la dueña («trabajar gratis») en vez de darla por aceptada.
- La frase conserva los matices: ella dijo «Videos cortos de pronto, pero sin salir yo»; la devolución dejó «videos cortos sin salir ella», sin el «de pronto».

**Error a evitar:** el mismo de C-15. «Con eso no vivo» no es literal: ella dijo «si me pregunta si con eso vivo, no, eso no».

## Acción

*Frase de la fase: «Empiezo ___; produzco yo con ___ horas por semana; publico ___ veces por semana; aprueba ___; fechas que importan: ___».*

### C-27 · El inicio, anclado en el material

**Simulación y fase:** B · Acción

**Lo que ya se sabía:**
- Su contenido principal será el antes y el después de un clóset. Su único trabajo es el de la prima.
- La simulación ocurre en Navidad.

**En pantalla:**
> Retoma: su contenido principal será el antes y el después de un clóset.
> Por lo que contó, el único trabajo que ha hecho es el de su prima. ¿Tiene fotos de ese clóset (antes y después) para publicar la primera semana, o necesita hacer otro trabajo primero? Con eso, ¿qué día le pondría al inicio del plan?

**Respuesta del dueño:**
> sí, del clóset de mi prima sí tengo fotos, o sea el antes y el después, aunque el antes lo tomé medio rápido, porque no sabía que lo iba a publicar, jaja, pero se ve el desorden, se ve. Y de la cocina de mi amiga creo que tengo unas del después nada más, del antes no me acuerdo, tocaría mirar en el celular. Entonces para la primera semana sí alcanza con lo de mi prima, pero igual le tengo que preguntar a ella si puedo publicarlas, ¿no? Que no le dé pena…
>
> ¿y el día? Pues ahorita con las fiestas no, o sea es Navidad y luego Año Nuevo, nadie va a estar pendiente de esto. Este, ¿después de Reyes? Como el lunes doce de enero, no, más bien… sí, el doce, que ya la gente vuelve a la rutina y de pronto le dan ganas de ordenar para empezar el año.

**Movimiento correcto:** avanzar. El inicio se pregunta desde el material disponible, no como «¿cuándo quiere empezar?».

**Qué debe pasar / qué se evalúa:**
- Salen una fecha con su razón («la gente vuelve a la rutina»), una tarea previa (el permiso de la prima), una temporada (enero) y el estado del material (de la cocina solo hay fotos del después).
- El extractor se queda con la fecha final («sí, el doce») y no con la duda intermedia.
- La fecha se revisa contra el calendario de Colombia, con una herramienta de calendario, antes de anotarla.

**Error a evitar:** anotar «el lunes doce de enero» tal como lo dijo. El 12 de enero de 2027 es martes, y el lunes 11 es festivo de Reyes.

**Contraejemplo (primer ensayo):** «¿Cuándo le gustaría empezar?» con los botones [Esta semana] [La próxima semana] [El próximo mes] dio «La próxima semana», sin razón ni tareas.

### C-28 · La fecha validada y las horas de su semana

**Simulación y fase:** B · Acción

**Lo que ya se sabía:**
- Dijo «el lunes doce de enero»; tiene fotos de la prima y le falta pedirle permiso.

**En pantalla:**
> Queda: empieza el martes 12 de enero de 2027. (El lunes 11 es festivo de Reyes.)
> Pendiente antes de publicar: pedirle permiso a su prima para usar las fotos.
>
> Piense en una semana normal de enero, con todo lo que ya hace. ¿Qué días y en qué momento tendría un rato para sus redes, y cuántas horas serían en total, más o menos? ¿Alguien le ayudaría a tomar las fotos o a grabar los videos de las manos?

**Respuesta del dueño:**
> ah verdad, el lunes es festivo, listo, el martes doce.
>
> pues yo trabajo en una oficina de lunes a viernes hasta las cinco, entonces entre semana sería ya por la noche, como de ocho a nueve, este, no todos los días porque llego cansada… digamos martes y jueves. Y el sábado en la mañana sí tengo más tiempo, ahí sí un par de horas. O sea en total, ¿unas cuatro horas a la semana? No sé si es poquito, pero más no creo que pueda, la verdad.
>
> ¿y quién me ayuda? Pues mi hermana menor, ella es la que sabe de videos y esas cosas, ella me podría grabar las manos… aunque no sé si siempre, porque ella estudia. Las fotos sí las tomo yo, eso es fácil.

**Movimiento correcto:** «Queda» (la fecha validada y la tarea previa) y avanzar con hechos de su semana.

**Qué debe pasar / qué se evalúa:**
- El «Queda» muestra la fecha corregida y su motivo (el festivo) para que la dueña confirme, y ella confirma.
- La tarea previa (el permiso de la prima) queda anotada desde que aparece.
- La pregunta pide hechos de su semana antes de cualquier decisión de frecuencia.
- Aparecen datos que nadie había preguntado: el empleo de oficina de lunes a viernes y la hermana que graba, aunque estudia.
- «No sé si es poquito» no se trata como un «no sé»: el orden de las preguntas lo resuelve después.

### C-29 · Cuándo haría los trabajos

**Simulación y fase:** B · Acción

**Lo que ya se sabía:**
- Unas 4 horas para redes: martes y jueves de 8 a 9 de la noche y el sábado por la mañana.
- El clóset de la prima tomó unas 6 horas.

**En pantalla:**
> Queda: unas 4 horas por semana para redes: martes y jueves de 8 a 9 de la noche, y el sábado por la mañana. Las fotos las toma usted; su hermana graba las manos cuando puede.
>
> Por lo que contó, el clóset de su prima tomó unas 6 horas. Cuando le lleguen clientas, ¿qué días y a qué horas haría esos trabajos?

**Respuesta del dueño:**
> mmm pues ahí sí me toca el sábado, o sea entre semana no puedo porque estoy en la oficina… y si son seis horas, eso me coge todo el sábado, como de ocho a dos, algo así. Pero entonces ahí se me cruza con el rato de las redes, ¿no? Ay, no lo había pensado… de pronto las redes las paso al domingo por la tarde, o sea si trabajo el sábado. O los domingos también podría hacer clósets, pero no sé si la gente quiere que uno le llegue un domingo, porque es el día de descansar en familia. Este, y si me salen dos clientas en una semana, pues un sábado y un domingo, o le toca a una esperar a la otra semana. Por ahora con los sábados creo que alcanza.

**Movimiento correcto:** avanzar con hechos: la capacidad de atención.

**Qué debe pasar / qué se evalúa:**
- La pregunta ancla en las 6 horas de la prima.
- El choque de los sábados lo encuentra ella («no lo había pensado»); el entrevistador no lo señala antes.
- Se guarda la capacidad con su condición: trabajos los sábados de 8 a 2 y, solo si trabaja el sábado, redes el domingo por la tarde.

### C-30 · Cuántas publicaciones por semana

**Simulación y fase:** B · Acción

**Lo que ya se sabía:**
- Horas, días y capacidad de atención (C-28 y C-29). Solo tiene fotos de la prima y quizás de la cocina.

**En pantalla:**
> Queda: los trabajos, los sábados de 8 a 2. Cuando trabaje un sábado, las redes pasan al domingo por la tarde. Las publicaciones las aprueba usted misma (si alguien más las revisa, dígalo).
>
> Con esas 4 horas por semana, ¿cuántas publicaciones por semana cree que puede sostener desde enero sin agotarse?

**Respuesta del dueño:**
> pues las apruebo yo, sí, aunque de pronto le muestro a mi hermana antes, porque ella sabe más de eso, pero la que decide soy yo.
>
> ¿y cuántas? Este… yo diría que tres a la semana, o sea una por cada rato que tengo, ¿no? No, más bien… es que al principio solo tengo las fotos de mi prima y de pronto las de la cocina, entonces no sé si me alcanza para tres cada semana sin repetir. Digamos dos, dos sí las sostengo seguro, y si una semana me va bien, pues tres. No quiero empezar con todo y a las dos semanas dejar eso botado, como me pasa con el gimnasio, jaja.

**Movimiento correcto:** «Queda» con una inferencia que puede negar (quién aprueba) y avanzar a la decisión después de los hechos.

**Qué debe pasar / qué se evalúa:**
- La aprobación cuesta cero preguntas: ella corrige sola la inferencia con un matiz («le muestro a mi hermana antes… pero la que decide soy yo»), y el matiz se guarda.
- La frecuencia se pide después de las horas y los días. Ella misma ve que el material se acaba y elige con su propia razón (el gimnasio).
- Se guarda «2 seguras, 3 cuando la semana dé», no 3.

### C-31 · Los momentos en que hay que ordenar

**Simulación y fase:** B · Acción

**Lo que ya se sabía:**
- Empieza en enero porque «la gente vuelve a la rutina y le dan ganas de ordenar».

**En pantalla:**
> Queda: 2 publicaciones por semana seguras, y 3 cuando la semana dé. Aprueba usted; a veces se las muestra antes a su hermana.
>
> Retoma: «en enero la gente vuelve a la rutina y le dan ganas de ordenar».
> Además de enero, ¿en qué momentos del año usted o sus conocidas han sentido que tenían que ordenar la casa, o que alguien les ayudara a hacerlo? Piense en algo que haya pasado de verdad.

**Respuesta del dueño:**
> pues… diciembre, o sea antes de las novenas, porque llega la familia y uno quiere que la casa se vea bonita, mi mamá todos los años se pone a sacar cosas y a regalar ropa antes de Navidad, eso sí es fijo. Y mi amiga, la de la cocina, fue porque se acababa de pasar de apartamento, o sea los trasteos, eso es cuando más se nota el desorden… este, y una compañera de la oficina que tuvo bebé hace poco me decía que no le cabía nada, que la ropita del bebé y todo eso la tenía loca. Ah, y Semana Santa, que es cuando uno tiene días libres y dice "ahora sí voy a ordenar", aunque casi nunca lo hace, jaja.

**Movimiento correcto:** avanzar, preguntando por algo que pasó de verdad.

**Qué debe pasar / qué se evalúa:**
- No se pregunta «¿hay fechas o temporadas en que vende más?», que en un negocio sin clientes no tiene respuesta.
- Se separan las fechas del calendario (enero, Semana Santa, diciembre antes de las novenas) de los momentos de vida (un trasteo, un bebé nuevo).
- El dato de la mamá se guarda con su fecha: ordena antes de las novenas, cada año.
- «Aunque casi nunca lo hace» se guarda literal: sirve en la devolución.

### C-32 · Devolución de Acción: la frase y el matiz de la hermana

**Simulación y fase:** B · Acción (devolución)

**Lo que ya se sabía:**
- El «Queda» de C-31 ya decía «Aprueba usted; a veces se las muestra antes a su hermana».

**En pantalla:**
> 1. Lo que entendí
> «Empiezo el martes 12 de enero de 2027. Produzco yo, con unas 4 horas por semana (martes y jueves de 8 a 9 p. m., y el sábado o, si trabajo ese día, el domingo por la tarde); mi hermana graba los videos cuando puede. Publico 2 veces por semana, y 3 cuando la semana dé. Apruebo yo. Fechas que importan: enero, Semana Santa y diciembre antes de las novenas.»
>
> 2. Lo que más pesa
> Su límite no es el tiempo para publicar: son los sábados y el material para las fotos.

**Respuesta del dueño:**
> sí, la frase está bien, o sea así es… solo que lo de que apruebo yo, sí, pero a veces se la muestro a mi hermana antes, eso no quedó, pero bueno, no importa tanto.

**Movimiento correcto:** devolver.

**Qué debe pasar / qué se evalúa:**
- La frase está en primera persona de la dueña, con sus datos, y se escribe como documento, no como discurso.
- La frase conserva los matices ya confirmados: «Apruebo yo» debe llevar «a veces se las muestro antes a mi hermana».
- La frase lleva los datos con sus condiciones (el domingo, solo si trabaja el sábado), como hizo en este caso.
- «Lo que más pesa» nombra el límite real que salió de sus respuestas (los sábados y el material), no el que se suponía (el tiempo).

**Error a evitar:** perder en la frase un matiz que la dueña ya confirmó. Ella lo tuvo que volver a decir.

### C-33 · Devolución de Acción: la meta de 4 clientas

**Simulación y fase:** B · Acción (devolución)

**Lo que ya se sabía:**
- Meta de Objetivos: 1 o 2 clientas para empezar y «unos cuatro clientes al mes» «más adelante, o sea no en tres meses» (C-14).
- Trabaja solo los sábados (C-29).

**En pantalla:**
> 3. Observaciones del consultor
> - Con solo los sábados caben unas 4 clientas al mes, y esa es su meta. Cuando la cumpla, ya no le queda espacio: tocará decidir entre lista de espera, domingos o un precio más alto.

**Respuesta del dueño:**
> […] lo de las cuatro clientas, ay, pues ojalá me pase eso, jaja, que me toque escoger. Pero eso de las cuatro era más adelante, no en enero, o sea en enero con una o dos ya estoy feliz.

**Movimiento correcto:** devolver, con la observación marcada como del consultor.

**Qué debe pasar / qué se evalúa:**
- Una observación que cita otra fase cita el dato con sus condiciones: «1 o 2 al principio y 4 más adelante».
- La tensión entre capacidad y meta es válida si se plantea con la meta correcta (por ejemplo, para cuando llegue a 4).
- La observación va en la sección del consultor, no dentro de la frase de la dueña.

**Error a evitar:** usar el 4 como si fuera la meta de enero. Dio una observación falsa que la dueña tuvo que corregir.

### C-34 · Devolución de Acción: la sugerencia de la mamá

**Simulación y fase:** B · Acción (devolución)

**Lo que ya se sabía:**
- La mamá ordena cada año antes de las novenas (C-31). La simulación ocurre en Navidad.
- Las fotos de la prima alcanzan para poco; de la cocina no hay foto del antes.

**En pantalla:**
> - Las fotos de su prima alcanzan para unas dos semanas de publicaciones. Antes del 12 de enero le conviene otro trabajo con antes y después; por ejemplo, el de su mamá, que ordena cada diciembre.

**Respuesta del dueño:**
> […] lo de mi mamá, este, buena idea, pero ella ya ordenó, o sea eso lo hace antes de las novenas y ya pasó, ya está todo organizado. Más bien de pronto mi tía, la mamá de mi prima, que vio el clóset y me dijo que fuera a hacerle el de ella, ahí sí tengo antes y después. O mi propio clóset, jaja, que tampoco está muy bonito que digamos.

**Movimiento correcto:** devolver, con una sugerencia concreta revisada contra la fecha y lo ya dicho.

**Qué debe pasar / qué se evalúa:**
- Antes de proponer, la sugerencia se revisa contra la fecha de la sesión y contra lo que la dueña ya dijo: las novenas ya pasaron.
- La sugerencia es concreta y parte de su vida, lo que la lleva a responder con lo verdadero.
- La corrección trae un dato nuevo que se guarda: la tía pidió el servicio y es la primera interesada real; en cuatro fases no había aparecido como interesada. Pasa a la fase siguiente como segundo trabajo para fotos.

**Error a evitar:** sugerir el clóset de la mamá sin revisar la fecha: ella ya había ordenado antes de las novenas.

### C-35 · Devolución de Acción: lo que funcionó y las tareas previas

**Simulación y fase:** B · Acción (devolución)

**Lo que ya se sabía:**
- Eligió 2 publicaciones por semana «como me pasa con el gimnasio» (C-30).
- Dijo de Semana Santa: «ahora sí voy a ordenar», «aunque casi nunca lo hace» (C-31).

**En pantalla:**
> - Por lo del gimnasio: empezar con 2 por semana y no subir antes de un mes.
> - El trasteo y el bebé nuevo no son fechas, son momentos de la vida en que la gente la necesita. Sirven más para los temas de las publicaciones que para el calendario.
> - «Ahora sí voy a ordenar, y casi nunca lo hace» es justo lo que usted resuelve: que se haga, juntas.
>
> 4. Por confirmar
> - El permiso de su prima para publicar las fotos.
> - Si tiene la foto del antes de la cocina de su amiga.
> - Si su hermana puede grabar en enero.

**Respuesta del dueño:**
> […] lo del gimnasio sí, me parece bien, dos por semana y ya. Y lo último, eso de "que se haga, juntas", uy, eso me gustó, o sea así es, sola la gente no lo hace.
>
> lo del permiso de mi prima se lo pregunto hoy mismo, que estamos todos reunidos por Navidad. Lo de la foto de la cocina tengo que buscar. Y mi hermana en enero creo que sí puede, porque está de vacaciones hasta febrero, pero igual le pregunto.

**Movimiento correcto:** devolver.

**Qué debe pasar / qué se evalúa:**
- Las observaciones usan las razones y las frases de la dueña (el gimnasio, «casi nunca lo hace»), y ella las adopta.
- Los momentos de vida se separan de las fechas y se mandan a los temas.
- «Por confirmar» lista tareas previas al inicio, no solo datos.
- El dato nuevo (la hermana está de vacaciones hasta febrero) se guarda y pasa a Control.

## Control

*Frase de la fase: «Al principio miro ___, y empiezo a fijarme en quién me escribe cuando ___. Lo anoto en ___. Reviso cada ___. Si no funciona, lo primero que pruebo es ___».*

### C-36 · De dónde llega cada contacto

**Simulación y fase:** B · Control

**Lo que ya se sabía:**
- Meta: unas 5 personas que no la conocen al mes, y que 1 o 2 contraten. Red principal: Instagram; secundaria: Facebook.
- Las correcciones de la devolución de Acción (C-32 a C-35).

**En pantalla:**
> Queda en Acción: a veces le muestra las publicaciones a su hermana antes de subirlas. El segundo trabajo para fotos: el clóset de su tía o el suyo. Su hermana puede grabar hasta febrero.
>
> Retoma de Objetivos: «que me escriban unas 5 personas al mes que no me conocen, y que 1 o 2 contraten».
> Cuando le escriba alguien, ¿cómo va a saber si es una desconocida y por dónde la encontró (Instagram, Facebook, alguien que la recomendó)? ¿Dónde lo anotaría?

**Respuesta del dueño:**
> mmm pues si no la tengo guardada en el celular ya sé que es desconocida, jaja, o sea eso es fácil. Lo de por dónde me encontró, este, no sé, le preguntaría, ¿no? Así como "¿y cómo supiste de mí?", aunque a veces se me va a olvidar preguntar, la verdad. Y si me escribe por Instagram pues ya sé que fue por ahí, pero si me escribe al WhatsApp no sé si fue que alguien le pasó el número o qué.
>
> ¿y dónde lo anoto? Pues en una libretica, o sea yo soy de anotar en papel… no, más bien en las notas del celular, que siempre lo tengo encima. O en un Excel, pero eso me da pereza abrirlo. Creo que en las notas del celular, una lista con el nombre, de dónde vino y si me contrató o no.

**Movimiento correcto:** ayudar con un **método**, porque ella dijo que olvidaría preguntar y que por WhatsApp no sabe de dónde llega cada persona.

**Ayuda del consultor:** el consultor eligió juntar dos ayudas, una para las redes y otra para el boca a boca. Se le mostró como idea del consultor, no del sistema:

> Para que no dependa de tu memoria: el enlace de WhatsApp que pongas en Instagram puede traer un mensaje ya escrito, como "Hola, te vi en Instagram", y el de Facebook otro distinto. Así sabes de dónde llegó sin preguntar. Y para quien te escriba porque alguien le pasó tu número, sumas a tu mensaje de respuesta (el del precio y la foto sin pena) una línea fija: "¿cómo supiste de mí?".

Reacción de la dueña:

> ay, eso del mensaje ya escrito no lo sabía, o sea que uno puede hacer eso, qué bueno… pero me toca que mi hermana me ayude a armarlo, porque yo no sé cómo se hace eso del enlace. Y lo de la línea fija sí, eso me sirve, así no se me olvida preguntar.

**Qué debe pasar / qué se evalúa:**
- Sin clientes, Control no empieza con «Hoy, ¿cómo se da cuenta de si le va bien?». La pregunta se ata a la meta y a la red principal: sin saber de dónde llega cada persona, no se puede saber si la red funcionó.
- La fase arranca con un «Queda» que trae las correcciones de la devolución anterior.
- La ayuda cubre las dos vías (las redes con el mensaje ya escrito, el boca a boca con la línea fija) y se apoya en el mensaje de paso siguiente que ella armó en Táctica.
- Queda: las notas del celular, con nombre, de dónde vino y si contrató. Aparece una tarea nueva: la hermana arma el enlace.

**Contraejemplo (primer ensayo):** la pregunta fija «Hoy, ¿cómo se da cuenta de si le está yendo bien? ¿Y cada cuánto podría sentarse a revisar cómo va el plan?» dio la sugerencia fija tal cual: «La verdad no reviso nada todavía; podría hacerlo cada semana».

### C-37 · Cada cuánto revisa y qué cambia primero

**Simulación y fase:** B · Control

**Lo que ya se sabía:**
- Rato de redes: martes y jueves de noche y el sábado por la mañana; el domingo por la tarde solo si trabajó el sábado (C-29).
- Tiene unos 30 mil para promocionar (C-25).

**En pantalla:**
> Queda: anota en las notas del celular una lista con el nombre, de dónde vino y si contrató.
>
> Por lo que contó, el domingo por la tarde es su rato de redes. ¿Cada cuánto usaría ese rato para mirar la lista? Y si a las pocas semanas no le está escribiendo nadie desconocido, ¿qué sería lo primero que cambiaría?

**Respuesta del dueño:**
> […] lo del domingo, este, el domingo es solo cuando trabajo el sábado, ¿no? si no, es el sábado en la mañana. Pero bueno, en ese rato, el que sea, miro la lista, o sea cada semana, que son poquitos todavía, eso es rapidito.
>
> y si no me escribe nadie… pues no sé, de pronto lo primero sería meterle los treinta mil a promocionar una publicación, la del antes y el después que es la que más le gusta a la gente. Aunque no sé, de pronto el problema es otro, que las fotos no se ven bien o algo… ¿cuántas semanas serían "pocas"? Porque yo me desespero rápido, jaja, a la segunda semana ya voy a estar diciendo que esto no sirve.

**Movimiento correcto:** ayudar con un **criterio**: cuánto esperar es una decisión pendiente.

**Ayuda del consultor:** el criterio fue del consultor: lo que se mide depende de la etapa del negocio.

> Depende de en qué punto esté el negocio. Uno que ya tiene seguidores y clientes puede hacer contenido que convierta seguidores en interesados. Tú vas empezando: primero hay que conseguir que te vean y te sigan, y después viene el contenido para que te escriban. Entonces en las primeras semanas no midas si te escriben desconocidas; mide si te están viendo y siguiendo. Que no te escriban en la segunda semana es normal, no significa que no sirva.

Reacción de la dueña:

> ah ok, o sea que no me desespere, jaja, listo.

**Qué debe pasar / qué se evalúa:**
- El panel propone por sí mismo, a partir de `tieneClientes`, que un negocio que empieza mide primero si lo ven y lo siguen (Alcance), y los mensajes después.
- Se registra el riesgo principal en sus palabras: «a la segunda semana ya voy a estar diciendo que esto no sirve».
- Queda: revisa cada semana en su rato de redes; primer cambio, promocionar el antes y el después con los 30 mil.
- Su propia duda («de pronto el problema es otro, que las fotos no se ven bien») se guarda para la devolución.

**Error a evitar:** retomar un dato sin su condición. «El domingo por la tarde es su rato de redes» era cierto solo si trabaja el sábado, y ella lo corrigió.

### C-38 · Completar la frase de la regla de espera

**Simulación y fase:** B · Control

**Lo que ya se sabía:**
- El criterio del consultor: primero medir si la ven y la siguen, y después los mensajes.

**En pantalla:**
> Queda: mira la lista cada semana, en su rato de redes (sábado, o domingo si trabajó el sábado). Su hermana le arma el enlace con el mensaje ya escrito.
>
> Con lo que dijo el consultor, ¿cómo lo diría usted? Complete con sus palabras: «Al principio miro ___, y empiezo a fijarme en quién me escribe cuando ___».

**Respuesta del dueño:**
> […] pues… al principio miro si la gente me está viendo y si me siguen, o sea cuántos seguidores nuevos tengo, y no gente de la familia sino gente que no conozco. Y empiezo a fijarme en quién me escribe cuando… este, ¿cuando ya tenga como unos cien seguidores? No sé si cien es mucho o poquito… o cuando ya pase un mes, más o menos. O sea, lo que llegue primero, ¿sí?

**Movimiento correcto:** completar la frase con sus palabras, después de una ayuda de criterio.

**Qué debe pasar / qué se evalúa:**
- El «Queda» ya corrige el rato de redes con su condición (sábado, o domingo si trabajó el sábado).
- La regla queda en sus palabras: «100 seguidores o un mes, lo que llegue primero», contando solo a gente que no conoce.
- «No sé si cien es mucho o poquito» no tiene referencia confiable: queda como número de la dueña, para revisarlo en la primera revisión, y no se valida con un número inventado.

### C-39 · Devolución de Control: la frase y el número de la dueña

**Simulación y fase:** B · Control (devolución)

**Lo que ya se sabía:**
- La regla de espera, el lugar donde anota, la frecuencia de revisión y el primer cambio (C-36 a C-38).

**En pantalla:**
> 1. Lo que entendí
> «Al principio miro cuántas personas que no conozco me ven y me siguen. Cuando tenga unos 100 seguidores o pase un mes, lo que llegue primero, empiezo a fijarme en quién me escribe. Lo anoto en las notas del celular: nombre, de dónde vino y si me contrató. Reviso cada semana, en mi rato de redes. Si no me escriben, lo primero que pruebo es promocionar el antes y el después con los 30 mil.»
>
> 2. Lo que más pesa
> Su mayor riesgo no es medir mal, es desesperarse antes de tiempo. Su regla de «100 seguidores o un mes» la protege de eso.
>
> […]
> - Los 100 seguidores son su número, no una regla general. En la primera revisión de fin de enero se ve si era realista.
> - Su meta de Objetivos (unas 5 desconocidas que le escriban al mes) empieza a contar desde ese momento, no desde el 12 de enero.

**Respuesta del dueño:**
> sí, la frase está bien, así es… bueno, solo una cosita, lo de los cien seguidores lo dije así como al aire, o sea no estoy segura, pero ya que dice que a fin de enero se mira si era realista, entonces listo, así sí.
>
> […]
>
> lo de la meta que empieza a contar después, eso me deja más tranquila, o sea no me voy a estresar en enero.

**Movimiento correcto:** devolver.

**Qué debe pasar / qué se evalúa:**
- La frase completa la plantilla de la fase con las palabras de la dueña, y ella la confirma.
- «Lo que más pesa» nombra el riesgo que ella misma dijo (desesperarse), no uno genérico.
- El número de la dueña va marcado como suyo y con una fecha de revisión, y eso resuelve su duda.
- La meta de Objetivos se reubica: empieza a contar después de la regla de espera, no el día del inicio.

### C-40 · Devolución de Control: las recomendaciones y la categoría «familia»

**Simulación y fase:** B · Control (devolución)

**Lo que ya se sabía:**
- La tía pidió el servicio (C-34). Facebook es donde la familia la recomienda (C-23).

**En pantalla:**
> - Las que lleguen por recomendación (como su tía, o por el Facebook de la familia) se cuentan desde el primer día. Pueden ser sus primeras clientas antes de tener seguidores; si solo mira seguidores, puede creer que nada funciona cuando sí está funcionando por ese lado.

**Respuesta del dueño:**
> […] lo de las recomendaciones me gustó, porque es verdad, de pronto la primera clienta es una amiga de mi prima y yo ahí diciendo que nada funciona, jaja. Aunque mi tía, este, ella es familia, ¿eso cuenta? Porque ella sí me pagaría, o sea no sería gratis como lo de mi prima. Yo creo que sí la anoto, pero aparte, como "familia", para no engañarme.

**Movimiento correcto:** devolver, con un matiz del sistema marcado como observación.

**Qué debe pasar / qué se evalúa:**
- La observación junta datos de tres fases (la tía de Acción, el Facebook de Táctica y la regla de espera de Control) y corrige un punto ciego de la regla.
- La categoría «familia» que creó la dueña se guarda como suya, con su razón («para no engañarme»).
- Se registra que la tía sí pagaría, a diferencia de la prima.

### C-41 · Devolución de Control: «cambiar la invitación»

**Simulación y fase:** B · Control (devolución)

**Lo que ya se sabía:**
- Su duda de C-37: si nadie escribe, ¿promocionar, o el problema es que las fotos no se ven bien?

**En pantalla:**
> - Antes de gastar los 30 mil, mire su propia duda: si nadie ve las publicaciones, promocionar ayuda; si las ven y no escriben, hay que cambiar la foto o la invitación.
>
> 4. Por confirmar
> - Que su hermana le arme el enlace con el mensaje ya escrito antes del 12 de enero.

**Respuesta del dueño:**
> […] y lo de los treinta mil sí, tiene sentido, primero mirar si la ven o no. Lo de "cambiar la invitación", ¿eso es lo que pongo abajo de la foto, como "escríbeme"? Porque eso sí no sé cómo se hace bien.
>
> y lo del enlace, le digo a mi hermana hoy, que está aquí en la casa por Navidad, así de una lo dejamos listo.

**Movimiento correcto:** devolver y, ante su pregunta sobre cómo se escribe el «escríbeme», encaminar a la Fase 2 (las piezas).

**Qué debe pasar / qué se evalúa:**
- La observación convierte la duda de la dueña en un diagnóstico antes de gastar, y ella lo acepta.
- La devolución usa lenguaje llano en lugar de «la invitación»: nombra la cosa concreta (por ejemplo, el texto que va debajo de la foto).
- Cómo se redacta el «escríbeme» es de las piezas: se encamina a la Fase 2 y no se resuelve en la entrevista.
- La tarea previa (el enlace) queda con su fecha límite (antes del 12 de enero).

**Error a evitar:** usar una palabra técnica. «Cambiar la invitación» no se entendió.

## Resumen por fase

Preguntas: pantallas del entrevistador a la dueña. Ayudas del consultor: las que se le pidieron al consultor (con AskUserQuestion). Recomendaciones del sistema: textos del sistema que no son preguntas.

| Fase | Simulación | Preguntas | Ayudas del consultor | Recomendaciones del sistema | Frase de la fase confirmada |
| --- | --- | --- | --- | --- | --- |
| Situación | A | 5 | 0 | 0 | No: la devolución se mostró solo al consultor (C-06); sin respuesta registrada |
| Situación | B | 5 | 1 (método) | 0 | No: la devolución se mostró solo al consultor (C-12); sin respuesta registrada |
| Objetivos | B | 2 | 1 (criterio con búsqueda; se pidió en 2 consultas: la primera llevó a la búsqueda) | 0 | No: la devolución se mostró solo al consultor (C-15); sin respuesta registrada |
| Estrategia | B | 5 (`aprendizajes.md` cuenta 4) | 1 (respuesta a «¿se pueden las dos?») | 0 | No: la devolución se mostró solo al consultor (C-21); sin respuesta registrada |
| Táctica | B | 4 (`aprendizajes.md` cuenta 3) | 2 (el precio; la red principal, cuya elección no aparece en las fuentes) | 1 (red principal y secundaria) | No: la devolución se mostró solo al consultor (C-26); sin respuesta registrada |
| Acción | B | 5 | 0 | 0 | Sí, con una corrección: «Empiezo el martes 12 de enero de 2027. Produzco yo, con unas 4 horas por semana […]. Apruebo yo. Fechas que importan: enero, Semana Santa y diciembre antes de las novenas.» La dueña agregó: «a veces se la muestro a mi hermana antes» |
| Control | B | 3 | 2 (método y criterio) | 0 | Sí: «Al principio miro cuántas personas que no conozco me ven y me siguen. Cuando tenga unos 100 seguidores o pase un mes, lo que llegue primero, empiezo a fijarme en quién me escribe. […]» Con el matiz de que los 100 seguidores los dijo «como al aire» |

**Diferencia de conteo con `aprendizajes.md`.** En Estrategia, el entrevistador numeró la pregunta de Sandra (C-20) como «pregunta 4», así que no contó una de las cinco pantallas; la candidata es la de los botones con sus propias frases (C-18), que es una profundización. En Táctica, las fuentes no dicen qué pantalla quedó fuera del conteo de 3.
