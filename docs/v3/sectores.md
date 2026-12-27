# Tabla de sectores (v3)

*Versión 0.1 · 27 de diciembre de 2026 · V3-0, paso 4 · Datos: `docs/v3/fuentes/evidencia-sectores.md` · Diseño: `docs/v3/ensayos/aprendizajes.md` (secciones 8 y 9) y `casos.md` (C-04, C-07, C-10, C-14 y C-23) · Reglas: RE-51 a RE-55 de `docs/v3/reglas-entrevista.md`*

## Cómo se usa este archivo

- **Qué es:** la tabla de redes por sector y los criterios curados de cada sector. En la V3-6 se transcribe a `src/config/` (RE-52). Hasta entonces no hay tabla: Situación (O4) y Táctica (O2) se preguntan sin ella, como dicen sus guiones.
- **Quién la usa:**
  - la lista de sectores de las preguntas de botón B3 y B4 de Situación (sección 1);
  - la suposición del sector en Situación, O4 (sección 5);
  - la tarjeta del sector y la recomendación de redes en Táctica, O2 (RE-55, secciones 3 y 4);
  - los criterios para las decisiones con números: metas, precios y frecuencia (RE-52, sección 6).
- **Fuentes:** los números entre paréntesis en la columna «Fuente» son los de la sección 2 de `evidencia-sectores.md`. Aquí no hay ningún dato que no esté allí, en `aprendizajes.md` o en `casos.md`.
- **Lo que no tiene fuente** dice «Pendiente: …» o «sin fuente». La lista de Pendientes va al final.
- **Límites de la evidencia** (de `evidencia-sectores.md`):
  - la mayoría de las fuentes son de EE. UU. o de Europa;
  - miden cosas distintas: interacción, captación, confianza;
  - algunas son recopilaciones poco rigurosas, y donde es así se dice.

  Sirve para dar ideas y para comparar, nunca para calificar al dueño.

## 1. Lista de sectores del selector

Son los 15 sectores de la evidencia, en su orden, más «Otro». El texto del botón es el nombre del sector en la evidencia. El nombre en pantalla es el que usan la tarjeta y la suposición (decidido por el usuario); cada nombre es Supuesto, para que el usuario lo revise.

| N° | Texto del botón | Valor en el código (Supuesto) | Vende a, según la evidencia | Nombre en pantalla (Supuesto) |
| --- | --- | --- | --- | --- |
| 1 | Servicios técnicos para empresas y software | `SERVICIOS_TECNICOS_SOFTWARE` | Empresas | Empresas de servicios técnicos y software |
| 2 | Bienes raíces | `BIENES_RAICES` | Personas | Negocios de bienes raíces |
| 3 | Restaurantes y comida | `RESTAURANTES_COMIDA` | Personas | Restaurantes y negocios de comida |
| 4 | Belleza, salones y spa | `BELLEZA_SPA` | Personas | Salones de belleza y spa |
| 5 | Gimnasios y fitness | `GIMNASIOS_FITNESS` | Personas | Gimnasios y centros de fitness |
| 6 | Salud (clínicas, odontología) | `SALUD` | Personas | Clínicas y consultorios |
| 7 | Educación (academias, cursos) | `EDUCACION` | Personas | Academias y cursos |
| 8 | Servicios legales | `SERVICIOS_LEGALES` | Empresas | Servicios legales |
| 9 | Finanzas, contabilidad y seguros | `FINANZAS_SEGUROS` | Personas y empresas | Negocios de finanzas, contabilidad y seguros |
| 10 | Construcción, remodelación y hogar | `CONSTRUCCION_HOGAR` | Personas y empresas (una fila para cada una) | Negocios del hogar (fila de personas) · Empresas de construcción y remodelación (fila de empresas) |
| 11 | Turismo y hoteles | `TURISMO_HOTELES` | Personas | Negocios de turismo y hoteles |
| 12 | Tiendas, moda y comercio en línea | `TIENDAS_MODA` | Personas | Tiendas |
| 13 | Automotriz | `AUTOMOTRIZ` | Personas | Negocios automotrices |
| 14 | Mascotas | `MASCOTAS` | Personas | Negocios de mascotas |
| 15 | ONG y fundaciones | `ONG_FUNDACIONES` | Personas | ONG y fundaciones |
| — | Otro | `OTRO` | — | — |

