# Plan de construcción por rebanadas

*Versión 1.8 · 27 de diciembre de 2026 · Entrevista v3: V3-0 de diseño hecha y rebanadas V3-1 a V3-10. La rebanada 10 queda en pausa*

**Principio:** primero los cimientos técnicos (rebanadas 0a, 0b y 0c), sin lógica de negocio. Después, una rebanada de negocio a la vez. Antes de cada rebanada de negocio se cierran sus reglas en `docs/reglas-de-negocio.md`.

## 1. Requerimientos técnicos base (RT)

| Id | Requerimiento | Rebanada | Cómo se verifica |
| --- | --- | --- | --- |
| RT-01 | Versiones exactas y estables: Node LTS, Next.js 16 o superior, Prisma ORM (no Prisma Next), AI SDK 7 y la imagen de PostgreSQL | 0a | `package.json` sin `^` ni `~`; la imagen de Postgres usa una etiqueta fija |
| RT-02 | TypeScript estricto. `npm run verificar` corre la revisión de tipos, el lint y las pruebas | 0a | `npm run verificar` queda verde |
| RT-03 | Estructura por capas (`dominio`, `servicios`, `ia`, `bd`, `config`, `app`) según `docs/arquitectura.md`, con límites vigilados por ESLint | 0a | Importar `@ai-sdk/*` fuera de `src/ia/`, o `src/bd/` desde `app/`, hace fallar el lint |
| RT-04 | Variables de entorno validadas con Zod al arrancar; `.env.example` documentado | 0a | Si falta una variable, la app no arranca y dice cuál falta |
| RT-05 | PostgreSQL en Docker, con volumen nombrado, healthcheck y puerto solo en 127.0.0.1 | 0a | Los datos sobreviven a `bd:bajar` seguido de `bd:subir` |
| RT-06 | La app en desarrollo escucha solo en 127.0.0.1 | 0a | Desde el celular, en la misma wifi, la app no carga |
| RT-07 | Migraciones versionadas con Prisma, nunca `db push` | 0a | Existe la carpeta `prisma/migrations/` |
| RT-08 | Copia de seguridad con un comando | 0a | `npm run respaldo` crea un archivo con fecha en `respaldos/` |
| RT-09 | Pruebas con Vitest. Las reglas se prueban como funciones puras y ninguna prueba llama a la API real | 0a | `npm test` corre sin llave de API |
| RT-10 | Puerta única de IA con configuración por tarea (modelo, esfuerzo y máximo de tokens) | 0b | Cambiar el modelo de una tarea es cambiar una línea |
| RT-11 | Cada llamada queda registrada en `LlamadaIa` | 0b | Cada llamada deja una fila con 4 tipos de tokens, costo, duración y estado |
| RT-12 | Tope de gasto por proyecto, revisado antes de cada llamada | 0b | Con un tope mínimo, la llamada se bloquea sin gastar |
| RT-13 | Salidas estructuradas nativas validadas con Zod; manejo de respuestas truncadas y rechazos | 0b | La prueba de IA usa el modo estructurado en los 3 modelos |
| RT-14 | Prueba real por modelo | 0b | `npm run probar:ia` da OK en todos los modelos |
| RT-15 | Streaming de objetos parciales a la UI, guardado al terminar aunque se cierre la pestaña, y reconstrucción desde la base de datos | 0c | Prueba de la rebanada 0c |
| RT-16 | Medición del tiempo hasta el primer texto, para calibrar el esfuerzo | 0c | El laboratorio muestra el tiempo en milisegundos |
| RT-17 | Permisos de Claude Code: no lee `.env`, pide permiso para instalar, gastar y hacer commit, y no borra el volumen | Preparación | `/permissions` muestra las reglas de `.claude/settings.json` |
| RT-18 | Herramientas del agente instaladas según la versión de cada librería y guardadas en el repositorio | 0a a 0c | `/mcp` muestra `next-devtools`; `.claude/skills/` contiene las skills; `/context` muestra cuánto ocupan |

## 2. Preparación (una sola vez, la haces tú)

