"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Suggestion } from "@/components/ai-elements/suggestion";
import { CircleCheckIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Continuar } from "./continuar";
import { Proposito, type PropositoVista } from "./proposito";
import type { Fase } from "@/src/dominio/tipos";
// Solo tipos: no se incluye código del servidor en el navegador.
import type {
  AccionTurno,
  Espera,
  EventoTurno,
  ParcialPregunta,
  PreguntaGuardada,
} from "@/src/servicios/entrevista";

export type MensajeVista = {
  id: string;
  rol: "ASISTENTE" | "USUARIO";
  texto: string;
  sugerencias: string[];
};

// Lo que se ve del turno en curso, hasta que la página se recarga desde la
// base de datos. `baseId` es el último mensaje guardado cuando empezó.
type Turno = {
  baseId: string | null;
  respuesta: string;
  anotando: boolean;
  parcial: ParcialPregunta | null;
  final: PreguntaGuardada | null;
};

const MS_REVISAR_GENERANDO = 3000;

// Rebanada 7: la pregunta es lo que lee el dueño; va más grande que el resto.
const claseSegunRol = {
  pregunta: "max-w-[68ch] text-lg break-words",
  respuesta: "max-w-[68ch] text-base break-words",
};

// Lee la respuesta NDJSON y entrega cada evento apenas llega su línea.
export async function leerEventos<E>(respuesta: Response, alRecibir: (e: E) => void) {
  if (!respuesta.body) throw new Error("La respuesta llegó sin cuerpo.");
  const lector = respuesta.body.pipeThrough(new TextDecoderStream()).getReader();
  let pendiente = "";
  for (;;) {
    const { value, done } = await lector.read();
    if (done) break;
    pendiente += value;
    const lineas = pendiente.split("\n");
    pendiente = lineas.pop() ?? "";
    for (const linea of lineas) {
      if (linea.trim()) alRecibir(JSON.parse(linea) as E);
    }
  }
}

