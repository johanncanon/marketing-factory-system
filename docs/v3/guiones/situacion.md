# Guion de Situación (v3)

*Versión 0.1 · 25 de diciembre de 2026 · Fuente: `docs/v3/ensayos/aprendizajes.md` y `casos.md` (C-01 a C-12) · Reglas: `docs/v3/reglas-entrevista.md`*

Los ejemplos están escritos para el trato USTED. La IA los adapta al trato del proyecto. Las preguntas de botón traen los dos textos porque no usan IA (RE-64).

## 1. Frase de la fase

> «Mis clientes son ___; me buscan cuando ___ y eso les cuesta ___; me encuentran por ___, compran por ___, y cuando no me compran hacen ___».

La fase cierra cuando el dueño confirma esta frase en la devolución (RE-06, RE-41).

## 2. Preguntas de botón

Van juntas, en la primera pantalla de la fase, antes de la primera pregunta de la IA. Cada una deja una caja de texto opcional.

### B1 · `situacion.tieneClientes`

- **USTED:** «Para empezar, ¿su negocio ya tiene clientes?»
- **TU:** «Para empezar, ¿tu negocio ya tiene clientes?»
- **Botones:** «Todavía no» (`AUN_NO`) · «Sí, pero pocos o de vez en cuando» (`POCOS_IRREGULARES`) · «Sí, clientes frecuentes» (`ESTABLES`) · «Sí, y voy a lanzar algo nuevo» (`PRODUCTO_NUEVO`)

### B2 · `situacion.vendeA`

- **USTED:** «¿Le vende a personas o a empresas?»
- **TU:** «¿Le vendes a personas o a empresas?»
- **Botones:** «Personas» (`PERSONAS`) · «Empresas» (`EMPRESAS`) · «Las dos» (`LAS_DOS`)
- Con «Las dos», la tarjeta del sector muestra las dos filas cuando las hay (decidido por el usuario).

### B3 · `situacion.sector`

- **USTED:** «¿En qué sector está su negocio?»
- **TU:** «¿En qué sector está tu negocio?»
- **Botones:** los 15 sectores de `docs/v3/sectores.md` (sección 1), más «Otro» (`OTRO`), que abre la caja para que diga qué hace. Con «Otro», esa caja es obligatoria, porque de ahí sale el nombre de un sector nuevo (Supuesto, RE-73):
  1. «Servicios técnicos para empresas y software» (`SERVICIOS_TECNICOS_SOFTWARE`)
  2. «Bienes raíces» (`BIENES_RAICES`)
  3. «Restaurantes y comida» (`RESTAURANTES_COMIDA`)
  4. «Belleza, salones y spa» (`BELLEZA_SPA`)
  5. «Gimnasios y fitness» (`GIMNASIOS_FITNESS`)
  6. «Salud (clínicas, odontología)» (`SALUD`)
  7. «Educación (academias, cursos)» (`EDUCACION`)
  8. «Servicios legales» (`SERVICIOS_LEGALES`)
  9. «Finanzas, contabilidad y seguros» (`FINANZAS_SEGUROS`)
  10. «Construcción, remodelación y hogar» (`CONSTRUCCION_HOGAR`)
  11. «Turismo y hoteles» (`TURISMO_HOTELES`)
  12. «Tiendas, moda y comercio en línea» (`TIENDAS_MODA`)
  13. «Automotriz» (`AUTOMOTRIZ`)
  14. «Mascotas» (`MASCOTAS`)
  15. «ONG y fundaciones» (`ONG_FUNDACIONES`)
  16. «Otro» (`OTRO`)
- Los valores en el código son Supuesto.

### B4 · `situacion.sectorParecido` (solo si eligió «Otro»)

- **USTED:** «De la lista, ¿a cuál se parece más lo que usted hace?»
- **TU:** «De la lista, ¿a cuál se parece más lo que tú haces?»
- **Botones:** los mismos sectores de B3, sin «Otro», más «Ninguno se parece» (`NINGUNO`) (decidido por el usuario, RE-73).
- Con «Ninguno se parece», el primer «Queda» de la fase propone el nombre del sector con las palabras del dueño, y no hay tarjeta, suposición ni criterios del sector (RE-73).

## 3. Agenda de objetivos

En este orden. Cada objetivo trae su contrato (RE-07).

