# Rebanada 8 · Voz de marca

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la rebanada 7.

**Antes de pegarlo:** corre `npm run respaldo` y guarda en `respaldos/` el Excel actual de Software Factory (36 piezas). Esa carpeta está fuera de git porque tiene datos del cliente. Las piezas viejas son la referencia para probar la rebanada 11, y la 9 y la 10 las van a reemplazar.

```
Rebanada 8. Lee CLAUDE.md, docs/arquitectura.md y, en
docs/reglas-de-negocio.md, RN-43, RN-49, RN-55 y RN-57. Revisa
src/ia/prompts/plan-muestras.ts, plan-personas.ts y plan-comun.ts,
src/ia/esquemas/plan-pieza.ts y plan-personas.ts, y src/ia/tareas.ts.

OBJETIVO
Que cada proyecto tenga una guía de voz y tono propia, generada una
vez, que reciban el redactor y el revisor. Hoy el "tono" es una frase
del dueño, el trato y una lista de palabras por persona; el redactor
inserta esas palabras ("por etapas" sale 20 veces en 36 piezas).
Una veterinaria y una empresa de software deben sonar distintas solo
por sus datos, sin reglas por sector en el código.

TÉRMINOS
Voz = personalidad fija. Tono = cómo se modula por persona, etapa y
tema. Trato = tú o usted. Agrégalos a docs/producto.md.

ENTRA
1. Esquema guiaVoz, dentro de la muestra (esquemaMuestra):
   - personalidad: 3 a 4 pares "es / no es" (ej.: experto, no
     académico);
   - ejes de tono con su posición: formal-casual, serio-divertido,
     respetuoso-irreverente, sobrio-entusiasta;
   - personaGramatical: "yo" o "nosotros", según quién es el negocio;
   - ritmo: largo de frases y párrafos;
   - tecnicismos: cómo se explica un término de su oficio;
   - metáforas: de qué mundo salen;
   - posturas: lo que la marca defiende (ej.: criterio, no moda);
   - premium: qué significa calidad para esta marca y su público;
   - ajustePorPersona: cómo cambia el tono para cada buyer persona;
   - prohibido: relleno de marketing y frases donde la marca habla de
     sí misma (ej.: "se lo explico sencillo").
   Todo sale de la ficha y de las palabras del dueño con sus citas.
   Nada inventado.
2. plan.muestras pasa a claude-opus-5-5 en tareas.ts (es una llamada
   por proyecto y fija el estándar). Prompt versión 2: primero la
   guía, después las piezas que la ejemplifican.
3. plan-personas, versión 4: el campo tono describe cómo modular la
   voz para ese grupo (temperatura, nivel técnico, qué le da
   confianza), no palabras para insertar. Cambiar personas
   desactualiza lo que sigue (RN-43): está bien.
4. Regla de voz, solo para la muestra: "La guía de voz manda. El tono
   de la persona dice cómo escribir, no palabras que copiar." Va en un
   bloque propio que usa solo plan-muestras. reglasRedaccion no se
   toca: también la usan plan.piezas y plan.reescritura, que reciben
   la guía hasta las rebanadas 10 y 11.
5. La vista de la muestra muestra la guía; se aprueba con ella
   (RN-49). Actualiza RN-49, RN-55 y RN-57 en docs/reglas-de-negocio.md.
   RN-55 dice que el redactor y el revisor usan la guía desde las
   rebanadas 10 y 11.
6. Si un campo de la guía no tiene datos que lo respalden (por
   ejemplo, una postura), dice "sin dato"; no se inventa.
7. La guía es obligatoria en la muestra: una muestra guardada sin
   guía ya no se lee. Di en el plan qué pasa con la de Software
   Factory hasta regenerarla (RN-43 la deja desactualizada al cambiar
   personas).

NO ENTRA
Esqueleto, redactor por pieza, lotes, chequeo, Excel.

CÓMO LO COMPRUEBO
- Regenero personas y muestra de Software Factory: la guía no copia
  frases del campo tono y cada campo cita su origen.
- Creo un proyecto de prueba de otro sector (una veterinaria): su
  guía suena distinta sin tocar código.
- Ninguna pieza de la muestra usa frases de "prohibido".
- Hay pruebas del esquema y npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Presenta el plan y espera mi
aprobación.
```
