-- CreateEnum
CREATE TYPE "TratoEntrevista" AS ENUM ('USTED', 'TU');

-- CreateEnum
CREATE TYPE "Fase" AS ENUM ('SITUACION', 'OBJETIVOS', 'ESTRATEGIA', 'TACTICA', 'ACCION', 'CONTROL', 'REPASO');

-- CreateEnum
CREATE TYPE "EstadoExtraccion" AS ENUM ('PENDIENTE', 'OK', 'SIN_EXTRAER');

-- CreateEnum
CREATE TYPE "EstadoDato" AS ENUM ('RESPONDIDO', 'DESCONOCIDO', 'NO_APLICA', 'SUPUESTO');

-- AlterTable
ALTER TABLE "mensajes" ADD COLUMN     "avisos" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "claves" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "estadoExtraccion" "EstadoExtraccion",
ADD COLUMN     "fase" "Fase",
ADD COLUMN     "sugerencias" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "sugerenciasUsadas" INTEGER[] DEFAULT ARRAY[]::INTEGER[];

-- AlterTable
ALTER TABLE "proyectos" ADD COLUMN     "tratoEntrevista" "TratoEntrevista" NOT NULL DEFAULT 'USTED';

-- CreateTable
CREATE TABLE "datos_estructurados" (
    "id" UUID NOT NULL,
    "proyectoId" UUID NOT NULL,
    "fase" "Fase" NOT NULL,
    "clave" TEXT NOT NULL,
    "estado" "EstadoDato" NOT NULL,
    "valor" JSONB,
    "cita" TEXT NOT NULL,
    "mensajeOrigenId" UUID NOT NULL,
    "reemplazadoPorId" UUID,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "datos_estructurados_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "datos_estructurados_reemplazadoPorId_key" ON "datos_estructurados"("reemplazadoPorId");

-- CreateIndex
CREATE INDEX "datos_estructurados_proyectoId_fase_clave_idx" ON "datos_estructurados"("proyectoId", "fase", "clave");

-- CreateIndex
CREATE INDEX "mensajes_proyectoId_fase_idx" ON "mensajes"("proyectoId", "fase");

-- AddForeignKey
ALTER TABLE "datos_estructurados" ADD CONSTRAINT "datos_estructurados_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "datos_estructurados" ADD CONSTRAINT "datos_estructurados_mensajeOrigenId_fkey" FOREIGN KEY ("mensajeOrigenId") REFERENCES "mensajes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "datos_estructurados" ADD CONSTRAINT "datos_estructurados_reemplazadoPorId_fkey" FOREIGN KEY ("reemplazadoPorId") REFERENCES "datos_estructurados"("id") ON DELETE SET NULL ON UPDATE CASCADE;