export function Chat(p: {
  proyectoId: string;
  fase: Fase;
  nombreFase: string;
  mensajes: MensajeVista[];
  espera: Espera;
  proposito: PropositoVista | null;
  // RN-25: nombre de la fase siguiente, cuando ya se puede continuar.
  continuarCon: string | null;
  completa: boolean;
}) {
  const router = useRouter();
  const [refrescando, iniciarTransicion] = useTransition();
  const [texto, setTexto] = useState("");
  const [usadas, setUsadas] = useState<number[]>([]);
  const [turno, setTurno] = useState<Turno | null>(null);
  const [corriendo, setCorriendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msPrimerTexto, setMsPrimerTexto] = useState<number | null>(null);
  const [cerradaAhora, setCerradaAhora] = useState(false);

  const ultimo = p.mensajes.at(-1) ?? null;
  // Cuando la página trae el turno desde la base de datos, deja de mostrarse el local.
  const enCurso = turno && turno.baseId === (ultimo?.id ?? null) ? turno : null;
  const ocupado = corriendo || refrescando;
  const cerrada = p.espera === "CERRADA" || cerradaAhora;

  const sugerencias = enCurso
    ? (enCurso.final?.sugerencias ?? [])
    : p.espera === "RESPUESTA" && ultimo?.rol === "ASISTENTE"
      ? ultimo.sugerencias
      : [];
  const puedeResponder =
    !ocupado && !cerrada && (enCurso ? enCurso.final !== null : p.espera === "RESPUESTA");

  // RN-24: si al abrir hay una pregunta generándose, se revisa hasta que llegue.
  useEffect(() => {
    if (p.espera !== "GENERANDO" || ocupado) return;
    const intervalo = setInterval(() => router.refresh(), MS_REVISAR_GENERANDO);
    return () => clearInterval(intervalo);
  }, [p.espera, ocupado, router]);

  async function correr(accion: AccionTurno, respuestaVisible: string) {
    setError(null);
    setMsPrimerTexto(null);
    setCorriendo(true);
    setTurno({ baseId: ultimo?.id ?? null, respuesta: respuestaVisible, anotando: false, parcial: null, final: null });
    const actualizar = (cambio: Partial<Turno>) =>
      setTurno((anterior) => (anterior ? { ...anterior, ...cambio } : anterior));
    try {
      const respuesta = await fetch("/api/entrevista", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId: p.proyectoId, accion }),
      });
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}.`);
      await leerEventos<EventoTurno>(respuesta, (evento) => {
        switch (evento.tipo) {
          case "anotando":
            return actualizar({ anotando: true });
          case "extraccion":
            return actualizar({ anotando: false });
          case "primerTexto":
            return setMsPrimerTexto(evento.ms);
          case "parcial":
            return actualizar({ parcial: evento.valor });
          case "fin":
            return actualizar({ final: evento.pregunta });
          case "cerrada":
            return setCerradaAhora(true);
          case "error":
            return setError(evento.mensaje);
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCorriendo(false);
      // Recarga avance, panel y conversación desde la base de datos.
      iniciarTransicion(() => router.refresh());
    }
  }

  function responder(textoEnviado: string) {
    const limpio = textoEnviado.trim();
    if (!limpio || !puedeResponder) return;
    const accion: AccionTurno = { tipo: "responder", texto: limpio, sugerenciasUsadas: usadas };
    setTexto("");
    setUsadas([]);
    void correr(accion, limpio);
  }

  // RN-13: la sugerencia se agrega al final de lo escrito, sin borrarlo.
  function usarSugerencia(sugerencia: string, indice: number) {
    setTexto((actual) => (actual.trim() ? `${actual.trimEnd()} ${sugerencia}` : sugerencia));
    setUsadas((actuales) => (actuales.includes(indice) ? actuales : [...actuales, indice]));
  }

  const preguntaEnCurso = enCurso?.final?.pregunta ?? enCurso?.parcial?.pregunta;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-4">
        {p.mensajes.map((m) => (
          <Message key={m.id} from={m.rol === "ASISTENTE" ? "assistant" : "user"}>
            <MessageContent className={m.rol === "ASISTENTE" ? claseSegunRol.pregunta : claseSegunRol.respuesta}>
              <p className="whitespace-pre-wrap">{m.texto}</p>
            </MessageContent>
          </Message>
        ))}
        {enCurso?.respuesta ? (
          <Message from="user">
            <MessageContent className={claseSegunRol.respuesta}>
              <p className="whitespace-pre-wrap">{enCurso.respuesta}</p>
            </MessageContent>
          </Message>
        ) : null}
        {/* RN-15: aviso neutro, sin tú ni usted. */}
        {enCurso?.anotando ? (
          <p className="text-sm text-muted-foreground" role="status">
            Anotando la respuesta…
          </p>
        ) : null}
        {preguntaEnCurso ? (
          <Message from="assistant">
            <MessageContent className={claseSegunRol.pregunta}>
              <p>{preguntaEnCurso}</p>
            </MessageContent>
          </Message>
        ) : null}
        {p.espera === "GENERANDO" && !enCurso ? (
          <p className="text-sm text-muted-foreground" role="status">
            Preparando la pregunta…
          </p>
        ) : null}
      </div>

      {msPrimerTexto !== null ? (
        <p className="text-xs text-muted-foreground">
          La pregunta empezó a aparecer a los {(msPrimerTexto / 1000).toFixed(1)} s.
        </p>
      ) : null}

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>Error: {error}</AlertDescription>
        </Alert>
      ) : null}
      {/* RN-23: la respuesta ya está guardada; solo falta la pregunta. */}
      {p.espera === "REINTENTAR" && !ocupado && !enCurso ? (
        <div>
          <Button variant="outline" onClick={() => void correr({ tipo: "reintentar" }, "")}>
            Reintentar
          </Button>
        </div>
      ) : null}

      {cerrada ? (
        <Alert variant="bien">
          <CircleCheckIcon />
          <AlertTitle className="text-base">{p.nombreFase} completa</AlertTitle>
        </Alert>
      ) : null}
      {/* RN-17: si la fase acaba de cerrar, el borrador se redacta en vivo. */}
      {cerrada ? (
        <Proposito
          proyectoId={p.proyectoId}
          fase={p.fase}
          nombreFase={p.nombreFase}
          inicial={p.proposito}
          redactarAlMontar={cerradaAhora && !p.proposito}
        />
      ) : null}
      {/* RN-25: con el propósito confirmado se pasa a la fase siguiente. */}
      {cerrada && p.continuarCon ? (
        <Continuar proyectoId={p.proyectoId} nombreSiguiente={p.continuarCon} />
      ) : null}
      {cerrada && p.completa ? (
        <Alert variant="bien">
          <CircleCheckIcon />
          <AlertTitle className="text-base">Entrevista completa</AlertTitle>
        </Alert>
      ) : null}

      {sugerencias.length > 0 && puedeResponder ? (
        // Las sugerencias se parten en varias líneas: así se leen completas.
        <div className="flex flex-wrap gap-2">
          {sugerencias.map((s, i) => (
            <Suggestion
              key={s}
              suggestion={s}
              size="default"
              className="h-auto min-h-9 py-1.5 text-left text-base whitespace-normal"
              onClick={() => usarSugerencia(s, i)}
            />
          ))}
        </div>
      ) : null}

      {/* RN-13: Enter envía y Shift+Enter hace salto de línea. */}
      <PromptInput onSubmit={(mensaje) => responder(mensaje.text)}>
        <PromptInputBody>
          <PromptInputTextarea
            value={texto}
            onChange={(e) => setTexto(e.currentTarget.value)}
            placeholder="Respuesta del dueño…"
            className="text-base"
            disabled={!puedeResponder}
          />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools>
            {/* RN-12: siempre a mano. */}
            <PromptInputButton
              variant="outline"
              size="sm"
              disabled={!puedeResponder}
              onClick={() => void correr({ tipo: "noSe" }, "No sé")}
            >
              No sé
            </PromptInputButton>
          </PromptInputTools>
          <PromptInputSubmit
            aria-label="Enviar respuesta"
            disabled={!puedeResponder || !texto.trim()}
            status={ocupado ? "submitted" : undefined}
          />
        </PromptInputFooter>
      </PromptInput>
    </section>
  );
}
