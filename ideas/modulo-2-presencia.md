
# Idea · Módulo 2: Presencia

> **Para cualquier IA que lea este archivo (incluido Claude Code):** esto es una idea de negocio para el futuro. No es una regla, no es parte del plan de rebanadas y no se implementa. No la leas para construir nada ni la cites como decisión.

**Estado:** idea, sin decidir · **Fecha:** 15 de diciembre de 2026 · **Cuándo retomarla:** después de la primera prueba completa (rebanadas B, 10 y 11).

## La idea en una frase

El sistema tendría dos módulos: uno para que **te descubran** (el que ya existe) y otro para que, cuando **te busquen**, encuentren una información clara, coherente y mejor que la de la competencia.

## Los dos momentos del cliente

1. **Descubrimiento.** La persona no te buscaba. Te encuentra en redes porque una pieza le habló de su dolor. Es el Módulo 1: entrevista, ficha, buyer personas, embudo, calendario, muestra, piezas y Excel.
2. **Búsqueda.** La persona ya tiene la necesidad o ya te vio. Te busca en Google, en Google Maps o le pregunta a una IA (ChatGPT, Perplexity, Gemini). Lo que encuentre debe confirmar lo que vio en redes. Es el Módulo 2.

Los dos se apoyan: las redes generan menciones y reseñas, y eso es parte de lo que usan los buscadores y las IA para decidir a quién mostrar.

## Qué haría el Módulo 2

1. **Análisis de la competencia.** Revisar las páginas, perfiles y anuncios de los competidores. Encontrar qué hacen mal o qué no responden: mensajes confusos, dolores que nadie ataca, información incompleta.
2. **Coherencia.** Comparar lo que el negocio dice en redes con lo que muestra en su sitio y en su perfil de negocio. El mismo servicio, los mismos dolores, la misma voz.
3. **Aparecer en buscadores (SEO).** Páginas que respondan las preguntas reales de los clientes. Perfil de negocio verificado. Nombre, dirección y teléfono iguales en todas partes.
4. **Aparecer en las IA (GEO, optimización para motores generativos).** La misma base del SEO, más reseñas y menciones en otros sitios, y respuestas claras que una IA pueda citar.
5. **Medir preguntando.** Hacerles a Google y a las IA las preguntas que haría un cliente, por ejemplo «el mejor [servicio] en [ciudad]», y ver si el negocio aparece.
6. **Google Ads como complemento de Meta.** Meta sirve para que te descubran. Google Ads, sobre todo en el buscador, llega a quien ya está buscando. La misma cuenta de Google Ads también publica en YouTube, Gmail, Google Maps y en su red de sitios y apps.

## Qué reutiliza del Módulo 1

No parte de cero. Usa lo que ya está aprobado:

- **La ficha:** qué hace el negocio. Es lo único que se puede ofrecer.
- **Los dolores:** son las preguntas que la gente le hace a Google y a la IA.
- **Las buyer personas:** a quién se le habla en cada página.
- **La voz y tono de marca:** para que el sitio suene igual que las redes.

## Diagrama de secuencia

```mermaid
sequenceDiagram
    autonumber
    participant M1 as Módulo 1 · Descubrimiento
    participant R as Redes (Meta, TikTok, LinkedIn)
    participant C as Cliente potencial
    participant B as Buscador o IA
    participant P as Presencia del negocio (sitio, perfil, reseñas)
    participant M2 as Módulo 2 · Presencia
    participant K as Competencia

    rect rgb(235, 245, 255)
    Note over M1,C: Momento 1 · Te descubren
    M1->>R: Publica piezas del calendario (dolor, intención, fórmula, voz)
    R->>C: Muestra la pieza en su feed
    C->>R: Interactúa, comenta o guarda
    R-->>P: Deja menciones y reseñas
    end

    rect rgb(240, 255, 240)
    Note over M2,K: Preparación · Antes de que te busquen
    M2->>K: Analiza sus páginas, perfiles y anuncios
    K-->>M2: Fallas, huecos y dolores sin atender
    M1-->>M2: Entrega ficha, dolores, buyer personas y voz
    M2->>P: Define páginas y mensajes coherentes con las redes
    M2->>P: Verifica perfil de negocio y datos iguales en todas partes
    end

    rect rgb(255, 248, 235)
    Note over C,P: Momento 2 · Te buscan
    C->>B: Busca su necesidad o pregunta por el negocio
    B->>P: Consulta páginas, perfil, reseñas y menciones
    P-->>B: Información clara y coherente
    B-->>C: Muestra o recomienda el negocio
    C->>P: Confirma que coincide con lo que vio en redes
    C->>P: Contacta o compra
    end

    rect rgb(245, 240, 255)
    Note over M2,B: Medición
    M2->>B: Hace las preguntas de los clientes
    B-->>M2: Aparece o no aparece, y junto a quién
    M2-->>M1: Dolores y preguntas que faltan cubrir en redes
    end
```

## Preguntas abiertas antes de diseñarlo

1. ¿Es un servicio aparte que se vende por separado o una segunda fase del mismo plan?
2. ¿Qué entrega: un diagnóstico, páginas redactadas, una lista de tareas o las tres?
3. ¿Cómo se revisa a la competencia: el consultor da los nombres o el sistema los busca?
4. ¿Google Ads entra como recomendación o como campañas redactadas, igual que las piezas?
5. ¿Qué parte se puede medir dentro de la app y qué parte queda como tarea manual del consultor?

## Lo que no se hace todavía

- No se agrega a `docs/reglas-de-negocio.md` ni a `docs/rebanadas.md`.
- No se crean tablas, prompts ni pantallas.
- Se retoma solo cuando el Módulo 1 haya pasado su primera prueba completa.