# CLAUDE.md · Sistema de marketing SOSTAC + RACE para pymes

## Qué es este proyecto

App web local (Next.js) donde una IA entrevista al dueño de una pyme, acompañado por su consultor, siguiendo SOSTAC (la ruta) con RACE como lente. Esa es la Fase 1. Luego, en la Fase 2, la app genera por capas y con aprobación humana buyer personas, embudo, calendario y piezas redactadas, que terminan en un Excel de 6 hojas.

Un solo usuario (el consultor), sin cuentas, solo en su computador.

Documentos de referencia. Léelos cuando la tarea lo pida; no copies su contenido aquí:

- `docs/producto.md`: qué es el producto, las metodologías (SOSTAC y RACE), las capas de la Fase 2 y el alcance del MVP.
- `docs/reglas-de-negocio.md`: reglas con id (RN-xx) y su estado (Decidida, Supuesto, Pendiente).
- `docs/rebanadas.md`: requerimientos técnicos (RT-xx), plan de construcción y estado de cada rebanada.
- `docs/arquitectura.md`: estructura de carpetas, contrato de cada capa, mapa del dominio y trampas conocidas. Léelo antes de crear archivos nuevos.
- `docs/v1/guiones/`: guion y catálogo de cada fase de la entrevista v1; son la fuente de los archivos de `src/config/`.
- `docs/v3/`: entrevista v3, en construcción. Contiene:
  - `reglas-entrevista.md`: reglas RE-xx;
  - `guiones/`: guion y catálogo de cada fase, fuente de los archivos v3 de `src/config/`;
  - `sectores.md`: tabla de sectores, tarjeta, recomendación de redes y criterios;
  - `pantalla.md`: boceto de cada estado de la pantalla;
  - `prompts/`: prompt de cada rebanada V3-x;
  - `ensayos/`: aprendizajes de las simulaciones y casos C-xx, que sirven de evals;
  - `fuentes/`: evidencia por sector, con sus fuentes.

**Si los documentos se contradicen:** manda `docs/reglas-de-negocio.md` en lo de negocio, salvo en la entrevista de los proyectos v3, donde mandan las RE-xx de `docs/v3/reglas-entrevista.md`. Este archivo manda en lo técnico. `docs/archivo/` es historial: no lo leas ni lo cites.

## Forma de trabajo (método Karpathy: pasos pequeños, el humano manda, verificar rápido)

1. Trabaja solo en la rebanada que el usuario indique. No construyas nada de rebanadas futuras, aunque parezca útil.
2. Empieza siempre con un plan que diga:
   - qué archivos crearás o tocarás;
   - qué dependencias nuevas usarás, con su versión exacta;
   - cómo se verifica.

   Espera la aprobación antes de escribir código.
3. Haz cambios pequeños y concretos. No hagas refactors, renombres ni "mejoras" que no estén en el plan aprobado.
4. No inventes reglas de negocio. Si una decisión no está en `docs/reglas-de-negocio.md` con estado Decidida o Supuesto, detente y pregunta. Si está como Pendiente, también pregunta.
5. Al terminar:
   - corre `npm run verificar` y muestra la salida;
   - explica al usuario cómo hacer la prueba de 30 segundos de la rebanada;
   - di qué quedó hecho y qué no.
6. No hagas commit ni push. El usuario los hace después de verificar.
7. Si algo falla dos veces con el mismo enfoque, detente y explica el problema. No sigas probando a ciegas: eso gasta tokens y ensucia el código.

## Stack

Versiones exactas en `package.json`, sin `^` ni `~`.

- Next.js 16 o superior (App Router), TypeScript en modo estricto, Tailwind y shadcn/ui.
- PostgreSQL en Docker, con Prisma.
- Vercel AI SDK (versión mayor 7) con `@ai-sdk/anthropic`. Zod para validar.
- ExcelJS (llega en la rebanada 6). Vitest para las pruebas.
- Node en su versión LTS vigente.

Esas librerías cambiaron entre versiones y tu memoria puede estar desactualizada. Antes de usar una de sus APIs, consulta en este orden:

1. Las skills instaladas: la del AI SDK, la de Prisma y la skill `claude-api`, que viene con Claude Code.
2. La documentación dentro de `node_modules` (por ejemplo, `node_modules/ai/docs/`).
3. El MCP `next-devtools`, para errores reales de Next.js y su documentación por versión.

Tu memoria va al final. No subas versiones mayores sin preguntar.

## Comandos

Se crean en las rebanadas 0a y 0b. Si alguno todavía no existe, no lo inventes.

