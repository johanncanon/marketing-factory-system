# Producto: qué es y por qué

*Versión 1.1 · 3 de diciembre de 2026 · Términos de redacción: voz, tono, trato, mensaje y formato*

Destilado del documento de contexto original (que está en `docs/archivo/contexto-v1.md`). Aquí queda solo lo vigente sobre el producto y su dominio:

- Las decisiones técnicas están en `CLAUDE.md` y `docs/arquitectura.md`.
- Las reglas, con su estado, están en `docs/reglas-de-negocio.md`.
- El plan está en `docs/rebanadas.md`.

## 1. Qué es

Una aplicación web local para crear planes de marketing de **pymes y minipymes**, tanto las que empiezan como las que ya tienen clientes. El consultor la usa junto con el dueño del negocio (RN-03).

- **Fase 1, entrevista guiada:** la IA pregunta siguiendo SOSTAC, con RACE como lente. Cada pregunta trae 3 sugerencias y una opción de respuesta libre. Al cerrar cada fase, la IA redacta un propósito refinado, que el usuario confirma o edita.
- **Fase 2, generación por capas:** con lo guardado, y nunca con la conversación completa, se producen buyer personas, embudo, calendario y piezas redactadas. El resultado final es un Excel de 6 hojas.

**Ideas centrales:**

- Pasos pequeños que se revisan en 30 segundos.
- El modelo fuerte decide y el barato produce el volumen, siempre guiado por una muestra aprobada.
- Nada se inventa: cada pieza dice de qué dato viene.

## 2. Las dos metodologías

**SOSTAC** (PR Smith) es la ruta: dice en qué orden pensar. Atención: al dictar por voz a veces sale "SOSTEC", pero siempre es SOSTAC.

| Fase | Pregunta que responde |
| --- | --- |
| Situación | ¿Dónde está hoy el negocio? |
| Objetivos | ¿Adónde quiere llegar, con número y fecha? |
| Estrategia | ¿Cómo llegará? Público, propuesta de valor, prioridades |
| Táctica | ¿Con qué canales, herramientas y formatos? |
| Acción | ¿Qué se hace, cuándo y quién lo hace? |
| Control | ¿Cómo se mide y se corrige? |

**RACE** (Smart Insights, Dave Chaffey) es la lente: organiza al cliente en cuatro etapas.

| Etapa | Qué busca |
| --- | --- |
| Alcance (Reach) | Que te conozcan |
| Interacción (Act) | Que interactúen contigo |
| Conversión (Convert) | Que compren o hagan la acción deseada |
| Fidelización (Engage) | Que vuelvan y te recomienden |

## 3. Cómo se cruzan

No hay una fase RACE aparte (RN-10). RACE se aplica dentro de cada fase de SOSTAC:

| Fase | Cómo entra RACE | Quién la produce |
| --- | --- | --- |
| Situación | Se diagnostica cada etapa: alcance, interacción, ventas y fidelización de hoy | El usuario responde y la IA redacta el propósito |
| Objetivos | Una meta por etapa | Usuario e IA |
| Estrategia | Qué etapa pesa más y por qué. Aquí nacen los buyer personas y los pilares | Usuario e IA |
| Táctica | Qué canal y formato sirve para cada etapa | El usuario da los límites y la IA propone |
| Acción | El calendario organizado por etapa | La IA, en la Fase 2 |
| Control | Un indicador por etapa | La IA propone y el usuario confirma |

**Regla para Acción y Control:** no se preguntan a fondo. Solo se preguntan los límites reales (tiempo, equipo, herramientas), porque eso la IA no puede inventarlo (RN-21).

**La matriz de huecos** cruza las 6 fases con las 4 etapas: 24 casillas. Antes de la Fase 2, la IA pregunta solo por las casillas que faltan. Así reemplaza a una fase RACE aparte (RN-30 a RN-34).

**La primera pregunta, "¿ya tienes clientes?",** decide cómo avanza el embudo en el tiempo:

- **Secuencial**, para un negocio que empieza: cada etapa arranca cuando termina la anterior.
- **Paralelo**, para un negocio con clientes: las cuatro etapas corren a la vez, con distinto peso.

Las dos formas usan la misma estructura de datos (RN-46).

## 4. Temas obligatorios por fase

Esta lista es un **borrador**. El de Situación ya es definitivo, con sus claves, y está en `docs/v1/guiones/situacion.md`. El de las otras fases se escribe en el chat de diseño antes de la rebanada 3. No se implementa desde aquí.

| Fase | Temas |
| --- | --- |
| Situación | ¿Ya tiene clientes?; qué vende y cómo gana dinero; quién le compra hoy y quién le gustaría que le comprara; competencia principal; canales y presencia actual; números actuales (ventas, seguidores, visitas, contactos) por etapa de RACE |
| Objetivos | Metas con número y fecha; una por etapa; cuál es la prioritaria; plazo total del plan |
| Estrategia | Público y segmentos; propuesta de valor y diferenciación; qué etapa pesa más y por qué; pilares de contenido; tono de marca |
| Táctica | Canales que quiere y que descarta; presupuesto; equipo; límites reales de tiempo y herramientas; formatos que puede producir |
| Acción | Fecha de inicio; frecuencia de publicación; quién produce y quién aprueba; fechas especiales (lanzamientos, temporadas) |
| Control | Qué mide hoy y con qué herramienta; cada cuánto revisa; un indicador por etapa |

## 5. Fase 2: capas

Cada capa se aprueba antes de pasar a la siguiente (RN-41).