**«Otro» y el sector parecido:**

- «Otro» abre la caja de texto para que el dueño diga qué hace (B3). Después, B4 pregunta a cuál de los 15 se parece más, sin «Otro» (`situacion.sectorParecido`).
- El sector parecido reemplaza al sector en todo lo que lee esta tabla: la suposición de O4, la tarjeta, la recomendación y los criterios (RE-52, RE-55).
- La pantalla lo dice con el nombre en pantalla: «Negocios del hogar (parecido al suyo)» en la tarjeta (C-23) y «En negocios del hogar parecidos al suyo» en la suposición (C-10). La IA ajusta el género, el número y el verbo a la frase («En academias como la suya»; «ONG y fundaciones que atienden a personas»). Construcción tiene un nombre por fila, para no dejar fuera la construcción para empresas **(Supuesto)**.
- Los ejemplos se concretan con el caso del dueño (en C-23, el clóset de la prima), y se respeta la diferencia que él mismo marcó: organiza, no remodela (C-07).
- En la simulación B, «Construcción, remodelación y hogar» dio una recomendación muy útil (el antes y el después) para un negocio que no estaba en la tabla (aprendizajes, sección 9).
- **Si ninguno se parece,** B4 tiene el botón «Ninguno se parece» (`NINGUNO`), y el sector se registra como sector nuevo (RE-73, decidido por el usuario):
  - el primer turno de Situación propone su nombre en «Queda», con las palabras del dueño («organización de espacios», C-07), y el dueño lo confirma o lo corrige. La caja de «Otro» es obligatoria, porque de ahí sale el nombre **(Supuesto)**;
  - se guarda en `situacion.sectorNuevo`, sin inventar una categoría ni una fila con datos inventados;
  - mientras no tenga fila, no hay suposición de O4, ni tarjeta, ni criterios (secciones 4 a 6);
  - entra a esta tabla solo con evidencia curada, con su fuente (RE-52).

**«Vende a» y la fila del sector:**

- Con «Las dos» (`LAS_DOS`), la tarjeta muestra las dos filas cuando las hay (decidido por el usuario, guion de Situación, B2). Hoy las hay en Finanzas y en Construcción.
- Cuando el sector no tiene fila para lo que el dueño eligió (por ejemplo, Servicios legales vendiéndole a personas, o Salud vendiéndole a empresas), la tarjeta muestra la fila que hay y lo avisa: «En este sector, la evidencia es de negocios que venden a empresas» (decidido por el usuario).

## 2. Las funciones de una red

| Función | Qué quiere decir | De dónde sale |
| --- | --- | --- |
| Descubrir | Ahí lo conocen por primera vez | De la tabla |
| Confiar | Ahí le toman confianza al negocio | De la tabla |
| Decidir | Ahí lo revisan antes de comprar o de escribir | De la tabla |
| Recomendar | Ahí piden o dan recomendaciones | De la tabla (fuente 10) |
| Difundir entre conocidos | Ahí lo comparten quienes ya lo conocen | Solo del caso: ninguna fuente por sector lo mide. En la simulación B, Facebook no era la vitrina sino el canal donde la familia la recomienda (aprendizajes, sección 9; C-23) |

**Cómo se asignó la función de cada fila,** según lo que mide su fuente:

- descubrimiento, captación o contactos generados: **descubrir**;
- confianza: **confiar**;
- lo que la evidencia agrupa en «Dónde se informan antes de decidir», o lo que la fuente dice que pesa al decidir (Belleza, fuente 4): **decidir**;
- pedir recomendaciones (fuente 10): **recomendar**;
- interacción, presencia de los negocios del sector, eficacia según los marketers o retorno de los anuncios: no dicen la función, y la fila queda con «Sin fuente»;
- la reserva por enlace, el contacto por mensaje y la donación en Facebook no son funciones: van en «Cómo se cierra».

Esta forma de asignar la función la confirmó el usuario. Las filas cuya fuente no dice la función llevan «Sin fuente»: la tarjeta las muestra sin función, y el consultor la decide en la sesión (decidido por el usuario).