| Comando | Para qué |
| --- | --- |
| `npm run dev` | App en http://127.0.0.1:3000, solo accesible desde este equipo |
| `npm run verificar` | Revisión de tipos, lint y pruebas. Debe quedar verde al cerrar cada rebanada |
| `npm run bd:subir` / `npm run bd:bajar` | Levanta o apaga PostgreSQL. Nunca borra el volumen |
| `npm run bd:migrar` | Crea y aplica una migración (`prisma migrate dev`) |
| `npm run respaldo` | `pg_dump` hacia `respaldos/`, con fecha en el nombre |
| `npm run probar:ia` | Prueba real y mínima de cada modelo. Cuesta centavos; pide permiso antes de correrla |
| `npm run evaluar:extraccion` | Evalúa el extractor con casos reales de ejemplo. Gasta; pide permiso |
| `npm run entrevista:consola` | Entrevista real en la terminal, sin pantalla. Gasta; pide permiso |

## Arquitectura: dónde vive cada cosa

```
src/dominio/    Reglas de negocio como funciones puras: sin IA, sin BD, sin Next.
src/servicios/  Casos de uso: combinan dominio, ia y bd (ej.: procesar una respuesta).
src/ia/         Única puerta a la IA: puerta, tareas, precios, prompts y esquemas Zod.
src/bd/         Cliente de Prisma y consultas.
src/config/     Variables de entorno validadas y catálogos de configuración.
app/            Rutas y UI. Capa delgada: llama a servicios y no contiene reglas.
prisma/         Esquema y migraciones.
docs/           Contexto, reglas y plan.
```

- Solo `src/ia/` importa paquetes `@ai-sdk/*`.
- Solo `src/bd/` importa el cliente de Prisma.
- `app/` no importa `src/bd/` ni `src/ia/`: pasa por `src/servicios/`.
- ESLint vigila estos tres límites.
- No uses clases, salvo los errores con tipo. Todo lo demás son funciones y objetos planos.
- `src/ia/` y `src/bd/` importan `server-only`.
- Toda decisión del negocio va en `src/dominio/`: cerrar una fase, el estado de una casilla, el peso de una etapa. Nunca va dentro de un prompt ni de un componente.
- Cada función de `src/dominio/` cita su regla en un comentario (`// RN-16`) y tiene pruebas.
- Para implementar una regla de negocio, usa la skill `regla-de-negocio`. Para crear o cambiar una llamada a la IA, usa la skill `tarea-de-ia`.

## Reglas de IA (Anthropic, modelos 5.5)

**La puerta única**

- Toda llamada pasa por `src/ia/puerta.ts`.
- Cada llamada declara una tarea de `src/ia/tareas.ts`. La tarea fija modelo, esfuerzo (`effort` en la API) y máximo de tokens. Cambiar de modelo es cambiar esa tabla, nada más.

**Lo que da error en la API**

- Nunca envíes `temperature`, `top_p` ni `top_k`: la API responde con error 400.
- Nunca uses prefill (terminar con un turno de asistente prellenado).
- Nunca fuerces `tool_choice` con `"any"` o `"tool"`: Sonnet 5.5 y Opus 5.5 lo rechazan.

**Salidas estructuradas y razonamiento**

- Para JSON usa las salidas estructuradas nativas (`output_config.format`) con esquemas Zod. Verifica en la documentación del AI SDK cómo se activan con Anthropic.
- El razonamiento es adaptativo y se controla con el esfuerzo. Como el máximo de tokens cubre razonamiento más texto, deja margen para que el JSON no llegue cortado.
- Lee las respuestas por tipo de bloque (`text`), nunca por posición: pueden llegar primero bloques de `thinking`.

**Costo y registro**

- Antes de cada llamada, estima el costo máximo y bloquéala si supera el tope del proyecto (`TOPE_USD_POR_PROYECTO`).
- Después de cada llamada, incluso si falla, guarda una fila en `LlamadaIa` con:
  - tokens de entrada, salida, escritura de caché y lectura de caché;
  - costo en micro-USD;
  - duración, estado y versión del prompt.
- Si `stop_reason` es `max_tokens`, el estado es `TRUNCADA` y el resultado no se guarda como válido. Si es `refusal`, el estado es `RECHAZO`.

**Prompts, pruebas y streaming**

- Los prompts de la app van en español neutro, en `src/ia/prompts/`, cada uno con id y versión. Lo estable va primero, para aprovechar el caché.
- Ninguna prueba automática llama a la API real: usa modelos simulados. Solo `npm run probar:ia` gasta.
- En streaming, el servidor guarda el resultado al terminar aunque el navegador se cierre. Al recargar, la UI reconstruye el estado desde la base de datos.

## Datos

- Migraciones solo con `prisma migrate dev` y nombre descriptivo. Nunca `db push`. Nunca edites una migración ya aplicada.
- Crea solo las tablas que la rebanada actual necesita.
- Ids tipo uuid. Todas las tablas tienen `creadoEn` y `actualizadoEn`.
- El dinero se guarda en micro-dólares enteros (1 USD = 1.000.000).
- Nunca borres el volumen de Docker ni resetees la base de datos sin permiso: contiene proyectos de clientes reales.

