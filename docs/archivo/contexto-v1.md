> **Archivo histórico. No es especificación.** Este es el documento de contexto original (versión 1), con el historial de ideas. Lo vigente está en `docs/producto.md`, `CLAUDE.md`, `docs/arquitectura.md`, `docs/reglas-de-negocio.md` y `docs/rebanadas.md`. Claude Code tiene bloqueada su lectura en `.claude/settings.json`.

# Contexto del proyecto: sistema de marketing con SOSTAC y RACE para pymes

*Documento de contexto, versión 1 · 23 de noviembre de 2026 · Reúne lo investigado, decidido y planeado en la conversación de origen, para continuar en otro proyecto sin perder profundidad.*

## 0. Cómo usar este documento

Este documento es la **fuente de verdad** del proyecto. Quien lo lea (una persona o Claude) debe seguir estas reglas:

1. **Las decisiones cerradas no se reabren**, salvo que el usuario lo pida. Están marcadas como “Decidido”.
2. **No se simplifica la lógica.** La profundidad de las metodologías, de la matriz de huecos y de la Fase 2 es parte del producto. Si algo parece largo, se organiza mejor; no se recorta.
3. **Idioma:** español neutro, claro y simple, como un manual que todos entienden, sin perder profundidad.
4. **Protocolo de trabajo con el usuario:** se avanza en rondas cortas. Cada duda lleva **dos preguntas**: una principal y otra que profundiza. Si el usuario responde “no sé”, se proponen opciones con razones. Si escribe “adelante”, se usan supuestos y se marcan para que él los corrija.
5. **No se escribe código de la aplicación** hasta que el usuario lo autorice. Por ahora se trabaja en texto: planes, guiones y prompts.
6. **Los cuadros se conservan.** Al usuario le sirven para ver la lógica de un vistazo.
7. **Vigencia:** el documento nace en noviembre de 2026. Los precios, los nombres de modelos y los comandos de herramientas deben verificarse en la documentación oficial antes de fijarlos.

## 1. Resumen en una página

**Qué es:** una aplicación web hecha con Next.js que corre en el computador del usuario. Tiene dos fases.

- **Fase 1, conversación guiada:** una IA entrevista al usuario siguiendo la metodología **SOSTAC**, con **RACE** como lente. La respuesta de la IA se muestra en pantalla mientras se genera (streaming). Todo se guarda en una base de datos, por proyecto.
- **Fase 2, generación:** con lo guardado se produce un **Excel de 6 hojas** con buyer personas, embudo, calendario de la estrategia y piezas redactadas (copys).

**Para quién es:** un sistema de marketing para **pymes y minipymes**, tanto las que empiezan como las que ya tienen clientes.

**Quién lo usa en el MVP:** solo el creador, en su propio computador. Sin cuentas de usuario por ahora.

**Ideas centrales del diseño:**

- Pasos pequeños que se revisan en 30 segundos.
- Un modelo fuerte decide y modelos baratos producen el volumen, siempre guiados por una muestra aprobada.
- La base de datos guarda **propósitos refinados** por fase, para que la Fase 2 nunca tenga que leer toda la conversación.

**Presupuesto de pruebas:** menos de 5 USD por prueba. El tope sube con cada prueba exitosa.

## 2. Origen de la idea y cómo evolucionó

**Idea original:** un sistema en Next.js donde la IA hace preguntas, las respuestas se guardan en una base de datos y luego se usan como ventana de contexto de un segundo prompt, que genera varios documentos en distintos formatos.

**Ambigüedad inicial (resuelta):** el primer mensaje mezclaba dos modelos: (a) la IA entrevista al usuario y (b) el usuario le pregunta a la IA. **Decidido:** es una mezcla. La IA pregunta primero y ofrece tres respuestas sugeridas; hay una **cuarta opción** donde el usuario escribe su propia respuesta.

**Concreción posterior:** el tema es marketing para pymes; la metodología de la Fase 1 es SOSTAC; RACE se cruza con SOSTAC; y la Fase 2 entrega un documento con buyer personas, embudo y calendario con piezas redactadas.

