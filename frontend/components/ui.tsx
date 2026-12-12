// Componentes base de UI (REGLAS_WEB.md §5). Sin estado: sirven en componentes de servidor.
import Image from "next/image";
import * as motion from "motion/react-client";
import { Container } from "./Container";
import { enlaceWhatsApp } from "@/lib/sitio";
import { IconoTDesign } from "./IconoTDesign";
import type { Foto as DatosFoto } from "@lauburu/backend/db";

// ---------------------------------------------------------------------------
// Botones (§5.1). Devuelve clases para usar en <Link>, <a> o <button>.
// ---------------------------------------------------------------------------

type VarianteBoton = "primario" | "secundario" | "sobreVerde" | "texto" | "textoSobreVerde";

const botonBase =
  "inline-flex cursor-pointer my-2 items-center justify-center gap-2 rounded-full text-button font-medium transition-[color,background-color,transform] duration-200 enabled:hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

const variantesBoton: Record<VarianteBoton, string> = {
  primario: `${botonBase} bg-terracota text-crema hover:bg-terracota-oscuro`,
  secundario: `${botonBase} border-[1.5px] border-verde text-verde hover:bg-verde hover:text-crema`,
  sobreVerde: `${botonBase} bg-crema text-verde hover:bg-blanco`,
  texto:
    "cursor-pointer text-terracota transition-colors duration-200 hover:text-terracota-oscuro",
  textoSobreVerde:
    "cursor-pointer text-crema underline underline-offset-4 transition-opacity duration-200 hover:opacity-80",
};

const tamanosBoton = {
  normal: "h-12 px-8",
  compacto: "h-11 px-6 lg:h-12 lg:px-8",
};

export function claseBoton(
  variante: VarianteBoton = "primario",
  tamano: keyof typeof tamanosBoton = "normal",
) {
  return variante.startsWith("texto")
    ? variantesBoton[variante]
    : `${variantesBoton[variante]} ${tamanosBoton[tamano]}`;
}

// ---------------------------------------------------------------------------
// Secciones (§1.2, §3.1)
// ---------------------------------------------------------------------------

const fondosSeccion = {
  crema: "bg-crema",
  verdeTinte: "bg-verde-tinte",
  verde: "on-dark bg-verde text-crema",
};

/**
 * El título de la sección debe llevar id `${id}-titulo` (lo pone EncabezadoSeccion).
 * `decoracion`: capa decorativa detrás del contenido; se recorta a los bordes de la sección.
 */
export function Seccion({
  id,
  fondo = "crema",
  decoracion,
  children,
}: {
  id: string;
  fondo?: keyof typeof fondosSeccion;
  decoracion?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className={`scroll-mt-16 py-10 md:scroll-mt-16 md:py-20 ${fondosSeccion[fondo]} ${decoracion ? "relative isolate overflow-hidden" : ""
        }`}
    >
      {decoracion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          {decoracion}
        </div>
      )}
      <Container className={decoracion ? "relative z-10" : ""}>{children}</Container>
    </section>
  );
}

