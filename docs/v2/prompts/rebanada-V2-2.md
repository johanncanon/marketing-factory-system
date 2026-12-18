# Rebanada V2-2 · Preguntas fijas, botones y dictado

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V2-1. Si en la V2-1 cambió algo del resolver o del catálogo, ajusta antes este prompt.

```
Rebanada V2-2. Requiere la V2-1 cerrada. Lee CLAUDE.md y, en
docs/v2/reglas-entrevista.md, RE-22 a RE-25, RE-27 y RE-28. Lee la
sección 2 y la tabla de temas de la sección 3 de cada archivo de
docs/v2/guiones/, y la sección 2 de docs/v2/sectores.md.
Revisa src/dominio/tipos.ts (esquemaGuionFase), src/dominio/entrevista.ts
(datosPorNoSe como modelo), src/servicios/entrevista.ts
(crearPrimeraPregunta, siguientePregunta, procesarNoSe y
transmitirTurno), app/api/entrevista/route.ts,
components/entrevista/chat.tsx, components/ai-elements/prompt-input.tsx,
components/ui/select.tsx y src/bd/mensajes.ts.

OBJETIVO
Que las preguntas fijas de la v2 salgan del guion con su texto, sus
botones y su variante sin clientes; que tocar un botón guarde el dato
sin IA; que la v2 no tenga "No sé", y que el dueño pueda dictar sus
respuestas.

ENTRA
1. Ampliar GuionFase solo con campos opcionales, para que la v1 no
   cambie:
   - una pregunta fija por tema, con textos por trato y, si la trae,
     su variante sin clientes;
   - botones: etiqueta, clave y valor;
   - el selector de sector y los botones de tipo de cliente de la 1.
   Transcribe los guiones v2 a ese formato.
2. Dominio, con pruebas que citen la regla:
   - RE-24: el dato de un botón queda RESPONDIDO, con la etiqueta como
     cita, sin extractor;
   - RE-25 (primera parte): el siguiente tema es el primero, en el
     orden del guion, con claves obligatorias pendientes. Si ese tema
     tiene pregunta fija y todavía no se hizo, va la fija, sin IA;
   - RE-22: la variante sin clientes se usa cuando tieneClientes vale
     AUN_NO.
3. Servicio y ruta: nuevas acciones de turno para un botón y para el
   sector. Guardan el dato y siguen el flujo normal del turno. Las
   preguntas de la IA siguen como hoy hasta la V2-3.
4. Pantalla v2:
   - botones bajo la pregunta;
   - en la 1: botones de tipo de cliente, selector de sector (con
     "Otro", que abre una caja y guarda situacion.sectorOtro) y la
     caja de texto;
   - en la 5, sin clientes: el texto "lograr primero" y sin el botón
     "Que mis clientes vuelvan" (RE-22);
   - en la 14: botones y caja de texto para una fecha exacta;
   - sin botón "No sé" (RE-28). En la v1 sigue.
5. Dictado (RE-27), solo en proyectos v2:
   - botón de micrófono en la caja, con el reconocimiento de voz del
     navegador, en español (es-CO);
   - el texto se agrega a la caja sin borrar lo escrito, se revisa y
     se envía como siempre;
   - si el navegador no lo soporta, el botón no aparece.
   Antes de escribirlo, revisa si AI Elements ya trae un botón de voz
   para Prompt Input; si hay que instalar algo, pide permiso.

NO ENTRA
Prompts v2 y la elección de claves de las preguntas de la IA (V2-3).
La tarjeta del sector (V2-4). Cambios en la v1.

CÓMO LO COMPRUEBO
- Proyecto v2: la primera pregunta tiene 4 botones. Toco "Todavía no"
  y el panel muestra tieneClientes = AUN_NO con la cita "Todavía no",
  sin llamadas nuevas a la IA en el costo.
- La pregunta 1 sale en su versión sin clientes, con los botones de
  tipo de cliente y el selector de sector.
- En la v2 no hay "No sé"; en un proyecto v1 sí.
- Dicto una respuesta en Chrome, la corrijo en la caja y la envío. En
  Firefox no aparece el micrófono.
- Un proyecto v1 funciona igual que antes.
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Si una RE no se puede cumplir tal como
está escrita, detente y pregúntame. Presenta el plan y espera mi
aprobación.
```