**Preocupación del usuario:** que al compartir este contexto con otro proyecto se pierdan las capas de investigación: cómo abordar SOSTAC y RACE, cómo se construyen los entregables y la lógica de los cuadros. Este documento existe para evitarlo.

## 3. Método de trabajo (inspirado en Andrej Karpathy)

El usuario pidió trabajar con las ideas de Andrej Karpathy sobre cómo colaborar con la IA. Esta es su interpretación operativa en el proyecto:

| Idea | Cómo se aplica aquí |
| --- | --- |
| Paso a paso, en pedazos pequeños | Rondas cortas de dudas; construcción en 9 rebanadas; Fase 2 en capas |
| El humano manda, la IA ayuda | El usuario aprueba cada propósito de fase, cada capa de la Fase 2 y cada plan de Claude Code |
| Ser muy concreto | Cada rebanada tiene objetivo, qué entra, qué no entra y una prueba de verificación |
| Verificar rápido | Cada pedazo tiene una “prueba de 30 segundos”; las piezas pasan por lista de chequeo y trazabilidad |

## 4. Las dos metodologías: definiciones exactas

**SOSTAC** (creada por PR Smith). Seis fases, en este orden:

1. **S**ituación: dónde está hoy el negocio.
2. **O**bjetivos: adónde quiere llegar, con número y fecha.
3. **E**strategia: cómo llegará (público, propuesta de valor, prioridades).
4. **T**áctica: con qué herramientas, canales y formatos.
5. **A**cción: qué se hace, cuándo y quién lo hace.
6. **C**ontrol: cómo se mide y se corrige.

**Nota de ortografía:** el usuario dicta por voz y a veces sale “SOSTEC”. **Es SOSTAC**, no otra metodología. Lo confirmó el usuario.

**RACE** (Reach, Act, Convert, Engage), del marco de Smart Insights (Dave Chaffey):

- **Reach (Alcance):** que te conozcan.
- **Act (Interacción):** que interactúen contigo.
- **Convert (Conversión):** que compren o hagan la acción deseada.
- **Engage (Fidelización):** que vuelvan y te recomienden.

**Embudo (funnel):** en este proyecto se construye a partir de los **pilares** que nacen en la fase de Estrategia y se organiza por las 4 etapas de RACE. Ejemplo del usuario: un embudo de 4 etapas de mes y medio cada una.

## 5. Cómo se cruzan SOSTAC y RACE (decisión central)

**El problema que planteó el usuario:** cruzar las dos metodologías para que se complementen y no se enreden, sin saber si hacía falta una fase RACE aparte con preguntas extra.

**Decidido:** no existe una fase RACE separada. La relación es esta:

- **SOSTAC es la ruta:** dice en qué orden pensar.
- **RACE es la cuadrícula (la lente):** dice cómo organizar al cliente en cuatro etapas.

RACE se aplica **dentro** de las fases de SOSTAC:

| Fase SOSTAC | Qué se pregunta al usuario | Cómo entra RACE | Quién la produce |
| --- | --- | --- | --- |
| **Situación** | Negocio, clientes, competencia, canales y números actuales | Se diagnostica cada etapa: alcance, interacción, ventas y fidelización de hoy | Usuario responde; la IA redacta el propósito |
| **Objetivos** | Metas con número y fecha | Una meta por cada etapa | Usuario e IA |
| **Estrategia** | Público, propuesta de valor, prioridades | Qué etapa pesa más y por qué. Aquí nacen los buyer personas y los pilares | Usuario e IA |
| **Táctica** | Canales, equipo, presupuesto, límites reales | Qué canal y formato sirve para cada etapa | Usuario da los límites; la IA propone |
| **Acción** | Fecha de inicio, frecuencia, quién produce | El calendario organizado por etapa | La IA, en la Fase 2 |
| **Control** | Qué mide hoy y con qué herramienta | Un indicador por etapa (esto cubre el “optimizar” de RACE) | La IA propone; el usuario confirma |

**Regla para Acción y Control:** no se interrogan a fondo. Solo se preguntan los **límites reales** (tiempo, equipo, herramientas), porque eso la IA no lo puede inventar. El contenido lo genera la IA en la Fase 2. Razón: el calendario ya es, en esencia, la “Acción”; preguntarla también en la Fase 1 repetiría trabajo.