### O1 · Qué vende, lo que más le piden y a quién

- **Claves:** `situacion.productos`, `situacion.productoEstrella` y `situacion.clientes`
- **Respuesta suficiente:** los servicios o productos, el que más le piden (o cree que le pedirán) y el tipo de cliente. Si la misma respuesta trae las tres cosas, no hay repregunta, aunque empiece con «de todo un poco» (C-01).
- **Ancla:** lo que más le piden hoy. Sin clientes, el único trabajo que ha hecho y los pedidos que generó (C-07).
- **Pregunta de ejemplo:** «Cuénteme qué servicios presta y cuál es el que más le piden. ¿A qué tipo de empresas se los presta?» (C-01)
- **Rescate:** «De todo lo que hace, ¿qué es lo que más le piden?» (adaptado de C-01)
- **«No sé» probable:** poco probable. Si aparece, suele ser sobre un servicio que todavía no ha hecho («lo de los trasteos también puede ser… no sé»).
- **Ayuda:** no se persigue esa duda. Se sigue con lo claro, que es el caso real (C-07).
- **Con «Ninguno se parece» en B4:** el primer «Queda» de la fase trae el nombre del sector como chip deducido, con las palabras del dueño: «Su sector: organización de espacios (si no es así, dígalo)» (RE-73, adaptado de C-07).

### O2 · Cuándo lo buscan y qué les cuesta el problema

- **Claves:** `situacion.problemaClientes` y `situacion.costoProblema`
- **Respuesta suficiente:** un caso concreto con lo que pasaba y al menos un costo en palabras del dueño (tiempo, plata, estrés, producción parada). No hace falta una cifra.
- **Ancla:** la última empresa o persona que lo llamó por ese servicio. Sin clientes, la persona de su único caso (C-08).
- **Pregunta de ejemplo:** «Piense en la última empresa que lo llamó: ¿qué le estaba pasando, y qué le estaba costando esa situación?» (C-02)
- **Rescate:** «No hace falta la cifra exacta. Ese día, ¿qué se perdió por la falla?» (adaptado de C-02)
- **«No sé» probable:** nunca lo ha observado: no sabe cuánto le costó al cliente en dinero.
- **Ayuda:** no hace falta una ayuda: el costo queda con sus palabras («media mañana perdida», el personal quieto, el producto que se daña), y el sistema no inventa un número (C-02, RE-53). Pendiente: la ayuda si el dueño no da ningún costo; las simulaciones no lo probaron.

### O3 · Qué duda el cliente antes de comprar y qué lo convence

- **Claves:** `situacion.preocupacionesCompra`
- **Respuesta suficiente:** al menos una duda u objeción y lo que la resuelve, con sus palabras. Si el negocio tiene compras urgentes y planeadas, se separan (C-03).
- **Ancla:** la compra que no es urgente, o lo que le dicen las personas cuando cuenta que va a cobrar por el servicio (C-09).
- **Pregunta de ejemplo:** «Cuando el trabajo no es urgente, como un tablero nuevo, ¿qué duda le ponen antes de contratarlos, y qué los termina de convencer?» (C-03)
- **Rescate:** «Piense en la última cotización que mandó: ¿qué le preguntaron antes de decidir?» (adaptado de C-03)
- **«No sé» probable:** es una decisión pendiente de otra fase: «me preguntan cuánto voy a cobrar y yo ahí sí no sé».
- **Ayuda:** no se insiste. Se anota en la nota de trabajo como pendiente para Táctica, y en «Por confirmar» (C-09, RE-10).

### O4 · Cómo lo encuentran y por dónde compran

- **Claves:** `situacion.comoLoEncuentran` y `situacion.comoCompran`
- **Respuesta suficiente:** por dónde lo descubren y lo que les funciona para animarse (van juntos: salieron en la misma respuesta), y por dónde se cierra la venta. Vale la corrección del dueño a la suposición del sector.
- **Ancla:** la suposición del sector, planteada para que el dueño la niegue, con los botones «Así mismo», «Parecido, pero…» y «Es distinto» (RE-64). Para «Otro», se usa el sector parecido. Con «Ninguno se parece», no hay suposición: O4 se pregunta abierto, anclado en el último cliente (RE-73).
- **Entrada de ejemplo:** «En empresas de servicios técnicos como la suya, los clientes suelen buscar al proveedor en Google antes de pedir la cotización, y se cierra en una visita técnica o por WhatsApp.» (C-04)
- **Pregunta de ejemplo:** «¿Con ustedes es así?» (C-04)
- **Rescate:** «Si fuera a dejar entrar a su casa a alguien que no conoce, ¿cómo lo verificaría antes?» (C-10)
- **«No sé» probable:** nunca lo ha observado: leyó «opiniones en Google» como «reseñas que no tengo».
- **Ayuda:** un método: el rescate de arriba, dicho por el consultor desde el panel. Se guarda cómo lo verificaría él, y que la respuesta llegó con ayuda (C-10). Si en la misma respuesta pregunta algo de otra fase («¿la visita se cobra?»), se encamina a Táctica.

