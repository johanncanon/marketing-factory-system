# Rebanada V3-2 · Preguntas de botón, selector de sector y dictado

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-1.

```
Rebanada V3-2. Requiere la V3-1 cerrada. Lee CLAUDE.md y, en
docs/v3/reglas-entrevista.md, RE-25, RE-46, RE-64 y RE-73 (el
botón), más RE-51, RE-65 y RE-70, que valen para todas. Lee la
sección 2 («Preguntas de botón») de los 6 guiones de
docs/v3/guiones/, la sección 1 de docs/v3/sectores.md y, en
docs/v3/pantalla.md, las secciones 2 y 4 (la parte de la pantalla
que construye esta rebanada, RE-70).
Revisa components/entrevista/chat.tsx,
components/ai-elements/suggestion.tsx,
components/ai-elements/prompt-input.tsx,
app/proyectos/[id]/entrevista/page.tsx, app/acciones/entrevista.ts,
app/api/entrevista/route.ts, src/servicios/entrevista.ts,
src/dominio/entrevista.ts y el catálogo v3 que dejó la V3-1 en
src/config/.

OBJETIVO
Que los datos cerrados de la v3 se respondan con botones, sin IA, y
que la caja de respuesta reciba el dictado del sistema operativo, sin
botón «No sé».

ENTRA
1. Preguntas de botón (RE-64), con su texto para USTED y para TU,
   sin IA, cada una con su caja de texto opcional:
   - Situación: B1 a B3 juntas, en la primera pantalla de la fase,
     antes de la primera pregunta de la IA. B4 aparece debajo solo
     con «Otro» (pantalla.md, sección 2).
   - Objetivos: B1 es la primera pantalla de la fase. «Que mis
     clientes vuelvan» aparece solo si el negocio tiene clientes
     (C-13).
   - Táctica B1 y Estrategia B1 quedan transcritas y con su
     componente listo. Las lanza el motor de la V3-3, porque
     dependen de la agenda: Táctica cuando llega a O4, Estrategia
     solo si O3 no dejó claro el trato (Supuesto: el reparto entre
     la V3-2 y la V3-3).
   - Lo que el dueño escribe en la caja se guarda junto con el
     botón, en la misma respuesta (Supuesto, pantalla.md, sección
     2). Que en Táctica B1 se guarde la
     cifra dicha y no solo el rango (C-25) lo resuelve el extractor
     de la V3-3.
2. Selector de sector (B3 y B4): los 15 sectores en el orden y con
   los valores de docs/v3/sectores.md, sección 1, más «Otro».
   - Con «Otro», la caja de B3 pide qué hace el negocio y es
     obligatoria para continuar (RE-73).
   - B4 lleva «Ninguno se parece» (NINGUNO) (RE-73), al final y
     separado de los sectores (Supuesto: la posición, pantalla.md).
     En esta rebanada solo se guarda el botón; el chip con el
     nombre del sector nuevo llega en la V3-3.
3. Sin «No sé» (RE-25): la pregunta v3 no ofrece ese botón, y el
   servicio de la v3 no usa el atajo de datosPorNoSe. La v1 sigue
   igual.
4. Dictado (RE-46, decidido por el usuario): el del sistema
   operativo, sin código de dictado en la app. La caja recuerda el
   atajo, y Enter envía y Shift+Enter hace salto de línea (RN-13,
   pantalla.md, sección 4).

NO ENTRA
El turno de la IA y la agenda en movimiento (V3-3), la suposición
del sector y la tarjeta (V3-6), cualquier llamada a la IA nueva.

EVALS
Las preguntas de botón no usan IA, así que aquí no corren casos de
casos.md. De los que cita RE-64, C-13 y C-25 (el botón con su caja)
se evalúan con el extractor en la V3-3, y C-04 (los botones de la
suposición del sector) en la V3-6. Aquí basta con que el botón y la
caja lleguen juntos a la respuesta guardada.
Prueba que pide la regla:
- RE-25: la pregunta v3 no ofrece «No sé»; el servicio v3 no tiene
  el atajo de datosPorNoSe.
Pruebas propuestas para esta rebanada (las reglas no las piden):
- cada pregunta de botón tiene texto para USTED y para TU, y sus
  valores son los del catálogo v3 (RE-64);
- con «Otro», sin texto en la caja no se puede continuar (RE-73 y
  guion de Situación, B3).

CÓMO LO COMPRUEBO (30 segundos)
- En un proyecto v3 de prueba, la primera pantalla de Situación
  muestra B1 a B3. Elijo «Otro»: aparece B4 con «Ninguno se
  parece». Sin escribir qué hago, «Continuar» no se habilita.
- Dicto una respuesta con el dictado del equipo: el texto llega a la
  caja. No hay botón «No sé».
- Cambio el trato a TU en otro proyecto: los textos cambian.
- npm run verificar verde.

DECIDIDO POR EL USUARIO (27 de diciembre de 2026)
- Después de la primera pantalla de botones, y mientras no exista el
  turno de la V3-3, se guarda lo respondido y se muestra el aviso
  «La entrevista v3 sigue en construcción».

PENDIENTE (pregúntame antes de construirlo)
- Los valores en el código de los sectores son Supuesto
  (sectores.md, sección 1): confírmalos conmigo en el plan.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Presenta el plan y espera mi
aprobación.
```