### La matriz de huecos

Es una cuadrícula de **6 filas (las fases de SOSTAC) por 4 columnas (R, A, C, E)**: 24 casillas. Cada casilla tiene un estado: **vacía, a medias o completa**.

- Antes de la Fase 2, la IA revisa la matriz y pregunta **solo por las casillas vacías o a medias**.
- Reemplaza a una “fase RACE” aparte y evita repetir preguntas.
- Se guarda como una tabla en la base de datos. Es perfectamente posible en Next.js.
- Definición propuesta: una casilla está completa cuando hay información suficiente para que la Fase 2 trabaje esa etapa en esa fase. En Acción y Control, “suficiente” incluye los límites reales del usuario.

### La primera pregunta del proyecto: “¿ya tienes clientes?”

El usuario ofrecerá el sistema a pymes que van a empezar y a negocios que ya tienen clientes. Esta pregunta decide cómo se mueve el embudo en el tiempo:

- **Secuencial** (negocio que empieza): cada etapa empieza cuando termina la anterior, por ejemplo mes y medio cada una.
- **Paralelo** (negocio con clientes): las cuatro etapas corren a la vez con distinto peso. Fidelización suele necesitarse desde el primer día.

**Decidido:** una sola estructura de datos. Cada etapa tiene semana de inicio, semana de fin y peso. Secuencial y paralelo son solo valores distintos. La IA propone las fechas según la respuesta y el usuario las aprueba en el esqueleto del calendario. Es el mismo código para los dos casos.

## 6. Fase 1: conversación guiada (mecánica)

### 6.1 Cómo es cada pregunta

- La IA hace una pregunta y ofrece **3 respuestas sugeridas** más una **cuarta opción de texto libre**.
- La respuesta de la IA se muestra mientras se genera (streaming) y se guarda al terminar.
- Las preguntas son **dinámicas**: hay un **guion interno** por fase y la IA puede profundizar cuando lo vea conveniente. Debe poder hacerse en Next.js.

### 6.2 El guion interno de cada fase

Cada fase tiene en el código cuatro cosas: **propósito**, **temas obligatorios**, **máximo de repreguntas** (por ejemplo, 2) y **primera pregunta**.

Después de cada respuesta, la IA devuelve datos estructurados (JSON corto): la siguiente pregunta con sus 3 sugerencias, y qué temas obligatorios ya quedaron cubiertos. El límite de repreguntas evita que la IA pregunte sin parar.

**Decidido:** Claude redacta el guion (propósito, temas obligatorios y primera pregunta de cada fase) y el usuario lo ajusta con su experiencia en marketing.

### 6.3 Cierre de fase y propósito refinado

Cuando todos los temas obligatorios están cubiertos, o se llega al máximo de repreguntas, la IA **redacta el propósito refinado de la fase**. **Decidido:** el usuario lo **edita o confirma antes de guardarlo**. Se guarda junto con las respuestas.

El propósito refinado es lo que lee la Fase 2. Por eso la Fase 2 no necesita la conversación completa, y así se resuelven también las conversaciones muy largas.

### 6.4 Datos estructurados además del chat

Además de la transcripción, la IA extrae datos estructurados (objetivo, restricciones, público, plazos y similares) y se guardan aparte. La Fase 2 funciona mucho mejor con datos limpios que con una transcripción larga.

### 6.5 Edición de lo guardado

- El **propósito refinado** es editable.
- Las **respuestas crudas** son de solo lectura en el MVP.
- Si se edita un propósito, el proyecto se marca como **“desactualizado”** (una sola casilla en la base de datos). El usuario decide si regenera. **No hay regeneración automática.** El usuario pidió que esto no entorpezca la codificación.

### 6.6 Borrador inicial de temas obligatorios (por validar con el usuario)