## 3. Tabla por sector

Cada fila es una red. Las columnas:

- **Papel:** principal o de apoyo, como lo señala la evidencia.
- **Función:** según la sección 2. «Sin fuente» quiere decir que la decide el consultor.
- **Lo que mide la fuente:** la base de la función.
- **Ejemplo de publicación** y **Cómo armarla:** van en las redes para las que la evidencia los da. En las demás, «—».

Debajo de cada tabla:

- el nivel de evidencia;
- dónde se informan antes de decidir;
- cómo se cierra;
- la fórmula del ejemplo.

**La fórmula del ejemplo.** Cada ejemplo es una fórmula entre varias. El calendario elige la fórmula fila por fila entre las permitidas para su etapa (RN-67, `src/config/intencion.ts`), y la entrevista no la fija (RE-55).

- **Con fuente:** el antes y el después corresponde a BAB (aprendizajes, sección 9).
- **Los demás ejemplos (Supuesto):** su fórmula se asignó con los pasos de `src/config/intencion.ts` (decidido por el usuario):
  - PAS: problema → agitación → solución;
  - BAB: antes → después → puente;
  - AIDA: atención → interés → deseo → acción;
  - FAB: característica → ventaja → beneficio.
- La fórmula del ejemplo es una referencia, no una regla: el calendario puede usar otra si la etapa de la fila no la permite.

### 3.1 · Servicios técnicos para empresas y software · Empresas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| LinkedIn | Principal | Sin fuente | El 76 % de los marketers B2B lo considera eficaz para el liderazgo de pensamiento. Los PDF tipo carrusel logran la mayor interacción (7 %) | Carrusel tipo documento; post de opinión con un dato o una experiencia propia | Una idea por pieza; mostrar que entiende el problema específico del cliente (el 85 % de los compradores lo valora) | 1 |
| Correo | Apoyo | Sin fuente | La evidencia lo señala, sin medirlo | — | — | 1 |
| YouTube | Apoyo | Sin fuente | La evidencia lo señala, sin medirlo | — | — | 1 |

- **Nivel:** alta.
- **Antes de decidir:** sin fuente.
- **Cómo se cierra:** sin fuente. En C-04, la visita técnica y el WhatsApp venían de la suposición del sector que usó la simulación, y el dueño los confirmó; no salen de esta evidencia.
- **Fórmula del ejemplo:** PAS (Supuesto): el carrusel y el post de opinión parten del problema específico del cliente.

### 3.2 · Bienes raíces · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Instagram | Principal | Descubrir | Las redes, en conjunto, fueron la tecnología que más contactos de calidad generó (39 %, frente al 23 % del CRM). Instagram recibe el doble de interacciones diarias que Facebook en el sector | Reel de recorrido; guía del barrio; actualización de mercado con 3 cifras | Gancho visual en 1 a 3 s; de 30 a 60 s; el barrio en el texto; llamado a escribir por mensaje | 2 |
| Facebook | Principal | Descubrir y recomendar | Los contactos de calidad que generan las redes (39 %). En negocios locales, Facebook se usa para pedir recomendaciones | El mismo de Instagram | El mismo de Instagram | 2 y 10 |
| TikTok | Apoyo | Sin fuente | La evidencia la señala, sin medirla | — | — | 2 |
| YouTube | Apoyo | Sin fuente | La evidencia lo señala, sin medirlo | — | — | 2 |

- **Nivel:** alta en la red y media en el formato. El tipo de pieza sale de recopilaciones menos rigurosas (fuente 2).
- **Antes de decidir:** Google, Facebook y herramientas de IA, para pedir recomendaciones (fuente 10).
- **Cómo se cierra:** contacto por mensaje (fuente 2).
- **Fórmula del ejemplo:** FAB (Supuesto) para el recorrido y la guía del barrio; AIDA (Supuesto) para la actualización de mercado, que termina en el llamado a escribir.

