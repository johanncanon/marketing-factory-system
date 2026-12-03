# Rebanada 10 · Redactor por pieza y lotes

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar las rebanadas 8 y 9.

```
Rebanada 10. Requiere la 8 y la 9 cerradas. Lee CLAUDE.md,
docs/arquitectura.md y, en docs/reglas-de-negocio.md, RN-43, RN-50,
RN-52, RN-54, RN-70 y RN-71. Revisa src/servicios/piezas.ts, src/dominio/piezas.ts,
src/ia/prompts/plan-piezas.ts, src/ia/puerta.ts, src/ia/tareas.ts,
src/ia/precios.ts, src/bd/piezas.ts, src/bd/llamadas-ia.ts,
prisma/schema.prisma y components/plan/piezas.tsx.

OBJETIVO
Que cada pieza se redacte enfocada en su fila, sin copiar lo que el
modelo acaba de escribir. Hoy plan.piezas redacta un mes (unas 12
piezas) en una sola respuesta con Haiku: en el mes 2, desde la pieza
15 todo sale como brief; en el mes 3, 9 de 12 salen como un bloque
sin saltos de línea. Como prueba, enviar las piezas por la API de
lotes de Anthropic (Message Batches) para pagar la mitad.

ENTRA
1. Una petición por pieza. Cada una recibe:
   - en la parte estable (con caché): instrucciones, ficha, personas,
     voz y tono de marca, datos de la marca y la muestra;
   - en la parte variable: su fila (con dolor y escena), los ganchos,
     CTA y estructuras ya usados.
   El prefijo estable es idéntico en todas, para que la caché sirva.
2. La muestra es referencia de voz, no de estructura. Quitar de
   plan-piezas "imita su tono, su largo, su estructura y su manera de
   abrir y cerrar". Versión 2 del prompt.
3. Repertorio de estructuras por tipo de formato, en src/config (ej.:
   síntoma → causa → señal; mito → realidad; escena → lección;
   pregunta → criterio; comparación de dos caminos). La pieza devuelve
   el id de la estructura que usó; el código no repite la misma para
   la misma persona dos veces seguidas.
4. Modelo: plan.piezas pasa a claude-sonnet-5-5 en tareas.ts.
5. Modo de envío, en tareas.ts: "lote" o "directo". Por ahora
   "lote". Con "directo" se envían las peticiones normales, 3 a la vez
   (como PIEZAS_A_LA_VEZ del chequeo).
6. Lote:
   - "Redactar mes" crea un lote con una petición por fila; custom_id
     = número de fila. Se guarda un registro del lote (id de
     Anthropic, proyecto, mes, estado, fecha).
   - Las filas quedan en estado EN_LOTE. La pantalla lo muestra y
     consulta el estado cada 60 segundos mientras está abierta, más un
     botón "Consultar lote". La consulta la hace el servidor.
   - Al terminar, cada resultado se valida y se guarda por separado.
     Una pieza fallida o inválida vuelve a "sin redactar"; no bloquea
     a las demás.
   - RN-43: si el esqueleto o la muestra cambiaron mientras tanto, no
     se guarda nada del lote.
   - @ai-sdk/anthropic 4.0.108 trae experimental_batch() (ver
     node_modules/@ai-sdk/anthropic/dist/index.d.ts). Verifica si
     sirve antes de proponer otra dependencia; si no, propone la
     oficial con su versión exacta. Todo pasa por puerta.ts.
   - Tope (RN-71): antes de crear el lote, revisa el costo máximo
     estimado de todas sus peticiones juntas.
   - En lotes la caché es de mejor esfuerzo: no la des por segura.
7. Costos: precios.ts suma la tarifa de lote (50 % de entrada y
   salida; se combina con la caché). Cada petición queda en LlamadaIa
   con su costo real.
8. Actualiza RN-50 y RN-70 y docs/arquitectura.md. En RN-52, quita
   "más capaz que el modelo que redacta": desde aquí redacta Sonnet,
   el mismo modelo del chequeo.
9. En docs/producto.md y README.md, actualiza el principio "el modelo
   fuerte decide y el barato produce el volumen" y la línea de modelos
   por tarea.

NO ENTRA
El chequeo en lote (sigue directo), cambios a esqueleto o muestra.

CÓMO LO COMPRUEBO
- Redacto el mes 1 de Software Factory: se crea el lote, la pantalla
  muestra "en lote" y, al terminar, aparecen las piezas.
- Ninguna pieza sale como brief ni como bloque sin saltos; ningún
  gancho ni estructura se repite seguido para la misma persona.
- En LlamadaIa, el costo por pieza ronda la mitad del directo y hay
  lecturas de caché. Anota el costo total del mes (nota 14 de
  notas/mejoras.md).
- Prueba A/B: redacto el mes 2 con modo "directo" y comparo.
- Cierro el navegador durante el lote: al volver, las piezas están.
- npm run verificar verde.

REGLAS
Sigue CLAUDE.md. Alcance mínimo. Presenta el plan y espera mi
aprobación.
```
