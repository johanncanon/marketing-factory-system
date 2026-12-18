# Arquitectura

*Versión 1.1 · 23 de noviembre de 2026 · Rebanada 1 detallada*

Este documento le dice a Claude Code dónde va cada archivo, qué puede hacer cada capa y cómo se llaman las cosas del negocio. Fija nombres, carpetas y relaciones. Los campos exactos de cada tabla se definen en la rebanada que la crea.

## 1. Funciones y tipos, no clases

El proyecto no usa clases, salvo los errores con tipo (por ejemplo, `class ErrorTopeExcedido extends Error`). Todo lo demás son funciones y objetos planos. Hay cuatro razones:

| Razón | Por qué importa aquí |
| --- | --- |
| Next.js solo pasa objetos planos del servidor al navegador | Una instancia de clase pierde sus métodos al cruzar esa frontera |
| Prisma ya devuelve objetos planos | Envolverlos en clases es trabajo extra sin beneficio |
| Una función pura se prueba sin simulaciones | Recibe datos y devuelve datos: la prueba es de una línea |
| Los tipos salen de un solo lugar | Se define el esquema Zod y el tipo se obtiene con `z.infer`, sin escribirlo dos veces |

## 2. Árbol de archivos

Cada archivo indica la rebanada que lo crea. Claude Code crea solo los de la rebanada en curso.

```
app/
  layout.tsx, page.tsx                  0a  inicio: lista y creación de proyectos
  acciones/proyectos.ts                 0a  server actions: validan con Zod y llaman a servicios
  laboratorio/page.tsx                  0c  solo en desarrollo
  api/laboratorio/route.ts              0c  streaming del laboratorio
  proyectos/[id]/entrevista/page.tsx    1b  pantalla de la entrevista
  api/entrevista/route.ts               1b  streaming de cada turno
  proyectos/[id]/plan/page.tsx          4   capas de la Fase 2
  api/excel/[id]/route.ts               6   descarga del Excel
components/
  ui/                                   0c  generado por la CLI de shadcn/ui
  (componentes de AI Elements)          0c  Message, Suggestion y Prompt Input, en la carpeta que fije shadcn
  entrevista/, plan/                    1, 4  componentes propios
src/
  config/entorno.ts                     0a  variables de entorno validadas
  config/catalogo.ts                    1a  CatalogoDatos: claves, tipos, condiciones, casillas y capas
  config/guiones/situacion.ts           1a  GuionFase de Situación (fuente: docs/v1/guiones/situacion.md)
  config/guiones/<fase>.ts              3   GuionFase de las otras 5 fases
  dominio/tope.ts                       0b  puedeGastar
  dominio/tipos.ts                      1a  Fase, EtapaRace, EstadoDato, tipos de valor y esquemas Zod
  dominio/entrevista.ts                 1a  vigencia, condiciones, cobertura, cierre, citas y avisos
  dominio/matriz.ts                     3   estado de cada casilla
  dominio/embudo.ts                     4   fechas y pesos de las etapas
  dominio/calendario.ts                 4   reglas del esqueleto
  dominio/chequeo.ts                    5   chequeo estructural de piezas
  ia/puerta.ts, tareas.ts, precios.ts   0b  la puerta única
  ia/errores.ts                         0b  errores con tipo (tope, truncada, rechazo)
  ia/esquemas/<tarea>.ts                1a+ esquema Zod de cada salida
  ia/prompts/<tarea>.ts                 1a+ un prompt por tarea, con id y versión
  ia/evaluaciones/*.json                1a+ casos de evaluación de los prompts
  bd/cliente.ts                         0a  cliente único de Prisma
  bd/proyectos.ts                       0a
  bd/llamadas-ia.ts                     0b
  bd/mensajes.ts                        0c
  bd/<entidad>.ts                       1+  una consulta por archivo de entidad
  bd/tramos.ts                          9c  tramos del calendario (RN-66)
  api/plan/tramo/route.ts               9c  streaming de un tramo del calendario
  servicios/proyectos.ts                0a
  servicios/entrevista.ts               1a  iniciar, procesar respuesta, No sé, siguiente pregunta, reprocesar
  servicios/plan.ts                     4   generar, aprobar y corregir capas
  excel/                                6   convierte entregables aprobados en el archivo; no decide nada
prisma/schema.prisma, prisma/migrations/   0a
scripts/probar-ia.ts                    0b
scripts/evaluar-extraccion.ts           1a
scripts/entrevista-consola.ts           1a
```

Las pruebas van junto al archivo que prueban: `src/dominio/tope.ts` tiene al lado `src/dominio/tope.test.ts`. Así Claude Code siempre las encuentra.

## 3. Contrato de cada capa

