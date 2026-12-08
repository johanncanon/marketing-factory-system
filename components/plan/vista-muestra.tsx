import { problemasExtension } from "@/src/dominio/extension";
import type { FilaIndexada, Muestra, Parcial, Pieza } from "@/src/servicios/plan";
import { BriefPieza } from "./brief-pieza";
import { DondePieza } from "./etiquetas";
import { PiezaDesplegable } from "./pieza-desplegable";
import { VistaVozTonoMarca } from "./vista-voz-tono-marca";
import { VistaPieza } from "./vista-pieza";

// Vista de la muestra (RN-49): una pieza por combinación de canal y formato,
// con la fila del esqueleto sobre la que se escribió. Acepta contenido
// parcial mientras llega. Rebanada 7: cada pieza se despliega, con su brief
// arriba; mientras se genera (`enVivo`), todas quedan abiertas. Rebanada 8:
// la voz y tono de marca va primero, en su propio cuadro, y se aprueba junto
// con las piezas. Rebanada 9 (RN-63): cada pieza ya guardada marca con un
// aviso los campos fuera de rango, sin bloquear.

export function VistaMuestra(p: { muestra: Parcial<Muestra>; filas: FilaIndexada[]; enVivo?: boolean }) {
  const piezas = (p.muestra.piezas ?? []).filter((x) => x !== undefined);
  return (
    <div className="flex flex-col gap-3">
      {p.muestra.vozTonoMarca ? <VistaVozTonoMarca voz={p.muestra.vozTonoMarca} /> : null}
      {p.muestra.vozTonoMarca ? <h3 className="mt-3 text-lg font-semibold">Piezas de muestra</h3> : null}
      <p className="text-muted-foreground">
        {piezas.length ? `${piezas.length} piezas, una por canal y formato.` : p.enVivo ? "Las piezas llegan después de la voz y tono de marca…" : "Sin piezas."}
      </p>
      {piezas.map((pieza, i) => {
        // RN-66: la pieza nombra su fila por el índice fijo (desde 1).
        const fila = pieza.fila ? p.filas.find((f) => f.indice === pieza.fila! - 1) : undefined;
        return (
          <PiezaDesplegable
            key={i}
            donde={fila ? <DondePieza fila={fila} tipo={pieza.formato?.tipo} conSemana /> : <span>…</span>}
            gancho={pieza.gancho}
            resumen={pieza.ideaCentral}
            paraQuien={fila?.persona}
            referencia={pieza.fila ? `Fila ${pieza.fila}` : undefined}
            forzarAbierta={p.enVivo}
          >
            {fila ? <BriefPieza fila={fila} /> : null}
            <VistaPieza
              pieza={pieza}
              canal={fila?.canal}
              formatoPlan={fila?.formato}
              // Mientras llega, la pieza está incompleta: se revisa al guardarse.
              avisos={p.enVivo ? undefined : problemasExtension(pieza as Pieza)}
            />
          </PiezaDesplegable>
        );
      })}
    </div>
  );
}
