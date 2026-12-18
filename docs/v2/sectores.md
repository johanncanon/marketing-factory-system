# Tabla de sectores (v2)

*Versión 1 · Borrador para revisar · Reglas RE-40 a RE-45 en `docs/v2/reglas-entrevista.md`*

Este documento es la fuente de la tabla de sectores de `src/config/`, que se transcribe en la V2-4. Las cifras vienen del punto 5.1 de `docs/v2/entrevista-v2.md`, sin datos nuevos. Lo que no tiene fuente dice **Supuesto** y debe validarlo el consultor con sus clientes.

## 1. Qué es y qué no es

1. **Es evidencia del sector:** lo que suele funcionar en negocios parecidos, casi siempre con datos de Estados Unidos.
2. **No es evidencia del negocio.** Esa sale de la entrevista: cómo le llegan de verdad sus clientes (preguntas 3 y 4).
3. **Sirve para dar ideas y para comparar, nunca para calificar al dueño.** Las cifras se contradicen hasta 8 veces entre fuentes.

**Cómo se usa:**

- En la pregunta 1, el dueño elige su sector y si le vende a personas, a empresas o a ambos.
- Antes de la pregunta 12, el código arma la tarjeta con la fila que corresponde:
  - con **Personas**, la fila de personas;
  - con **Empresas**, la de empresas, o la de personas con la nota «sin datos para empresas» si el sector no tiene esa fila;
  - con **Ambos**, las dos.
- Con la elección del dueño, el código arma la ruta de canales (RE-42).

## 2. Sectores del selector

| `id` | Nombre en el selector | Filas |
| --- | --- | --- |
| `SERVICIOS_B2B` | Servicios técnicos para empresas y software | Empresas |
| `BIENES_RAICES` | Bienes raíces | Personas, Empresas |
| `RESTAURANTES` | Restaurantes y comida | Personas |
| `BELLEZA` | Belleza, salones y spa | Personas |
| `FITNESS` | Gimnasios y fitness | Personas |
| `SALUD` | Salud (clínicas, odontología) | Personas |
| `EDUCACION` | Educación (academias, cursos) | Personas, Empresas |
| `LEGAL` | Servicios legales | Personas, Empresas |
| `FINANZAS` | Finanzas, contabilidad y seguros | Personas, Empresas |
| `CONSTRUCCION_HOGAR` | Construcción, remodelación y hogar | Personas, Empresas |
| `TURISMO` | Turismo y hoteles | Personas |
| `TIENDAS` | Tiendas, moda y comercio en línea | Personas |
| `AUTOMOTRIZ` | Automotriz | Personas |
| `MASCOTAS` | Mascotas | Personas |
| `ONG` | ONG y fundaciones | Personas, Empresas |
| `OTRO` | Otro | Sin fila: la tarjeta no recomienda. El dueño escribe su sector, que se guarda en `situacion.sectorOtro` y llega a la ficha (RE-43) |

## 3. Descubrir (Alcance): dónde lo conocen

La columna «Fuente» remite a la sección 6.