1. **Crea el repositorio.** Crea la carpeta del proyecto, ejecuta `git init` y conéctala a un repositorio privado de GitHub.
2. **Copia los archivos de este paquete:**
   - `CLAUDE.md`
   - `.claude/settings.json`
   - las dos skills del proyecto, en `.claude/skills/`
   - `docs/producto.md`
   - `docs/arquitectura.md`
   - `docs/reglas-de-negocio.md`
   - `docs/rebanadas.md`
   - `docs/archivo/contexto-v1.md`
3. **No hace falta copiar nada más.** El documento original ya viene en `docs/archivo/` como historial. Claude Code tiene bloqueada su lectura; lo vigente está destilado en `docs/producto.md`.
4. **Prepara la llave de API.** En la consola de Anthropic, crea una llave con límite de gasto mensual. La necesitarás desde la rebanada 0b: la pegas tú en `.env`, porque Claude Code no puede leer ese archivo.
5. **Abre Claude Code en la carpeta y comprueba dos cosas:**
   - `/context` muestra el CLAUDE.md entre los archivos de memoria;
   - `/permissions` muestra las reglas del paquete.

   No ejecutes `/init`: el CLAUDE.md ya está escrito a mano.

## 3. Herramientas del agente: cuándo entra cada una

Regla de Karpathy aplicada a las herramientas: cada una entra cuando resuelve un problema concreto de la rebanada en curso, no antes. Después de instalar una, revisa con `/context` cuánto ocupa.

| Herramienta | Qué resuelve | Cuándo | Quién y cómo |
| --- | --- | --- | --- |
| Skill oficial de Prisma | Comandos y API de Prisma correctos para la versión instalada | 0a, justo después de instalar Prisma | Claude Code, con tu permiso. Usa el método de la versión instalada: en Prisma 8 viene dentro del paquete; en Prisma 7 se instala con `npx skills add prisma/skills` |
| MCP `next-devtools` | Errores reales de la app, rutas, registros y documentación de Next.js por versión, en lugar de suposiciones | Al terminar 0a (necesita Next.js 16 o superior) | Tú: `claude mcp add next-devtools npx next-devtools-mcp@latest` |
| Skill oficial del AI SDK | Uso correcto del AI SDK 7 | Antes de 0b | Tú o Claude Code: `npx skills add vercel/ai` |
| Skill `claude-api` | Parámetros correctos de la API de Anthropic: esfuerzo, salidas estructuradas, caché | 0b | Viene con Claude Code; se invoca con `/claude-api` |
| shadcn/ui y su sección AI Elements | Componentes de chat ya hechos: Message, Suggestion, Prompt Input | 0c | Claude Code, con tu permiso, usando la CLI de shadcn |
| Skills del proyecto (`regla-de-negocio`, `tarea-de-ia`) | Procedimiento fijo para separar la lógica de negocio y crear llamadas a la IA | Desde la rebanada 1 | Ya vienen en el paquete |
| Plugin `frontend-design` | Calidad visual. No afecta la corrección del código | Rebanada 7 (pulido visual), antes del primer cliente | Tú: `/plugin install frontend-design@claude-plugins-official` |

Las carpetas `.claude/skills/` y `.claude/settings.json` se guardan en git. Así la versión de cada skill queda fijada junto con el código.

## 4. Ciclo de cada rebanada

1. **Diseño (en el chat de diseño, no en Claude Code):**
   - se cierran las reglas Pendiente de la rebanada;
   - se actualiza `docs/reglas-de-negocio.md`;
   - se escribe el prompt.

   Las rebanadas 0a, 0b y 0c ya tienen su prompt listo, más abajo.
2. **Plan:**
   - en Claude Code, ejecuta `/clear`;
   - entra en Plan Mode (Shift+Tab) y pega el prompt;
   - lee el plan y revisa tres cosas: que toque solo lo que entra, qué dependencias nuevas trae y cómo se verifica;
   - corrige lo que haga falta y aprueba.
3. **Construcción:** Claude Code construye y muestra `npm run verificar` en verde.
4. **Verificación:** haces la prueba de 30 segundos.
5. **Cierre:** si pasa, haces `git commit` y marcas la rebanada como hecha en la tabla de la sección 5. Si no pasa, el cambio se deshace con git.

## 5. Estado de las rebanadas