| Fase | Temas obligatorios (borrador) |
| --- | --- |
| **Situación** | ¿Ya tiene clientes? (pregunta 0); qué vende y cómo gana dinero; quién le compra hoy y quién le gustaría que le comprara; competencia principal; canales y presencia actual; números actuales (ventas, seguidores, visitas, contactos) para diagnosticar cada etapa de RACE |
| **Objetivos** | Metas con número y fecha; una por etapa de RACE; cuál es la prioritaria; plazo total del plan |
| **Estrategia** | Público y segmentos (de aquí salen los buyer personas); propuesta de valor y diferenciación; qué etapa pesa más y por qué; pilares de contenido; tono de marca |
| **Táctica** | Canales que quiere y que descarta; presupuesto; equipo; límites reales de tiempo y herramientas; formatos que puede producir |
| **Acción** | Fecha de inicio; frecuencia de publicación; quién produce y quién aprueba; fechas especiales (lanzamientos, temporadas) |
| **Control** | Qué mide hoy y con qué herramienta; cada cuánto revisa; un indicador por etapa |

## 7. Fase 2: entregables y cómo se generan

**Principio:** no se pide todo en un solo prompt. Se genera en **capas pequeñas** y el usuario aprueba cada una antes de pasar a la siguiente. Es más controlable y la calidad no cae.

**Entrada de la Fase 2:** solo la ficha del proyecto, los propósitos refinados, los datos estructurados y la matriz de huecos. **Nunca** la conversación completa. Esto también ahorra tokens.

**Cadena:** respuestas → plan → documentos derivados.

| Capa | Qué produce | Cómo se valida |
| --- | --- | --- |
| **1. Ficha del proyecto** | Resumen de una página con todo lo guardado | Es la primera revisión: si está mal, todo lo demás sale mal |
| **2. Buyer personas** | Uno o varios, según lo analizado | Se aprueba o se corrige |
| **3. Embudo** | Etapas según los pilares de la Estrategia, con duración y qué se busca en cada una | Se aprueba o se corrige |
| **4. Esqueleto del calendario** | Tabla simple: semana, etapa, tema, formato, objetivo y CTA, sin redactar nada | Aquí se ve si la estrategia tiene sentido |
| **5. Muestra** | 2 o 3 piezas completas de etapas distintas | Valida tono, gancho, cuerpo persuasivo y CTA |
| **6. Redacción en lotes** | Todas las piezas, por etapa o por mes, nunca de golpe | Guiada por la muestra aprobada |
| **7. Chequeo** | Revisión automática de cada pieza | Ver 7.3 |

### 7.1 Qué contiene el documento final (pedido del usuario)

- **Buyer persona**, uno o varios según el análisis.
- **Embudo**, según los pilares.
- **Calendario de la estrategia**, coherente con las fases anteriores y con el embudo, con capacidad de redactar **todo el proyecto**.

Ejemplo del usuario: un embudo de 4 etapas, cada una de mes y medio; un calendario con publicaciones que desarrollan cada idea del embudo; el tono adaptado al buyer persona; y cada copy con **idea central, gancho, cuerpo persuasivo, CTA y hashtags**.

### 7.2 Canales

Instagram, LinkedIn, TikTok, blog, correo y otros. Se eligen **según lo que recomiende la metodología y el razonamiento de la IA**, teniendo presente lo que el usuario quiere. Cada canal cambia el formato de los copys y los hashtags. Los textos van en **español neutro**, como un manual que todos entienden.

### 7.3 Control de calidad

- **Lista de chequeo automática** (otra llamada a la IA): ¿tiene gancho, idea central, cuerpo, CTA y hashtags? ¿Le habla al buyer persona? ¿Corresponde a la etapa del embudo?
- **Trazabilidad:** cada pieza indica de qué respuesta guardada viene, para comprobar que no se inventó nada.
- **Reescritura escalada:** solo las piezas que no pasan el chequeo se reescriben, con un modelo más fuerte.
- **Modo corto para pruebas:** una sola etapa y unas 8 piezas.

## 8. Entregable final: Excel de 6 hojas

**Decidido:** por ahora todo va en **un Excel bien ordenado**. Lo genera el código, no la IA, así que cuesta cero tokens. La IA entrega JSON estructurado y el código lo convierte en Excel (con la librería ExcelJS). Otros formatos, como PDF o Word, quedan para después.

