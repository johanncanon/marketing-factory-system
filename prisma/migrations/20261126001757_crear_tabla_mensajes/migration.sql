-- CreateEnum
CREATE TYPE "RolMensaje" AS ENUM ('USUARIO', 'ASISTENTE');

-- CreateEnum
CREATE TYPE "EstadoMensaje" AS ENUM ('GENERANDO', 'LISTO', 'ERROR');

-- CreateTable
CREATE TABLE "mensajes" (
    "id" UUID NOT NULL,
    "proyectoId" UUID NOT NULL,
    "rol" "RolMensaje" NOT NULL,
    "contenido" JSONB,
    "estado" "EstadoMensaje" NOT NULL,
    "llamadaIaId" UUID,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mensajes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mensajes_llamadaIaId_key" ON "mensajes"("llamadaIaId");

-- CreateIndex
CREATE INDEX "mensajes_proyectoId_idx" ON "mensajes"("proyectoId");

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_llamadaIaId_fkey" FOREIGN KEY ("llamadaIaId") REFERENCES "llamadas_ia"("id") ON DELETE SET NULL ON UPDATE CASCADE;