| Capa | Qué produce |
| --- | --- |
| 1. Ficha del proyecto | Resumen de una página. Si está mal, todo lo demás sale mal |
| 2. Buyer personas | De 1 a 3 grupos de compradores (RN-57 y RN-58): nombre, perfil, disparador, necesidades, dolores, objeciones, criterios de decisión, canales y tono |
| 3. Embudo | Las etapas con duración, peso y qué se busca en cada una, más los pilares (relación exacta: RN-45) |
| 4. Esqueleto del calendario | Tabla sin redactar. Aquí se ve si la estrategia tiene sentido (columnas: RN-47) |
| 5. Muestra | Piezas completas que fijan tono, gancho, cuerpo y CTA (RN-49) |
| 6. Redacción en lotes | Todas las piezas, por etapa o por mes, guiadas por la muestra |
| 7. Chequeo | Revisión de cada pieza; solo se reescriben las que fallan |

**Partes de cada pieza:** idea central, gancho, cuerpo persuasivo, CTA y hashtags. Los campos propios de cada formato se definen en RN-51.

**Canales posibles:** Instagram, LinkedIn, TikTok, blog, correo y otros. La IA los elige según la metodología y lo que quiere el usuario, y la lista se cierra en la fase Táctica.

## 6. Entregable: Excel por módulos

Lo genera el código, sin IA (RN-60). Se arma por módulos (RN-62): lo esencial del estudio va siempre, y el cliente elige si agrega el calendario, las piezas o ambos.

| # | Hoja | Contenido | Módulo |
| --- | --- | --- | --- |
| 1 | Ficha del proyecto | Negocio, situación, objetivos, estrategia, límites reales y propósitos refinados | Esencial |
| 2 | Buyer personas | Un bloque por buyer persona | Esencial |
| 3 | Embudo (RACE) | Etapas, pilares, semanas, peso, objetivo y qué se busca | Esencial |
| 4 | Calendario | Esqueleto del calendario (RN-47) | Calendario (opcional) |
| 5 | Piezas redactadas | Una fila por pieza, con origen, estado y resultado del chequeo (RN-61) | Piezas (opcional) |
| 6 | Control | Indicador, meta, herramienta y frecuencia por etapa (RN-48) | Esencial |
| 7 | Muestra | Muestra aprobada como guía de tono; solo si va el calendario sin las piezas (RN-62) | Calendario (opcional) |

El calendario muestra la fecha de inicio de cada semana si el consultor da una fecha al descargar; si no, solo el número de semana (RN-62).

## 7. Alcance del MVP

**Entra:**

- proyectos separados;
- entrevista por las 6 fases;
- propósito refinado editable;
- matriz de huecos;
- Fase 2 por capas;
- Excel de 6 hojas;
- control de costo con tope;
- ejecución local con Docker.

**Queda para después** (no lo construyas):

- cuentas de usuario;
- regeneración automática al editar;
- otros formatos de salida (PDF, Word);
- calendarios completos en un solo clic;
- otros proveedores de IA;
- acceso desde internet.

## 8. Glosario del negocio

- **Propósito refinado:** resumen de lo que aclaró una fase. Lo redacta la IA y lo confirma el usuario. Es lo que lee la Fase 2.
- **Buyer persona:** arquetipo de un grupo de compradores que comparten una misma situación de compra, construido con datos reales (RN-58). No describe a un individuo. Sirve para entender su decisión de compra: qué los hace buscar ahora, qué resultado buscan, qué les duele, qué los frena, cómo comparan opciones y dónde se informan. Aquí sale de la entrevista con el dueño, así que es una hipótesis que el consultor valida. En los textos, "buyer persona" nombra al grupo y "quien lee" a la persona real que ve una pieza.
- **Pilares:** ejes de contenido que salen de la Estrategia.
- **CTA:** llamada a la acción.
- **Modo corto:** prueba con una sola etapa y unas 8 piezas (RN-56).
- **Trazabilidad:** indicar de qué dato guardado viene cada pieza (RN-54).

### Términos de redacción

Se usan igual en el código y en los documentos. La extensión de cada campo y de cada formato está en RN-63.

| Término | Qué es | En el código |
| --- | --- | --- |
| **Voz** | La personalidad de la marca. Es fija | Voz y tono de marca de la muestra (rebanada 8, `vozTonoMarca`). Su dato de entrada es `estrategia.tonoMarca`, que conserva su nombre aunque hoy describe la voz |
| **Tono** | Cómo se modula la voz según la buyer persona, la etapa y el tema | Campo `tono` de cada buyer persona (RN-57) y ajuste por buyer persona de la voz y tono de marca |
| **Trato** | Tú o usted. Es parte del tono | `estrategia.tratoMarca`: el trato de la marca con sus clientes. No es `tratoEntrevista`, que es el trato con el dueño durante la entrevista (RN-05) |
| **Mensaje (de la pieza)** | Lo que dice la pieza. Sale del dolor de su buyer persona | Campo `ideaCentral` de la pieza. No confundir con `Mensaje`, el mensaje de la entrevista |
| **Formato** | El contenedor: post, carrusel, blog, página | `formato` de la fila (de la lista de la ficha) y `formato.tipo` de la pieza (RN-51) |

**Cómo nace una pieza:** buyer persona → dolor concreto → escena (como la vive quien lee) → momento de la etapa → algo útil → paso. El negocio aparece al final o no aparece. No debe sonar a marketing: debe sonar a la solución del problema de quien lee.

**Las 4 pruebas de "premium":**

- **Específica:** la escena solo la vive esta buyer persona.
- **Útil:** sirve aunque nunca contrate.
- **Sobria:** sin promesas ni adjetivos de venta.
- **Con criterio:** defiende una postura de la voz y tono de marca.

Cada campo de una pieza se publica tal cual o alimenta una herramienta (Canva, un generador de imágenes). Ninguno es una instrucción para una persona.
