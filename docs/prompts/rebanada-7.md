# Rebanada 7 · Pulido visual

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la rebanada 6.

```
Rebanada 7. Lee CLAUDE.md, docs/arquitectura.md, la sección 6 de
docs/producto.md y, en docs/reglas-de-negocio.md, las reglas RN-06,
RN-60 y RN-62. Revisa app/, components/ y src/excel/hojas.ts: esta
rebanada cambia cómo se ve la app, no qué hace.

OBJETIVO
Que la app y el Excel se vean sobrios, profesionales y legibles para el
dueño de una pyme que mira la pantalla del consultor en una laptop, de
cerca.

SKILLS
- frontend-design: dirección visual. Límite: sobrio y profesional. Nada
  de gradientes decorativos, efectos llamativos ni animaciones que
  distraigan. La personalidad sale del oficio (consultoría de marketing
  para pymes), no del adorno.
- shadcn: usa y compone los componentes de components/ui; agrega los
  que falten con la CLI. Sin estilos sueltos que repitan lo que ya da
  un componente.
- web-design-guidelines: al final, audita las pantallas tocadas y
  corrige lo que encuentre.

ANTES DE TOCAR CÓDIGO (dentro del plan)
Propón 2 o 3 rumbos visuales. Cada uno con:
- paleta (los tokens de app/globals.css);
- tipografía (máximo dos familias, con next/font) y escala de tamaños;
- cómo se ven una capa del plan y un turno de la entrevista
  (descripción o maqueta ASCII).
Yo elijo uno y solo entonces se escribe código.

ENTRA
1. Sistema visual: tokens de color, tipografía y espaciado en
   app/globals.css y app/layout.tsx. Solo modo claro.
2. Pantallas, con el mismo sistema:
   - inicio: lista y creación de proyectos;
   - entrevista: chat, avance "3 de 6 temas" y panel del consultor
     (RN-06);
   - plan: las 5 capas con su estado, las piezas por mes y el panel
     Descargar Excel.
   El estado de cada capa y de cada pieza se distingue de un vistazo.
   Cada etapa RACE tiene un color, el mismo en pantalla y en Excel.
3. Excel (src/excel/hojas.ts): encabezados con color, bordes, filas
   alternadas, color por etapa RACE, inicio de semana como celda de
   fecha, filas de encabezado congeladas y listo para imprimir
   (horizontal, ajustado al ancho). Sigue sin decidir nada (RN-60).
4. Diseño para escritorio, desde 1280 px de ancho. Sin versión móvil.

NO ENTRA
Cambios de reglas, datos, prompts de IA o flujo; funciones nuevas; modo
oscuro; versión móvil; animaciones elaboradas. Si un ajuste visual pide
cambiar una regla o un texto que decide algo, detente y pregunta.

CÓMO LO COMPRUEBO
Con Software Factory:
- recorro inicio, entrevista y plan en la laptop: todo se lee sin
  acercarme y el estado de cada capa y pieza se distingue de un
  vistazo;
- el avance sigue siempre visible y el panel del consultor, cerrado
  por defecto (RN-06);
- descargo el Excel con los 3 módulos: encabezados con color, cada
  etapa con su color, fechas como fecha, y la vista previa de
  impresión cabe a lo ancho;
- la auditoría de web-design-guidelines no deja hallazgos de
  accesibilidad sin resolver o sin explicar;
- hay capturas de antes y después de cada pantalla (next-devtools);
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. Si hace falta una dependencia nueva (una fuente o un
componente), propón su versión exacta. Alcance mínimo: haz solo lo
necesario para esto. Presenta el plan y espera mi aprobación.
```
