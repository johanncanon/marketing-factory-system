# Rebanada 1b · Pantalla de la entrevista de Situación

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la 1a: si en la 1a cambió algo del motor, avísame antes para ajustar este prompt.

```
Rebanada 1b. Lee CLAUDE.md, docs/arquitectura.md y en
docs/reglas-de-negocio.md las reglas RN-05, RN-06, RN-12, RN-13, RN-15,
RN-16, RN-23, RN-24 y RN-74. Revisa src/servicios/entrevista.ts: esta
rebanada solo agrega pantalla y no cambia el motor.

OBJETIVO
Que el consultor y el dueño hagan la entrevista de Situación en el
navegador, usando el motor de la rebanada 1a.

ENTRA
1. Al crear un proyecto se elige el trato (usted o tú), con usted por
   defecto (RN-05).
2. app/proyectos/[id]/entrevista/page.tsx y app/api/entrevista/route.ts.
   La ruta transmite en streaming lo que devuelven los servicios; no tiene
   lógica propia.
3. Chat con los componentes de AI Elements (Message, Suggestion y Prompt
   Input):
   - la pregunta aparece mientras se genera y las sugerencias aparecen al
     completarse;
   - tocar una sugerencia agrega su texto al final de la caja, sin borrar
     lo escrito (RN-13);
   - Enter envía y Shift+Enter hace salto de línea;
   - se registran las sugerencias usadas.
4. Botón fijo "No sé" que llama a procesarNoSe (RN-12).
5. Mientras corre la extracción se muestra "Anotando la respuesta…",
   en forma neutra, sin tú ni usted (RN-15).
6. Avance siempre visible: "3 de 6 temas", con la lista de temas
   marcados (RN-06). Usa el nombre visible del guion. Cuenta solo los
   temas CUBIERTOS; los A_MEDIAS se marcan aparte en la lista ("a
   medias").
7. Panel del consultor, cerrado por defecto, que se abre con un botón
   (RN-06). Muestra:
   - los datos vigentes con su estado y su cita, y "con duda" si son
     tentativos;
   - las observaciones acumuladas;
   - los avisos de la pregunta actual (jerga, longitud);
   - el costo acumulado del proyecto;
   - el aviso al llegar al 80 % del tope (RN-74).
8. Fallos (RN-23):
   - si la extracción falla, la entrevista sigue y el panel muestra un
     botón "Reprocesar";
   - si falla la pregunta, aparece un botón "Reintentar".
9. Reanudación (RN-24): al abrir el proyecto se ven la misma pregunta
   pendiente y sus mismas sugerencias, leídas de la base de datos.
10. Cuando la fase cierra (RN-16), se muestra "Situación completa" y la caja
    de respuesta se desactiva. El cierre formal llega en la rebanada 2.

NO ENTRA
Cierre formal y propósito refinado (rebanada 2), otras fases (rebanada 3),
matriz, estilos elaborados (rebanada 7).

CÓMO LO COMPRUEBO
- Hago la entrevista completa de Situación como el dueño de una cafetería
  ficticia que ya tiene clientes.
- Combino dos sugerencias en una respuesta. Uso "No sé" una vez y compruebo
  que se repregunta una sola vez, de forma más fácil.
- Cierro la pestaña a mitad de la entrevista. Al volver, veo la misma
  pregunta y las mismas sugerencias.
- El panel muestra cada dato con su cita y el costo. Con un tope muy bajo
  en .env, aparece el aviso del 80 %.
- Anoto cuánto tarda en aparecer cada pregunta después de enviar una
  respuesta.
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. Presenta el plan y espera mi aprobación.
```