| `id` | Vende a | Red principal → apoyo | Pieza que mejor funciona | Cómo armarla | Evidencia | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| `SERVICIOS_B2B` | Empresas | LinkedIn → correo, YouTube | Carrusel tipo documento; post de opinión con un dato o una experiencia propia | Una idea por pieza; mostrar que entiende el problema específico del cliente | Alta | 1 |
| `BIENES_RAICES` | Personas | Instagram y Facebook → TikTok, YouTube | Reel de recorrido; guía del barrio; actualización de mercado con 3 cifras | Gancho visual en 1 a 3 s (fachada, detalle o precio); de 30 a 60 s; el barrio en el texto; llamado a escribir por mensaje | Alta en la red, media en el formato | 2 |
| `BIENES_RAICES` | Empresas | LinkedIn → correo | Actualización de mercado con 3 cifras; carrusel tipo documento | Las cifras que le importan a una empresa: área, ubicación y costo | Supuesto | — |
| `RESTAURANTES` | Personas | Facebook e Instagram → TikTok (público joven) | Fotos y videos del plato; contenido de clientes | La comida primero; mostrar por qué vale la visita | Alta | 3 |
| `BELLEZA` | Personas | Instagram → TikTok | Antes y después; proceso en Reel; reseñas | El resultado en los primeros segundos; enlace fácil para reservar | Media-alta | 4 |
| `FITNESS` | Personas | Instagram → TikTok | Reel de clase o rutina; transformación de miembros | Persona real, movimiento, una enseñanza por video | Alta | 5 |
| `SALUD` | Personas | YouTube → Facebook, Instagram | Video educativo del profesional | Quién habla y su credencial al inicio; una pregunta por video; sin prometer resultados | Media | 6 |
| `EDUCACION` | Personas | Instagram y Facebook → TikTok | Carrusel educativo; álbum en Facebook | Enseñar algo útil en pocas diapositivas | Alta | 7 |
| `EDUCACION` | Empresas | LinkedIn → correo | Carrusel tipo documento | Una idea por pieza; el problema del equipo que la formación resuelve | Supuesto | — |
| `LEGAL` | Empresas | LinkedIn | Artículo o post explicativo; video de 60 s o menos | Explicar un tema común; cuidar las normas de publicidad del gremio | Media-alta | 8 |
| `LEGAL` | Personas | Facebook | Post explicativo; video de 60 s o menos | Explicar un tema común; cuidar las normas de publicidad del gremio | Supuesto (Facebook es el apoyo de la fila original) | 8 |
| `FINANZAS` | Empresas | LinkedIn → Facebook | Carrusel explicativo; video corto | Traducir un tema complejo a un paso práctico | Media | 9 |
| `FINANZAS` | Personas | Instagram → Facebook | Carrusel explicativo; video corto | Traducir un tema complejo a un paso práctico | Media | 9 |
| `CONSTRUCCION_HOGAR` | Personas | Instagram → Facebook y reseñas en Google | Antes y después; avance de obra | Mostrar el cambio; pedir reseñas | Media | 10 |
| `CONSTRUCCION_HOGAR` | Empresas | LinkedIn → Instagram | Avance de obra; antes y después | Mostrar el cambio con las cifras de la obra | Media en la red, Supuesto en el formato | 10 |
| `TURISMO` | Personas | Instagram → Facebook, YouTube, TikTok | Video, no foto: corto para inspirar, largo para destino o aventura | Experiencia real; que se vea el lugar | Alta | 11 |
| `TIENDAS` | Personas | Instagram y TikTok (con tienda) → Facebook | Demostración, tutorial, reseña, en vivo | El producto en uso real, no en estudio | Media | 12 |
| `AUTOMOTRIZ` | Personas | Facebook → YouTube | Recorrido o reseña del vehículo en video | Mostrar el vehículo en detalle; comparar | Media-baja | 13 |
| `MASCOTAS` | Personas | YouTube → Instagram, TikTok | Video del animal y consejos | Contenido real y cercano | Media | 14 |
| `ONG` | Personas | Facebook e Instagram → LinkedIn | Historias; recaudación en Facebook | Una historia concreta y una forma clara de ayudar | Alta | 15 |
| `ONG` | Empresas | LinkedIn | Historias con resultados | Una historia concreta y cómo puede sumarse como aliado | Supuesto | — |

**Separación por tipo de cliente:**

- **Legal y finanzas** tenían una sola fila. Se partieron así: LinkedIn para empresas y la otra red de la fila original para personas.
- **Bienes raíces, educación, construcción y ONG** suman una fila de empresas como Supuesto. Construcción tiene fuente para LinkedIn (sección 6, punto 10).

## 4. Buscar (Interacción) y decidir (Conversión)

La tabla original solo cubría bien el momento de descubrir. Estos dos momentos se suman así:

- **Buscar:** dónde se informa o compara el cliente antes de decidir. Conecta con el futuro Módulo 2 de Presencia.
- **Decidir:** por dónde se cierra la venta. En Colombia: WhatsApp, visita o local, y web o tienda en línea, según el consultor.

| `id` | Vende a | Buscar (Interacción) | Fuente | Decidir (Conversión) | Fuente |
| --- | --- | --- | --- | --- | --- |
| `SERVICIOS_B2B` | Empresas | Google y la web del negocio; LinkedIn | Supuesto | Reunión, o WhatsApp para agendarla | Supuesto |
| `BIENES_RAICES` | Personas | Google, Facebook y herramientas de IA | 10 | WhatsApp y visita al inmueble | 2 (mensaje); visita, Supuesto |
| `BIENES_RAICES` | Empresas | Google y LinkedIn | Supuesto | Reunión o visita al inmueble | Supuesto |
| `RESTAURANTES` | Personas | Google, Facebook y herramientas de IA | 10 | Visita al local; WhatsApp para domicilios | Supuesto |
| `BELLEZA` | Personas | Google, Facebook y herramientas de IA | 10 | Enlace para reservar o WhatsApp | 4 (reserva); WhatsApp, Supuesto |
| `FITNESS` | Personas | Google, Facebook y herramientas de IA | 10 | Visita o clase de prueba en el local | Supuesto |
| `SALUD` | Personas | YouTube y Google | 6 (YouTube); Google, Supuesto | WhatsApp para agendar la cita | Supuesto |
| `EDUCACION` | Personas | Google y reseñas | Supuesto | WhatsApp o inscripción en la web | Supuesto |
| `EDUCACION` | Empresas | Google y LinkedIn | Supuesto | Reunión | Supuesto |
| `LEGAL` | Empresas | Google y LinkedIn | Supuesto | Reunión | Supuesto |
| `LEGAL` | Personas | Google, Facebook y herramientas de IA | 10 | WhatsApp y cita | Supuesto |
| `FINANZAS` | Empresas | Google y LinkedIn | Supuesto | Reunión | Supuesto |
| `FINANZAS` | Personas | Redes sociales como punto de partida | 9 | WhatsApp y cita | Supuesto |
| `CONSTRUCCION_HOGAR` | Personas | Google, Facebook y herramientas de IA | 10 | WhatsApp y visita técnica | Supuesto |
| `CONSTRUCCION_HOGAR` | Empresas | Google y LinkedIn | Supuesto | Reunión y visita técnica | Supuesto |
| `TURISMO` | Personas | Instagram, Facebook, YouTube y TikTok, al planear el viaje | 11 | Reserva en la web o por WhatsApp | Supuesto |
| `TIENDAS` | Personas | Instagram, como fuente de inspiración de compra | 12 | Tienda en línea o WhatsApp | Supuesto |
| `AUTOMOTRIZ` | Personas | Sitios de terceros (las redes apoyan, pero no deciden) | 13 | Visita al concesionario | Supuesto |
| `MASCOTAS` | Personas | Google, Facebook y herramientas de IA | 10 | WhatsApp o el local | Supuesto |
| `ONG` | Personas | La web de la fundación | Supuesto | Donación en la web o en Facebook | 15 |
| `ONG` | Empresas | Google y LinkedIn | Supuesto | Reunión | Supuesto |

