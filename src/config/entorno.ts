import { z } from "zod";

// Variables de entorno que usa la app. Se validan al arrancar (next.config.ts
// llama a obtenerEntorno): si falta una, la app no arranca y dice cuál.
const esquemaEntorno = z.object({
  DATABASE_URL: z
    .string({ error: "falta la variable" })
    .min(1, "falta la variable")
    .refine(
      (valor) =>
        valor.startsWith("postgresql://") || valor.startsWith("postgres://"),
      "debe empezar por postgresql://",
    ),
  ANTHROPIC_API_KEY: z
    .string({ error: "falta la variable" })
    .min(1, "falta la variable"),
  // RN-71: tope de gasto por proyecto, en USD. 5 por defecto.
  TOPE_USD_POR_PROYECTO: z.coerce
    .number({ error: "debe ser un número" })
    .positive("debe ser mayor que 0")
    .default(5),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
});

export type Entorno = z.infer<typeof esquemaEntorno>;

// Función pura: recibe las variables y devuelve el entorno validado, o lanza
// un error que nombra cada variable con problema.
export function validarEntorno(
  fuente: Record<string, string | undefined>,
): Entorno {
  const resultado = esquemaEntorno.safeParse(fuente);
  if (!resultado.success) {
    const detalle = resultado.error.issues
      .map((problema) => `- ${problema.path.join(".")}: ${problema.message}`)
      .join("\n");
    throw new Error(
      `Variables de entorno inválidas. Revisa .env (guía: .env.example):\n${detalle}`,
    );
  }
  return resultado.data;
}

// Entorno del proceso, validado una sola vez y al primer uso (así importar
// este archivo en una prueba no exige un .env).
let entornoValidado: Entorno | undefined;

export function obtenerEntorno(): Entorno {
  entornoValidado ??= validarEntorno(process.env);
  return entornoValidado;
}
