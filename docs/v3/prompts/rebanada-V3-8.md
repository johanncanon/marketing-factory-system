# Rebanada V3-8 · Calendario y piezas con los datos de la v3

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-7 y de decidir las propuestas de abajo.

```
Rebanada V3-8. Requiere la V3-7 cerrada y las propuestas de reglas
de abajo decididas por mí. Lee CLAUDE.md y, en
docs/v3/reglas-entrevista.md, RE-56 (Control en el plan), RE-55 y
RE-33, más RE-51, RE-65 y RE-70, que valen para todas. En
docs/reglas-de-negocio.md, RN-42, RN-45, RN-47, RN-48, RN-51,
RN-62, RN-66 y RN-67. Lee la sección 5 («Catálogo») de los guiones
de Táctica, Acción y Control en docs/v3/guiones/: los usos marcados
V3-8 son propuestas. Lee la sección 4 de docs/v3/sectores.md.
docs/v3/pantalla.md no tiene boceto del plan: la pantalla del plan
cambia solo lo que pidan las propuestas que yo decida (RE-70).
Consulta la skill tarea-de-ia y la skill regla-de-negocio.
Revisa src/ia/prompts/plan-esqueleto.ts,
src/ia/esquemas/plan-esqueleto.ts, src/ia/prompts/plan-embudo.ts,
src/ia/prompts/plan-piezas.ts, src/ia/prompts/plan-comun.ts,
src/dominio/calendario.ts, src/dominio/plan.ts,
src/dominio/embudo.ts, src/dominio/piezas.ts,
src/config/calendario.ts, src/config/intencion.ts,
src/servicios/plan.ts, src/servicios/piezas.ts,
components/plan/tramos-calendario.tsx, src/excel/hojas.ts y
src/dominio/excel.ts.

OBJETIVO
Que el calendario y las piezas de un proyecto v3 usen lo que la
entrevista v3 decidió: las redes con su función, las fechas y los
momentos de vida, el material disponible, la frecuencia y lo que se
mide según la etapa del negocio.

ENTRA
1. Lo que decidas de las propuestas de abajo, y nada más.
2. Los proyectos v1 siguen igual.

NO ENTRA
La ficha v3 (V3-7). Cambios a la entrevista. Pulido visual (V3-9).

PROPUESTAS DE REGLAS DE LA FASE 2 (Pendiente: las decido yo)
Salen de los usos marcados V3-8 en los catálogos de los guiones y de
la tabla de rebanadas de la V3-0. No toques
docs/reglas-de-negocio.md hasta que las decida.
P8-0. Cómo llegan estos datos al calendario y a las piezas. RN-42
      dice que la ficha es la única entrada de las capas 2 a 4, y
      que el código solo lee además tres datos para validar. Opción:
      que lleguen por la ficha v3; si alguno se lee directo, RN-42
      cambia.
P8-1. Ruta de canales (tactica.redPrincipal y tactica.redSecundaria):
      el canal de cada fila sigue la red principal y la secundaria
      con su función (RE-55). Depende de lo que se haya decidido en
      la V3-6 sobre la «ruta de canales».
P8-2. Una red principal por tipo de cliente («Las dos»): cómo la lee
      el calendario. Pendiente desde RE-55 y sectores.md, sección 4.
P8-3. Fechas y momentos de vida: accion.fechasEspeciales da fechas y
      temporadas al calendario; accion.momentosVida da disparadores
      a los temas y a las buyer personas.
P8-4. Material disponible: accion.materialDisponible dice qué se
      puede publicar primero.
P8-5. Frecuencia como techo: accion.frecuencia es el máximo de
      piezas por semana del calendario. Hoy el plan usa el mínimo de
      la cantidad (src/dominio/plan.ts). Junto con
      accion.horasSemana y accion.ratosContenido.
P8-6. El paso siguiente en las piezas: tactica.pasoSiguiente es lo
      que pide el texto al final de cada publicación (el CTA de
      RN-51).
P8-7. Control por etapa (RE-56): con AUN_NO y POCOS_IRREGULARES, lo
      que se mide primero es si lo ven y lo siguen
      (control.queMiraPrimero) y los mensajes después de la regla de
      espera (control.reglaEspera), desde donde cuenta la meta. Con
      ESTABLES y PRODUCTO_NUEVO, quién escribe desde el inicio, con
      control.queMideHoy (control.md, sección 5). Va
      en los indicadores del embudo (RN-48) y en la hoja de control
      del Excel (RN-62), con control.origenContactos y
      control.primerCambio.

EVALS
Sin casos de casos.md: el calendario y las piezas no son reglas de
prompt de la entrevista. Evals de esta rebanada:
- pruebas de src/dominio/ para cada propuesta decidida que se cumpla
  por código (por ejemplo, el techo de la frecuencia o la fecha desde
  la que cuenta la meta);
- revisión a mano de un tramo y de algunas piezas de un proyecto v3
  de prueba completo, contra lo que dijo el dueño;
- las pruebas de la Fase 2 v1 siguen verdes.

CÓMO LO COMPRUEBO (30 segundos)
Se ajusta a las propuestas que yo decida. Si se aprueban todas:
- en un proyecto v3 de prueba con la ficha aprobada, genero el
  embudo y un tramo: las filas usan las redes, las fechas y el
  material que dijo el dueño;
- una pieza termina pidiendo el paso siguiente del dueño;
- la hoja de control del Excel dice qué se mide primero según la
  etapa del negocio.
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- P8-0 a P8-7.

REGLAS DE NEGOCIO
Al cerrar, escribe en docs/reglas-de-negocio.md solo las propuestas
que yo haya decidido, en presente y sin historia. No agregues otras.

REGLAS
Sigue CLAUDE.md. No hagas commit. Presenta el plan y espera mi
aprobación. Pide permiso antes de cualquier comando que gaste.
```