Hasta la V3-6 no hay tabla de sectores. Mientras tanto, O4 se pregunta abierto, anclado en el último cliente, sin suposición del sector.

### O5 · Qué hacen cuando no le compran

- **Claves:** `situacion.competidores`
- **Respuesta suficiente:** la alternativa real a la que va el cliente (otro proveedor, alguien más barato o «lo hago yo solo») y qué pasa después.
- **Ancla:** la última cotización perdida o, sin clientes, una objeción que ya oyó, probada con su único caso (C-11).
- **Pregunta de ejemplo:** «Cuando pierden una cotización frente a un independiente más barato, ¿qué suele pasar después con esa empresa? ¿La vuelven a ver?» (C-05)
- **Rescate:** «Su prima, antes de que usted la ayudara, ¿había intentado ordenar ese clóset sola? ¿Qué pasó?» (C-11)
- **«No sé» probable:** nunca lo ha observado: no les hace seguimiento («uno no vuelve a saber de ellas»).
- **Ayuda:** no hace falta. «No hace seguimiento» es una respuesta: llena el último hueco de la frase en «Lo que entendí» («cuando no me compran, algunas vuelven por un trabajo mal hecho, y yo no les hago seguimiento»), y además puede ir como observación del consultor (C-05, C-06).

### O6 · Los números del negocio (solo con clientes)

- **Claves:** `situacion.seguidores`, `situacion.interaccionesMes`, `situacion.ventasMes` y `situacion.clientesQueRepiten`
- **Respuesta suficiente:** un número aproximado o un rango para cada uno. Si no lleva la cuenta, se guarda así.
- **Ancla:** un mes normal reciente del negocio.
- **Pregunta de ejemplo:** sin caso. Se escribe y se prueba en la V3-3, con un dueño simulado que ya tiene clientes (sección 12 de aprendizajes).
- **Rescate:** «En un mes normal, ¿más o menos cuántas ventas tiene?» (sin caso)
- **«No sé» probable:** nunca lo ha observado: no lleva la cuenta.
- **Ayuda:** un número aproximado alcanza. Si no lo sabe, queda como hipótesis y no se insiste (RE-21).

O6 se pregunta solo si `situacion.tieneClientes` vale algo distinto de `AUN_NO` (decidido por el usuario).

## 4. Variantes sin clientes

Cuando `situacion.tieneClientes` vale `AUN_NO`:

- **El ancla de todas las preguntas** es el único caso real que tenga (el clóset de la prima), aunque haya sido gratis (C-07, C-08, C-11).
- **O1** pregunta qué va a ofrecer y qué cree que le van a pedir más: «Cuénteme qué servicios va a ofrecer y cuál cree que le van a pedir más.» (C-07)
- **O2** pregunta por la persona de su caso: «Piense en su prima antes de que usted la ayudara: ¿qué le pasaba con ese clóset en el día a día, y qué le costaba eso?» (C-08)
- **O3** pregunta qué le dicen las personas cuando cuenta que va a cobrar: «Cuando les cuenta a otras personas que va a cobrar por organizar, ¿qué dudas le ponen?» (C-09)
- **O4** pregunta cómo espera que la encuentren, con la suposición del sector: «¿Así espera que la encuentren y la contraten a usted?» (C-10)
- **O5** prueba una objeción que oyó con su caso: el «yo lo hago solo» suele ser el competidor real (C-11).
- **O6** no se pregunta: sin clientes, esos números son casi siempre cero.

La variante con clientes que venden a personas no se probó en simulación (sección 12 de aprendizajes).

## 5. Catálogo