| # | Rebanada | Reglas que se cierran antes | Estado |
| --- | --- | --- | --- |
| 0a | Esqueleto, base de datos y verificación | Ninguna (es técnica) | Hecha |
| 0b | Puerta única de IA y control de costo | RN-70 a RN-73 (supuestos técnicos) | Hecha |
| 0c | Tubería de streaming (laboratorio) | Ninguna | Hecha |
| 1a | Motor de la entrevista de Situación. Prompt en `docs/prompts/rebanada-1a.md` | Cerradas: RN-04, 12, 14, 15, 16, 20, 22, 23, 74, más `docs/v1/guiones/situacion.md` | Hecha |
| 1b | Pantalla de la entrevista de Situación. Prompt en `docs/prompts/rebanada-1b.md` | Cerradas: RN-05, 06, 13, 24 | Hecha |
| 2 | Cierre de fase y propósito refinado (se construyó junto con la 3) | RN-16 a RN-19 | Hecha |
| 3 | Las otras 5 fases | RN-12, RN-21, RN-22 y RN-25, más el guion y el catálogo de las otras 5 fases | Hecha |
| — | Matriz y ronda de huecos | RN-30 a RN-35 | Aplazada |
| 4 | Fase 2, capas 1 a 4, e indicadores de Control | Cerradas: RN-42 a RN-48 y RN-57 | Hecha |
| 5 | Muestras, lotes, chequeo y reescritura. Prompt en `docs/prompts/rebanada-5.md` | Cerradas: RN-49 a RN-53 y RN-55 | Hecha |
| 6 | Excel por módulos. Prompt en `docs/prompts/rebanada-6.md` | Cerradas: RN-60 a RN-62 | Hecha |
| 7 | Pulido visual con `frontend-design`, `shadcn` y `web-design-guidelines`. Prompt en `docs/prompts/rebanada-7.md` | Cerradas: RN-06 (sin cambios) | Hecha |
| 8 | Voz de marca. Prompt en `docs/prompts/rebanada-8.md` | Cerradas: RN-49, RN-55, RN-57 y RN-58 | Hecha |
| 9a | Del dolor a la pieza (I): entrevista, ficha, buyer personas y embudo. Prompt en `docs/prompts/rebanada-9.md` | Cerradas: RN-16 (17 turnos), RN-42, RN-45, RN-57 y RN-64 (nueva: de 4 a 8 dolores en la ficha, como hipótesis coherentes), más `docs/v1/guiones/situacion.md` versión 3 | Hecha |
| 9b | Del dolor a la pieza (II): calendario, formatos y Excel. Prompt en `docs/prompts/rebanada-9.md` | Cerradas: RN-47, RN-51, RN-61, RN-63 (avisos en la muestra) y RN-65 (nueva: cobertura de dolores, tope del 15 % de las filas) | Hecha |
| 9c | Calendario por tramos: un tramo por etapa, generado y aprobado por separado. El código reparte la grilla y la IA llena las filas | Cerradas: RN-41, RN-43, RN-47, RN-49, RN-56 (reemplazada), RN-62, RN-65 y RN-66 (nueva) | Hecha |
| A | Calendario nuevo: una fila por publicación, con datos cortos, intención (Content Marketing Matrix) y fórmula de copy. Escena y objetivo quedan como brief interno, solo en la app. Prompt en `docs/prompts/rebanada-A-Calendario.md` | Cerradas: RN-47, RN-61, RN-62 (fechas del día y hoja "Guía del calendario"), RN-64 (punto 4), RN-65 y RN-67 (nueva: tabla de intención y fórmulas) | Hecha |
| B | Piezas nuevas: el redactor escribe con fórmula, voz y tono de marca, y cada campo queda listo para copiar y pegar, igual en la app y en el Excel. Prompt en `docs/prompts/rebanada-B-piezas.md` | Cerradas: RN-50, RN-51, RN-55 y RN-61 | Hecha |
| 10 | Redactor por pieza y API de lotes. Prompt en `docs/prompts/rebanada-10.md` | Por cerrar: RN-50, RN-70 y la frase "más capaz que el modelo que redacta" de RN-52 | En pausa (la entrevista v3 va primero) |
| 11 | Chequeo con estándar. Prompt en `docs/prompts/rebanada-11.md` | Por cerrar: RN-52, RN-53 y RN-63 (decidida: extensión por formato) | Por construir |

