# Rebanada V3-7 · Ficha v3

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-6 y de decidir las propuestas de abajo.

```
Rebanada V3-7. Requiere la V3-6 cerrada y las propuestas de reglas
de abajo decididas por mí. Lee CLAUDE.md y, en
docs/v3/reglas-entrevista.md, RE-05 (la ficha v3), RE-02, RE-03 y
RE-33, más RE-51, RE-65 y RE-70, que valen para todas. En
docs/reglas-de-negocio.md, RN-40, RN-41, RN-42, RN-43, RN-45,
RN-48, RN-49 y RN-64. Lee la sección 5 («Catálogo») de los 6
guiones de docs/v3/guiones/: los usos marcados V3-7 son propuestas.
En docs/v3/pantalla.md, la sección 8 (el fin de la entrevista, que
cambia aquí, RE-70).
Consulta la skill tarea-de-ia y la skill regla-de-negocio.
Revisa src/ia/prompts/plan-ficha.ts, src/ia/esquemas/plan-ficha.ts,
src/ia/esquemas/plan-ficha.test.ts, src/ia/prompts/plan-comun.ts,
src/servicios/plan.ts, src/dominio/plan.ts, src/dominio/fases.ts,
components/plan/vista-ficha.tsx, components/entrevista/continuar.tsx,
app/proyectos/[id]/plan/page.tsx, src/excel/hojas.ts y
src/dominio/excel.ts.

OBJETIVO
Que un proyecto v3 entre a la Fase 2: la ficha v3 recibe los datos
vigentes y las devoluciones confirmadas, lee las claves nuevas de la
v3 y sigue leyendo por nombre las 11 claves fijas (RE-03, RE-05).

ENTRA
1. Quitar el bloqueo de RE-05 para los proyectos v3: al confirmar
   Control se ofrece «Ir al plan», como en la v1 (pantalla.md,
   sección 8).
2. Prompt de la ficha v3, entregado por el resolver (RE-02). Recibe
   los datos vigentes y las devoluciones confirmadas de las 6 fases
   (RE-05). Los datos se retoman con sus condiciones (RE-33).
3. Metas por etapa (decidido por el usuario, objetivos.md, sección
   5): la v3 no las pregunta; la ficha v3 las deduce de
   objetivos.metaPrincipal y objetivos.indicador, marcadas como
   propuesta, y el consultor las aprueba con la ficha.
4. Lo que decidas de las propuestas de abajo, y nada más.

NO ENTRA
Calendario, piezas y Control en el plan (V3-8). Cambios a la ficha
de los proyectos v1.

PROPUESTAS DE REGLAS DE LA FASE 2 (Pendiente: las decido yo)
Salen de los usos marcados V3-7 en los catálogos de los guiones. No
toques docs/reglas-de-negocio.md hasta que las decida.
P7-1. La ficha v3 recibe, además de lo que pide RN-42:
      situacion.vendeA, situacion.sector, situacion.sectorNuevo,
      situacion.clientes, situacion.costoProblema,
      situacion.comoLoEncuentran, situacion.comoCompran,
      situacion.seguidores, situacion.interaccionesMes,
      situacion.ventasMes, situacion.clientesQueRepiten,
      estrategia.obstaculo, tactica.precio, tactica.modeloCobro,
      tactica.extraOferta, tactica.redPrincipal,
      tactica.redSecundaria, accion.tareasPrevias,
      accion.capacidadAtencion y control.primerCambio.
P7-2. Las cuatro listas de la ficha (RN-42) parten de las decisiones
      v3: los pilares, de tactica.temas (propuestos y confirmados en
      la devolución de Táctica); los canales, de
      tactica.redPrincipal y tactica.redSecundaria, con su
      condición si vende a «Las dos»; los formatos, de
      tactica.formatosPuede; los dolores, de
      situacion.problemaClientes y situacion.preocupacionesCompra
      (RN-64).
P7-3. Los usos que los catálogos marcan para las buyer personas y el
      embudo (situacion.vendeA, situacion.clientes,
      situacion.costoProblema, situacion.comoLoEncuentran,
      situacion.comoCompran, los números del negocio,
      tactica.redPrincipal, tactica.pasoSiguiente y
      accion.momentosVida) llegan a esas capas a través de la ficha,
      como pide RN-42 («la ficha es la única entrada de las capas 2 a
      4»). Si alguno debe leerse directo, RN-42 cambia.
P7-4. La voz y tono de marca de la muestra (RN-49) recibe
      estrategia.evidenciaVoz, el mensaje real a un cliente.
P7-5. Si cambia la hoja Ficha del Excel con las secciones nuevas.

EVALS
Sin casos de casos.md: la ficha no es una regla de prompt de la
entrevista. Evals de esta rebanada:
- prueba: un proyecto v3 completo genera la ficha; uno v3 incompleto
  no (RE-05);
- prueba: el prompt de la ficha v3 lo entrega el resolver, y la v1
  sigue con el suyo (RE-02);
- prueba del esquema de la ficha con un ejemplo v3;
- revisión a mano de una ficha generada desde un proyecto v3 de
  prueba completo, contra sus devoluciones confirmadas.

CÓMO LO COMPRUEBO (30 segundos, desde un punto de guardado)
- Desde una copia con Control confirmado, veo «Ir al plan» y genero
  la ficha: trae lo que decidí en las propuestas y las metas por
  etapa marcadas como propuesta.
- Un proyecto v1 genera su ficha como antes.
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- P7-1 a P7-5.

REGLAS DE NEGOCIO
Al cerrar, escribe en docs/reglas-de-negocio.md solo las propuestas
que yo haya decidido, en presente y sin historia. No agregues otras.

REGLAS
Sigue CLAUDE.md. No hagas commit. Presenta el plan y espera mi
aprobación. Pide permiso antes de cualquier comando que gaste.
```