### 3.3 · Restaurantes y comida · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Facebook | Principal | Descubrir y recomendar | Red de descubrimiento (27 %). En negocios locales, se usa para pedir recomendaciones | Fotos y videos del plato; contenido de clientes | La comida primero (el 84 % prefiere ver fotos de la comida); mostrar por qué vale la visita | 3 y 10 |
| Instagram | Principal | Descubrir | Red de descubrimiento (15 %) | El mismo de Facebook | El mismo de Facebook | 3 |
| TikTok | Para el público joven | Descubrir | Red de descubrimiento (14 %). Para la generación Z es la primera (38 %) | — | — | 3 |

- **Nivel:** alta.
- **Antes de decidir:** Google, Facebook y herramientas de IA, para pedir recomendaciones (fuente 10).
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** AIDA (Supuesto): la comida primero y por qué vale la visita.
- La fuente 3 también nombra YouTube como red de descubrimiento (15 %), pero la evidencia no lo trajo como red del sector.

### 3.4 · Belleza, salones y spa · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Instagram | Principal | Decidir | Instagram o TikTok pesan mucho al decidir dónde reservar (55 % de la generación Z y 47 % de los millennials) | Antes y después; proceso en Reel; reseñas | El resultado en los primeros segundos; enlace fácil para reservar | 4 |
| TikTok | Apoyo | Decidir | Lo mismo que Instagram | — | — | 4 |

- **Nivel:** media-alta.
- **Antes de decidir:** Google, Facebook y herramientas de IA, para pedir recomendaciones (fuente 10).
- **Cómo se cierra:** reserva por enlace (fuente 4).
- **Fórmula del ejemplo:** el antes y el después es BAB. El proceso en Reel, FAB (Supuesto); las reseñas, AIDA (Supuesto).

### 3.5 · Gimnasios y fitness · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Instagram | Principal | Descubrir | Principal canal de captación (63 %) | Reel de clase o rutina; transformación de miembros | Persona real, movimiento, una enseñanza por video | 5 |
| TikTok | Apoyo | Descubrir | Canal de captación (7 %) | — | — | 5 |

- **Nivel:** alta.
- **Antes de decidir:** Google, Facebook y herramientas de IA, para pedir recomendaciones (fuente 10).
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** PAS (Supuesto) para el Reel de clase o rutina, con una enseñanza por video; BAB (Supuesto) para la transformación de miembros, que se parece al antes y el después, aunque ninguna fuente la marca así.

### 3.6 · Salud (clínicas, odontología) · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| YouTube | Principal | Confiar y decidir | La mayoría desconfía de la información de salud en redes; YouTube, TikTok y Reddit tienen algo más de confianza que Facebook, Instagram y X (confianza relativa). Es donde se informan antes de decidir | Video educativo del profesional | Quién habla y su credencial al inicio; una pregunta por video; sin prometer resultados | 6 |
| Facebook | Apoyo | Sin fuente | Menos confianza que YouTube | — | — | 6 |
| Instagram | Apoyo | Sin fuente | Menos confianza que YouTube | — | — | 6 |

- **Nivel:** media.
- **Antes de decidir:** YouTube (fuente 6).
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** PAS (Supuesto): una pregunta por video, y su respuesta.

### 3.7 · Educación (academias, cursos) · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Instagram | Principal | Sin fuente | Interacción: los carruseles son lo que mejor funciona (5,4 %) | Carrusel educativo | Enseñar algo útil en pocas diapositivas | 7 |
| Facebook | Principal | Sin fuente | Interacción: los álbumes son lo que mejor funciona (5,2 %) | Álbum | — | 7 |
| TikTok | Apoyo | Sin fuente | La evidencia la señala, sin medirla | — | — | 7 |

- **Nivel:** alta.
- **Antes de decidir:** sin fuente.
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** PAS (Supuesto) para el carrusel educativo; AIDA (Supuesto) para el álbum.

### 3.8 · Servicios legales · Empresas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| LinkedIn | Principal | Sin fuente | Presencia: el 70 % de los abogados independientes está en LinkedIn | Artículo o post explicativo; video de 60 s o menos (los preferidos, según el colegio de abogados de Nueva York) | Explicar un tema común; cuidar las normas de publicidad del gremio | 8 |