export function EncabezadoSeccion({
  id,
  overline,
  titulo,
  subtitulo,
  centrado = false,
}: {
  id: string;
  overline: string;
  titulo: string;
  subtitulo?: string;
  centrado?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
      viewport={{ amount: 1, margin: "-30px" }}
      className={`mb-2 max-w-3xl md:mb-10 ${centrado ? "mx-auto text-center" : ""}`}>
      <p className="text-overline font-medium text-terracota-oscuro uppercase">{overline}</p>
      <h2 id={`${id}-titulo`} className="mt-2 font-serif text-h2 text-verde">
        {titulo}
      </h2>
      {subtitulo && <p className={`mt-4 max-w-[65ch] ${centrado ? "mx-auto" : ""}`}>{subtitulo}</p>}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Tarjetas y chips (§4, §5.4)
// ---------------------------------------------------------------------------

export function Tarjeta({
  borde = "niebla",
  className = "",
  children,
}: {
  borde?: "miel" | "niebla";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      className={`h-full rounded-card border bg-blanco p-5 md:p-6 ${borde === "miel" ? "border-miel" : "border-niebla"} ${className}`}
    >
      {children}
    </article>
  );
}

export function Chip({ tipo }: { tipo: "incluido" | "extra" }) {
  return tipo === "incluido" ? (
    <span className="inline-flex rounded-full bg-verde px-3 py-1 text-xs font-medium text-crema">
      Incluido
    </span>
  ) : (
    <span className="inline-flex rounded-full border border-terracota-oscuro px-3 py-1 text-xs font-medium text-terracota-oscuro">
      Extra
    </span>
  );
}

// ---------------------------------------------------------------------------
// Foto pendiente: ocupa el lugar de una foto real mientras llega el material.
// TODO(cliente): reemplazar cada uso por next/image con alt descriptivo y sizes.
// ---------------------------------------------------------------------------

export function FotoPendiente({
  descripcion,
  bloque = false,
  className = "",
}: {
  descripcion: string;
  bloque?: boolean;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={descripcion}
      className={`flex items-end overflow-hidden bg-niebla p-3 md:p-4 ${bloque ? "rounded-block" : "rounded-card"} ${className}`}
    >
      <span className="text-xs text-verde md:text-small">{descripcion}</span>
    </div>
  );
}

/**
 * Foto real con next/image, o FotoPendiente si aún no tiene `src`.
 * `className` define el tamaño (p. ej. aspect-[3/2]); `sizes` el ancho que ocupa en pantalla.
 * El crédito (licencias CC BY) se muestra sobre la foto salvo en miniaturas.
 */
export function Foto({
  foto,
  sizes,
  bloque = false,
  miniatura = false,
  priority = false,
  className = "",
}: {
  foto: DatosFoto;
  sizes: string;
  bloque?: boolean;
  miniatura?: boolean;
  priority?: boolean;
  className?: string;
}) {
  if (!foto.src)
    return <FotoPendiente descripcion={foto.alt} bloque={bloque} className={className} />;
  const { credito } = foto;
  return (
    <div
      className={`group relative overflow-hidden bg-niebla ${bloque ? "rounded-block" : "rounded-card"} ${className}`}
    >
      <Image
        src={foto.src}
        alt={foto.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
      />
      {credito && !miniatura && (
        <p className="absolute right-2 bottom-2 rounded-full bg-verde/80 px-2 py-0.5 text-xs text-crema">
          Foto:{" "}
          <a href={credito.url} target="_blank" rel="noopener noreferrer" className="underline">
            {credito.autor}
          </a>{" "}
          ·{" "}
          <a
            href={credito.licenciaUrl}
            target="_blank"
            rel="noopener noreferrer license"
            className="underline"
          >
            {credito.licencia}
          </a>
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Preguntas frecuentes (§5.7). <details> nativo: accesible y sin JS de cliente.
// ---------------------------------------------------------------------------

export function Faq({
  preguntas,
}: {
  preguntas: { pregunta: string; respuesta: React.ReactNode }[];
}) {
  return (
    <div className="divide-y divide-niebla border-y border-niebla">
      {preguntas.map(({ pregunta, respuesta }) => (
        <details key={pregunta} className="group">
          <motion.summary
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ amount: 0.1, margin: "-100px" }}
            transition={{ duration: 0.4 }}
            className="hover:opacity-70! duration-100 flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-verde [&::-webkit-details-marker]:hidden">
            {pregunta}
            <IconoTDesign
              name="add"
              size={20}
              strokeWidth={1.5}
              className="shrink-0 text-miel group-open:hidden"
            />
            <IconoTDesign
              name="remove"
              size={20}
              strokeWidth={1.5}
              className="hidden shrink-0 text-miel group-open:block"
            />
          </motion.summary>
          <div className="max-w-[65ch] pb-4">{respuesta}</div>
        </details>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Página temporal para vistas que llegan en fases posteriores.
// ---------------------------------------------------------------------------

export function Proximamente({
  overline,
  titulo,
  texto,
  mensajeWhatsApp,
}: {
  overline: string;
  titulo: string;
  texto: string;
  mensajeWhatsApp: string;
}) {
  return (
    <section aria-labelledby="proximamente-titulo" className="py-12 md:py-24">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-overline font-medium text-terracota-oscuro uppercase">{overline}</p>
          <h1 id="proximamente-titulo" className="mt-4 font-serif text-h1 text-verde">
            {titulo}
          </h1>
          <p className="mx-auto mt-6 max-w-[65ch]">{texto}</p>
          <a
            href={enlaceWhatsApp(mensajeWhatsApp)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${claseBoton("primario")} mt-8 w-full sm:w-auto`}
          >
            <IconoTDesign name="chat" size={20} strokeWidth={1.5} />
            Escríbenos por WhatsApp
          </a>
        </div>
      </Container>
    </section>
  );
}
