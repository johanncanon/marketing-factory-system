-- CreateTable
CREATE TABLE "tramos_calendario" (
    "id" UUID NOT NULL,
    "proyectoId" UUID NOT NULL,
    "etapa" TEXT NOT NULL,
    "semanaInicio" INTEGER NOT NULL,
    "semanaFin" INTEGER NOT NULL,
    "contenido" JSONB NOT NULL,
    "estado" "EstadoEntregable" NOT NULL,
    "instruccion" TEXT,
    "aprobadoEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tramos_calendario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tramos_calendario_proyectoId_etapa_semanaInicio_key" ON "tramos_calendario"("proyectoId", "etapa", "semanaInicio");

-- AddForeignKey
ALTER TABLE "tramos_calendario" ADD CONSTRAINT "tramos_calendario_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
