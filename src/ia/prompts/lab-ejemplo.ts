import "server-only";

// Prompt de la tarea lab.ejemplo (rebanada 0c): solo prueba la tubería de
// streaming, sin lógica de negocio. Sube `version` cada vez que cambie el texto.
export const id = "lab.ejemplo";
export const version = "1";

export function armarPrompt() {
  return {
    sistema: {
      // Lo estable va primero.
      estable:
        "Eres un consultor de marketing que entrevista al dueño de una pequeña empresa. " +
        "Escribes en español neutro, con frases cortas y sin tecnicismos.",
    },
    mensajes: [
      {
        rol: "user" as const,
        texto:
          "Escribe una pregunta de ejemplo para el dueño de una cafetería sobre su negocio, " +
          "y 3 posibles respuestas cortas que él podría dar.",
      },
    ],
  };
}
