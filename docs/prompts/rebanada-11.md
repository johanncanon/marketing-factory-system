# Rebanada 11 · Chequeo con estándar

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la rebanada 10.

**Antes de pegarlo:** cierra en `docs/reglas-de-negocio.md` los rangos de extensión de cada formato (hoy no están definidos).

```
Rebanada 11. Requiere la 8, la 9 y la 10 cerradas. Lee CLAUDE.md y,
en docs/reglas-de-negocio.md, RN-52, RN-53 y la regla de rangos de
extensión por formato. Revisa
src/dominio/chequeo.ts, src/servicios/chequeo.ts,
src/ia/prompts/plan-chequeo.ts y plan-reescritura.ts, y
src/ia/esquemas/plan-chequeo.ts.

OBJETIVO
Que el chequeo mida la calidad contra la voz y tono de marca y el dolor de la
fila, no contra el gusto del modelo. Hoy el prompt dice "no castigues
el estilo": aprobó 35 de 36 piezas, incluidas 14 que no se pueden
publicar. Y rechazó la #33 por frases que sí están en las personas:
recibe la persona de la pieza, pero su respaldo es solo la ficha y los
datos de la marca.

ENTRA
1. Código (chequearEstructura, sin IA). Rechaza:
   - marcas de brief ("Explique", "Describa", "Cierre:", "Brief");
   - persona gramatical distinta a la de la voz y tono de marca
     ("nosotros" en un negocio de una persona). Solo por pronombres y posesivos
     (nosotros, nuestro, nuestra…): los verbos conjugados dan falsos
     positivos;
   - cuerpos sin saltos de párrafo;
   - extensión fuera del rango de su formato (RN-63); titular de
     imagen de más de 8 palabras;
   - frases de la lista "prohibido" de la voz y tono de marca.
   Son protecciones baratas, no la medida de calidad.
2. Revisor (plan.chequeo, misma llamada a Sonnet, nueva versión; hoy es la 3):
   - recibe la voz y tono de marca, la buyer persona completa, el
     dolor y la escena de la fila; el respaldo incluye las buyer
     personas;
   - se quita "No castigues el estilo"; se pone "juzga contra la voz
     y tono de marca y el dolor de la fila, no contra tu gusto";
   - responde sí o no a: ¿ataca el dolor de la fila?; específica (la
     escena solo la vive esta persona); útil (sirve aunque nunca
     contrate); sobria (sin promesas ni adjetivos de venta; el negocio
     al final o ausente); con criterio (defiende una postura de la
     voz y tono de marca); ¿suena a esa voz?;
   - el comentario nombra la prueba que falló.
3. Reescritura (RN-53): recibe las pruebas fallidas, la voz y tono de marca,
   el dolor y la escena de la fila, y corrige solo eso. Se quita
   "Imita el tono, el largo y la estructura de la pieza de muestra"
   de plan-reescritura.ts: la muestra es referencia de voz, no de
   estructura. Sigue el máximo de un intento.
4. Actualiza RN-52 y RN-53.

NO ENTRA
Enviar el chequeo en lote, más agentes o skills de validación.

CÓMO LO COMPRUEBO
- Paso por el chequeo las 36 piezas viejas de Software Factory (del
  respaldo o del Excel guardado antes de la rebanada 8): las 14 en
  modo brief y los 9 bloques sin saltos fallan en código; la #33 ya
  no falla por frases que están en las personas.
- Las piezas buenas de referencia (#10, #11, #14) pasan.
- Las piezas nuevas (redactadas en la rebanada 10) se revisan con el
  mismo estándar.
- En LlamadaIa, el costo del chequeo por pieza no sube.
- npm run verificar verde.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Presenta el plan y espera mi
aprobación.
```