**Rebanadas 8 a 11 (calidad del copy).** El Excel de Software Factory (36 piezas, commit `74ed428`) no se podía publicar ni usar para generar imágenes. Las rebanadas atacan las causas en este orden, que no se cambia: 8 → 9 → A (calendario) → B (piezas) → 10 → 11. La 9 depende de la 8; A depende de la 9c; B depende de A; la 10 y la 11 dependen de la 8, la 9, A y B. La 9 ahora incluye también la fuente de los dolores: se preguntan en la entrevista y pasan por la ficha, las buyer personas y el embudo hasta el calendario. La antigua rebanada 8 (app en Docker, restauración de copias y prueba completa) sale del plan; sus notas pasaron a `notas/mejoras.md` (nota 12).

### Entrevista v3

Es la entrevista que sale de las simulaciones: una agenda de objetivos por fase, movimientos del entrevistador, una devolución que el dueño confirma, la ayuda que va al consultor y una tabla de redes por sector. Convive con la v1 hasta retirarla en la V3-10.

La v2 se diseñó y no se construyó. La reemplaza la v3, escrita desde cero; la v2 queda en el historial de git (commit f78767a).

- **Documentos:** `docs/v3/`.
- **Reglas:** RE-xx, en `docs/v3/reglas-entrevista.md`. RE-51, RE-65 y RE-70 valen para todas las rebanadas.
- **Orden:** una rebanada a la vez, de la V3-1 a la V3-10. Cada una requiere la anterior cerrada.

| # | Rebanada | Reglas | Depende de | Estado |
| --- | --- | --- | --- | --- |
| V3-0 | Diseño sin código: reglas, guiones, sectores, pantalla y prompts de las rebanadas | RE-01 a RE-73 | — | Hecha |
| V3-1 | Versión en `Proyecto`, selector y etiqueta, resolver único, catálogo y agenda v3 en `src/config/`, proyecto de prueba con tope bajo y punto de guardado. Prompt en `docs/v3/prompts/rebanada-V3-1.md` | RE-01 a RE-04, RE-05 (bloqueo), RE-07 (agenda), RE-66, RE-67 | V3-0 | Por construir |
| V3-2 | Preguntas de botón, selector de sector, dictado del sistema operativo y sin «No sé». Prompt en `docs/v3/prompts/rebanada-V3-2.md` | RE-25, RE-46, RE-64, RE-73 (botón) | V3-1 | Por construir |
| V3-3 | El motor: agenda, movimientos, «Queda» con chips, turno con Opus y esquema fijo, extractor en paralelo, nota de trabajo y fechas de Colombia. Empieza probando el prompt con agentes. Prompt en `docs/v3/prompts/rebanada-V3-3.md` | RE-07 a RE-30 (las de la V3-3), RE-37, RE-47, RE-48 a RE-50, RE-53, RE-54, RE-56, RE-59 a RE-63, RE-68, RE-69, RE-73 (chip) | V3-2 | Por construir |
| V3-4 | Devolución en 4 partes, cierre por confirmación y tareas previas. Al cerrar, el selector trae marcada la v3. Prompt en `docs/v3/prompts/rebanada-V3-4.md` | RE-01 (selector), RE-06, RE-09, RE-31 a RE-42, RE-57, RE-58, RE-68 | V3-3 | Por construir |
| V3-5 | Panel de ayuda y botón «Ayúdame». Prompt en `docs/v3/prompts/rebanada-V3-5.md` | RE-24 (ayuda), RE-43 a RE-45, RE-47 (ayuda) | V3-4 | Por construir |
| V3-6 | Tabla de sectores, suposición del sector, tarjeta y recomendación de redes. Prompt en `docs/v3/prompts/rebanada-V3-6.md` | RE-52, RE-55, RE-73 (sin tarjeta) | V3-5 | Por construir |
| V3-7 | Ficha v3, que lee los datos nuevos. Prompt en `docs/v3/prompts/rebanada-V3-7.md` | RE-05 (ficha v3), más las propuestas P7-1 a P7-5 de la Fase 2, por decidir | V3-6 | Por construir |
| V3-8 | Calendario y piezas con los datos de la v3. Prompt en `docs/v3/prompts/rebanada-V3-8.md` | RE-56 (Control en el plan), más las propuestas P8-0 a P8-7 de la Fase 2, por decidir | V3-7 | Por construir |
| V3-9 | Pulido visual de la entrevista v3. Prompt en `docs/v3/prompts/rebanada-V3-9.md` | RE-70 | V3-8 | Por construir |
| V3-10 | Retiro de la v1 (su catálogo se conserva). Prompt en `docs/v3/prompts/rebanada-V3-10.md` | RE-71, RE-72 | V3-9 | Por construir |
| — | Registrar quién habló en cada turno (dueño, consultor o IA) | RE-47 | — | Futura, fuera de la v3 |

