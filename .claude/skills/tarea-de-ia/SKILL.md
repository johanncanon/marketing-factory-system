---
name: tarea-de-ia
description: Procedimiento para agregar o cambiar una llamada a la IA (una tarea de src/ia/tareas.ts) con su prompt, su esquema de salida y sus pruebas. Úsala cuando la tarea cree o modifique prompts, esquemas de salida o llamadas a Claude.
---

# Agregar o cambiar una tarea de IA

1. **Define la tarea** en `src/ia/tareas.ts`:
   - id, modelo, esfuerzo y `maxTokens`;
   - deja margen en `maxTokens` para el razonamiento;
   - si el modelo o el esfuerzo no están definidos en `docs/rebanadas.md` ni en las reglas, pregunta.
2. **Escribe el esquema de salida** con Zod, en `src/ia/esquemas/<tarea>.ts`:
   - debe ser compatible con las salidas estructuradas nativas;
   - revisa las limitaciones de JSON Schema con la skill `claude-api`;
   - si una restricción no está soportada (por ejemplo, un número exacto de elementos), valídala después con Zod y trata el incumplimiento como error.
3. **Escribe el prompt** en `src/ia/prompts/<tarea>.ts`:
   - exporta `id`, `version` y una función que arma el texto;
   - en español neutro;
   - lo estable va primero (instrucciones, guion, catálogo) y lo variable al final, para aprovechar el caché;
   - sube `version` cada vez que cambie el texto.
4. **Haz la llamada** solo a través de `src/ia/puerta.ts`, y siempre desde un servicio.
5. **Prueba con un modelo simulado**, en `src/servicios/<tema>.test.ts`. Cubre cuatro casos:
   - respuesta válida;
   - salida que no cumple el esquema;
   - respuesta truncada;
   - rechazo.

   Nunca llames a la API real en las pruebas.
6. **Resuelve las dudas técnicas:**
   - sobre la API de Anthropic, con la skill `claude-api`;
   - sobre el AI SDK, con su skill y con `node_modules/ai/docs/`.
7. **Verifica.** Corre `npm run verificar`. Si quieres probar con la API real, pide permiso antes.
