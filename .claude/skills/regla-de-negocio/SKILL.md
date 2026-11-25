---
name: regla-de-negocio
description: Procedimiento para implementar o cambiar una regla de negocio (RN-xx) del sistema SOSTAC + RACE. Úsala cuando la tarea toque decisiones del negocio, como el cierre de fases, la matriz de huecos, el embudo, el calendario, el chequeo de piezas o el tope de gasto.
---

# Implementar una regla de negocio

1. **Busca la regla.** Búscala en `docs/reglas-de-negocio.md`. Si no existe o está Pendiente, detente y pregunta. No la inventes ni la completes por tu cuenta.
2. **Escribe primero la prueba.** Va en `src/dominio/<tema>.test.ts`, con una descripción que cite el id, por ejemplo `it('RN-16: ...')`. Cubre tres casos:
   - el caso normal;
   - el caso borde;
   - el caso que debe rechazarse.
3. **Implementa la función pura.** Va en `src/dominio/<tema>.ts` y debe cumplir tres condiciones:
   - no importa bd, ia, Next ni Prisma;
   - no lee la hora ni el entorno: recibe todo por parámetro;
   - lleva encima un comentario con su regla (`// RN-xx`).
4. **Úsala desde un servicio.** Se llama desde `src/servicios/`, nunca desde `app/` ni desde el texto de un prompt.
5. **Verifica.** Corre `npm run verificar` y muestra la salida.
6. **Si la regla cambió durante el trabajo:** propón el cambio en `docs/reglas-de-negocio.md` y espera la aprobación del usuario.