**Pendiente, sin rebanada:** preguntar en la entrevista por la experiencia real del dueño y sumarla a `clavesPaqueteRedactor`. Sin hechos propios, el texto no puede sonar genuino (nota 11 de `notas/mejoras.md`).

## 6. Prompts de los cimientos

Desde la rebanada 1, cada prompt vive en su propio archivo dentro de `docs/prompts/`.

### Rebanada 0a · Esqueleto, base de datos y verificación

```
Rebanada 0a. Lee CLAUDE.md (en especial "Idioma y nombres"),
docs/arquitectura.md y la sección 1 de docs/rebanadas.md (RT-01 a RT-09).

OBJETIVO
Dejar el proyecto corriendo en local, con base de datos persistente y
verificación automática, sin ninguna lógica de negocio.

ENTRA
1. Next.js 16 o superior (App Router) + TypeScript estricto + Tailwind,
   versiones estables actuales fijadas exactas. Si create-next-app no acepta la carpeta porque ya
   tiene archivos, créalo en una carpeta temporal y mueve el resultado sin
   tocar CLAUDE.md, .claude/ ni docs/.
2. Script dev con -H 127.0.0.1.
3. docker-compose.yml solo con PostgreSQL:
   - imagen con etiqueta fija;
   - volumen nombrado;
   - healthcheck;
   - puerto 127.0.0.1:5432:5432.
   Credenciales tomadas de variables de entorno.
4. Prisma ORM, versión estable actual (no Prisma Next). Justo después de
   instalarlo, instala su skill oficial con el método de esa versión (pide
   permiso). Un único modelo: Proyecto (id uuid, nombre, creadoEn,
   actualizadoEn), mapeado a la tabla "proyectos". Cliente único en
   src/bd/cliente.ts (ver la sección 6 de docs/arquitectura.md). Primera
   migración con nombre descriptivo.
5. src/config/entorno.ts: validación con Zod de las variables. .env.example
   con todas las variables y un comentario por cada una. .env y respaldos/ en
   .gitignore.
6. Estructura de carpetas de CLAUDE.md: src/dominio, src/servicios, src/ia,
   src/bd, src/config. Crea solo las que se usan en esta rebanada.
7. ESLint con no-restricted-imports:
   - @ai-sdk/* solo dentro de src/ia;
   - el cliente de Prisma solo dentro de src/bd;
   - app/ no importa src/bd ni src/ia.
8. Vitest con al menos una prueba real (por ejemplo, que entorno.ts rechaza
   una configuración incompleta).
9. Scripts: dev, build, tipos, lint, test, verificar (tipos + lint + test),
   bd:subir, bd:bajar (sin -v), bd:migrar y respaldo (pg_dump vía docker
   compose exec hacia respaldos/, con fecha en el nombre).
10. Una página mínima que lista proyectos y permite crear uno (server action
    que pasa por src/servicios y src/bd).

NO ENTRA
IA, chat, fases, cualquier tabla distinta de Proyecto, Docker para la app,
autenticación, diseño visual elaborado.

CÓMO LO COMPRUEBO (30 segundos)
- npm run bd:subir, npm run bd:migrar, npm run dev. Creo un proyecto, recargo
  y sigue ahí.
- npm run bd:bajar, npm run bd:subir. El proyecto sigue ahí.
- npm run verificar queda verde. npm run respaldo crea un archivo en
  respaldos/.
- Desde el celular, en la misma wifi, http://<ip-de-mi-pc>:3000 NO carga.

REGLAS
Sigue CLAUDE.md. Presenta primero el plan con las versiones exactas que vas a
fijar y espera mi aprobación.
```