## Seguridad

- La app y la base de datos escuchan solo en 127.0.0.1:
  - `next dev -H 127.0.0.1`;
  - los puertos de compose se publican como `127.0.0.1:PUERTO:PUERTO`.
- La llave de Anthropic vive solo en `.env`, del lado del servidor. Nunca uses `NEXT_PUBLIC_` para secretos.
- No leas `.env`. Si necesitas saber qué variables existen, usa `.env.example`.
- No hay login, así que nada de esto debe exponerse a internet.

## Idioma y nombres

Todo lo que es nuestro va en español: carpetas, archivos, modelos, campos, funciones, variables, tareas de IA, scripts propios y rutas. También la interfaz, los prompts, los comentarios y las pruebas.

- **Sin tildes ni ñ en identificadores:** `Situacion`, `anio`, `disenio`. En los textos de la interfaz sí van las tildes.
- **Convenciones de escritura:**
  - modelos y tipos en PascalCase (`Proyecto`);
  - funciones y campos en camelCase (`creadoEn`);
  - valores de enum en MAYÚSCULAS (`SITUACION`);
  - tablas en snake_case plural, con `@@map` (`proyectos`).
- **Queda como lo imponen las herramientas:**
  - archivos y carpetas del framework: `app/`, `page.tsx`, `layout.tsx`, `route.ts`, `prisma/`, `package.json`;
  - scripts estándar: `dev`, `build`, `test`, `lint`;
  - la variable `ANTHROPIC_API_KEY`;
  - palabras reservadas y APIs de las librerías (`prisma.proyecto.findMany()` es normal).
- Las pruebas citan la regla que comprueban: `it('RN-16: cierra la fase cuando todos los temas están cubiertos')`.

Glosario obligatorio. Usa siempre estos nombres:

| Concepto | Nombre en el código |
| --- | --- |
| Proyecto | `Proyecto` |
| Fase de SOSTAC | `Fase`: `SITUACION`, `OBJETIVOS`, `ESTRATEGIA`, `TACTICA`, `ACCION`, `CONTROL` |
| Ronda de huecos | `Fase.REPASO` |
| Etapa de RACE | `EtapaRace`: `ALCANCE`, `INTERACCION`, `CONVERSION`, `FIDELIZACION` |
| Mensaje de la entrevista | `Mensaje` |
| Dato estructurado (insight) | `DatoEstructurado`, con estado `EstadoDato`: `RESPONDIDO`, `DESCONOCIDO`, `NO_APLICA`, `SUPUESTO` |
| Claves que pide una pregunta | `claves` (en `Mensaje`) |
| Fragmento literal que respalda un dato | `cita` |
| Trato con el dueño | `tratoEntrevista`: `USTED`, `TU` |
| Contrato de datos (catálogo de claves) | `CatalogoDatos` |
| Guion de una fase | `GuionFase` |
| Propósito del guion (fijo, vive en el código) | `propositoGuion` |
| Propósito refinado (por proyecto, en la BD) | `PropositoRefinado` |
| Casilla de la matriz de huecos | `CasillaMatriz`, con estado `EstadoCasilla`: `VACIA`, `A_MEDIAS`, `COMPLETA`, `NO_APLICA`, `SUPUESTO` |
| Etapa del embudo | `EtapaEmbudo` |
| Pilar | `Pilar` |
| Capa de la Fase 2 | `Entregable` |
| Fila del esqueleto del calendario | `FilaCalendario` |
| Tramo del calendario (las filas de una etapa) | `TramoCalendario` |
| Pieza redactada | `Pieza` |
| Chequeo de una pieza | `ChequeoPieza` |
| Consumo de IA | `LlamadaIa` |
| Tope de gasto | `tope` |
| Frase de la fase (v3) | `fraseFase` (en `GuionFase`) |
| Agenda de objetivos de una fase (v3) | `agenda` (en `GuionFase`) |
| Objetivo de la agenda (v3) | `ObjetivoAgenda` |
| Contrato de un objetivo (v3) | campos de `ObjetivoAgenda` |
| Movimiento del entrevistador (v3) | `Movimiento` |
| Línea con lo confirmado o deducido (v3) | `queda` |
| Línea con las palabras del dueño (v3) | `retoma` |
| Devolución de una fase (v3) | `PropositoRefinado` |
| Nota de trabajo (v3) | `notaTrabajo` |
| Punto de guardado (v3) | `puntoGuardado` |

Los nombres marcados (v3) son la propuesta de `docs/v3/reglas-entrevista.md` y siguen como Supuesto: si al construir una rebanada V3-x uno no encaja, se pregunta antes de cambiarlo.
