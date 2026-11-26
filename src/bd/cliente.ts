import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { obtenerEntorno } from "@/src/config/entorno";
import { PrismaClient } from "./generado/client";

// Cliente único de Prisma. En desarrollo se guarda en globalThis para que la
// recarga en caliente no abra una conexión nueva cada vez.
const globalConPrisma = globalThis as unknown as { prisma?: PrismaClient };

function crearCliente(): PrismaClient {
  const adaptador = new PrismaPg({
    connectionString: obtenerEntorno().DATABASE_URL,
  });
  return new PrismaClient({ adapter: adaptador });
}

export const prisma = globalConPrisma.prisma ?? crearCliente();

if (obtenerEntorno().NODE_ENV !== "production") {
  globalConPrisma.prisma = prisma;
}

// Cierra la conexión. Lo usan los scripts para que el proceso termine.
export async function cerrarConexion(): Promise<void> {
  await prisma.$disconnect();
}
