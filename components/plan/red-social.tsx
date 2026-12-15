import { GlobeIcon, MailIcon, MegaphoneIcon, NewspaperIcon, type LucideIcon } from "lucide-react";
import {
  siFacebook,
  siInstagram,
  siPinterest,
  siThreads,
  siTiktok,
  siWhatsapp,
  siX,
  siYoutube,
  type SimpleIcon,
} from "simple-icons";
import { cn } from "@/lib/utils";

// Rebanada 7: la red social de una pieza, con su logo para reconocerla de un
// vistazo. El canal es texto libre del plan: se busca por palabras clave.
// LinkedIn no está en simple-icons (la marca pidió retirarlo): lleva un
// monograma propio. Todo en el color del texto, por sobriedad.

type Marca = { claves: string[]; logo: SimpleIcon };
type Generico = { claves: string[]; Icono: LucideIcon };

const marcas: Marca[] = [
  { claves: ["instagram", "reels"], logo: siInstagram },
  { claves: ["tiktok"], logo: siTiktok },
  { claves: ["facebook"], logo: siFacebook },
  { claves: ["youtube"], logo: siYoutube },
  { claves: ["whatsapp"], logo: siWhatsapp },
  { claves: ["pinterest"], logo: siPinterest },
  { claves: ["threads"], logo: siThreads },
  { claves: ["twitter", "x"], logo: siX },
];

const genericos: Generico[] = [
  { claves: ["blog"], Icono: NewspaperIcon },
  { claves: ["correo", "email", "mail", "newsletter", "boletin"], Icono: MailIcon },
  { claves: ["web", "pagina", "sitio", "landing"], Icono: GlobeIcon },
];

const normalizar = (texto: string) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

// Coincide con la palabra completa, para que "x" no se confunda con otra cosa.
const tiene = (texto: string, claves: string[]) =>
  claves.some((c) => new RegExp(`(^|[^a-z])${c}([^a-z]|$)`).test(texto));

function Logo(p: { canal: string; className?: string }) {
  const texto = normalizar(p.canal);
  const clase = cn("size-4 shrink-0", p.className);

  if (tiene(texto, ["linkedin"])) {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] bg-foreground text-[0.6rem] leading-none font-bold text-background",
          p.className,
        )}
      >
        in
      </span>
    );
  }
  const marca = marcas.find((m) => tiene(texto, m.claves));
  if (marca) {
    return (
      <svg aria-hidden viewBox="0 0 24 24" className={clase} fill="currentColor">
        <path d={marca.logo.path} />
      </svg>
    );
  }
  const { Icono } = genericos.find((g) => tiene(texto, g.claves)) ?? { Icono: MegaphoneIcon };
  return <Icono aria-hidden className={clase} />;
}

export function RedSocial(p: { canal: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-semibold text-foreground", p.className)}>
      <Logo canal={p.canal} />
      {p.canal}
    </span>
  );
}
