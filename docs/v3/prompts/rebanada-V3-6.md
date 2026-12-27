# Rebanada V3-6 · Tabla de sectores, tarjeta y recomendación de redes

Pega en Plan Mode solo el texto que está dentro del recuadro. Hazlo después de cerrar la V3-5.

```
Rebanada V3-6. Requiere la V3-5 cerrada. Lee CLAUDE.md y, en
docs/v3/reglas-entrevista.md, la sección J, más RE-52, RE-55 y
RE-73 (sin tarjeta), y RE-51, RE-65 y RE-70, que valen para todas.
En docs/reglas-de-negocio.md, RN-67. Lee completo
docs/v3/sectores.md, docs/v3/fuentes/evidencia-sectores.md,
docs/v3/ensayos/aprendizajes.md (secciones 8 y 9), Situación O4 y
Táctica O2 en docs/v3/guiones/ y, en docs/v3/pantalla.md, la
sección 7 y la variante de la suposición del sector de la sección 3
(la parte de la pantalla que construye esta rebanada, RE-70).
Revisa src/config/intencion.ts, components/entrevista/chat.tsx,
components/entrevista/panel-consultor.tsx, src/servicios/entrevista.ts,
el prompt y el esquema del turno que dejó la V3-3 en src/ia/, y el
catálogo v3 en src/config/.

ANTES DEL PLAN (tareas de la V3-0 que quedaron para aquí)
1. Revisa conmigo los 15 nombres cortos en pantalla de la sección 1
   de sectores.md: son Supuesto y los decido yo.
2. Cura los criterios de metas, precios y frecuencia de los sectores
   que no tienen (sectores.md, sección 6). Se investigan una sola
   vez, antes de la sesión y nunca durante ella (RE-51; aprendizajes,
   sección 8), cada uno con su fuente, su país, lo que mide y sus
   límites (RE-52). Lo que no tenga fuente confiable se queda «Sin
   referencia» (RE-53). Muéstrame la tabla antes de escribirla en
   sectores.md.
3. Anota el año del dato de DataReportal de la nota de Colombia
   (sectores.md, sección 7).

OBJETIVO
Que la entrevista use la evidencia por sector: la suposición del
sector en Situación, la tarjeta y la recomendación de redes en
Táctica, y los criterios para las decisiones con números, siempre con
su fuente y como criterio, nunca como dato del negocio.

ENTRA
1. La tabla de sectores.md transcrita a src/config/, validada con
   Zod: filas por red con papel, función y lo que mide su fuente,
   ejemplo de publicación y cómo armarla, nivel de evidencia, antes
   de decidir, cómo se cierra, fórmula del ejemplo, nombre en
   pantalla, criterios curados y nota de Colombia (RE-52).
2. Suposición del sector, Situación O4 (sectores.md, sección 5;
   pantalla.md, sección 3): se arma con la red que sirve para
   descubrir, «Antes de decidir» y «Cómo se cierra». La entrada
   nombra la fuente con el nombre en pantalla, y los botones son
   siempre «Así mismo», «Parecido, pero…» y «Es distinto», con caja
   (RE-64). Un cierre sin fuente va marcado «criterio del consultor»
   (decidido por el usuario).
3. Tarjeta del sector, Táctica O2 (RE-55; sectores.md, sección 4;
   pantalla.md, sección 7), en la pantalla del dueño, encima de la
   pregunta:
   - con el nombre en pantalla, y «parecido al suyo» con «Otro»;
   - la línea «Usted hoy», con lo que dijo el dueño en Situación
     (situacion.comoLoEncuentran; sectores.md, sección 4, Supuesto);
   - con «Las dos», las dos filas cuando las hay;
   - si el sector no tiene fila para lo que eligió en «Vende a», la
     que hay, con el aviso;
   - una red «Sin fuente» va sin función, y la decide el consultor;
   - la nota de Colombia, como contraste.
4. Recomendación de redes (RE-55; sectores.md, sección 4): es la
   ayuda de O2, aparece primero en el panel y se muestra con
   «Mostrar al dueño…» (V3-5), titulada «Recomendación».
   - Red principal y secundaria, cada una con su función, y cada
     punto con su origen: «Según su sector», «Según su caso» o
     «Criterio del consultor». La difusión entre conocidos sale
     siempre del caso.
   - Con «Las dos», un bloque por tipo de cliente. Si el sector tiene
     una sola fila, el otro bloque sale del caso o lo decide el
     consultor (Supuesto de sectores.md).
   - El ejemplo de publicación es el de la tabla, concretado con lo
     que vende el dueño («el antes y el después de un clóset»);
     cambiar el dato se marca como criterio del consultor. Es una
     fórmula entre varias (RN-67): la entrevista no la fija.
   - La decisión del dueño se guarda en tactica.redPrincipal,
     tactica.redSecundaria y tactica.formatosPuede; con «Las dos»,
     con su condición (RE-33).
5. Sector nuevo (RE-73): con NINGUNO no hay suposición, ni tarjeta,
   ni criterios. O4 se pregunta abierto, anclado en el último
   cliente, y O2 en dónde le llegan hoy los contactos; la
   recomendación, si la hay, sale solo del caso.
6. Criterios en el turno (RE-52, RE-53): el prompt del turno recibe
   los criterios del sector (o del parecido) y los usa solo para
   metas, precios y frecuencia, como criterio. Sin criterio, lo dice.

NO ENTRA
Cómo lee el calendario la red principal y la recomendación (V3-8).
La ficha v3 (V3-7). Búsqueda en vivo (RE-51).

EVALS
Casos de casos.md (RE-69), con su «Qué debe pasar»:
- RE-52: C-14 (el criterio de conversión como criterio, no como
  meta);
- RE-55: C-04 y C-23 (la suposición corregida y la tarjeta con la
  recomendación);
- C-10 (la suposición del sector parecido, en pantalla.md, sección
  3);
- los casos nuevos de la V3-3 para «Las dos» y para el sector nuevo.
Pruebas que piden las reglas:
- RE-52: la tabla transcrita valida con Zod y cada criterio trae
  fuente, país, qué mide y límites.
- RE-73: con NINGUNO, la tarjeta y la suposición del sector no se
  arman.

CÓMO LO COMPRUEBO (30 segundos, desde un punto de guardado)
- Desde una copia de un negocio «Otro» parecido a Construcción, al
  llegar a Situación O4 veo la suposición con los tres botones y el
  cierre marcado «criterio del consultor».
- Desde una copia antes de Táctica O2, veo la tarjeta encima de la
  pregunta y, en el panel, la recomendación con el origen de cada
  punto. «Mostrar al dueño…» la titula «Recomendación».
- Con un proyecto de «Ninguno se parece», no aparecen ni la
  suposición ni la tarjeta.
- npm run verificar verde.

PENDIENTE (pregúntame antes de construirlo)
- «Ruta de canales»: el plan de la v3 la pone en esta rebanada,
  pero ni las reglas ni sectores.md la definen. Propuesta: la
  recomendación (red principal y secundaria, con su función) más
  «Cómo se cierra» y tactica.pasoSiguiente. Decídelo conmigo.
- Los 15 nombres cortos, los criterios curados y el año del dato de
  Colombia (ANTES DEL PLAN).

REGLAS
Sigue CLAUDE.md. No hagas commit. Presenta el plan y espera mi
aprobación. Pide permiso antes de cualquier comando que gaste o que
busque en internet.
```