### Rebanada 0b · Puerta única de IA y control de costo

Antes de empezar, pega tu llave en `.env` (`ANTHROPIC_API_KEY`) y fija `TOPE_USD_POR_PROYECTO=5`.

```
Rebanada 0b. Lee CLAUDE.md, RT-10 a RT-14 en docs/rebanadas.md y RN-70 a
RN-73 en docs/reglas-de-negocio.md.

OBJETIVO
Que toda llamada a la IA pase por una sola puerta que use la configuración por
tarea, registre el costo y frene al llegar al tope.

ANTES DEL PLAN
Consulta la skill del AI SDK, node_modules/ai/docs/ y la skill claude-api. En el plan dime qué funciones y opciones vas a usar
para cada una de estas cinco cosas:
(a) salida estructurada nativa con Zod, sin forzar tool_choice;
(b) esfuerzo (effort);
(c) streaming de texto y de objetos parciales;
(d) lectura del consumo (usage), con tokens de caché;
(e) marcar el prefijo estable para el caché.

ENTRA
1. Instalar el AI SDK (mayor 7) y @ai-sdk/anthropic, con versiones exactas.
2. src/ia/tareas.ts con estas tareas iniciales (el esfuerzo se escribe con
   los valores de la API: low, medium, high):

   tarea                        modelo              esfuerzo  maxTokens
   entrevista.extraer           claude-haiku-5-5    low        2000
   entrevista.siguientePregunta claude-sonnet-5-5   low        2000
   fase.propositoRefinado       claude-sonnet-5-5   medium     4000
   plan.ficha                   claude-sonnet-5-5   high       8000
   plan.personas                claude-sonnet-5-5   high       8000
   plan.embudo                  claude-sonnet-5-5   high       8000
   plan.esqueleto               claude-sonnet-5-5   high      16000
   plan.muestras                claude-sonnet-5-5   high       8000
   plan.piezas                  claude-haiku-5-5    medium     8000
   plan.chequeo                 claude-haiku-5-5    low        2000
   plan.reescritura             claude-sonnet-5-5   medium     4000

   Son valores iniciales: se ajustarán con los datos de LlamadaIa.
3. src/ia/precios.ts con precios por millón de tokens:
   - Sonnet 5.5: 2 de entrada, 10 de salida, 2.50 de escritura de caché
     (5 min), 0.10 de lectura de caché.
   - Haiku 5.5: 0.10 de entrada, 0.50 de salida, 0.125 de escritura de caché
     (5 min), 0.01 de lectura de caché.
   - Opus 5.5: 4 de entrada, 20 de salida; verifica sus precios de caché.
   Verifica todos los valores en https://platform.claude.com/docs/en/about-claude/pricing
   y deja la URL y la fecha de verificación en un comentario.
   Función pura estimarCostoMicroUsd con pruebas.
4. Modelo LlamadaIa en Prisma, mapeado a la tabla "llamadas_ia":
   - id, proyectoId (opcional), tarea, modelo, esfuerzo, versionPrompt;
   - tokensEntrada, tokensSalida, tokensEscrituraCache, tokensLecturaCache;
   - costoMicroUsd (entero), duracionMs;
   - estado: OK, ERROR, RECHAZO, TRUNCADA, ABORTADA, BLOQUEADA_TOPE;
   - mensajeError, creadoEn, actualizadoEn.
   Migración con nombre descriptivo.
5. src/dominio/tope.ts: función pura puedeGastar(gastado, estimado, tope) con
   pruebas que citen RN-71.
6. src/ia/puerta.ts con tres funciones: generarEstructurado,
   transmitirEstructurado y transmitirTexto. Cada una hace, en orden:
   - revisa el tope (el gasto del proyecto es la suma de costoMicroUsd);
   - llama a la API;
   - registra la fila en LlamadaIa también si hay error, rechazo o corte;
   - convierte max_tokens y refusal en errores con tipo (en
     src/ia/errores.ts).
   Respeta todas las reglas de IA de CLAUDE.md.
7. Pruebas de la puerta con modelo simulado, sin red.
8. Script npm run probar:ia:
   - usa un proyecto llamado "Prueba de IA";
   - por cada modelo (Haiku, Sonnet y Opus) hace una llamada de texto en
     streaming y una estructurada con un esquema Zod mínimo;
   - imprime OK o FALLA, los tokens y el costo, y el total al final.

NO ENTRA
Prompts de negocio, UI de chat, guion, caché real (solo la opción lista en la
puerta).

CÓMO LO COMPRUEBO (30 segundos)
- npm run probar:ia: 6 de 6 OK y un costo total impreso de menos de
  0,05 USD. Las 6 filas aparecen en LlamadaIa.
- Con TOPE_USD_POR_PROYECTO=0.000001, la prueba se bloquea antes de llamar a
  la API: estado BLOQUEADA_TOPE, costo 0.
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. Pide permiso antes de correr probar:ia.
```

