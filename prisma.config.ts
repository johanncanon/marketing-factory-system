import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma 7 no carga .env por su cuenta: lo hace dotenv arriba.
// Se usa process.env (y no env() de prisma/config) para que `prisma generate`
// funcione en una copia recién clonada, sin .env. La app valida la variable
// en src/config/entorno.ts.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
