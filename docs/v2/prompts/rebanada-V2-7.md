# Rebanada V2-7 · El calendario y las piezas siguen la ruta

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V2-5. Esta rebanada cambia la Fase 2, así que empieza proponiendo la regla y no programa nada hasta que la apruebes.

```
Rebanada V2-7. Requiere la V2-5 cerrada. Lee CLAUDE.md y, en
docs/v2/reglas-entrevista.md, RE-42 y RE-45. En
docs/reglas-de-negocio.md, RN-41, RN-47, RN-50, RN-51, RN-55, RN-65,
RN-66 y RN-67. Lee docs/v2/sectores.md (sección 3). Usa las skills
regla-de-negocio y tarea-de-ia.
Revisa src/ia/prompts/plan-esqueleto.ts (cómo se elige el canal de
cada fila), src/dominio/calendario.ts (validación del canal),
src/ia/prompts/plan-piezas.ts y plan-comun.ts, src/servicios/plan.ts,
src/servicios/piezas.ts y la ruta de canales de la V2-4.

ANTES DEL PLAN
RE-45 deja pendiente la regla de la Fase 2. Propón el texto para
docs/reglas-de-negocio.md: una RN nueva o cambios a RN-47 y RN-50, en
presente y sin historia. Espera mi aprobación antes de planear el
código.

OBJETIVO
Que en los proyectos v2 cada etapa del calendario publique en la red
que le toca según la ruta, que los llamados a la acción lleven al
canal de cierre y que el redactor use "cómo armarla" del sector como
guía, no como plantilla.

ENTRA
1. Calendario (esqueleto), solo en la v2:
   - recibe la ruta;
   - Alcance publica en la red principal y en las de apoyo;
   - Interacción, Conversión y Fidelización llevan el llamado a la
     acción hacia el canal de cierre;
   - el código valida que el canal de cada fila sea uno de su etapa,
     como hoy valida que esté en la ficha.
2. Redactor, solo en la v2: recibe "pieza que mejor funciona" y "cómo
   armarla" de la fila del sector, en la parte estable del prompt.
3. Proyectos v1: sin cambios.

NO ENTRA
El chequeo con estándar (rebanada 11). La presencia en Google y las
reseñas (Módulo 2). Cambios en la v1.

CÓMO LO COMPRUEBO
- Proyecto v2 de bienes raíces: el tramo de Alcance usa Instagram y
  Facebook, y las filas de Conversión llevan "escríbanos por WhatsApp".
- Una pieza de Alcance para Instagram sigue "cómo armarla": gancho
  visual en 1 a 3 segundos y de 30 a 60 segundos.
- Si una fila trae un canal que no es de su etapa, el código la marca.
- El calendario de un proyecto v1 sale igual que antes.
- npm run verificar queda verde.

REGLAS
Sigue CLAUDE.md y sus reglas de IA. Alcance mínimo. Si una regla no se
puede cumplir tal como está escrita, detente y pregúntame. Presenta el
plan y espera mi aprobación.
```