- **Nivel:** media-alta.
- **Antes de decidir:** sin fuente para empresas. Para servicios legales a personas, la evidencia nombra Google, Facebook y herramientas de IA (fuente 10), pero el sector no tiene fila para personas.
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** PAS (Supuesto): explicar un tema común.
- La fuente 8 también dice que el 63 % de los abogados independientes está en Facebook, pero la evidencia no lo trajo como red del sector.

### 3.9 · Finanzas, contabilidad y seguros · Personas y empresas

| Red | Vende a | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LinkedIn | Empresas | Principal | Sin fuente | La evidencia lo señala para empresas, sin medirlo | Carrusel explicativo; video corto | Traducir un tema complejo a un paso práctico | 9 |
| Instagram | Personas | Principal | Decidir | Las redes, en conjunto, son un punto de partida común para buscar servicios financieros (20 %) | Carrusel explicativo; video corto | Traducir un tema complejo a un paso práctico | 9 |
| Facebook | Personas | Principal | Decidir | Lo mismo que Instagram | El mismo de Instagram | El mismo de Instagram | 9 |

- **Nivel:** media. La fuente 9 no trae el nombre del estudio.
- **Antes de decidir:** para personas, las redes como punto de partida (fuente 9).
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** PAS (Supuesto): un tema complejo llevado a un paso práctico.

### 3.10 · Construcción, remodelación y hogar · Personas y empresas

| Red | Vende a | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Instagram | Personas | Principal | Sin fuente | Interacción (5,2 %). En la simulación B, la recomendación la usó para descubrir: «Principal: Instagram, para que la descubran» (C-23) | Antes y después; avance de obra | Mostrar el cambio; pedir reseñas | 10 |
| Facebook | Personas | Apoyo | Recomendar | En negocios locales, Facebook se usa para pedir recomendaciones | — | — | 10 |
| Reseñas en Google | Personas | Apoyo | Recomendar | En negocios locales, Google se usa para pedir recomendaciones | — | Pedir reseñas | 10 |
| LinkedIn | Empresas | Principal | Sin fuente | Interacción (4,0 %) | Avance de obra; antes y después | Mostrar el cambio con las cifras de la obra | 10 |

- **Nivel:** media, para personas. Para empresas, media en la red; el formato no tiene fuente.
- **Antes de decidir:** para personas, Google, Facebook y herramientas de IA, para pedir recomendaciones (fuente 10).
- **Cómo se cierra:** sin fuente. El cierre por WhatsApp después de una visita a la casa (C-10) no sale de esta evidencia.
- **Fórmula del ejemplo:** el antes y el después es BAB. El avance de obra, BAB (Supuesto).
- **Criterio curado:** la conversión en servicios para el hogar (sección 6).

### 3.11 · Turismo y hoteles · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Instagram | Principal | Decidir | Se usa al planear un viaje (65 %) | Video, no foto: corto para inspirar, largo para destino o aventura | Experiencia real; que se vea el lugar (el video influye en el 71 % de los viajeros, frente al 24 % de las imágenes) | 11 |
| Facebook | Apoyo | Decidir | Se usa al planear un viaje (48 %) | — | — | 11 |
| YouTube | Apoyo | Decidir | Se usa al planear un viaje (40 %) | — | — | 11 |
| TikTok | Apoyo | Decidir | Se usa al planear un viaje (37 %) | — | — | 11 |

- **Nivel:** alta.
- **Antes de decidir:** Instagram, Facebook, YouTube y TikTok, al planear el viaje (fuente 11).
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** AIDA (Supuesto): el video que inspira y que deja ver el lugar.

### 3.12 · Tiendas, moda y comercio en línea · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Instagram | Principal (con tienda) | Decidir | En España, es la principal fuente de inspiración de compra (45 %) | Demostración, tutorial, reseña, en vivo | El producto en uso real, no en estudio | 12 |
| TikTok | Principal (con tienda) | Descubrir | El 72 % de las marcas que descubrieron los usuarios de TikTok Shop fueron pequeños negocios | El mismo de Instagram | El mismo de Instagram | 12 |
| Facebook | Apoyo | Sin fuente | La evidencia lo señala, sin medirlo | — | — | 12 |