| # | Hoja | Contenido |
| --- | --- | --- |
| 1 | **Ficha del proyecto** | Resumen de lo guardado: negocio, situación, objetivos, estrategia, límites reales y propósitos refinados |
| 2 | **Buyer personas** | Una por persona: perfil, necesidades, dolores, objeciones, canales y tono (contenido sugerido) |
| 3 | **Embudo (RACE)** | Etapas, pilares, semana de inicio y fin, peso, objetivo y qué se busca en cada una |
| 4 | **Calendario** | Esqueleto: semana, etapa, tema, formato, objetivo y CTA |
| 5 | **Piezas redactadas** | Una fila por pieza: semana, etapa, canal, buyer persona, idea central, gancho, cuerpo, CTA y hashtags |
| 6 | **Control** | Indicadores por etapa |

**Pendiente de confirmar:** añadir a la hoja 5 las columnas “origen” (la respuesta guardada de la que viene la pieza) y “resultado del chequeo”, para sostener la trazabilidad.

## 9. Modelos de IA, costos y ahorro de tokens

**Proveedor del MVP. Decidido:** solo **Anthropic**. Es una llave, una factura y permite cachear contexto (el contexto repetido cuesta mucho menos). Los modelos se definen **en un archivo de configuración, por tarea**. Cambiar de modelo, o más adelante de proveedor (por ejemplo a OpenAI), debe ser cambiar una línea y no reescribir.

**Modelos considerados (noviembre de 2026; verificar en la documentación oficial):** Claude Opus 5.5 (`claude-opus-5-5`), Claude Sonnet 5.5 (`claude-sonnet-5-5`) y Claude Haiku 5.5 (`claude-haiku-5-5`).

**Idea central:** el modelo fuerte decide y el barato produce el volumen, pero siempre con una muestra aprobada por el usuario como guía. Así se mantiene la calidad y baja el gasto.

| Tarea | Modelo | Por qué |
| --- | --- | --- |
| Siguiente pregunta y 3 sugerencias (Fase 1) | Sonnet 5.5 | De esto depende la calidad de todo |
| Marcar temas cubiertos y actualizar la matriz de huecos | Haiku 5.5 | Es clasificar, no razonar |
| Redactar el propósito refinado de cada fase | Sonnet 5.5 | Es síntesis con criterio |
| Buyer personas, embudo y esqueleto del calendario | Sonnet 5.5; Opus 5.5 si el presupuesto sube | Es el corazón estratégico |
| Redactar las piezas en lotes | Haiku 5.5, guiado por las muestras aprobadas | Es el mayor volumen de texto |
| Lista de chequeo de cada pieza | Haiku 5.5 | Es una revisión mecánica |
| Reescribir solo las piezas que no pasen el chequeo | Sonnet 5.5 | Se escala solo cuando falla |
| Generar el Excel | Ninguno: lo hace el código | Cero tokens |

**Otras formas de ahorrar tokens:**

- La Fase 2 lee solo la ficha y los propósitos, nunca la conversación completa.
- Las respuestas salen en JSON corto, sin texto de relleno.
- Cada llamada tiene un máximo de tokens de salida.
- Se registra el consumo de cada llamada en una tabla (`llm_calls`) y la app **frena sola al llegar al tope** por proyecto.
- Las pruebas usan el **modo corto** (una etapa, unas 8 piezas).

**Presupuesto. Decidido:** menos de 5 USD por prueba. El tope sube con cada prueba exitosa. Los precios cambian: revisarlos en la página oficial de Anthropic antes de fijar el tope.

**Pendiente:** el usuario pidió definir qué partes usan el razonamiento de la API (por ejemplo, razonamiento extendido) y cuáles no. Falta decidirlo llamada por llamada.

## 10. Stack técnico y datos

**Stack. Decidido:**

- **App:** Next.js (App Router) con TypeScript y Tailwind.
- **Base de datos:** PostgreSQL en un contenedor Docker, con Prisma.
- **IA:** Vercel AI SDK con el proveedor de Anthropic (streaming y respuestas en JSON validadas con Zod).
- **Excel:** ExcelJS.
- **Código:** GitHub privado.

