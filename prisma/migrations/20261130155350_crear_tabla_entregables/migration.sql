-- CreateEnum
CREATE TYPE "CapaEntregable" AS ENUM ('FICHA', 'PERSONAS', 'EMBUDO', 'ESQUELETO');

-- CreateEnum
CREATE TYPE "EstadoEntregable" AS ENUM ('BORRADOR', 'APROBADA', 'DESACTUALIZADA');

-- CreateTable
CREATE TABLE "entregables" (
    "id" UUID NOT NULL,
    "proyectoId" UUID NOT NULL,
    "capa" "CapaEntregable" NOT NULL,
    "contenido" JSONB NOT NULL,
    "estado" "EstadoEntregable" NOT NULL,
    "instruccion" TEXT,
    "aprobadoEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "entregables_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "entregables_proyectoId_capa_key" ON "entregables"("proyectoId", "capa");

-- AddForeignKey
ALTER TABLE "entregables" ADD CONSTRAINT "entregables_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
