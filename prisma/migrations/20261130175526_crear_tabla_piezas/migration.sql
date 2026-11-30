-- CreateEnum
CREATE TYPE "EstadoPieza" AS ENUM ('REDACTADA', 'APROBADA', 'REVISION_HUMANA', 'DESACTUALIZADA');

-- AlterEnum
ALTER TYPE "CapaEntregable" ADD VALUE 'MUESTRA';

-- CreateTable
CREATE TABLE "piezas" (
    "id" UUID NOT NULL,
    "proyectoId" UUID NOT NULL,
    "indiceFila" INTEGER NOT NULL,
    "mes" INTEGER NOT NULL,
    "contenido" JSONB NOT NULL,
    "origen" JSONB NOT NULL,
    "estado" "EstadoPieza" NOT NULL,
    "intentosReescritura" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "piezas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "piezas_proyectoId_indiceFila_key" ON "piezas"("proyectoId", "indiceFila");

-- AddForeignKey
ALTER TABLE "piezas" ADD CONSTRAINT "piezas_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
