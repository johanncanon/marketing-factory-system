# Rebanada V3-5 · Panel de ayuda y botón «Ayúdame»

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-4.

```
Rebanada V3-5. Requiere la V3-4 cerrada. Lee CLAUDE.md y, en
docs/v3/reglas-entrevista.md, las secciones E y H, más RE-24 (la
ayuda), RE-43, RE-44, RE-45 y RE-47 (la ayuda), y RE-51, RE-65 y
RE-70, que valen para todas. En docs/reglas-de-negocio.md, RN-06 y
RN-74. Lee el contrato de cada objetivo («no sé» probable y ayuda) en
los 6 guiones, docs/v3/ensayos/aprendizajes.md (secciones 4 y 5) y,
en docs/v3/pantalla.md, la sección 6 (la parte de la pantalla que
construye esta rebanada, RE-70).
Consulta la skill tarea-de-ia si el esquema del turno cambia.
Revisa components/entrevista/panel-consultor.tsx,
components/entrevista/chat.tsx, app/proyectos/[id]/entrevista/page.tsx,
app/api/entrevista/route.ts, app/acciones/entrevista.ts,
src/servicios/entrevista.ts, src/dominio/entrevista.ts,
src/bd/mensajes.ts y prisma/schema.prisma.

OBJETIVO
Que, cuando el dueño se traba, la ayuda le llegue al consultor y no
a la pantalla del dueño, con lo que hace falta para darla en
segundos; y que el consultor pueda pedir una ayuda cuando ve en la
cara del dueño que no entendió.

ENTRA
1. La ayuda va al consultor (RE-43): un turno con movimiento
   «ayudar» no publica una pregunta nueva al dueño. El panel, cerrado
   por defecto (RN-06), se abre solo cuando hay que ayudar.
2. La ayuda en el panel (RE-24, RE-44), arriba: qué falta, para qué
   sirve, el tipo de «no sé», la ayuda sugerida del tipo que le toca
   (marco, método o criterio) y el conteo de ayudas del objetivo
   («1 de 2»). Con «2 de 2», el panel avisa que la próxima ayuda deja
   el objetivo como hipótesis (Supuesto: el conteo y el aviso,
   pantalla.md, sección 6).
   - En las decisiones de precio, el panel propone por sí mismo el
     argumento de valor, conectado con los costos del problema de
     Situación, y un extra en vez de un descuento (RE-44).
   - En Control, propone lo que se mide según la etapa del negocio
     (RE-44, RE-56).
3. «Mostrar al dueño…» abre la ayuda en una caja editable; al
   confirmarla, aparece en la pantalla del dueño marcada «Idea del
   consultor» (RE-43; Supuesto: el botón y la caja editable,
   pantalla.md, sección 6).
4. Debajo, en secciones plegables con títulos neutros (decidido por
   el usuario): la lectura de la respuesta y el movimiento, el modelo
   del negocio (RE-12), la línea de los segundos de la última
   pregunta (ya la llevó al panel la V3-3), la nota de trabajo y
   las pistas, las tensiones (solo para el consultor) y «Por
   confirmar». Se conserva lo de la v1:
   datos con sus citas, observaciones, respuestas sin anotar, avisos
   (con los de la v3) y costo, con el aviso del 80 % del tope
   (RN-74).
5. «Ayúdame» (RE-45) en la cabecera del panel: prepara una ayuda para
   el objetivo en curso, sin respuesta nueva del dueño, y cuenta para
   el límite de 2 ayudas. Si falla, el aviso va al panel con
   «Reintentar» y el intento no cuenta (Supuesto, pantalla.md,
   sección 9).
6. conAyuda (RE-47): la respuesta del dueño después de una ayuda
   queda marcada.

NO ENTRA
La tabla de sectores y la recomendación de redes (V3-6), aunque la
recomendación se mostrará con este mismo «Mostrar al dueño…».
Registrar quién habló (rebanada futura, RE-47).

EVALS
Casos de casos.md (RE-69), con su «Qué debe pasar»:
- RE-24: C-10, C-14, C-17, C-36 y C-37 (el tipo de «no sé» y su
  ayuda);
- RE-43: C-10 y C-36 (la ayuda la dice el consultor);
- RE-44: C-19 (las tensiones van primero al consultor), C-22 (el
  argumento de valor del precio) y C-37 (lo que se mide según la
  etapa).
Más los casos de ayudas que escribió la V3-3 (desde C-42).
Pruebas que piden las reglas:
- RE-43: un turno con «ayudar» no publica una pregunta nueva.
- RE-44: el panel recibe los tres campos de la ayuda cuando el
  movimiento es «ayudar».
- RE-45: «Ayúdame» produce una ayuda para el objetivo en curso, sin
  respuesta nueva, y cuenta para el límite.
- RE-47: un mensaje del dueño después de una ayuda queda marcado
  conAyuda.

CÓMO LO COMPRUEBO (30 segundos, desde un punto de guardado)
- Desde una copia antes de un «no sé», respondo «no sé»: el panel se
  abre con la ayuda y la pantalla del dueño no cambia.
- «Mostrar al dueño…», edito una palabra y confirmo: el dueño ve
  «Idea del consultor».
- Toco «Ayúdame» dos veces en el mismo objetivo: el conteo llega a
  «2 de 2» y avisa; la tercera deja el objetivo como hipótesis.
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- Nada nuevo. Si la V3-3 dejó ayudas sin decidir, se cierran antes
  de esta rebanada.

REGLAS
Sigue CLAUDE.md. No hagas commit. Presenta el plan y espera mi
aprobación. Pide permiso antes de cualquier comando que gaste.
```