- **Nivel:** media.
- **Antes de decidir:** Instagram, como inspiración de compra (fuente 12).
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** FAB (Supuesto) para la demostración y el tutorial; AIDA (Supuesto) para la reseña y el en vivo.

### 3.13 · Automotriz · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Facebook | Principal | Sin fuente | El 26 % de los compradores usó redes en su búsqueda; los sitios de terceros llegan al 75 %. Las redes apoyan, pero no deciden | Recorrido o reseña del vehículo en video | Mostrar el vehículo en detalle; comparar | 13 |
| YouTube | Apoyo | Sin fuente | La evidencia lo señala, sin medirlo | — | — | 13 |

- **Nivel:** media-baja.
- **Antes de decidir:** sitios de terceros (fuente 13).
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** FAB (Supuesto): mostrar el vehículo en detalle y comparar.

### 3.14 · Mascotas · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| YouTube | Principal | Sin fuente | Interacción: en el benchmark de Rival IQ, el sector quedó muy por encima de la mediana en YouTube | Video del animal y consejos | Contenido real y cercano | 14 |
| Instagram | Apoyo | Sin fuente | La evidencia la señala, sin medirla | — | — | 14 |
| TikTok | Apoyo | Sin fuente | La evidencia la señala, sin medirla | — | — | 14 |

- **Nivel:** media.
- **Antes de decidir:** Google, Facebook y herramientas de IA, para pedir recomendaciones (fuente 10).
- **Cómo se cierra:** sin fuente.
- **Fórmula del ejemplo:** PAS (Supuesto): los consejos.

### 3.15 · ONG y fundaciones · Personas

| Red | Papel | Función | Lo que mide la fuente | Ejemplo de publicación | Cómo armarla | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Facebook | Principal | Sin fuente | Presencia: casi todas las ONG están activas. Los anuncios de recaudación en Meta devuelven 0,76 dólares por dólar, frente a 0,04 en TikTok | Historias; recaudación en Facebook | Una historia concreta y una forma clara de ayudar | 15 |
| Instagram | Principal | Sin fuente | Presencia: casi todas las ONG están activas | Historias | Una historia concreta y una forma clara de ayudar | 15 |
| LinkedIn | Apoyo | Sin fuente | La evidencia lo señala, sin medirlo | — | — | 15 |

- **Nivel:** alta.
- **Antes de decidir:** sin fuente.
- **Cómo se cierra:** donación en Facebook (fuente 15).
- **Fórmula del ejemplo:** PAS (Supuesto): una historia concreta y una forma clara de ayudar.

## 4. La tarjeta y la recomendación de redes (Táctica, O2)

### La tarjeta

Las líneas son las que mostró la simulación B (C-23). De dónde sale cada una es Supuesto:

| Línea de la tarjeta | De dónde sale |
| --- | --- |
| El sector (o el parecido, y lo dice) y a quién le vende | `situacion.sector`, `situacion.sectorParecido` y `situacion.vendeA` |
| Para que la conozcan: la red principal y la de apoyo | Columnas «Red» y «Papel» de la sección 3 |
| Lo que mejor funciona | Columnas «Ejemplo de publicación» y «Cómo armarla» |
| Antes de contratar | Línea «Antes de decidir» |
| Usted hoy | Lo que dijo el dueño en Situación (`situacion.comoLoEncuentran`) |
| En Colombia | La nota de Colombia (sección 7) |

El boceto de la tarjeta va en `docs/v3/pantalla.md` (paso 5 de la V3-0).

### La recomendación

**Formato** (aprendizajes, sección 9; C-23):

> **Para [sector, o sector parecido] que venden a [personas o empresas], recomendamos:**
> 1. **Principal: [red]**, para [su función, dicha con el cliente del caso]. Ejemplo de publicación: [ejemplo de la tabla, concretado con lo que vende el dueño]. *[Origen]. Evidencia: [nivel].*
> 2. **Secundaria: [red]**, para [su función]. [Cómo usarla]. *[Origen].*
>
> [Cierre: responde la duda que planteó el dueño.] El plan le propondrá más tipos de publicación, además de [el ejemplo].

