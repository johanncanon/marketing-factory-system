# Rebanada 9 · Del dolor a la pieza: el dolor del cliente como fundamento

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la rebanada 8.

```
Rebanada 9. Requiere la 8 cerrada. Lee CLAUDE.md y, en
docs/reglas-de-negocio.md, RN-45, RN-47, RN-51, RN-57, RN-58, RN-61
y RN-63.
Revisa docs/v1/guiones/situacion.md y src/config/catalogo.ts;
src/ia/prompts/plan-ficha.ts, plan-personas.ts, plan-embudo.ts,
plan-esqueleto.ts y plan-comun.ts; src/ia/esquemas/plan-ficha.ts,
plan-personas.ts, plan-embudo.ts, plan-esqueleto.ts y plan-pieza.ts;
src/dominio/embudo.ts, calendario.ts y chequeo.ts; src/excel/hojas.ts
y, en components/plan/, formato-pieza.tsx, vista-pieza.tsx,
brief-pieza.tsx, vista-embudo.tsx y vista-esqueleto.tsx.

OBJETIVO
Que el dolor del cliente sea el fundamento de la estrategia: la
estrategia existe para resolverlo. El dolor recorre toda la cadena:
entrevista → ficha → buyer personas → embudo → calendario → pieza.
Cada dolor tiene una fuente (la cita del dueño o un supuesto marcado)
y el calendario los cubre todos.
Hoy los dolores no tienen fuente: la entrevista no los pregunta, la
ficha no los trae y las buyer personas los deduce la IA. El embudo no
los usa, y el esqueleto elige un dolor por fila pero no lo guarda: por
eso el cuerpo habla del servicio y no del lector, y el calendario
repite los mismos ángulos.

ENTRA
A. Entrevista: la fuente de los dolores.
   - 1 o 2 claves nuevas en el catálogo y en el guion de Situación
     (fuente: docs/v1/guiones/situacion.md), con cita, en lenguaje llano
     y sin jerga. Preguntas de referencia: "¿Qué problema tienen sus
     clientes cuando llegan a usted?" y "¿Qué les preocupa antes de
     comprarle?".
   - Di en el plan qué pasa con los proyectos ya entrevistados (por
     ejemplo, Software Factory): cómo se responden las preguntas
     nuevas sin rehacer la entrevista, o si quedan como pendiente o
     supuesto.
B. Ficha: una lista nueva, "dolores", como pilares, canales y
   formatos, con los dolores que dijo el dueño. Lo deducido va en
   "supuestos", nunca como dicho por el dueño.
C. Buyer personas: sus dolores salen de la lista de la ficha. Se
   reparten por grupo y se pueden detallar, pero no se inventan
   dolores nuevos. El código verifica la relación.
D. Embudo: cada etapa trae "dolores", los que ataca, copiados
   exactos de las buyer personas y validados en src/dominio/embudo.ts.
   Los pilares quedan como el ángulo desde el que se habla de esos
   dolores. Actualiza RN-45.
E. Calendario: cobertura de dolores (regla nueva).
   - Todo dolor de las buyer personas aparece al menos en una fila.
   - Ningún dolor acapara el calendario. Propón el tope en el plan
     (por ejemplo, una proporción máxima de filas); lo decido yo antes
     de construir.
   - Cada fila usa un dolor de los que su etapa ataca en el embudo.
   - Lo valida src/dominio/calendario.ts.
1. Fila del calendario (RN-47): dos campos nuevos.
   - dolor: copiado exacto de una necesidad, dolor u objeción de la
     buyer persona de la fila. calendario.ts verifica que exista.
   - escena: la situación concreta en que la buyer persona lo vive.
2. Nueva versión del prompt del esqueleto (hoy es la 5):
   - momento de la buyer persona por etapa: ALCANCE nota el síntoma
     (abrir con el síntoma, el negocio casi no aparece); INTERACCION
     ya nombra el problema (contrastar caminos, preguntar por su
     caso); CONVERSION evalúa a quién contratar (método y condiciones,
     una objeción por pieza; sin testimonios si no hay clientes);
     FIDELIZACION ya es cliente (cuidado y recomendación);
   - quitar el ejemplo "suma a mensajes recibidos" del objetivo. El
     indicador sale del embudo, por código, en su propia columna.
3. reglasRedaccion, el cuerpo en este orden: nombra el dolor como
   quien lee lo vive, reconoce la escena, da algo útil que sirve
   aunque nunca contrate y, solo si la etapa lo pide, conecta con el
   negocio. Usa el lenguaje de la buyer persona (sus objeciones y las
   citas del dueño).
4. Contenedor por formato (RN-51 y RN-63). Cada campo se publica tal
   cual o alimenta una herramienta (Canva, generador de imágenes);
   ninguno es una instrucción para una persona ni una indicación de
   montaje ("Izquierda: …", "Explique…"). Los largos de cada campo y
   de cada cuerpo salen de RN-63 y van en el prompt y en el esquema.
   - IMAGEN: titular (hasta 8 palabras), apoyo (hasta 15) y
     descripcionVisual de 2 o 3 frases y hasta 40 palabras: qué se
     ve, composición y estilo; en un diagrama, cajas, flechas y el
     elemento resaltado. El cuerpo que acompaña la imagen, de 80 a
     150 palabras.
   - BLOG: meta descripción y borrador base escrito con la voz:
     introducción, 4 secciones de 1 a 2 párrafos y cierre (unas 800
     palabras). El cuerpo deja de ser un brief.
   - PAGINA (nuevo tipo, para páginas web): titular, subtítulo,
     secciones con su texto final y CTA.
   - CARRUSEL y VIDEO: el dolor en la primera diapositiva o escena.
   - Una función de dominio problemasExtension(pieza), con pruebas
     (RN-63). La vista de la muestra marca con un aviso cada campo
     fuera de rango, sin bloquear (como RN-59).
5. Excel: columnas Dolor, Escena e Indicador en Calendario; los
   dolores de cada etapa en Embudo; los campos de formato separados
   en Piezas. Actualiza RN-47, RN-51 y RN-61.
6. Pantalla: la ficha muestra su lista de dolores; el embudo, los
   dolores de cada etapa; las vistas de la fila y de la pieza, el
   dolor, la escena y los campos nuevos de cada formato.
7. Los esquemas nuevos no leen la ficha, las buyer personas, el
   embudo, las filas ni las piezas ya guardadas. Di en el plan qué
   pasa con ellas hasta regenerar (RN-43).

NO ENTRA
Redactor por pieza, lotes, chequeo.

CÓMO LO COMPRUEBO
- En una entrevista de prueba, las preguntas nuevas aparecen en
  Situación y guardan su cita.
- Regenero la ficha: trae la lista de dolores, y las buyer personas
  no traen dolores fuera de ella.
- Regenero el embudo: cada etapa muestra los dolores que ataca.
- Regenero el esqueleto: las 105 filas traen un dolor válido de su
  buyer persona y una escena concreta; todos los dolores aparecen,
  ninguno pasa del tope y ninguna fila dice "suma a".
- Regenero la muestra: cada post con imagen trae titular (hasta 8
  palabras), apoyo (hasta 15), una descripción visual de hasta 40
  palabras que Canva o un generador entienden sin contexto y un cuerpo
  de 80 a 150 palabras; el blog trae un borrador de 700 a 900
  palabras, no instrucciones; ningún campo que se publica trae
  indicaciones de montaje.
- npm run verificar verde.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Es una rebanada grande: si el plan
pasa de unos 25 archivos, propón partirla en 9a (entrevista, ficha,
buyer personas y embudo) y 9b (calendario, formatos y Excel).
Presenta el plan y espera mi aprobación.
```