| Capa | Puede importar | No puede importar | Devuelve | Ejemplo de firma |
| --- | --- | --- | --- | --- |
| `src/dominio/` | Zod y otros archivos de dominio | bd, ia, Next, Prisma. Tampoco lee la hora ni el entorno: los recibe por parámetro | Valores calculados | `debeCerrarFase(estado: EstadoFase, guion: GuionFase): boolean` |
| `src/bd/` | El cliente de Prisma y los tipos del dominio | ia, servicios, app | Objetos del dominio | `obtenerProyecto(id: string): Promise<Proyecto \| null>` |
| `src/ia/` | AI SDK, Zod y `src/bd/llamadas-ia.ts` (para registrar el consumo) | servicios, app | Resultados validados con Zod | `generarEstructurado({ tarea, proyectoId, sistema, mensajes, esquema })` |
| `src/servicios/` | dominio, bd, ia | app | Objetos del dominio | `procesarRespuesta(proyectoId: string, texto: string)` |
| `app/` | servicios, tipos del dominio, componentes | bd, ia | Pantallas y respuestas HTTP | `crearProyectoAccion(formData: FormData)` |

Regla práctica: si una línea decide algo del negocio, va en `src/dominio/`. Si guarda o lee, va en `src/bd/`. Si habla con Claude, va en `src/ia/`. Si coordina a las tres, va en `src/servicios/`.

## 4. Mapa del dominio

Este mapa fija las entidades y cómo se relacionan. Los campos se definen en cada rebanada.

```
Proyecto
 ├── Mensaje              (muchos; con fase, claves preguntadas y sugerencias)   0c / 1a
 │     └── DatoEstructurado (muchos; con estado, cita, mensaje origen e historial) 1a
 ├── PropositoRefinado    (uno por fase)                                 2
 ├── CasillaMatriz        (24: fase × etapa RACE)                        3
 ├── EtapaEmbudo          (4: una por etapa RACE)                        4
 ├── Entregable           (uno por capa de la Fase 2, con estado)        4
 ├── TramoCalendario      (uno por etapa; RN-66)                         9c
 │     └── FilaCalendario (en el JSON del tramo, con su índice fijo)      4 y 9c
 │     └── Pieza          (una por fila; propuesta RN-47)                5
 │           └── ChequeoPieza (uno o más)                                5
 └── LlamadaIa            (muchas; consumo y costo)                      0b
```

La configuración del negocio también vive en el código, como datos: `GuionFase` (uno por fase) y `CatalogoDatos` (uno solo). Sus esquemas Zod están en `src/dominio/` y una prueba los valida a todos. Así, un guion mal escrito hace fallar `npm run verificar` en tu computador, no la entrevista frente al cliente.

## 5. Recorrido de una petición

Ejemplo: un turno de la entrevista, en la rebanada 1a, según RN-15.

1. **`app/`:** la pantalla envía la respuesta del dueño a `api/entrevista`.
2. **`servicios/entrevista.ts` › `procesarRespuesta`:**
   1. `bd`: guarda el mensaje del usuario.
   2. `ia` (tarea `entrevista.extraer`): obtiene pares clave-valor, cada uno con su cita.
   3. `dominio`: descarta las citas inválidas y calcula las claves permitidas y si la fase cierra.
   4. `bd`: guarda los datos estructurados.
   5. Si la fase cierra, termina aquí, sin llamar a Sonnet.
   6. `ia` (tarea `entrevista.siguientePregunta`): transmite la pregunta y sus sugerencias, eligiendo solo entre las claves permitidas.
   7. `bd`: al terminar, guarda el mensaje del asistente con sus avisos, aunque el navegador se haya cerrado.
3. **`app/`:** muestra la pregunta mientras llega y las sugerencias al completarse.

## 6. Trampas conocidas de Next.js con Prisma

| Trampa | Regla que la evita |
| --- | --- |
| En desarrollo, la recarga en caliente crea muchas conexiones a la base de datos | Hay un solo cliente de Prisma, en `src/bd/cliente.ts`, guardado en `globalThis` |
| Código de base de datos que termina en el navegador | `src/bd/` y `src/ia/` importan `server-only` |
| Clases o valores especiales que no cruzan al navegador | Solo cruzan objetos planos. Por eso el dinero se guarda en enteros y no en Decimal |
| Prisma dentro del middleware, que puede correr en otro entorno | No se usa Prisma en el middleware |
| Las server actions se pueden llamar desde fuera de la pantalla | Toda acción valida su entrada con Zod antes de llamar a servicios |
| La pantalla muestra datos viejos después de crear o editar | La acción revalida la ruta afectada |
| Migraciones editadas a mano que rompen la base de datos | Solo `prisma migrate dev`, y nunca se edita una migración ya aplicada |

Los detalles cambian según la versión. Ante la duda, consulta la skill de Prisma y el MCP `next-devtools` antes de escribir.
