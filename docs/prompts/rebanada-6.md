# Rebanada 6 · Excel por módulos

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la rebanada 5.

```
Rebanada 6. Lee CLAUDE.md, docs/arquitectura.md (carpeta src/excel/ y la
ruta api/excel), la sección 6 de docs/producto.md y, en
docs/reglas-de-negocio.md, las reglas RN-47, RN-48 y RN-60 a RN-62.
Revisa src/servicios/plan.ts: el Excel lee lo que ya existe y no cambia
nada de las rebanadas 4 y 5.

OBJETIVO
Descargar el plan en Excel por módulos: lo esencial del estudio siempre,
y el calendario y las piezas solo si el consultor los elige.

ENTRA
1. Dominio (src/dominio/excel.ts, con pruebas):
   - módulos disponibles según el estado de las capas y las piezas
     (RN-62);
   - hojas que lleva cada combinación de módulos, incluida la hoja
     Muestra (RN-62);
   - fecha de inicio de cada semana a partir de una fecha (RN-47 y
     RN-62);
   - lectura de accion.fechaInicio como fecha, si se puede;
   - nombre del archivo (RN-62).
2. src/excel/: convierte lo aprobado en el archivo con ExcelJS (RN-60).
   No decide nada: recibe las hojas que pide el dominio. Una función
   por hoja:
   - Ficha (con los propósitos refinados), Buyer personas, Embudo y
     Control;
   - Calendario;
   - Muestra;
   - Piezas, con origen, estado y resultado del chequeo (RN-61).
3. Un servicio que reúne los datos, valida los módulos pedidos y devuelve
   el archivo.
4. Ruta app/api/excel/[id]/route.ts: descarga con los módulos y la fecha
   como parámetros. Rechaza un módulo que no está disponible.
5. En la página del plan, un panel "Descargar Excel":
   - casillas Calendario y Piezas, activas solo si están disponibles;
   - el campo de fecha opcional, prellenado si se pudo leer.

NO ENTRA
Otros formatos (PDF, Word), estilos visuales elaborados (rebanada 7),
edición de piezas, historial y modo corto.

CÓMO LO COMPRUEBO
Con Software Factory:
- descargo solo Esencial: 4 hojas legibles (Ficha, Buyer personas,
  Embudo, Control);
- agrego Calendario sin Piezas: aparecen Calendario y Muestra, con la
  fecha de cada semana si di una fecha;
- agrego Piezas: aparece la hoja Piezas con origen, estado y chequeo, y
  ya no aparece Muestra;
- el nombre del archivo dice el proyecto, los módulos y la fecha;
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md. ExcelJS es dependencia nueva: propón su versión exacta.
Alcance mínimo: haz solo lo necesario para esto. Presenta el plan y
espera mi aprobación.
```
