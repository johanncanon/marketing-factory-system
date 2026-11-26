-- CreateEnum
CREATE TYPE "EstadoLlamadaIa" AS ENUM ('OK', 'ERROR', 'RECHAZO', 'TRUNCADA', 'ABORTADA', 'BLOQUEADA_TOPE');

-- CreateTable
CREATE TABLE "llamadas_ia" (
    "id" UUID NOT NULL,
    "proyectoId" UUID,
    "tarea" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "esfuerzo" TEXT NOT NULL,
    "versionPrompt" TEXT NOT NULL,
    "tokensEntrada" INTEGER NOT NULL DEFAULT 0,
    "tokensSalida" INTEGER NOT NULL DEFAULT 0,
    "tokensEscrituraCache" INTEGER NOT NULL DEFAULT 0,
    "tokensLecturaCache" INTEGER NOT NULL DEFAULT 0,
    "costoMicroUsd" INTEGER NOT NULL DEFAULT 0,
    "duracionMs" INTEGER NOT NULL DEFAULT 0,
    "estado" "EstadoLlamadaIa" NOT NULL,
    "mensajeError" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "llamadas_ia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "llamadas_ia_proyectoId_idx" ON "llamadas_ia"("proyectoId");

-- AddForeignKey
ALTER TABLE "llamadas_ia" ADD CONSTRAINT "llamadas_ia_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
