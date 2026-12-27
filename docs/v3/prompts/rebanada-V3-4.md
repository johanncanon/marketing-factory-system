# Rebanada V3-4 · Devolución en 4 partes y cierre por confirmación

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-3.

```
Rebanada V3-4. Requiere la V3-3 cerrada. Lee CLAUDE.md y, en
docs/v3/reglas-entrevista.md, la sección G, más RE-06, RE-09,
RE-31, RE-32, RE-33, RE-34, RE-35, RE-36, RE-37, RE-38, RE-39,
RE-40, RE-41, RE-42, RE-57, RE-58 y RE-68, el cambio del selector de
RE-01, y RE-51, RE-65 y RE-70, que valen para todas. En
docs/reglas-de-negocio.md, RN-17, RN-18, RN-19 y RN-25 (el flujo que
se reutiliza). Lee las secciones 1, 3 y 4 de los 6 guiones (la
frase de la fase, lo que piden «En la devolución» y las
variantes), docs/v3/ensayos/aprendizajes.md (sección 7) y, en
docs/v3/pantalla.md, la sección 8 (la parte de la pantalla que
construye esta rebanada, RE-70).
Consulta la skill tarea-de-ia y la skill regla-de-negocio.
Revisa src/ia/tareas.ts, src/ia/prompts/fase-proposito-refinado.ts,
src/servicios/proposito.ts, src/servicios/proposito.test.ts,
src/dominio/proposito.ts, src/dominio/fases.ts,
src/bd/propositos.ts, app/api/proposito/route.ts,
components/entrevista/proposito.tsx,
components/entrevista/continuar.tsx, src/servicios/entrevista.ts,
src/config/guiones/jerga.ts y app/page.tsx.

OBJETIVO
Que cada fase v3 cierre con una devolución escrita por Opus, en 4
partes, que el dueño confirma o corrige. La fase se cierra con esa
confirmación, no con la cobertura de claves.

PRIMER PASO, ANTES DE CONECTAR NADA A LA APP (RE-68)
Escribe el prompt de la devolución y pruébalo con agentes de Claude
Code: uno de Opus que solo vea ese prompt escribe la devolución desde
las conversaciones del primer paso de la V3-3, y se evalúa con los
casos de abajo. Muéstrame el resultado antes de conectarlo.

ENTRA
1. Tarea fase.devolucion con Opus (RE-40, Decidida). Sin búsqueda
   (RE-51).
2. Las 4 partes (RE-31), en un esquema que las exige: Lo que entendí
   (la frase de la fase, en primera persona del dueño, con sus
   datos), Lo que más pesa, Observaciones del consultor y Por
   confirmar.
3. Lo que pide el prompt y miden los casos:
   - la frase conserva los matices confirmados en «Queda» (RE-32);
   - los datos ya dichos se retoman con sus condiciones, también los
     de otras fases (RE-33);
   - lo deducible se propone marcado como del consultor (RE-09):
     en Táctica, entre 3 y 5 temas, cada uno con la fase de donde
     sale (decidido por el usuario, tactica.md); en Estrategia, lo
     que la marca evita, con la cita literal (estrategia.md);
   - lo que los guiones piden a cada devolución (secciones 3 y 4):
     Táctica aclara que el plan es de contenido orgánico y que
     promocionar se maneja aparte (C-26), y cruza el precio con la
     meta citada con sus condiciones; Acción sugiere un segundo
     trabajo para tener material, revisado contra la fecha (C-34);
     Control dice que la meta empieza a contar después de la regla
     de espera (C-39);
   - las sugerencias parten de lo ya dicho y de la fecha de hoy, que
     el prompt recibe (RE-35);
   - lenguaje llano; lo que es de las piezas se encamina a la Fase 2
     (RE-36);
   - las ideas salen aquí y no a mitad de la fase (RE-37);
   - una referencia externa va con su fuente y su límite, como
     criterio (RE-39);
   - Control: las recomendaciones cuentan desde el primer día y las
     categorías del dueño se guardan con su razón (RE-57); el riesgo
     de abandonar va en «Lo que más pesa», con la regla de espera
     como protección (RE-58).
4. Tareas previas (RE-38): accion.tareasPrevias se llena en cualquier
   fase, y cada devolución las lista en «Por confirmar», con su fecha
   límite cuando la hay.
5. Cierre por confirmación (RE-06, RE-41), con el flujo del propósito
   refinado:
   - se guarda como PropositoRefinado de la fase, en BORRADOR, y
     llega en streaming;
   - «Corregir» abre la caja: el dueño dice qué cambia y Opus
     reescribe la devolución;
   - «Confirmar» la deja CONFIRMADO y muestra «Continuar con
     <siguiente fase>» (RN-25);
   - el consultor puede editarla después, como en la v1;
   - una fase sin devolución confirmada no está cerrada, aunque
     tenga todas sus claves.
6. Lo que el dueño dice ante la devolución pasa por el extractor
   (RE-42), también lo que agrega en la caja junto a «Confirmar»
   (Supuesto: la caja junto a «Confirmar», pantalla.md, sección 8).
   Lo que corrigió abre la fase siguiente
   en su primer «Queda» (RE-50, ya construido en la V3-3).
7. Avisos (RE-34, RE-36, RE-41), al panel y sin bloquear:
   - cada texto entre comillas se revisa contra todas las respuestas
     del dueño en el proyecto;
   - la jerga de src/config/guiones/jerga.ts;
   - más de 300 palabras.
8. Fin de la entrevista: al confirmar Control se muestra «Entrevista
   completa» y, por RE-05, no se ofrece «Ir al plan» (pantalla.md,
   sección 8).
9. Al cerrar esta rebanada, el selector de versión trae marcada la
   v3 (RE-01, decidido por el usuario).

NO ENTRA
La ayuda en el panel y «Ayúdame» (V3-5). La tabla de sectores
(V3-6). La ficha v3 (V3-7).

EVALS
Casos de casos.md que corren contra la devolución (RE-69), con su
«Qué debe pasar»:
C-06, C-12, C-15, C-21, C-26, C-28, C-32, C-33, C-34, C-35, C-36,
C-37, C-38, C-39, C-40 y C-41. Más los casos C-03, C-04, C-05 y C-19
para RE-37 (ninguna idea a mitad de la fase), y C-21, C-26 y C-30
para RE-09.
Pruebas que piden las reglas:
- RE-06 y RE-41: una fase cierra solo con su PropositoRefinado
  confirmado; «Corregir» genera un borrador nuevo.
- RE-31: el esquema exige las cuatro partes.
- RE-34: una cita que no aparece en las respuestas genera un aviso.
- RE-41: más de 300 palabras genera un aviso.
- RE-42: la respuesta a la devolución genera una extracción.

CÓMO LO COMPRUEBO (30 segundos, desde un punto de guardado)
- Desde una copia que termina en el último turno de Acción, llega la
  devolución en streaming, con sus 4 partes y la marca «Borrador».
- «Corregir» con un cambio: llega un borrador nuevo que lo trae.
- «Confirmar»: aparece «Continuar con Control», y la primera
  pregunta de Control trae en «Queda» lo que corregí.
- Al confirmar Control: «Entrevista completa», sin «Ir al plan».
- Creo un proyecto nuevo: el selector trae marcada la v3.
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- Esfuerzo y máximo de tokens de fase.devolucion: propónlos en el
  plan, con margen.

REGLAS
Sigue CLAUDE.md. No hagas commit. Presenta el plan y espera mi
aprobación. Pide permiso antes de cualquier comando que gaste.
```
