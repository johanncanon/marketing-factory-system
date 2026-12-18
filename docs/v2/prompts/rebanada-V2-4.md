# Rebanada V2-4 · Tabla de sectores, tarjeta y ruta de canales

Pega en Plan Mode solo el texto que está dentro del recuadro. Puede ir después de la V2-2, en paralelo con la V2-3. Si validaste o cambiaste filas de la tabla de sectores, primero actualiza `docs/v2/sectores.md`.

```
Rebanada V2-4. Requiere la V2-2 cerrada. Lee CLAUDE.md y, en
docs/v2/reglas-entrevista.md, RE-33 y RE-40 a RE-44. Lee
docs/v2/sectores.md completo y la pregunta 12 de
docs/v2/guiones/tactica.md. Usa la skill regla-de-negocio.
Revisa src/config/intencion.ts y calendario.ts (como modelo de tabla de
configuración), el resolver de la V2-1,
components/entrevista/chat.tsx y panel-consultor.tsx, y
src/servicios/entrevista.ts (estadoEntrevista).

OBJETIVO
Que el dueño, antes de elegir sus redes, vea lo que suele funcionar en
su sector frente a cómo le llegan hoy sus clientes, y que el código
arme su ruta de canales por etapa.

ENTRA
1. src/config/sectores.ts: la tabla de docs/v2/sectores.md (secciones
   2 a 6) como datos validados con Zod, con fuente y evidencia por
   fila. Prueba: los ids coinciden con las opciones de
   situacion.sector.
2. Dominio, con pruebas que citen la regla:
   - tarjeta del sector (RE-41 y RE-43): las filas según el tipo de
     cliente; con "Ambos", las dos; con "Empresas" sin fila, la de
     personas con la nota "sin datos para empresas"; con "Otro", sin
     recomendación; la nota de Colombia cuando la red principal es
     Instagram;
   - ruta de canales (RE-42, RE-44 y RE-33): las 4 etapas RACE, con lo
     recomendado y lo elegido por separado, a partir de la fila del
     sector y de las claves que nombra RE-42.
3. Pantalla v2:
   - la tarjeta aparece antes de la pregunta 12, sin IA y fuera del
     límite de palabras;
   - la ruta armada se ve en el panel del consultor al cerrar Táctica.

NO ENTRA
La ruta en la ficha y en el Excel (V2-5). El calendario y el redactor
(V2-7). Cambios en la v1.

CÓMO LO COMPRUEBO
- Proyecto v2 de bienes raíces que vende a personas: antes de la 12
  veo una tarjeta como el ejemplo de docs/v2/guiones/tactica.md.
- Con "Otro", la tarjeta solo muestra cómo le llegan hoy sus clientes.
- Con finanzas y "Ambos", veo las dos filas.
- Elijo una red que el sector no recomienda: se acepta sin comentarios.
- El panel muestra la ruta por etapa.
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. No inventes datos de la tabla: copia
solo lo de docs/v2/sectores.md. Si una RE no se puede cumplir tal como
está escrita, detente y pregúntame. Presenta el plan y espera mi
aprobación.
```
