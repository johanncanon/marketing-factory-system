import {
  ClapperboardIcon,
  GalleryHorizontalIcon,
  ImageIcon,
  MailIcon,
  NewspaperIcon,
  PanelsTopLeftIcon,
  TextIcon,
  type LucideIcon,
} from "lucide-react";
import type { FormatoPieza } from "@/src/servicios/plan";

// Rebanada 7: nombre e ícono de cada tipo de pieza (RN-51). Rebanada B
// (RN-61): la pieza se ve campo por campo, como en el Excel, así que ya no hay
// vista previa por formato.

type TipoPieza = FormatoPieza["tipo"];

export const tiposPieza: Record<TipoPieza, { nombre: string; Icono: LucideIcon }> = {
  CARRUSEL: { nombre: "Carrusel", Icono: GalleryHorizontalIcon },
  VIDEO: { nombre: "Video o reel", Icono: ClapperboardIcon },
  IMAGEN: { nombre: "Pieza visual", Icono: ImageIcon },
  TEXTO: { nombre: "Solo texto", Icono: TextIcon },
  CORREO: { nombre: "Correo", Icono: MailIcon },
  BLOG: { nombre: "Artículo de blog", Icono: NewspaperIcon },
  PAGINA: { nombre: "Página web", Icono: PanelsTopLeftIcon },
};

// Mientras la pieza llega en streaming, el tipo puede venir a medias ("IMA"
// antes de "IMAGEN"): solo se usa si ya es uno de los tipos conocidos.
export function esTipoPieza(tipo: unknown): tipo is TipoPieza {
  return typeof tipo === "string" && Object.hasOwn(tiposPieza, tipo);
}
