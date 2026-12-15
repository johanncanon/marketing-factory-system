# Rebanada A · Calendario nuevo: intención, fórmula y datos puntuales

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la 9c y antes de la 10.

```
Rebanada A. Requiere la 9c cerrada. Lee CLAUDE.md y, en
docs/reglas-de-negocio.md, RN-45, RN-47, RN-51, RN-61, RN-62, RN-64,
RN-65 y RN-66.
Revisa src/ia/prompts/plan-esqueleto.ts, plan-embudo.ts y
plan-comun.ts; src/ia/esquemas/plan-esqueleto.ts y plan-embudo.ts;
src/dominio/calendario.ts, embudo.ts y excel.ts; src/servicios/plan.ts
y excel.ts; src/excel/hojas.ts; y, en components/plan/,
tramos-calendario.tsx y vista-esqueleto.tsx.

OBJETIVO
Que el calendario sea un calendario de contenido real: una fila por
publicación, con datos cortos que sirven a quien programa (Meta,
Metricool) y al cliente.
Hoy cada fila trae unas 110 palabras narradas (dolor, escena, tema,
objetivo, indicador y CTA) y mezcla el calendario con las
instrucciones para el redactor. Gasta tokens y se lee mal.
Después: cada fila dice qué se publica, cuándo, dónde, para quién, qué
dolor ataca, con qué intención y con qué fórmula. Las instrucciones
para el redactor (escena y objetivo) quedan como brief interno, solo
en la app. Lo que cambia en el Excel cambia igual en la pantalla.

ENTRA
1. Tabla de intención, nueva, en src/config/intencion.ts. Fuente: la
   Content Marketing Matrix de Smart Insights y las fórmulas de copy.
   - ALCANCE: ENTRETENER o EDUCAR. Fórmulas: PAS, BAB.
   - INTERACCION: EDUCAR. Fórmulas: PAS, BAB.
   - CONVERSION: INSPIRAR o CONVENCER. Fórmulas: AIDA, FAB.
   - FIDELIZACION: INSPIRAR o EDUCAR. Fórmula: BAB.
   Cada intención, con su definición en una línea:
   - ENTRETENER (emocional): atrapa y se comparte, sin vender.
   - EDUCAR (racional): ayuda a entender o resolver algo; sirve
     aunque nunca compre.
   - INSPIRAR (emocional): hace desear el resultado que ofrece el
     negocio.
   - CONVENCER (racional): da la prueba o la razón para elegir al
     negocio.
   Cada fórmula, con su definición en una línea:
   - PAS: problema → agitación → solución.
   - BAB: antes → después → puente.
   - AIDA: atención → interés → deseo → acción.
   - FAB: característica → ventaja → beneficio.
   Es configuración: cambiar la tabla no cambia código.
2. Fila del calendario (esquema). La IA escribe: pilar, buyer persona,
   dolor, escena, canal, formato, tipo, intención, fórmula, tema,
   objetivo y CTA.
   - tipo (nuevo): uno de los 7 tipos de RN-51. Hoy lo decide el
     redactor; desde ahora lo decide la fila.
   - intención (nueva): una de las permitidas para la etapa, la que
     mejor encaja con la buyer persona (emocional o racional).
   - fórmula (nueva): una de las permitidas para la etapa, la que mejor
     sirve a la intención, al dolor y al tema de la fila. Elegirla pide
     criterio: la elige la IA, no el código. Varía las fórmulas dentro
     del tramo cuando la etapa permite más de una.
   - dolor: solo un dolor de la buyer persona de la fila, copiado
     igual. Ya no una necesidad ni una objeción.
   - tema: hasta 12 palabras. CTA: la acción, en hasta 5 palabras;
     el texto final lo escribe el redactor. Escena: hasta 20 palabras.
   - escena y objetivo siguen en la fila: son el brief interno.
3. Lo pone el código, sin IA, en src/dominio/calendario.ts, con
   funciones puras y pruebas:
   - N°: el índice de la ranura más 1. Es el mismo número en la app,
     en el Excel y en las piezas.
   - día: según la posición de la ranura en su semana. Tabla en
     configuración: 1 pieza → Mar; 2 → Mar, Jue; 3 → Lun, Mié, Vie;
     4 → Lun, Mar, Jue, Vie; 5 → Lun a Vie; 6 o más → Lun a Sáb,
     repitiendo días si hace falta.
4. Validación, en src/dominio/calendario.ts:
   - Bloquea, como hoy: semana, etapa, cantidad por semana, listas de
     la ficha y buyer persona aprobada. Además: tipo fuera de los 7, e
     intención o fórmula no permitidas para la etapa.
   - Avisa sin bloquear, como hoy RN-65: dolor que no es de la buyer
     persona, dolores de la etapa sin usar, tope por dolor, y largos
     de tema, CTA y escena fuera de rango. El tope se calcula con los
     dolores de las buyer personas, no con todos sus motivos.
   - Los largos van en la descripción del esquema y en el aviso, no
     como restricción del esquema: la salida nativa de Anthropic no
     acepta minLength ni maxLength.
5. Embudo: cada etapa ataca dolores de las buyer personas, copiados
   igual; ya no necesidades ni objeciones. Si no, no se guarda. En el
   prompt del embudo cambia solo esa instrucción; sube su versión.
6. Prompt del esqueleto, versión 9, más corto:
   - quita lo que ahora decide el código (día) y explica la intención
     y la fórmula con la tabla del punto 1;
   - el momento de quien lee en cada etapa, en una línea por etapa;
   - cada columna, en una línea con su largo;
   - di en el plan cuántas palabras tiene hoy y cuántas tendrá.
7. Pantalla (tramos-calendario.tsx y vista-esqueleto.tsx). La tabla de
   cada tramo muestra, en este orden: N°, Día, Red, Tipo, Etapa,
   Intención, Fórmula, Pilar, Buyer persona, Dolor, Tema y CTA. Cada
   fila se despliega y muestra el brief: escena y objetivo. Los avisos
   siguen como hoy.
8. Excel, hoja Calendario, en este orden:
   N° | Día | Hora | Red | Tipo | Etapa | Intención | Fórmula | Pilar |
   Buyer persona | Dolor | Tema | CTA
   - Día: con fecha de inicio, la fecha real de ese día dentro de su
     semana (ej.: "Mar 14-ene"); sin fecha, "S3 · Mar".
   - Hora: columna vacía, para quien programa.
   - Tipo: el tipo y el formato de la ficha (ej.: "Imagen (Diagramas
     de arquitectura)").
   - Salen: Semana (queda dentro de Día), Escena, Objetivo e
     Indicador. El indicador ya está por etapa en la hoja Embudo.
   - La hoja Embudo no cambia.
9. Los tramos guardados con el esquema anterior no se leen: cuentan
   como desactualizados (RN-43) y se regeneran. Las filas viven en el
   JSON del tramo: no hace falta migración. Di en el plan qué pasa
   con la muestra y las piezas de Software Factory.

NO ENTRA
Redacción de piezas y muestra, hojas Piezas y Muestra, voz y tono en
el redactor (rebanada B). Redactor por pieza y lotes (rebanada 10).
Chequeo (rebanada 11). Exportar a Metricool.

CÓMO LO COMPRUEBO
- Regenero el embudo de Software Factory: cada etapa ataca solo
  dolores de las buyer personas.
- Regenero el tramo de Alcance: cada fila trae N°, día, tipo,
  intención y fórmula permitidas y acordes a su tema, tema de hasta 12
  palabras y un dolor de su buyer persona. Las fórmulas varían dentro
  del tramo. Al desplegar una fila veo su escena
  y su objetivo.
- En LlamadaIa, los tokens de salida del tramo bajan frente al último
  tramo de Alcance generado con la versión 8.
- Descargo el Excel: la hoja Calendario tiene las 13 columnas en ese
  orden, la misma información que la pantalla y nada narrado.
- npm run verificar verde.

REGLAS DE NEGOCIO
Al cerrar, cambia en docs/reglas-de-negocio.md solo esto, en presente
y sin historia ("desde la rebanada…"):
- RN-47: los campos de la fila (punto 2); N° y día los pone el código.
- RN-64 (4) y RN-65: el dolor es un dolor de la buyer persona, no una
  necesidad ni una objeción; el tope se calcula con los dolores.
- RN-61: las columnas de la hoja Calendario (punto 8).
- RN-67, nueva: la tabla de intención y fórmulas vive en
  src/config/intencion.ts; la IA elige la intención y la fórmula
  entre las permitidas para la etapa, y el código valida que lo sean.
No agregues otras reglas ni amplíes estas. Si algo no cabe, pregúntame.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Presenta el plan y espera mi
aprobación.
```