### Rebanada 0c · Tubería de streaming (laboratorio)

```
Rebanada 0c. Lee CLAUDE.md y RT-15 y RT-16 en docs/rebanadas.md.

OBJETIVO
Comprobar, sin lógica de negocio, que un objeto estructurado se ve en vivo en
pantalla, se guarda al terminar (aunque se cierre la pestaña) y se recupera al
recargar.

ENTRA
1. Modelo Mensaje mínimo, mapeado a la tabla "mensajes":
   - id, proyectoId, rol (USUARIO o ASISTENTE);
   - contenido (JSON), estado (GENERANDO, LISTO, ERROR);
   - llamadaIaId (opcional), creadoEn, actualizadoEn.
   Sin fase todavía: se agrega en la rebanada 1 con su migración.
2. Una ruta de servidor que use transmitirEstructurado de la puerta (tarea
   nueva lab.ejemplo, Sonnet, esfuerzo configurable) con el esquema
   { pregunta: string, sugerencias: string[3] }.
   El tema es fijo: "una pregunta de ejemplo para el dueño de una cafetería".
   - Al empezar, crea el Mensaje con estado GENERANDO.
   - Al terminar, guarda el contenido final con estado LISTO, aunque el
     cliente se haya desconectado. Verifica en la documentación del AI SDK
     cómo garantizar que el stream se consuma completo en el servidor.
3. Inicializa shadcn/ui y agrega solo los componentes que use esta página:
   Message y Suggestion, de su sección AI Elements, y Button. Pide permiso
   antes de instalar. Aquí las sugerencias solo se muestran; todavía no hacen
   nada al pulsarlas.
4. Página /laboratorio, visible solo en desarrollo (en producción responde
   404):
   - selector de esfuerzo (low, medium, high) y botón "Generar";
   - la pregunta aparece mientras se genera y las sugerencias aparecen al
     completarse;
   - se muestra el tiempo hasta el primer texto, en milisegundos, y el costo
     de la llamada;
   - al cargar la página, muestra los últimos mensajes guardados desde la
     base de datos.

NO ENTRA
Guion, fases, sugerencias con lógica, extracción de datos estructurados,
estilos elaborados.

CÓMO LO COMPRUEBO (30 segundos)
- Pulso "Generar": la pregunta crece en vivo y luego salen las 3
  sugerencias. Recargo y todo sigue ahí, leído de la base de datos.
- Pulso "Generar" y cierro la pestaña a mitad de la respuesta. Al volver, el
  mensaje está completo con estado LISTO y su fila está en LlamadaIa.
- Comparo el tiempo hasta el primer texto con esfuerzo low y high. Con eso
  decidimos el esfuerzo del entrevistador.
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md.
```

## 7. Qué demuestra cada cimiento

| Rebanada | Riesgo que elimina antes de escribir lógica de negocio |
| --- | --- |
| 0a | Proyecto mal armado, datos que se pierden, app expuesta en la wifi, verificación manual |
| 0b | Llamadas incompatibles con los modelos 5.5, gasto sin control, costos mal calculados |
| 0c | Streaming que se corta, mensajes perdidos al cerrar la pestaña, latencia del razonamiento |
