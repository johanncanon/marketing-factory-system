# Rebanada B · Piezas nuevas: fórmula, voz y tono, y campos para copiar y pegar

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la rebanada A y antes de la 10.

```
Rebanada B. Requiere la A cerrada. Lee CLAUDE.md y, en
docs/reglas-de-negocio.md, RN-49, RN-50, RN-51, RN-54, RN-55, RN-61,
RN-63 y RN-67.
Revisa src/config/intencion.ts; src/ia/prompts/plan-piezas.ts,
plan-muestras.ts y plan-comun.ts; src/ia/esquemas/plan-pieza.ts;
src/dominio/piezas.ts, chequeo.ts y extension.ts;
src/servicios/piezas.ts y excel.ts; src/excel/hojas.ts; y, en
components/plan/, piezas.tsx, pieza-desplegable.tsx, vista-pieza.tsx,
formato-pieza.tsx, texto-pieza.tsx, brief-pieza.tsx y
vista-muestra.tsx.

OBJETIVO
Que cada pieza sea lo que se publica, escrita con método y con la voz
de la marca, y que se pueda copiar y pegar campo por campo.
Hoy el cuerpo sigue siempre el mismo orden (por eso las piezas se
parecen), el redactor no recibe la voz y tono de marca, el cuerpo
repite el gancho, y la hoja Piezas repite columnas del calendario y
trae campos internos (origen, estado y chequeo).
Después: el redactor escribe con cuatro entradas cortas (brief, voz,
tono y fórmula), y la pieza se ve igual en la app y en el Excel, en
tres grupos.

ENTRA
1. Lo que recibe el redactor (plan.piezas) por cada fila:
   - Brief: dolor, escena, objetivo, tema y CTA de la fila.
   - Intención y fórmula de la fila, cada una con su definición de
     src/config/intencion.ts. La fórmula reemplaza el orden fijo del
     cuerpo que hoy trae reglasRedaccion.
   - Voz: una tarjeta de unas 5 líneas que arma el código desde la
     voz y tono de marca aprobada de ese proyecto: personalidad (es /
     no es), persona gramatical, trato (estrategia.tratoMarca), ritmo y
     prohibido. Cada cliente tiene la suya; nunca hay un tono fijo del
     sistema. Es igual en todas las piezas del proyecto: va en la parte
     estable del prompt.
   - Tono: el ajuste de la buyer persona de la fila
     (vozTonoMarca.ajustePorPersona), en una línea.
   - La pieza de la muestra del mismo canal y formato es referencia de
     voz y de largo, no de estructura: la estructura la da la fórmula
     de la fila. Quita de plan-piezas "imita su tono, su largo, su
     estructura y su manera de abrir y cerrar".
   plan.muestras ya recibe la voz completa: solo suma la intención, la
   fórmula y el tipo de cada fila.
2. Voz y tono aplican a lo que lee o escucha el público: gancho,
   cuerpo, CTA, titular, apoyo, diapositivas, lo que se dice en un
   video, título, asunto, preencabezado, subtítulo y meta descripción.
   No aplican a lo que es para una herramienta: descripción visual, lo
   que se ve en un video y palabras clave. Esos van neutros y precisos.
3. Pieza (esquema):
   - Sale ideaCentral: el tema ya está en la fila. Las piezas
     guardadas con ideaCentral se siguen leyendo; el campo se ignora.
   - El tipo de formato viene de la fila. Si la pieza trae otro, no se
     guarda (src/dominio/piezas.ts).
   - El cuerpo continúa donde termina el gancho: no repite su idea ni
     su primera frase.
   - El CTA solo ofrece lo que la ficha dice que hace el negocio.
   - El origen (RN-54) se sigue generando y guardando: queda en la app.
4. src/dominio/chequeo.ts deja de revisar ideaCentral. Nada más cambia
   del chequeo: se revisa en la rebanada 11, después de la primera
   prueba completa.
5. Pantalla de la pieza y de la muestra: los mismos grupos y el mismo
   orden del Excel (punto 6).
   - Arriba, la línea de la fila: N°, Día, Red y Tipo.
   - El resumen de la pieza plegada es el tema de la fila.
   - El brief (dolor, escena, objetivo, intención y fórmula), el
     origen, el estado y el chequeo se ven en un desplegable aparte,
     solo para el consultor.
6. Excel, hojas Piezas y Muestra, en este orden, con una fila de
   grupos arriba y cada grupo de un color:
   - N° | Día | Red | Tipo
   - Texto para publicar: Gancho | Cuerpo | CTA | Hashtags
   - Para el diseño: Titular | Apoyo | Descripción visual |
     Diapositivas o escenas | Duración (s)
   - Blog, correo o página: Título o asunto | Meta descripción,
     preencabezado o subtítulo | Palabras clave
   Cada campo en su celda, listo para copiar y pegar. Las columnas que
   no aplican al tipo quedan vacías. En una página, el titular va en
   "Título o asunto" y el subtítulo en "Meta descripción,
   preencabezado o subtítulo".
   Salen: Semana, Etapa, Buyer persona, Formato, Idea central, Origen,
   Estado y Chequeo.
7. Sube la versión de plan.piezas y plan.muestras.

NO ENTRA
Redactor por pieza, Sonnet y lotes (rebanada 10). Preguntas nuevas
del chequeo y voz en el revisor (rebanada 11). Exportar a Metricool.

CÓMO LO COMPRUEBO
- Regenero la muestra y redacto el mes 1 de Software Factory.
- Una pieza PAS y una BAB del mismo tramo se leen distintas, y cada
  una sigue su fórmula.
- Las piezas usan el trato y la persona gramatical de la voz y tono
  de marca, y ninguna trae una frase de "prohibido".
- Ningún cuerpo repite la idea ni la primera frase del gancho.
- La pieza en la app y su fila en la hoja Piezas tienen los mismos
  campos, en el mismo orden.
- Copio gancho, cuerpo, CTA y hashtags del Excel y quedan listos
  para pegar en LinkedIn.
- npm run verificar verde.

REGLAS DE NEGOCIO
Al cerrar, cambia en docs/reglas-de-negocio.md solo esto, en presente
y sin historia ("desde la rebanada…"):
- RN-50: el redactor escribe con la fórmula y la intención de la fila;
  la muestra es referencia de voz y de largo, no de estructura.
- RN-51: sin ideaCentral; el tipo viene de la fila; el cuerpo
  continúa el gancho.
- RN-55: el redactor recibe la tarjeta de voz y el ajuste de tono de
  la buyer persona, y los aplica a lo que lee o escucha el público. El
  chequeo y la reescritura todavía usan el tono y el trato de la
  entrevista.
- RN-61: las columnas de las hojas Piezas y Muestra (punto 6).
No agregues otras reglas ni amplíes estas. Si algo no cabe, pregúntame.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Presenta el plan y espera mi
aprobación.
```