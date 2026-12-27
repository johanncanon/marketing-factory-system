# Rebanada V3-9 · Pulido visual de la entrevista v3

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-8.

```
Rebanada V3-9. Requiere la V3-8 cerrada. Lee CLAUDE.md,
docs/prompts/rebanada-7.md (el sistema visual que ya tiene la app) y,
en docs/v3/reglas-entrevista.md, RE-70 (el pulido va al final), más
RE-51 y RE-65, que valen para todas. En docs/reglas-de-negocio.md,
RN-06. Lee completo docs/v3/pantalla.md: esta rebanada pule todas
sus secciones (1 a 10), que las rebanadas V3-1 a V3-6 construyeron
sin pulir. Lo marcado ahí como «(Supuesto)» se revisa con capturas.
Revisa app/globals.css, app/layout.tsx, app/page.tsx,
app/proyectos/[id]/entrevista/page.tsx,
components/entrevista/chat.tsx, components/entrevista/avance.tsx,
components/entrevista/panel-consultor.tsx,
components/entrevista/proposito.tsx,
components/entrevista/continuar.tsx y components/ui/.

OBJETIVO
Que las pantallas nuevas de la v3 se vean con el mismo sistema
visual de la app: sobrias, legibles en la laptop del consultor y con
los estados que se distinguen de un vistazo. Esta rebanada cambia
cómo se ve la entrevista, no qué hace.

SKILLS
- frontend-design, dentro del sistema visual de la rebanada 7: sin
  rumbos nuevos.
- shadcn: compone los componentes de components/ui; agrega los que
  falten con la CLI.
- web-design-guidelines: al final, audita las pantallas tocadas.

ANTES DE TOCAR CÓDIGO
Toma capturas de cada estado de pantalla.md en la app real (con la
herramienta de capturas del proyecto, solo en 127.0.0.1) y di en el
plan qué cambia en cada uno.

ENTRA
1. Los estados de pantalla.md con el sistema visual de la app:
   avance con los cuatro estados de cada objetivo; preguntas de
   botón; pregunta con «Queda» (chips dichos y deducidos), «Retoma»,
   entrada y pregunta; corregir un chip; panel con la ayuda,
   «Ayúdame» y las secciones plegables; tarjeta del sector y
   «Recomendación»; devolución con «Confirmar» y «Corregir»; espera y
   errores; versión, prueba y punto de guardado.
2. Desde 1280 px de ancho, solo modo claro, como la rebanada 7.

NO ENTRA
Cambios de reglas, datos, prompts o flujo; funciones nuevas; versión
móvil. Si un ajuste visual pide cambiar una regla o un texto que
decide algo, detente y pregunta.

EVALS
Sin casos de casos.md: esta rebanada no cambia la IA.
- Capturas de antes y después de cada estado de pantalla.md.
- La auditoría de web-design-guidelines no deja hallazgos de
  accesibilidad sin resolver o sin explicar.
- Las pruebas de las V3-1 a V3-8 siguen verdes.

CÓMO LO COMPRUEBO (30 segundos)
- Recorro una entrevista v3 de prueba desde un punto de guardado:
  los chips dichos y deducidos se distinguen, el panel se abre solo
  para ayudar (RE-43) y la devolución se lee como documento.
- Las etiquetas [v3] y [Prueba] se ven en la lista y en la
  entrevista.
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- Los «(Supuesto)» de pantalla.md que las capturas muestren que no
  funcionan.

REGLAS
Sigue CLAUDE.md. Si hace falta una dependencia nueva, propón su
versión exacta. Alcance mínimo. Presenta el plan y espera mi
aprobación.
```
