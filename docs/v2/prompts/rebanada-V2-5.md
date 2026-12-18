# Rebanada V2-5 · Ficha v2

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V2-3 y la V2-4. Si alguna de las dos cambió la ruta o la meta pendiente, ajusta antes este prompt.

```
Rebanada V2-5. Requiere la V2-3 y la V2-4 cerradas. Lee CLAUDE.md y, en
docs/v2/reglas-entrevista.md, RE-32, RE-34, RE-45 y RE-60. En
docs/reglas-de-negocio.md, RN-42, RN-43, RN-62 y RN-64. Lee los
catálogos v2 (sección 4 de docs/v2/guiones/). Usa la skill
tarea-de-ia.
Revisa src/ia/prompts/plan-ficha.ts, src/ia/esquemas/plan-ficha.ts,
src/servicios/plan.ts (llamadaFicha), components/plan/vista-ficha.tsx,
src/excel/hojas.ts (hoja Ficha), src/servicios/excel.ts, la ruta de
canales de la V2-4 y la pantalla de "Entrevista completa".

OBJETIVO
Que la ficha de un proyecto v2 entienda los datos nuevos de la
entrevista y lleve la ruta de canales y el recordatorio de la meta sin
número, en la app y en el Excel, sin cambiar las fichas v1.
La ficha ya usa el catálogo de la versión desde la V2-1.

ENTRA
1. Prompt de ficha para la v2, con id propio o versión nueva, que
   entrega el resolver. Entiende el tipo de cliente, el sector, cómo lo
   descubren y dónde se informan, por qué lo eligen y por qué no le
   compran, el canal de cierre y el obstáculo (RE-60). Los dolores
   siguen como hoy (RN-64 y RE-34). La v1 sigue con su prompt actual.
2. Sección "Redes: recomendación y elección" con la ruta por etapa
   (RE-45). La arma el código con la función de la V2-4, no la IA. Se
   ve en la ficha de la app y en la hoja Ficha del Excel.
3. Meta sin número (RE-32): recordatorio visible al terminar la
   entrevista y "el número de la meta" en los pendientes de la ficha.
4. Compatibilidad: las fichas v1 ya aprobadas se ven igual y no tienen
   sección de redes.

NO ENTRA
El calendario y el redactor (V2-7). Cambios en buyer personas o
embudo.

CÓMO LO COMPRUEBO
- En el proyecto v2 de prueba genero la ficha: trae la sección de
  redes con lo recomendado, lo elegido y la ruta por etapa. La hoja
  Ficha del Excel muestra lo mismo.
- Si la meta quedó sin número, veo el recordatorio al terminar la
  entrevista y en los pendientes de la ficha.
- Software Factory (v1): su ficha se ve igual.
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md y sus reglas de IA. Alcance mínimo. Si una RE no se
puede cumplir tal como está escrita, detente y pregúntame. Presenta el
plan y espera mi aprobación.
```
