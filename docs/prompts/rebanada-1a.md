# Rebanada 1a · Motor de la entrevista de Situación

Pega en Plan Mode solo el texto que está dentro del recuadro.

```
Rebanada 1a. Lee CLAUDE.md, docs/arquitectura.md, docs/v1/guiones/situacion.md
y en docs/reglas-de-negocio.md las reglas RN-04, RN-12, RN-14, RN-15, RN-16,
RN-20, RN-22, RN-23, RN-73 y RN-74. Usa las skills regla-de-negocio y
tarea-de-ia.

OBJETIVO
Que el motor de la entrevista de Situación funcione completo sin pantalla:
primera pregunta fija, extracción de datos con cita, cálculo de cobertura y
cierre en el código, y siguiente pregunta en streaming. Se comprueba con
pruebas, con una evaluación del extractor y con una entrevista en la consola.

ENTRA
1. Esquemas Zod en src/dominio/:
   - EstadoDato (RESPONDIDO, DESCONOCIDO, NO_APLICA, SUPUESTO);
   - tipos de valor (texto, lista, cantidad {min, max}, opcion);
   - CatalogoDatos (clave, fase, tema, tipo, unidad u opciones, obligatoria,
     condición, naturaleza HECHO o DECISION, casillas RACE, capas,
     descripción);
   - GuionFase (fase, propositoGuion, maxTurnos, maxRepreguntas,
     primeraPregunta por trato con 3 sugerencias, temas con id, nombre
     visible y guía).
2. src/config/catalogo.ts y src/config/guiones/situacion.ts: transcribe
   docs/v1/guiones/situacion.md tal cual. Una prueba valida ambos con Zod y su
   coherencia: cada clave apunta a un tema existente, cada tema tiene al
   menos una clave obligatoria y cada condición apunta a una clave y una
   opción que existen.
3. Prisma, con su migración:
   - Proyecto: + tratoEntrevista (USTED o TU, USTED por defecto).
   - Mensaje: + fase (opcional; los del laboratorio no tienen), claves (las
     que pregunta), sugerencias, sugerenciasUsadas, avisos y
     estadoExtraccion (PENDIENTE, OK, SIN_EXTRAER).
   - DatoEstructurado nuevo: proyectoId, fase, clave, estado, valor (JSON,
     opcional), cita, mensajeOrigenId y reemplazadoPorId (opcional).
4. src/dominio/entrevista.ts, funciones puras con pruebas que citan su
   regla:
   - datosVigentes: el último valor por clave manda (RN-22);
   - clavesNoAplican: aplica las condiciones del catálogo (RN-20);
   - estadoClaves: RESUELTA, PENDIENTE o AGOTADA, contando cuántas veces se
     preguntó cada clave (RN-16);
   - clavesPermitidas: solo obligatorias, aplicables, no resueltas y no
     agotadas (RN-16);
   - estadoTemas: CUBIERTO, A_MEDIAS o PENDIENTE (RN-16);
   - debeCerrarFase: devuelve si cierra y el motivo (TODO_RESUELTO,
     TOPE_TURNOS o SIN_CLAVES_PERMITIDAS) (RN-16);
   - citaValida: compara sin mayúsculas, tildes ni espacios extra (RN-22);
   - datosPorNoSe: DESCONOCIDO para las claves de la pregunta, con cita
     "No sé" (RN-12);
   - revisarPregunta: avisos por jerga de la lista del guion y por más de
     25 palabras (RN-04);
   - avisoDeGasto: verdadero desde el 80 % del tope (RN-74).
5. Tareas de IA, siguiendo la skill tarea-de-ia:
   - entrevista.extraer. Entra: catálogo completo disponible, pregunta con
     sus claves y respuesta. Sale: datos con clave (enum del catálogo),
     estado, valor y cita.
   - entrevista.siguientePregunta. Entra: guion, trato, datos vigentes,
     claves permitidas y mensajes de la fase. Sale: claves (1 o 2 del enum
     de permitidas de ese turno), pregunta y 3 sugerencias.
   Ambos prompts siguen la sección 5 del guion.
6. src/servicios/entrevista.ts:
   - iniciarEntrevista: si la fase no tiene mensajes, guarda la primera
     pregunta fija según el trato, sin IA.
   - procesarRespuesta: aplica los pasos 1 a 3 de RN-15 y descarta los datos
     con cita inválida. Si la extracción falla, reintenta una vez; si vuelve
     a fallar, marca el mensaje SIN_EXTRAER y sigue (RN-23).
   - procesarNoSe: guarda la respuesta "No sé" y aplica datosPorNoSe, sin
     IA (RN-12).
   - siguientePregunta: si la fase cierra, no llama a la IA. Si no, aplica
     los pasos 4 y 5 en streaming y guarda los avisos de revisarPregunta.
   - reprocesarPendientes: vuelve a extraer los mensajes SIN_EXTRAER.
   Pruebas con modelo simulado: turno normal, extracción que falla dos
   veces, cita inválida descartada, No sé, y fase cerrada sin llamada a
   Sonnet.
7. Script npm run evaluar:extraccion:
   - corre los casos de src/ia/evaluaciones/extraccion-situacion.json con el
     extractor real, en un proyecto llamado "Evaluación";
   - compara según la sección 6 del guion;
   - imprime OK o FALLA por caso, con la diferencia, más el total y el
     costo;
   - termina con error si no alcanza el umbral.
8. Script npm run entrevista:consola: entrevista real de Situación en la
   terminal, en un proyecto llamado "Prueba consola".
   - Muestra la pregunta en streaming y las 3 sugerencias numeradas.
   - Acepta texto libre, 1/2/3 para usar una sugerencia o "no sé".
   - Al cerrar, imprime los datos vigentes con su cita y el motivo del
     cierre.
NO ENTRA
Pantalla de la entrevista (rebanada 1b), cierre formal y propósito
refinado (rebanada 2), otras fases, matriz, supuestos para decisiones.

CÓMO LO COMPRUEBO (30 segundos, más la entrevista)
- npm run verificar queda verde.
- npm run evaluar:extraccion: al menos 13 de 14 casos, con un costo
  impreso de menos de 0,02 USD.
- npm run entrevista:consola: respondo como el dueño de una cafetería sin
  clientes ("todavía no") y compruebo que:
  - no aparece jerga;
  - cada pregunta pide una sola cosa;
  - los números se sugieren en rangos;
  - no me pregunta por ventas ni por clientes que vuelven;
  - "no sé" no se vuelve a preguntar;
  - termina antes de 15 preguntas, mostrando cada dato con su cita.

REGLAS
Sigue CLAUDE.md. Presenta el plan, con el esquema de Prisma propuesto, y
espera mi aprobación. Pide permiso antes de correr los scripts que gastan.

Alcance mínimo: haz solo lo necesario para que la entrevista funcione en la consola. Deja para después el script evaluar:extraccion, los avisos (jerga, longitud y 80 %) y reprocesarPendientes.

```
