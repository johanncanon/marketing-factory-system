"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { confirmarPropositoAccion, editarPropositoAccion } from "@/app/acciones/entrevista";
import { CircleCheckIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { Fase } from "@/src/dominio/tipos";
import type { EstadoProposito, EventoProposito } from "@/src/servicios/proposito";
import { leerEventos } from "./chat";

export type PropositoVista = { texto: string; estado: EstadoProposito };

type Modo = "VACIO" | "REDACTANDO" | "BORRADOR" | "CONFIRMADO" | "EDITANDO";

function modoInicial(inicial: PropositoVista | null): Modo {
  if (!inicial) return "VACIO";
  return inicial.estado === "CONFIRMADO" ? "CONFIRMADO" : "BORRADOR";
}

// Propósito refinado de la fase (rebanada 2). RN-17: se redacta en vivo al
// cerrar la fase; el borrador se edita, se redacta de nuevo o se confirma.
// RN-18: ya confirmado, se puede editar. RN-25: también el de fases anteriores.
export function Proposito(p: {
  proyectoId: string;
  fase: Fase;
  nombreFase: string;
  inicial: PropositoVista | null;
  redactarAlMontar: boolean;
}) {
  const [modo, setModo] = useState<Modo>(() => modoInicial(p.inicial));
  // Texto guardado en la base de datos (o el último borrador recibido).
  const [guardado, setGuardado] = useState(p.inicial?.texto ?? "");
  // Texto de la caja editable o del borrador que va llegando.
  const [texto, setTexto] = useState(p.inicial?.texto ?? "");
  const [error, setError] = useState<string | null>(null);
  const [guardando, iniciarGuardado] = useTransition();
  // En modo estricto los efectos corren dos veces: así se redacta una sola.
  const yaRedacto = useRef(false);

  async function redactar() {
    const modoAnterior = modo;
    setError(null);
    setModo("REDACTANDO");
    setTexto("");
    // Objeto y no variable: TypeScript no ve asignaciones dentro del callback.
    const recibido: { final: string | null } = { final: null };
    try {
      const respuesta = await fetch("/api/proposito", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId: p.proyectoId }),
      });
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}.`);
      await leerEventos<EventoProposito>(respuesta, (evento) => {
        switch (evento.tipo) {
          case "texto":
            return setTexto((actual) => actual + evento.delta);
          case "fin":
            recibido.final = evento.texto;
            return;
          case "error":
            return setError(evento.mensaje);
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    if (recibido.final !== null) {
      setGuardado(recibido.final);
      setTexto(recibido.final);
      setModo("BORRADOR");
    } else {
      // Sin borrador nuevo: vuelve a lo que había.
      setTexto(guardado);
      setModo(modoAnterior === "REDACTANDO" ? "VACIO" : modoAnterior);
    }
  }

  useEffect(() => {
    if (!p.redactarAlMontar || yaRedacto.current) return;
    yaRedacto.current = true;
    void redactar();
    // Solo al montar: la redacción automática ocurre una vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function guardar(accion: "confirmar" | "editar") {
    setError(null);
    iniciarGuardado(async () => {
      const r =
        accion === "confirmar"
          ? await confirmarPropositoAccion({ proyectoId: p.proyectoId, texto })
          : await editarPropositoAccion({ proyectoId: p.proyectoId, fase: p.fase, texto });
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setGuardado(texto.trim());
      setTexto(texto.trim());
      setModo("CONFIRMADO");
    });
  }

  const vacio = !texto.trim();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          <h2>Propósito refinado de {p.nombreFase}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">

        {modo === "VACIO" ? (
          <div>
            <Button onClick={() => void redactar()}>Redactar propósito</Button>
          </div>
        ) : null}

        {modo === "REDACTANDO" ? (
          <p className="whitespace-pre-wrap text-muted-foreground" role="status">
            {texto || "Redactando el borrador…"}
          </p>
        ) : null}

        {modo === "BORRADOR" || modo === "EDITANDO" ? (
          <>
            <Textarea
              value={texto}
              onChange={(e) => setTexto(e.currentTarget.value)}
              disabled={guardando}
              className="min-h-40"
            />
            <div className="flex gap-2">
              {modo === "BORRADOR" ? (
                <>
                  <Button variant="outline" disabled={guardando} onClick={() => void redactar()}>
                    Redactar de nuevo
                  </Button>
                  <Button disabled={guardando || vacio} onClick={() => guardar("confirmar")}>
                    Confirmar
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    disabled={guardando}
                    onClick={() => {
                      setError(null);
                      setTexto(guardado);
                      setModo("CONFIRMADO");
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button disabled={guardando || vacio} onClick={() => guardar("editar")}>
                    Guardar
                  </Button>
                </>
              )}
            </div>
          </>
        ) : null}

        {modo === "CONFIRMADO" ? (
          <>
            <p className="max-w-[72ch] whitespace-pre-wrap">{guardado}</p>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => setModo("EDITANDO")}>
                Editar
              </Button>
              <Badge variant="bien">
                <CircleCheckIcon data-icon="inline-start" />
                Confirmado
              </Badge>
            </div>
          </>
        ) : null}

        {error ? (
          <Alert variant="destructive">
            <AlertDescription>Error: {error}</AlertDescription>
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