## 5. Ajuste para Colombia

Según DataReportal, este es el alcance publicitario entre adultos:

| Red | Alcance |
| --- | --- |
| TikTok | 93,0 % |
| Facebook | 89,3 % |
| Instagram | 52,3 % |
| LinkedIn | 44,4 % |

**Cómo se usa (Supuesto):**

- No cambia el orden de las filas.
- Cuando la red principal de la fila es Instagram, la tarjeta agrega esta nota: «En Colombia, Facebook y TikTok llegan a más adultos que Instagram».
- La decisión sigue siendo del dueño.

## 6. Evidencia de cada sector

Copiada del punto 5.1 de `docs/v2/entrevista-v2.md`:

1. **B2B:** el 76 % de los marketers B2B considera LinkedIn un canal eficaz para el liderazgo de pensamiento. En el estudio de Edelman-LinkedIn, el 85 % de los compradores valora que se demuestre entender sus retos. Según Socialinsider (1,3 millones de posts), los PDF tipo carrusel logran la mayor interacción en LinkedIn (7 %).
2. **Bienes raíces:** en la encuesta de NAR, las redes fueron la tecnología que más contactos de calidad generó (39 %), por encima del CRM (23 %). Instagram recibe el doble de interacciones diarias que Facebook en el sector. El tipo de pieza sale de recopilaciones menos rigurosas.
3. **Restaurantes:** según Toast, Facebook (27 %), Instagram (15 %), YouTube (15 %) y TikTok (14 %) son las redes de descubrimiento; para la generación Z, TikTok es la primera (38 %). El 84 % prefiere ver fotos de la comida.
4. **Belleza:** según Boulevard, el 55 % de la generación Z y el 47 % de los millennials dicen que Instagram o TikTok pesan mucho al decidir dónde reservar.
5. **Fitness:** según Mindbody, Instagram es el principal canal de captación (63 %); TikTok, el 7 %.
6. **Salud:** según KFF, la mayoría desconfía de la información de salud en redes; YouTube, TikTok y Reddit tienen algo más de confianza que Facebook, Instagram y X.
7. **Educación:** según Hootsuite, los carruseles son lo que mejor funciona en Instagram (5,4 %) y los álbumes en Facebook (5,2 %).
8. **Legal:** según la ABA, el 70 % de los abogados independientes está en LinkedIn y el 63 % en Facebook. El colegio de abogados de Nueva York señala que los videos de 60 segundos o menos son los preferidos.
9. **Finanzas:** las redes son un punto de partida común para buscar servicios financieros (20 %).
10. **Construcción y hogar:** Hootsuite da 5,2 % en Instagram y 4,0 % en LinkedIn. Para negocios locales, Google, Facebook y las herramientas de IA son lo más usado para pedir recomendaciones (BrightLocal).
11. **Turismo:** al planear un viaje se usan Instagram (65 %), Facebook (48 %), YouTube (40 %) y TikTok (37 %). El video influye en el 71 % de los viajeros, frente al 24 % de las imágenes.
12. **Tiendas:** el 72 % de las marcas que descubrieron los usuarios de TikTok Shop fueron pequeños negocios. En España, Instagram es la principal fuente de inspiración de compra (45 %).
13. **Automotriz:** según Cox Automotive, el 26 % de los compradores usó redes en su búsqueda; los sitios de terceros llegan al 75 %. Aquí las redes apoyan, pero no deciden.
14. **Mascotas:** en el benchmark de Rival IQ, el sector quedó muy por encima de la mediana en YouTube.
15. **ONG:** según M+R, casi todas están activas en Facebook e Instagram. Los anuncios de recaudación en Meta devuelven 0,76 dólares por dólar, frente a 0,04 en TikTok.

## 7. Qué debe validar el consultor

1. Las filas de empresas marcadas como Supuesto: bienes raíces, educación, construcción (formato) y ONG.
2. La columna «Decidir» completa. La regla general (WhatsApp, visita o local, y web) ya la confirmó el consultor; falta validar el canal de cada sector.
3. La columna «Buscar» de los sectores sin fuente.
4. Si la nota de Colombia basta o si conviene reordenar las redes en algunos sectores.
