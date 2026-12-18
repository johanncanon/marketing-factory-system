# Rebanada V2-6 · Retiro de la v1

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo solo después de la entrevista real que compara la v2 con la v1 (preguntas, minutos y USD), y si quedaste conforme con la v2.

```
Rebanada V2-6. Requiere la V2-7 cerrada y la prueba real hecha. Lee
CLAUDE.md, la sección 10 de docs/v2/entrevista-v2.md y, en
docs/v2/reglas-entrevista.md, RE-05, RE-61 y la tabla "Reglas de la v1
que no aplican a la v2".
Revisa el resolver de la V2-1, src/config/ (guiones y catálogo v1),
src/ia/prompts/entrevista-*.ts, src/servicios/entrevista.ts
(procesarNoSe), components/entrevista/chat.tsx, app/page.tsx y
src/servicios/plan.ts (llamadaFicha).

ANTES DEL PLAN
1. Confírmame que ya se hizo la prueba real v2 frente a v1.
2. Lista, solo leyendo la base de datos, los proyectos v1 con la
   entrevista sin terminar. No borres ni cambies ninguno: tienen datos
   de clientes. Lo que se haga con ellos lo decido yo.

OBJETIVO
Dejar una sola entrevista, la v2, sin romper los proyectos v1 que ya
terminaron su entrevista.

ENTRA
1. Se borran los guiones v1, los prompts de la entrevista v1, el botón
   "No sé" y su servicio, y el selector de versión. Los proyectos
   nuevos son v2 sin elegir nada.
2. El catálogo v1 queda como histórico de solo lectura (RE-05): el
   resolver lo sigue entregando a los proyectos v1, para que su ficha
   conserve los datos al regenerarse.
3. El campo versionEntrevista se queda, para distinguir los proyectos
   viejos.
4. Documentos: en docs/reglas-de-negocio.md, las RN de la entrevista
   que reemplaza la v2 pasan a "Reemplazada por RE-xx", en presente y
   sin historia. docs/v1/guiones/ queda como historial.

NO ENTRA
Borrar proyectos o datos. Cambios en la Fase 2.

CÓMO LO COMPRUEBO
- Creo un proyecto: es v2 sin elegir nada y no hay selector.
- Software Factory (v1, terminado): su plan y su ficha se ven igual.
  Si regenero la ficha (gasta, con permiso), conserva sus datos.
- Ningún archivo importa los guiones ni los prompts de la entrevista
  v1 (lo compruebo con grep).
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. Nunca borres el volumen ni datos de la base sin mi
permiso. Alcance mínimo. Presenta el plan y espera mi aprobación.
```