**Ejemplo validado** (C-23):

> **Para negocios del hogar que venden a personas, recomendamos:**
> 1. **Principal: Instagram**, para que la descubran las mujeres como su prima. Ejemplo de publicación: el antes y el después de un clóset. *Según su sector. Evidencia: media.*
> 2. **Secundaria: Facebook**, para que la recomienden quienes ya la conocen. El mismo contenido, fácil de compartir. *Según su caso.*
>
> Puede subir lo mismo en las dos. El plan le propondrá más tipos de publicación, además del antes y el después.

**De dónde sale cada punto** (RE-55):

| Marca | Cuándo |
| --- | --- |
| *Según su sector* | El punto sale de la fila de la tabla. Lleva el nivel de evidencia del sector |
| *Según su caso* | El punto sale de lo que dijo el dueño en la entrevista. La difusión entre conocidos siempre sale de aquí |
| *Criterio del consultor* | La IA adaptó un dato de la tabla al negocio, como «visita técnica» por «reunión» (C-04) |

**Reglas del formato:**

- **Dos puntos:** red principal y red secundaria, cada una con su función de la sección 2 (RE-55).
- **Con «Las dos»,** una recomendación por tipo de cliente: un bloque para personas y otro para empresas, cada uno con sus dos puntos, sacados de su fila (decidido por el usuario). Si el sector tiene una sola fila, el bloque del otro tipo de cliente sale del caso («Según su caso»), o lo decide el consultor **(Supuesto)**.
- **El ejemplo de publicación** es el de la tabla, concretado con lo que vende el dueño: «el antes y el después» pasa a «el antes y el después de un clóset». Cambiar el dato es otra cosa: se marca como criterio del consultor.
- **El ejemplo es una fórmula entre varias** (sección 3, RN-67). En la recomendación validada, la fórmula no se nombra: el cierre dice que el plan propondrá más tipos de publicación.
- **El cierre responde la duda del dueño.** En C-23, la duda era si podía subir lo mismo en las dos redes.
- **La decisión es del dueño,** y se guarda en `tactica.redPrincipal`, `tactica.redSecundaria` y `tactica.formatosPuede` (guion de Táctica, O2). Con «Las dos», las dos claves de redes son de texto y guardan la decisión con su condición: «Instagram para personas; LinkedIn para empresas» (RE-33).
- Pendiente para la V3-8: cómo lee el calendario una red principal por tipo de cliente.
- **Un sector nuevo** (RE-73) no tiene tarjeta: O2 se ancla en dónde le llegan hoy los contactos (guion de Táctica). La recomendación, si la hay, sale solo del caso («Según su caso») **(Supuesto)**.
- Pendiente: un caso de eval para la recomendación con «Las dos» y otro para el sector nuevo (RE-69). Ninguna simulación los tuvo.

## 5. La suposición del sector (Situación, O4)

- **La entrada nombra la fuente** con el nombre en pantalla: «En empresas de servicios técnicos como la suya…» (C-04), o «En negocios del hogar parecidos al suyo…» para «Otro» (C-10). No usa la palabra «hipótesis» (aprendizajes, sección 6).
- **Un sector nuevo** (RE-73) no tiene suposición: O4 se pregunta abierto, anclado en el último cliente.
- **Se arma con la fila del sector:**
  - la red que sirve para descubrir;
  - la línea «Antes de decidir»;
  - la línea «Cómo se cierra».
- **Se plantea para que el dueño la niegue,** con los botones «Así mismo», «Parecido, pero…» y «Es distinto» (guion de Situación, O4). Su corrección da más información que una pregunta abierta (C-04).
- **La mayoría de los sectores no tiene fuente para el cierre.** En las simulaciones, la suposición traía un cierre que no está en esta evidencia: «se cierra en una visita técnica o por WhatsApp» (C-04) y «cerrar por WhatsApp después de una visita a la casa» (C-10).
- **Sin fuente para el cierre,** la IA puede proponer uno, marcado como criterio del consultor, como en RE-55 (decidido por el usuario).

## 6. Criterios curados por sector (RE-52)

