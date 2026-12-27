# Rebanada V3-10 · Retiro de la entrevista v1

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-9.

```
Rebanada V3-10. Requiere la V3-9 cerrada. Lee CLAUDE.md,
docs/arquitectura.md y, en docs/v3/reglas-entrevista.md, la sección
N (RE-71 y RE-72), RE-01, RE-02 y la tabla «Reglas v1 que la v3
cambia», más RE-51, RE-65 y RE-70, que valen para todas. En
docs/v3/pantalla.md, la sección 10 (la creación de proyectos, que
pierde la v1, RE-70).
Revisa app/page.tsx, app/acciones/proyectos.ts,
src/servicios/proyectos.ts, src/config/catalogo.ts,
src/config/catalogo.test.ts, src/config/guiones/index.ts,
src/config/guiones/situacion.ts, src/config/guiones/objetivos.ts,
src/config/guiones/estrategia.ts, src/config/guiones/tactica.ts,
src/config/guiones/accion.ts, src/config/guiones/control.ts,
src/config/guiones/jerga.ts, src/ia/tareas.ts,
src/ia/prompts/entrevista-siguiente-pregunta.ts,
src/ia/esquemas/entrevista-siguiente-pregunta.ts,
src/ia/prompts/fase-proposito-refinado.ts,
src/ia/prompts/entrevista-extraer.ts, src/servicios/entrevista.ts,
src/dominio/entrevista.ts, app/proyectos/[id]/entrevista/page.tsx,
scripts/entrevista-consola.ts y scripts/evaluar-extraccion.ts.

OBJETIVO
Que quede una sola entrevista viva, la v3, sin perder nada de los
proyectos v1 de clientes reales.

ANTES DE BORRAR NADA
Pídeme permiso y corre npm run respaldo (RE-71). Muéstrame el
archivo creado.

ENTRA
1. No se pueden crear proyectos v1 (RE-71): la creación rechaza V1.
   El selector de versión sale de la pantalla de creación de
   pantalla.md, sección 10 (Supuesto: con una sola versión, el
   selector no tiene qué elegir). La lista sigue mostrando la
   etiqueta de cada proyecto.
2. Se borran los guiones, los prompts y las tareas de la entrevista
   v1 (RE-71). Antes de borrar cada archivo, di en el plan si algo de
   la v3 lo usa: por ejemplo, src/config/guiones/jerga.ts (RE-28) y
   el extractor entrevista.extraer (RE-61), que la v3 conserva.
3. Un proyecto v1 con la entrevista a medias queda en solo lectura:
   se ven sus datos, pero la entrevista no sigue (RE-71, decidido por
   el usuario).
4. src/config/catalogo.ts se conserva: los proyectos v1 siguen
   mostrando sus datos, su ficha y su Excel (RE-72). El resolver
   (RE-02) sigue entregando el catálogo v1 a los proyectos v1.

NO ENTRA
Migrar proyectos v1 a la v3. Borrar datos de la base. Cambios a la
Fase 2 de los proyectos v1.

EVALS
Sin casos de casos.md: el retiro se cumple por código. Pruebas que
piden las reglas:
- RE-71: la creación de proyectos rechaza V1.
- RE-72: un proyecto v1 existente se sigue resolviendo con el
  catálogo v1.
Pruebas propuestas (las reglas no las piden):
- un proyecto v1 a medias no acepta respuestas nuevas (RE-71,
  decidido por el usuario);
- la prueba de arquitectura de RE-02 sigue verde.

CÓMO LO COMPRUEBO (30 segundos)
- La pantalla de proyectos ya no ofrece la v1.
- Abro un proyecto v1 completo: su ficha, su plan y su Excel siguen
  ahí.
- Abro un proyecto v1 a medias: veo sus datos y la entrevista no
  sigue.
- El respaldo está en respaldos/.
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- Si los scripts entrevista:consola y evaluar:extraccion se borran,
  se adaptan a la v3 o se quedan.
- Si el retiro espera una entrevista real con un cliente y el
  consultor (aprendizajes, sección 12, punto 3).

REGLAS
Sigue CLAUDE.md. Nunca borres el volumen ni resetees la base. No
hagas commit. Presenta el plan y espera mi aprobación.
```
