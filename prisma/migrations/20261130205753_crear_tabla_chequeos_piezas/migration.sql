-- CreateTable
CREATE TABLE "chequeos_piezas" (
    "id" UUID NOT NULL,
    "piezaId" UUID NOT NULL,
    "intento" INTEGER NOT NULL,
    "problemas" JSONB NOT NULL,
    "aprobado" BOOLEAN NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chequeos_piezas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "chequeos_piezas_piezaId_idx" ON "chequeos_piezas"("piezaId");

-- AddForeignKey
ALTER TABLE "chequeos_piezas" ADD CONSTRAINT "chequeos_piezas_piezaId_fkey" FOREIGN KEY ("piezaId") REFERENCES "piezas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
