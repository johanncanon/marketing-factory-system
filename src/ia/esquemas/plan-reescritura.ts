import { z } from "zod";
import { esquemaPieza } from "./plan-pieza";

// Salida de la tarea plan.reescritura (RN-53): la pieza corregida (RN-51)
// con su origen (RN-54).

export const esquemaReescritura = z.object({
  ...esquemaPieza.shape,
  origen: z
    .array(z.string().min(1))
    .min(1)
    .describe("Claves exactas de los datos del negocio en que se apoya la pieza (ej.: estrategia.tonoMarca). Al menos una."),
});

export type Reescritura = z.infer<typeof esquemaReescritura>;
