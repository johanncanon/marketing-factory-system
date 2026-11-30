# Rebanada 5 · Muestras, lotes, chequeo y reescritura

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la rebanada 4.

```
Rebanada 5. Lee CLAUDE.md, la sección 5 de docs/producto.md, en
docs/reglas-de-negocio.md las reglas RN-43 y RN-49 a RN-55, y en
notas/mejoras.md las notas 8 (paquete del redactor) y 9 (skills).

OBJETIVO
Redactar todas las piezas del calendario aprobado, guiadas por muestras,
y revisarlas: el código chequea la estructura, Haiku la semántica y
Sonnet reescribe una vez lo que falla.

ENTRA
1. Capa 5, MUESTRA, dentro del mismo mecanismo de entregables
   (src/servicios/plan.ts): una pieza por combinación canal + formato del
   esqueleto (RN-49), con la tarea plan.muestras. Se aprueba o se
   regenera con instrucción. Exige el esqueleto aprobado.
2. Modelos Pieza y ChequeoPieza, con su migración:
   - una Pieza por fila del esqueleto, con el índice de la fila,
     contenido JSON, estado e intentos de reescritura;
   - el origen de cada pieza: de qué datos guardados viene (RN-54).
3. Estructura de la pieza (RN-51), con esquemas Zod:
   - común: idea central, gancho, cuerpo, CTA y hashtags;
   - más los campos propios de cada formato;
   - el blog se entrega como brief.
4. Redacción en lotes por mes (RN-50), con la tarea plan.piezas:
   - solo las filas sin pieza;
   - se pasan los ganchos ya usados;
   - el redactor recibe el paquete de la nota 8: la fila, la persona
     completa, la muestra del mismo canal y formato, y los datos
     originales de tono, trato, qué evitar, propuesta de valor y
     productos, con sus citas.
   - tono según RN-55.
5. Chequeo (RN-52):
   - el estructural en src/dominio/chequeo.ts, con sus pruebas;
   - el semántico con la tarea plan.chequeo.
6. Reescritura (RN-53), con plan.reescritura: un intento como máximo.
   Si vuelve a fallar, la pieza queda en revisión humana.
7. Cascada (RN-43): regenerar el esqueleto o la muestra deja
   desactualizadas las piezas.
8. En la página del plan:
   - la muestra como capa 5;
   - las piezas por mes, con su estado y el resultado del chequeo;
   - un botón "Redactar mes N".

NO ENTRA
Excel (rebanada 6), edición directa de las piezas, historial de
versiones y modo corto (RN-56), que queda para después.

CÓMO LO COMPRUEBO
Construye en dos tramos y detente al terminar el primero.
- Tramo 1 (muestra y redacción), con Software Factory:
  - genero la muestra: una pieza por canal + formato; la apruebo;
  - redacto el mes 1: unas 12 piezas, cada una con todas sus partes y
    su origen;
  - redacto el mes 2: no repite los ganchos del mes 1.
- Tramo 2 (chequeo y reescritura):
  - reviso un mes: las piezas que fallan se reescriben una vez;
  - las que vuelven a fallar quedan en revisión humana.
- Al final: regenero el esqueleto y las piezas quedan desactualizadas.
- npm run verificar queda verde en cada tramo.

REGLAS
Sigue CLAUDE.md. Alcance mínimo: haz solo lo necesario para esto.
Presenta el plan y espera mi aprobación.
```