**Reglas de seguridad:** la llave de API vive solo en el servidor (archivo `.env`), nunca en el cliente. La app no debe quedar abierta a la red; esto va como regla en el CLAUDE.md.

**Modelo de datos (conceptual, propuesta; el esquema final se define en la rebanada 1):**

| Tabla | Para qué sirve |
| --- | --- |
| `projects` | Un proyecto por pyme: nombre, si ya tiene clientes, estado y la marca “desactualizado” |
| `messages` | Transcripción: proyecto, fase, rol, contenido y fecha. Solo lectura |
| `insights` | Datos estructurados: proyecto, fase, clave, valor y mensaje de origen |
| `phase_purposes` | Propósito refinado por fase: texto, estado (borrador o confirmado) y si el usuario lo editó |
| `gap_matrix` | Las 24 casillas por proyecto: fase de SOSTAC, etapa de RACE, estado y nota |
| `funnel_stages` | Por etapa: semana de inicio, semana de fin y peso |
| `deliverables` | Una fila por capa de la Fase 2: contenido estructurado y estado (pendiente o aprobado) |
| `pieces` | Una fila por pieza redactada, con su origen y su resultado del chequeo |
| `llm_calls` | Tarea, modelo, tokens de entrada y salida, costo estimado y fecha |

## 11. Ejecución local y Docker

**Decidido:** durante el MVP corre **solo en el computador del usuario**, para él.

**Etapa 1, desarrollo (desde la rebanada 1):**

- La app corre directo con `npm run dev`, sin Docker.
- La base de datos corre en un contenedor de PostgreSQL con un **volumen**, para que los proyectos no se borren al apagar el contenedor.
- Docker Desktop debe estar instalado y encendido.

**Etapa 2, empaquetado (rebanada 9):**

- Un Dockerfile para la app usando el modo `standalone` de Next.js, que genera una imagen liviana.
- Un `docker-compose` con dos servicios (app y base de datos), que se levanta con un solo comando.
- Imagen base de Node tipo `slim` (no `alpine`), porque Prisma suele dar menos problemas.
- Las migraciones de la base de datos corren al arrancar. La llave de Anthropic va en `.env`, nunca dentro de la imagen.

**Etapa 3, más adelante (no es parte del MVP):** un servidor pequeño (VPS), o un túnel como Cloudflare Tunnel o Tailscale, si otras personas necesitan entrar. En ese momento habrá que añadir clave de acceso y usuarios.

**Descartado por ahora:** Neon, Vercel y la clave de acceso, porque al correr solo en local nadie más entra.

**Copias de seguridad:** el volumen de Docker **no es un respaldo**. Se necesita una rutina periódica de `pg_dump` hacia otra carpeta o nube. Sin ella, un fallo puede borrar todos los proyectos.

**Por qué Docker local:** no hay límite de tiempo por petición, como ocurre en servicios serverless, y eso ayuda con las generaciones largas de la Fase 2. Además, los datos quedan en la máquina del usuario.

## 12. Plan de construcción con Claude Code

**Principio:** antes de pedir código se necesitan tres cosas: las decisiones (este documento), un archivo `CLAUDE.md` y un prompt por rebanada. Claude Code rinde mucho mejor con contexto claro y tareas pequeñas que con una orden como “constrúyeme el sistema”.

### 12.1 Preparación

- **Cuentas:** suscripción de pago a Claude (Claude Code la requiere), llave de API de Anthropic con límite de gasto mensual (se factura aparte de la suscripción) y GitHub.
- **Programas:** Node.js (versión LTS), Git, Docker Desktop y Claude Code (instalación según la documentación oficial; también existe la pestaña Code de la app de escritorio).
- **Pasos:** crear la carpeta del proyecto; `git init` y subirlo a un repositorio privado; abrir Claude Code en **Plan Mode** (es de solo lectura: Claude propone y no edita; se activa con Shift+Tab o con `/plan`) y pedirle el esqueleto de Next.js; ejecutar `/init`, que genera el primer `CLAUDE.md` a partir del repositorio pero solo recoge contexto técnico; y pegar arriba las decisiones y reglas de este documento.

### 12.2 Ciclo de cada rebanada