Se usan solo para decisiones con números (metas, precios y frecuencia), como criterio y nunca como meta, y nunca para hechos del negocio (RE-52). Un negocio de sector «Otro» usa los criterios de su sector parecido, salvo con «Ninguno se parece» (RE-73).

| Sector | Decisión | Criterio | País | Qué mide | Fuente | Límites |
| --- | --- | --- | --- | --- | --- | --- |
| Construcción, remodelación y hogar (personas) | Metas | Entre 1 de cada 3 y casi la mitad de los interesados reales contrata | EE. UU. | De los interesados reales en un servicio para el hogar, cuántos contratan | Invoca y Threekit (evidencia, sección 4) | Es de EE. UU., no de Colombia. Mide interesados reales; la simulación lo aplicó a las personas que escriben: «más o menos 1 de cada 3 personas que escriben termina contratando» (C-14) |

**Por qué va en este sector (Supuesto):** la evidencia lo da para «servicios para el hogar», sin atarlo a un sector de la tabla. Va aquí porque la simulación B lo usó con este sector parecido (C-14).

**Cómo sirvió:** como criterio para decidir una meta, no como meta. Con 5 mensajes al mes, serían 1 o 2 clientes, y la dueña decidió su meta con eso (C-14).

**Sin referencia:**

- **Precios:** ningún sector tiene un criterio curado. Para organizadoras en Bogotá no hay una referencia publicada y confiable: la búsqueda solo devolvió tiendas de productos. La IA lo dice y no inventa un número (RE-53).
- **Frecuencia:** ningún sector tiene un criterio curado.
- **Metas en los demás sectores:** sin criterio curado. La IA lo dice (RE-53).
- **Un sector nuevo** (RE-73) no tiene criterios hasta que se cure su evidencia. La IA lo dice (RE-53).
- **Los porcentajes de la sección 3** miden redes (descubrimiento, captación, interacción, confianza), no resultados del negocio. No son criterios para metas, precios ni frecuencia.
- Pendiente: curar criterios de metas, precios y frecuencia para los demás sectores antes de la V3-6. Se investigan una sola vez, con su fuente (aprendizajes, sección 8: «Buscar antes, no durante»).

## 7. Nota de Colombia

Según DataReportal, este es el alcance publicitario entre adultos:

| Red | Alcance |
| --- | --- |
| TikTok | 93,0 % |
| Facebook | 89,3 % |
| Instagram | 52,3 % |
| LinkedIn | 44,4 % |

- **Para qué sirve:** como contraste, no como recomendación. En la simulación B hizo que la dueña reconsiderara Facebook (aprendizajes, sección 9; C-23).
- **Texto validado en la tarjeta** (C-23): «En Colombia, Facebook y TikTok llegan a más adultos que Instagram.»
- **Límites:** mide a cuántos adultos pueden llegar los anuncios en cada red. No mide el uso por sector, ni la confianza, ni las compras.
- Pendiente: el año del dato. No quedó registrado en la evidencia, y hay que anotarlo al transcribir la tabla en la V3-6.

## 8. Pendientes

Quedan dos tareas para la V3-6, no decisiones de diseño:

1. **Criterios curados** de metas, precios y frecuencia para los demás sectores (sección 6).
2. **El año del dato de Colombia,** al transcribir la tabla (sección 7).

Y una para la V3-8: cómo lee el calendario una red principal por tipo de cliente (sección 4).

**Decidido por el usuario el 27 de diciembre de 2026:**

- la forma de asignar la función, y que las filas «Sin fuente» las decide el consultor (sección 2);
- la fórmula de los ejemplos, asignada con los pasos de `src/config/intencion.ts`, como Supuesto (sección 3);
- el sector sin fila para lo que eligió en «Vende a»: se muestra la fila que hay, con aviso (sección 1);
- el cierre sin fuente en la suposición de O4: va como criterio del consultor (sección 5);
- «Ninguno se parece» en B4: el sector nuevo se nombra con las palabras del dueño, sin inventar nada, y entra a la tabla solo con evidencia curada (sección 1, RE-73);
- el nombre corto del sector en pantalla, con los 15 nombres como Supuesto (sección 1);
- con «Las dos», una recomendación por tipo de cliente (sección 4).
