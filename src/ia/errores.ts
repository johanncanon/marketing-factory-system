import "server-only";

// Errores con tipo de la puerta de IA (las únicas clases del proyecto).

// RN-71: la llamada se bloqueó antes de llamar a la API.
export class ErrorTopeExcedido extends Error {
  constructor(
    readonly gastadoMicroUsd: number,
    readonly estimadoMicroUsd: number,
    readonly topeMicroUsd: number,
  ) {
    super(
      `Tope de gasto alcanzado: gastado ${gastadoMicroUsd} + estimado ${estimadoMicroUsd} > tope ${topeMicroUsd} micro-USD.`,
    );
    this.name = "ErrorTopeExcedido";
  }
}

// La respuesta llegó cortada por max_tokens: no se guarda como válida.
export class ErrorRespuestaTruncada extends Error {
  constructor(readonly tarea: string) {
    super(`La respuesta de la tarea ${tarea} llegó cortada (max_tokens).`);
    this.name = "ErrorRespuestaTruncada";
  }
}

// El modelo se negó a responder (stop_reason refusal).
export class ErrorRechazoIa extends Error {
  constructor(readonly tarea: string) {
    super(`El modelo rechazó la tarea ${tarea}.`);
    this.name = "ErrorRechazoIa";
  }
}
