# Marketing Factory System

Aplicación web local para que un consultor arme, junto con el dueño de una pyme, un plan de marketing completo: desde la entrevista hasta las piezas redactadas, entregado en un Excel por módulos.

## Qué hace

**Fase 1 · Entrevista guiada.** La IA pregunta siguiendo SOSTAC (Situación, Objetivos, Estrategia, Táctica, Acción, Control) y usa RACE (Alcance, Interacción, Conversión, Fidelización) como lente dentro de cada fase. Cada pregunta trae 3 sugerencias y respuesta libre. Al cerrar una fase, la IA redacta un propósito refinado que el usuario confirma o edita.

**Fase 2 · Generación por capas.** Con los datos guardados (nunca con la conversación completa) se producen, en orden y con aprobación en cada paso:

1. Ficha del proyecto
2. Buyer personas
3. Embudo RACE con indicadores de Control
4. Esqueleto del calendario
5. Muestra (una pieza por canal y formato), piezas por mes, chequeo y reescritura

**Entrega.** Un Excel por módulos: Esencial (ficha, personas, embudo), más Calendario y Piezas como agregados opcionales.

Principios: pasos pequeños que se revisan en 30 segundos; el modelo fuerte decide y el barato produce el volumen, guiado por una muestra aprobada; nada se inventa, y cada pieza dice de qué dato viene.

## Estado

| Rebanada | Qué cubre | Estado |
| --- | --- | --- |
| 0a · 0b · 0c | Esqueleto y base de datos; puerta única de IA con control de costo; streaming | Hecha |
| 1a · 1b | Motor y pantalla de la entrevista de Situación | Hecha |
| 2 | Cierre de fase y propósito refinado | Hecha |
| 3 | Las otras 5 fases | Hecha |
| — | Matriz y ronda de huecos | Aplazada |
| 4 | Fase 2, capas 1 a 4 | Hecha |
| 5 | Muestras, lotes, chequeo y reescritura | Hecha |
| 6 | Excel por módulos | Hecha |
| 7 | Pulido visual | Hecha |
| 8 | Voz de marca | Por construir |
| 9 | Del dolor a la pieza | Por construir |
| 10 | Redactor por pieza y API de lotes | Por construir |
| 11 | Chequeo con estándar | Por construir |

Las rebanadas 8 a 11 mejoran la calidad del copy. La antigua rebanada 8 (app en Docker y restauración de copias) sale del plan.

## Tecnología

| Pieza | Versión |
| --- | --- |
| Node | 26.13.1 (`.nvmrc`) |
| Next.js · React | 16.4.6 · 19.3.1 |
| AI SDK · proveedor Anthropic | 7.0.181 · 4.0.108 |
| Prisma · PostgreSQL | 7.10.1 · 18.7 (Docker) |
| Zod · ExcelJS | 4.6.7 · 4.4.0 |
| UI | shadcn/ui, Radix, AI Elements, Streamdown |
| Pruebas | Vitest |

Modelos por tarea, en `src/ia/tareas.ts`: Haiku 5.5 extrae datos y redacta piezas; Sonnet 5.5 entrevista, genera las capas, la muestra, el chequeo y la reescritura. Cambiar el modelo de una tarea es cambiar una línea.

## Puesta en marcha

1. Copia `.env.example` como `.env` y completa la conexión de PostgreSQL y `ANTHROPIC_API_KEY`. `TOPE_USD_POR_PROYECTO` limita el gasto de IA por proyecto (5 USD por defecto).
2. `npm install`
3. `npm run bd:subir` levanta PostgreSQL en Docker, solo en 127.0.0.1.
4. `npm run bd:migrar` aplica las migraciones y genera el cliente.
5. `npm run probar:ia` hace una llamada mínima por modelo para validar la llave.
6. `npm run dev` abre la app en http://127.0.0.1:3000.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run verificar` | Tipos, lint y pruebas. Debe quedar verde antes de cada commit |
| `npm test` | Pruebas con Vitest, sin llamar a la API real |
| `npm run bd:subir` / `bd:bajar` | Levanta o detiene PostgreSQL; los datos sobreviven en el volumen |
| `npm run bd:migrar` | Migraciones de Prisma (nunca `db push`) |
| `npm run respaldo` | Copia de la base con fecha en `respaldos/` |
| `npm run probar:ia` | Prueba real de los 3 modelos |
| `npm run evaluar:extraccion` | Evalúa el extractor con los casos de `src/ia/evaluaciones/` |
| `npm run entrevista:consola` | Entrevista por consola, sin la interfaz |

## Estructura

| Carpeta | Qué contiene | Regla |
| --- | --- | --- |
| `app/` | Páginas, server actions y rutas de streaming | No importa `src/bd/` |
| `components/` | UI propia (`entrevista/`, `plan/`) y `ui/` de shadcn | — |
| `src/dominio/` | Reglas de negocio como funciones puras | Sin bd, ia, Next ni Prisma |
| `src/servicios/` | Orquesta dominio, bd e IA | — |
| `src/ia/` | Puerta única, tareas, precios, prompts versionados y esquemas Zod | Único lugar que importa `@ai-sdk/*` |
| `src/bd/` | Una consulta por entidad, con Prisma | — |
| `src/config/` | Entorno, catálogo de datos y guiones de fase | — |
| `src/excel/` | Convierte entregables aprobados en el archivo | No decide nada |

Cada llamada a la IA queda en la tabla `LlamadaIa` con sus 4 tipos de tokens, costo, duración y estado, y pasa antes por el tope de gasto.

## Documentación

| Archivo | Para qué |
| --- | --- |
| `CLAUDE.md` | Reglas de trabajo para Claude Code |
| `docs/producto.md` | Qué es el producto y su dominio (SOSTAC y RACE) |
| `docs/arquitectura.md` | Carpetas, capas y nombres |
| `docs/reglas-de-negocio.md` | Reglas RN con su estado |
| `docs/rebanadas.md` | Plan y estado de construcción |
| `docs/prompts/` | Prompt de cada rebanada para Plan Mode |
| `docs/v1/guiones/` | Guion de cada fase de la entrevista |
| `notas/mejoras.md` | Ideas pendientes, fuera del plan vigente |

## Forma de trabajo

El proyecto se construye por rebanadas verticales con Claude Code. Cada rebanada tiene su prompt en `docs/prompts/`, cierra sus reglas de negocio antes de empezar, se planea en Plan Mode y termina con `npm run verificar` en verde y una prueba con un proyecto real (Software Factory).
