# Rebanada V2-1 · Versión de la entrevista y punto único

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo con la Fase 0 aprobada (los documentos de `docs/v2/`). Si después de aprobarla cambiaste algo de los guiones o de las reglas, ajusta antes este prompt.

```
Rebanada V2-1. Lee CLAUDE.md, docs/arquitectura.md y, en
docs/v2/reglas-entrevista.md, RE-01 a RE-05, RE-10 a RE-12, RE-31,
RE-50 a RE-52 y RE-60. Lee las secciones 1 y 4 de cada archivo de
docs/v2/guiones/ y la sección 2 de docs/v2/sectores.md (solo los ids).
En docs/reglas-de-negocio.md, RN-05 y RN-22.
Revisa prisma/schema.prisma (Proyecto); src/config/catalogo.ts,
catalogo.test.ts y guiones/; src/dominio/tipos.ts;
src/servicios/entrevista.ts, proposito.ts, plan.ts (llamadaFicha,
faltantes y datosMarcaDe) y proyectos.ts; app/page.tsx;
app/acciones/proyectos.ts; components/entrevista/panel-consultor.tsx;
scripts/evaluar-extraccion.ts y entrevista-consola.ts.

OBJETIVO
Que un proyecto se pueda crear como v1 o v2, y que todo el código tome
los guiones y el catálogo de un solo lugar según la versión del
proyecto, sin que la v1 cambie en nada.
En esta rebanada la v2 corre con el motor, los prompts y el botón
"No sé" de la v1: solo cambian sus preguntas fijas, sus temas, su
catálogo y sus topes.

ENTRA
1. Migración con nombre descriptivo: enum VersionEntrevista (V1, V2) y
   campo versionEntrevista en Proyecto, con V1 por defecto. Los
   proyectos que ya existen quedan como V1 (RE-02).
2. Formulario de crear proyecto: selector de versión junto al trato,
   con v1 por defecto. Etiqueta "v1" o "v2" en la lista de proyectos y
   en la pantalla de la entrevista. La versión no se puede cambiar
   después.
3. Catálogo v2 en src/config/, transcrito de la sección 4 de cada
   guion v2. Las opciones de situacion.sector son los ids de
   docs/v2/sectores.md más OTRO.
4. Guiones v2 en src/config/, con el GuionFase que existe hoy:
   - propositoGuion, maxTurnos y maxRepreguntas de la sección 1
     (RE-50);
   - primeraPregunta: el texto de la pregunta fija de la fase, con las
     etiquetas de sus botones como las 3 sugerencias (los botones de
     verdad llegan en la V2-2). Si una fase tiene 4 botones, usa los 3
     primeros;
   - temas: id, nombre visible y, como guía, la pregunta borrador más
     la guía del tema.
   No amplíes el tipo GuionFase todavía: eso es la V2-2.
5. Resolver único (RE-03): una función en src/config/ que recibe la
   versión y entrega { guiones, catalogo }. Ningún otro archivo
   importa el catálogo ni los guiones directo:
   - los servicios de entrevista, propósito y plan (incluida la
     ficha: debe filtrar con el catálogo de la versión del proyecto,
     RE-60);
   - el panel del consultor recibe las descripciones desde el
     servidor;
   - los scripts toman la versión del proyecto.
   El catálogo v1 se sigue entregando para los proyectos v1 (RE-05).
6. Pruebas:
   - RE-04: las 11 claves fijas existen en los dos catálogos con el
     mismo nombre, tipo y opciones;
   - el catálogo v2 y los guiones v2 validan con sus esquemas Zod;
   - RE-03: el resolver entrega lo de cada versión.

NO ENTRA
Botones, selector de sector, tipo de cliente, quitar el "No sé" y el
dictado (V2-2). El código que elige el tema y los prompts v2 (V2-3).
La tabla de sectores (V2-4). El prompt de ficha v2 (V2-5).

CÓMO LO COMPRUEBO
- Creo un proyecto sin tocar el selector: dice v1 y su entrevista es
  igual a la de hoy.
- Creo uno v2: dice v2, la primera pregunta es "Para empezar, ¿su
  negocio ya tiene clientes?" con las sugerencias de los botones, y el
  avance muestra los 5 temas de Situación v2.
- Software Factory dice v1 y su plan se ve igual.
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. Migración solo con prisma migrate dev. Alcance mínimo.
Si una RE no se puede cumplir tal como está escrita, detente y
pregúntame. Presenta el plan y espera mi aprobación.
```
