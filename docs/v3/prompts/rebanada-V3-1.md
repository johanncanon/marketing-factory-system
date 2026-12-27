# Rebanada V3-1 · Versión, proyectos de prueba y punto de guardado

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-0.

```
Rebanada V3-1. Requiere la V3-0 cerrada (solo documentos). Lee
CLAUDE.md, docs/arquitectura.md y, en docs/v3/reglas-entrevista.md,
RE-01, RE-02, RE-03, RE-04, RE-05 (el bloqueo), RE-07 (la agenda),
RE-66 y RE-67, más RE-51, RE-65 y RE-70, que valen para todas.
Lee los 6 guiones de docs/v3/guiones/ y, en docs/v3/pantalla.md,
las secciones 1 y 10 (la parte de la pantalla que construye esta
rebanada, RE-70).
Revisa prisma/schema.prisma, src/bd/proyectos.ts,
src/bd/mensajes.ts, src/bd/datos-estructurados.ts,
src/bd/propositos.ts, src/servicios/proyectos.ts,
app/acciones/proyectos.ts, app/page.tsx, src/config/catalogo.ts,
src/config/catalogo.test.ts, src/config/guiones/index.ts,
src/config/entorno.ts, src/ia/puerta.ts, src/dominio/tope.ts,
src/dominio/fases.ts, src/servicios/plan.ts,
components/entrevista/continuar.tsx y
app/proyectos/[id]/entrevista/page.tsx.

OBJETIVO
Que la v3 tenga dónde vivir sin tocar la entrevista v1: cada proyecto
dice su versión, un solo resolver entrega los recursos de cada
versión, el catálogo y la agenda v3 quedan en src/config/, y las
pruebas con Opus se hacen en proyectos marcados, con tope bajo y con
un punto de guardado para no pagar dos veces los mismos turnos.

ENTRA
1. Versión en Proyecto (RE-01): campo versionEntrevista, enum
   VersionEntrevista con V1 y V3, fijado al crear y no editable.
   Migración con nombre descriptivo. Los proyectos existentes quedan
   en V1 (Supuesto: se crearon con la entrevista v1). La pantalla
   de creación trae el selector, con la v1 marcada (la v3 pasa a
   ser la marcada al cerrar la V3-4). La lista muestra la etiqueta
   de la versión (pantalla.md, sección 10).
2. Resolver único (RE-02): recursosDeVersion(version) devuelve el
   catálogo, los guiones y los prompts de la versión. Ningún otro
   archivo compara la versión. Prueba de arquitectura con grep.
3. Catálogo y agenda v3 en src/config/ (RE-03, RE-04, RE-07), en
   archivos propios de la v3, validados con Zod y transcritos de
   docs/v3/guiones/: frase de la fase, preguntas de botón con sus
   textos por trato, agenda con el contrato de cada objetivo,
   variantes sin clientes (y la de Control con clientes, que todavía
   no tiene agenda: ver PENDIENTE), catálogo y topes de turnos
   (10·6·10·10·10·8). La lista de sectores de B3 y B4 sale de la
   sección 1 de docs/v3/sectores.md (botón y valor).
   - Las 11 claves fijas de RE-03 son iguales a las de
     src/config/catalogo.ts en nombre, tipo y opciones (prueba).
   - Cada clave del catálogo v3 tiene una fase y quién la usa
     (prueba).
4. Bloqueo de la Fase 2 (RE-05, Decidida): un proyecto v3 con la
   entrevista completa no puede generar la ficha. La prueba vive
   donde hoy se decide si la Fase 2 arranca.
5. Proyecto de prueba (RE-67): una marca al crearlo, con una casilla
   «Proyecto de prueba (tope de 1 USD)» (Supuesto: la casilla y su
   texto, pantalla.md, sección 10). La marca se ve en la lista
   y junto al nombre del proyecto en la entrevista (pantalla.md,
   secciones 1 y 10). El tope del proyecto de prueba es 1 USD; el
   normal sigue siendo TOPE_USD_POR_PROYECTO (RN-71). La revisión del
   tope en la puerta usa el tope que le toca al proyecto.
6. Punto de guardado (RE-66, Decidida): solo en proyectos de prueba
   (RE-67). Crea un proyecto nuevo con los mensajes, los datos y los
   propósitos hasta el turno elegido, sin llamar a la IA, y lo abre.
   De pantalla.md, sección 10, todo Supuesto: «Copiar hasta aquí» va
   junto a cada respuesta del dueño; la copia llega hasta esa
   respuesta incluida, así que el turno elegido es la respuesta; la
   copia es de prueba y su nombre dice hasta dónde llega («… · copia
   hasta el turno 12»).

NO ENTRA
La entrevista v3 en sí: botones (V3-2), turno (V3-3), devolución
(V3-4), panel (V3-5), sectores (V3-6). La ficha v3 (V3-7). Cambiar
el comportamiento de la entrevista v1.

EVALS
Sin casos de casos.md: las reglas de esta rebanada se cumplen por
código y configuración. Pruebas que piden las reglas:
- RE-01: un proyecto sin versión no se crea; la versión no se edita.
- RE-02: cada versión devuelve sus recursos; no hay comparaciones
  con la versión fuera del resolver.
- RE-03: las 11 claves v3 son iguales a las v1.
- RE-04: cada clave v3 tiene fase y quién la usa.
- RE-05: un proyecto v3 completo no genera la ficha.
- RE-66: la copia trae exactamente lo anterior al turno elegido y
  no crea filas en LlamadaIa.
- RE-67: un proyecto de prueba usa el tope bajo; uno normal no
  ofrece punto de guardado.

CÓMO LO COMPRUEBO (30 segundos)
- Creo un proyecto v3 de prueba: la lista muestra [v3] [Prueba].
  Creo uno normal: el selector trae marcada la v1.
- En un proyecto v1 de prueba con algunas respuestas, toco «Copiar
  hasta aquí» en la segunda: se abre la copia con esos mensajes y
  datos, y LlamadaIa no tiene filas nuevas.
- Un proyecto normal no muestra «Copiar hasta aquí».
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- Qué ve el consultor al abrir la entrevista de un proyecto v3 antes
  de que existan los botones (V3-2) y el turno (V3-3).
- Si la copia del punto de guardado arrastra el gasto del proyecto
  original o empieza en cero (RE-66 solo dice que no crea filas en
  LlamadaIa).
- Si un proyecto v1 se puede marcar como de prueba. RE-67 no lo
  limita por versión; si se puede, el punto de guardado se prueba
  aquí con uno v1, porque la entrevista v3 todavía no tiene turnos.
- La agenda de Control con clientes (control.md, sección 4): queda
  vacía hasta que la V3-3 la pruebe; el catálogo trae la clave
  propuesta control.queMideHoy.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Presenta el plan y espera mi
aprobación.
```