1. Hacer `/clear` para reiniciar el contexto entre tareas distintas.
2. Pegar el prompt de la rebanada en Plan Mode, leer el plan, corregirlo y aprobarlo.
3. Dejar que construya y hacer la prueba de 30 segundos.
4. Si pasa, hacer `git commit`. Mientras no haya commit, un cambio malo se deshace con git.
5. Mirar `/cost` para ver el gasto de la sesión de Claude Code (es distinto del gasto de la API que usa la app).

### 12.3 Las 9 rebanadas

| # | Rebanada | Prueba de 30 segundos |
| --- | --- | --- |
| 1 | Proyectos, tablas y base de datos en Docker | Creo un proyecto, recargo y sigue ahí |
| 2 | Chat con streaming de la fase Situación: 3 sugerencias, respuesta libre y guardado | Veo el texto aparecer en vivo y las filas en la base de datos |
| 3 | Control de costo (`llm_calls` y tope por proyecto) | Con el tope en 0,01 USD la app se frena sola |
| 4 | Guion de cada fase, cierre y propósito refinado editable | La fase no cierra hasta que confirmo el propósito |
| 5 | SOSTAC completo, matriz de huecos y pregunta “¿ya tienes clientes?” | La matriz muestra casillas vacías, a medias y completas |
| 6 | Fase 2, capas 1 a 4: ficha, buyer personas, embudo y esqueleto del calendario | Cada capa se aprueba o se corrige |
| 7 | Muestras, lotes y lista de chequeo | Cada pieza trae gancho, idea central, cuerpo, CTA, hashtags y su respuesta de origen |
| 8 | Excel de 6 hojas, generado por código | Abre en Excel con las 6 hojas ordenadas |
| 9 | Empaquetado con un solo comando, copia de seguridad y prueba completa con la pyme real en modo corto | Corro el proceso completo y puedo restaurar una copia |

**Por qué el control de costo es la rebanada 3:** el freno debe existir antes de gastar de verdad.

### 12.4 Plantilla de cada prompt de rebanada

- **Objetivo:** una frase.
- **Entra:** lista corta de lo que se construye.
- **No entra:** lo que no debe tocar.
- **Cómo lo compruebo:** la prueba de 30 segundos.
- **Reglas:** seguir el `CLAUDE.md`.

## 13. Alcance del MVP

**Entra:**

- Proyectos guardados por separado.
- Chat guiado por las 6 fases de SOSTAC, con 3 sugerencias y respuesta libre.
- Propósito refinado editable.
- Matriz de huecos.
- Fase 2 en capas: ficha, buyer personas, embudo, esqueleto, muestras y lotes.
- Excel de 6 hojas.
- Contador de costo con tope.
- Ejecución local con Docker.

**Queda para después:**

- Cuentas de usuario.
- Regeneración automática al editar un propósito.
- Otros formatos (PDF, Word).
- Calendarios de 6 meses en un solo clic.
- Otros proveedores de IA.
- Acceso desde internet.

## 14. Riesgos y cuidados

| Riesgo | Cuidado |
| --- | --- |
| Sin login, cualquiera con acceso a la app ve los proyectos | Solo local, sin exponerla a la red; añadir usuarios antes de publicarla |
| Pérdida de datos | Rutina de `pg_dump` hacia otra carpeta o nube |
| Gasto de tokens | Tope por proyecto, tabla `llm_calls`, modo corto y modelos baratos para el volumen |
| La calidad cae en generaciones grandes | Capas, lotes y muestras aprobadas |
| La IA inventa contenido | Trazabilidad de cada pieza y lista de chequeo |
| La IA pregunta sin parar | Máximo de repreguntas por fase |
| Enredo entre las dos metodologías | SOSTAC como ruta, RACE como lente y matriz de huecos |
| Editar un propósito deja la Fase 2 vieja | Marca “desactualizado” y decisión manual de regenerar |
| Cambian precios, modelos o comandos | Verificar siempre en la documentación oficial |

## 15. Estado actual, pendientes y siguientes entregables

**Decidido hasta ahora:**