| Clave | Tipo | Opciones o unidad | Obligatoria | Naturaleza | Quién la usa |
| --- | --- | --- | --- | --- | --- |
| `situacion.tieneClientes` | opcion | `AUN_NO`, `POCOS_IRREGULARES`, `ESTABLES`, `PRODUCTO_NUEVO` | Sí | HECHO | Fija (RE-03). Código: parámetros del plan (`src/dominio/plan.ts`), condiciones del catálogo y variante de Control (RE-56). Ficha y embudo |
| `situacion.vendeA` | opcion | `PERSONAS`, `EMPRESAS`, `LAS_DOS` | Sí | HECHO | Tarjeta del sector (V3-6), ficha y buyer personas (V3-7) |
| `situacion.sector` | opcion | Los sectores de `docs/v3/sectores.md`, más `OTRO` | Sí | HECHO | Tarjeta del sector y suposición de O4 (V3-6), ficha (V3-7) |
| `situacion.sectorParecido` | opcion | Los sectores de `docs/v3/sectores.md`, más `NINGUNO` | Solo si el sector es `OTRO` | HECHO | Tarjeta del sector y suposición de O4 (V3-6) |
| `situacion.sectorNuevo` | texto | — | Solo si el sector parecido es `NINGUNO` | HECHO | El nombre del sector nuevo, para curar su evidencia antes de sumarlo a la tabla (RE-73); ficha (V3-7) |
| `situacion.productos` | lista | — | Sí | HECHO | Fija (RE-03). Código: paquete del redactor (`src/dominio/piezas.ts`). Ficha y piezas |
| `situacion.productoEstrella` | texto | — | No | HECHO | Fija (RE-03). Código: paquete del redactor (`src/dominio/piezas.ts`). Ficha y piezas |
| `situacion.clientes` | texto | — | Sí | HECHO | Ficha y buyer personas (V3-7); nota de trabajo de Estrategia |
| `situacion.problemaClientes` | lista | — | Sí | HECHO | Dolores de la ficha (RN-64) y buyer personas |
| `situacion.costoProblema` | lista | — | Sí | HECHO | Argumento de valor del precio en Táctica (RE-44); ficha y buyer personas (V3-7) |
| `situacion.preocupacionesCompra` | lista | — | Sí | HECHO | Dolores de la ficha (RN-64); temas de Táctica |
| `situacion.comoLoEncuentran` | lista | — | Sí | HECHO | Recomendación de redes (V3-6); ficha y embudo (V3-7) |
| `situacion.comoCompran` | texto | — | Sí | HECHO | Paso siguiente de Táctica; ficha y embudo (V3-7) |
| `situacion.competidores` | lista | — | Sí | HECHO | Ficha y buyer personas; observaciones de la devolución |
| `situacion.seguidores` | cantidad | personas | Solo con clientes | HECHO | Ficha y embudo (V3-7); Control con clientes |
| `situacion.interaccionesMes` | cantidad | mensajes o consultas al mes | Solo con clientes | HECHO | Ficha y embudo (V3-7); Control con clientes |
| `situacion.ventasMes` | cantidad | ventas o pedidos al mes | Solo con clientes | HECHO | Ficha y embudo (V3-7); Control con clientes |
| `situacion.clientesQueRepiten` | cantidad | % de clientes | Solo con clientes | HECHO | Ficha y embudo (V3-7) |
| `situacion.observaciones` | lista | — | No | HECHO | Fija (RE-03). Código: se acumulan desde cualquier fase (`src/dominio/entrevista.ts`). Ficha |

Los usos marcados V3-6, V3-7 o V3-8 son propuestas: quedan Pendiente hasta los prompts de esas rebanadas, donde las decide el usuario.

Notas:

- `situacion.problemaClientes`, `situacion.preocupacionesCompra` y `situacion.competidores` conservan el nombre de la v1 porque RN-64 las nombra. En la v3 vienen de un caso real.
- Los números del negocio se preguntan solo si ya tiene clientes (O6) (decidido por el usuario). Conservan los nombres y las unidades de la v1.

## 6. Topes de turnos

- **Tope de turnos de la IA:** 10, sin contar la pantalla de botones. Decidido por el usuario (RE-11). Es el doble de lo que usaron las dos simulaciones (5 preguntas cada una).
- **Ayudas por objetivo:** máximo 2; después, hipótesis (RE-18).
