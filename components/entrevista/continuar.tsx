"use client";

import { useState, useTransition } from "react";
import { continuarAccion } from "@/app/acciones/entrevista";
import { Button } from "@/components/ui/button";

// RN-25: botón "Continuar con <siguiente fase>". La acción revalida la
// página, que se vuelve a armar con la fase nueva.
export function Continuar(p: { proyectoId: string; nombreSiguiente: string }) {
  const [error, setError] = useState<string | null>(null);
  const [continuando, iniciar] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <div>
        <Button
          disabled={continuando}
          onClick={() => {
            setError(null);
            iniciar(async () => {
              const r = await continuarAccion({ proyectoId: p.proyectoId });
              if (!r.ok) setError(r.error);
            });
          }}
        >
          Continuar con {p.nombreSiguiente}
        </Button>
      </div>
      {error ? <p className="text-sm text-red-600">Error: {error}</p> : null}
    </div>
  );
}