- SOSTAC como ruta y RACE como lente, con matriz de huecos y sin fase RACE aparte.
- Preguntas dinámicas con guion interno; 3 sugerencias más respuesta libre.
- Propósito refinado redactado por la IA y confirmado o editado por el usuario.
- Primera pregunta “¿ya tienes clientes?” y estructura única para embudo secuencial o paralelo.
- Fase 2 en capas, con muestras, lotes, chequeo y trazabilidad.
- Excel de 6 hojas.
- Solo Anthropic, con modelos por tarea en un archivo de configuración y tope de 5 USD por prueba.
- Next.js, PostgreSQL en Docker, Prisma, Vercel AI SDK y ExcelJS, corriendo solo en local.
- Construcción en 9 rebanadas con Claude Code.
- Español neutro, tipo manual.

**Pendientes:**

- **La pyme real del usuario.** Dijo que tiene una, pero aún no la ha descrito (qué vende, a quién, si ya tiene clientes y qué canales usa). Servirá para los ejemplos del guion y para la prueba final.
- Definir qué llamadas usan razonamiento de la API y cuáles no.
- Validar el borrador de temas obligatorios (sección 6.6).
- Confirmar las columnas “origen” y “resultado del chequeo” (sección 8).
- Confirmar la definición de casilla completa (sección 5).

**Siguientes entregables, en este orden (todo en texto, sin código de la app):**

1. El `CLAUDE.md` con estas decisiones y las reglas de trabajo.
2. Los 9 prompts de rebanada.
3. El guion de la Fase 1: propósito, temas obligatorios y primera pregunta de cada letra de SOSTAC.
4. Los prompts de la Fase 2, uno por capa, en español neutro tipo manual.

**Ojo, son tres tipos de prompt distintos:** el *system prompt* de la Fase 1 (vive dentro de la app), los prompts de la Fase 2 (también dentro de la app) y el prompt de construcción para Claude Code (por rebanadas).

## 16. Glosario

- **SOSTAC:** metodología de planificación en 6 fases (Situación, Objetivos, Estrategia, Táctica, Acción, Control).
- **RACE:** marco de 4 etapas del cliente (Alcance, Interacción, Conversión, Fidelización).
- **Matriz de huecos:** cuadrícula de 6 fases por 4 etapas que dice qué información falta.
- **Guión interno:** propiedades de cada fase (propósito, temas obligatorios, máximo de repreguntas, primera pregunta).
- **Propósito refinado:** resumen de lo que aclaró una fase, redactado por la IA y confirmado por el usuario.
- **Buyer persona:** perfil ficticio del cliente ideal.
- **Embudo (funnel):** recorrido del cliente por las etapas de RACE.
- **Pilares:** ejes de contenido o mensaje que salen de la Estrategia.
- **Gancho, idea central, cuerpo persuasivo y CTA:** las partes de cada copy. El CTA es la llamada a la acción.
- **Rebanada:** pedazo pequeño de construcción con su propia prueba.
- **Modo corto:** prueba con una sola etapa y unas 8 piezas.
- **Trazabilidad:** indicar de qué respuesta guardada viene cada pieza.
- **Plan Mode:** modo de Claude Code que propone un plan sin editar archivos.
- **CLAUDE.md:** archivo con las reglas y el contexto que Claude Code lee al iniciar cada sesión.

## 17. Texto corto para las instrucciones del proyecto

Para pegar en las instrucciones del proyecto de la otra cuenta, junto con este documento subido como conocimiento:

> Eres el asistente de diseño de un sistema de marketing para pymes basado en SOSTAC (la ruta) y RACE (la lente). Usa el documento “Contexto del proyecto” como fuente de verdad: no reabras lo decidido sin que el usuario lo pida y no recortes la profundidad. Escribe en español neutro, simple, como un manual. Trabaja en rondas cortas: por cada duda haz dos preguntas (una principal y otra que profundice). Si el usuario dice “no sé”, propón opciones con razones; si dice “adelante”, usa supuestos y márcalos. Conserva los cuadros. No escribas código de la aplicación hasta que el usuario lo autorice. Verifica precios, modelos y comandos en la documentación oficial. El siguiente entregable es el indicado en la sección 15.
