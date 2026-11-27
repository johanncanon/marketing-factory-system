-- CreateEnum
CREATE TYPE "EstadoProposito" AS ENUM ('BORRADOR', 'CONFIRMADO');

-- CreateTable
CREATE TABLE "propositos_refinados" (
    "id" UUID NOT NULL,
    "proyectoId" UUID NOT NULL,
    "fase" "Fase" NOT NULL,
    "texto" TEXT NOT NULL,
    "estado" "EstadoProposito" NOT NULL,
    "confirmadoEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "propositos_refinados_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "propositos_refinados_proyectoId_fase_key" ON "propositos_refinados"("proyectoId", "fase");

-- AddForeignKey
ALTER TABLE "propositos_refinados" ADD CONSTRAINT "propositos_refinados_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
