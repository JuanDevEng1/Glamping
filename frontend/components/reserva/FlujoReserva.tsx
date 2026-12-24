"use client";
// Flujo de reserva (wireframes 1–4): Fechas → Huéspedes → Datos → Pago.
// El paso 5 (Confirmación) es /reservas/confirmacion/[codigo] y reutiliza PasosReserva.
// Todo precio sale del servidor (acciones.ts → backend/src/precios.ts).
import { PawPrint } from "lucide-react";
import type { Trm } from "@lauburu/backend/moneda";
import type { ClientePaypal } from "@lauburu/backend/paypal";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  MAX_CABALLOS_CABALGATA,
  SIN_ADICIONALES,
  textoPersonas,
  totalAdicionales,
  type Adicionales,
  type Cotizacion,
  type EleccionCabalgata,
  type MotivoCodigoInvalido,
  type TipoNoche,
} from "@lauburu/backend/precios";
import type { CategoriaAcompanante } from "@lauburu/backend/db";
import type {
  EntradaAcompanante,
  InfoCabalgata,
  ResultadoCotizacion,
  ResultadoCrear,
  TipoDocumentoAdulto,
  TipoDocumentoMenor,
} from "@lauburu/backend/reservas";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  cabalgataDeEstadia,
  capturarPagoReserva,
  cotizar,
  crearReserva,
  iniciarBoldReserva,
  iniciarPagoReserva,
  liberarReserva,
} from "@/app/reservas/acciones";
import { Calendario } from "./Calendario";
import { enlaceWhatsApp } from "@/lib/sitio";
import type { FotoPrincipalSanity } from "@/lib/sanity";
import * as motion from "motion/react-client";
import { CapaCarga } from "@/components/Cargador";
import { Container } from "@/components/Container";
import { BotonBold } from "@/components/pago/Bold";
import { MedioPago } from "@/components/pago/MedioPago";
import { IconoTDesign } from "@/components/IconoTDesign";
import { NotaMoneda, Precio } from "@/components/Moneda";
import { FotoPendiente, claseBoton } from "@/components/ui";
import { BotonPaypal, MedioPaypal } from "@/components/pago/BotonPaypal";
import { formatoFechaCorta, formatoHora, formatoPrecio } from "@/lib/formato";

// ---------------------------------------------------------------------------
// Tipos y textos
// ---------------------------------------------------------------------------

export type ConfigFlujo = {
  maxHuespedes: number;
  huespedesIncluidos: number;
  maxAdicionales: number;
  precioAdicionalAdulto: number;
  precioAdicionalNino: number;
  precioMascota: number;
  horaCheckin: string;
  horaCheckout: string;
  minutosHold: number;
};

/** Tope técnico de backend/src/reservas.ts (esquemaEstadia); no hay límite de negocio. */
const MAX_MASCOTAS = 1;

const PASOS = ["Fechas", "Huéspedes", "Datos", "Pago", "Confirmación"] as const;

const TIPOS_NOCHE: Record<TipoNoche, string> = {
  base: "Entre semana",
  alta: "Fin de semana",
  puente: "Puente festivo",
  festivo: "Festivo",
  temporada: "Temporada alta",
  ajuste: "Fecha especial",
};

type Datos = {
  nombre: string;
  tipoDocumento: string;
  documento: string;
  correo: string;
  telefono: string;
  pais: string;
  ciudad: string;
  comentarios: string;
  alergias: string;
  autorizaDatosSensibles: boolean;
  contactoEmergencia: string;
  telefonoEmergencia: string;
  aceptaTerminos: boolean;
};

const datosIniciales: Datos = {
  nombre: "",
  tipoDocumento: "",
  documento: "",
  correo: "",
  telefono: "",
  pais: "Colombia",
  ciudad: "",
  comentarios: "",
  alergias: "",
  autorizaDatosSensibles: false,
  contactoEmergencia: "",
  telefonoEmergencia: "",
  aceptaTerminos: false,
};

type SlotAcompanante = {
  clave: string;
  numero: number;
  titulo: string;
  categoriaFija: CategoriaAcompanante | null;
};

type DatosAcompanante = {
  categoria: CategoriaAcompanante;
  nombre: string;
  tipoDocumento: string;
  documento: string;
};

const acompananteVacio = (categoria: CategoriaAcompanante): DatosAcompanante => ({
  categoria,
  nombre: "",
  tipoDocumento: "",
  documento: "",
});

function slotsAcompanantes(huespedes: number, adicionales: Adicionales): SlotAcompanante[] {
  const lista: SlotAcompanante[] = [];
  let numero = 2;
  for (let i = 0; i < huespedes - 1; i++) {
    lista.push({
      clave: `base-${i}`,
      numero: numero++,
      titulo: `Persona ${numero - 1}`,
      categoriaFija: null,
    });
  }
  for (let i = 0; i < adicionales.adultos; i++) {
    lista.push({
      clave: `adulto-${i}`,
      numero: numero++,
      titulo: `Persona ${numero - 1} · Adulto adicional`,
      categoriaFija: "adulto",
    });
  }
  for (let i = 0; i < adicionales.ninos; i++) {
    lista.push({
      clave: `nino-${i}`,
      numero: numero++,
      titulo: `Persona ${numero - 1} · Niño (4 a 11 años)`,
      categoriaFija: "nino",
    });
  }
  for (let i = 0; i < adicionales.menores; i++) {
    lista.push({
      clave: `menor-${i}`,
      numero: numero++,
      titulo: `Persona ${numero - 1} · Menor de 4 años`,
      categoriaFija: "menor",
    });
  }
  return lista;
}

type Errores = Record<string, string[] | undefined>;

function mensajeCodigo(motivo?: MotivoCodigoInvalido) {
  switch (motivo) {
    case "fechas":
      return "Este código no aplica para las fechas que elegiste.";
    case "agotado":
      return "Este código ya alcanzó su número de usos.";
    default:
      return "Ese código no existe o ya no está vigente.";
  }
}

function mensajeCabalgata(error: "cabalgata_invalida" | "cabalgata_sin_cupo") {
  return error === "cabalgata_sin_cupo"
    ? "No hay suficientes caballos disponibles ese día. Reduce la cantidad o elige otro día."
    : "La cabalgata que elegiste ya no coincide con tu estadía. Elige otro día u otra cabalgata.";
}

const esErrorCabalgata = (error: string): error is "cabalgata_invalida" | "cabalgata_sin_cupo" =>
  error === "cabalgata_invalida" || error === "cabalgata_sin_cupo";

function mensajeError(r: Exclude<ResultadoCotizacion | ResultadoCrear, { ok: true }>, max: number) {
  switch (r.error) {
    case "codigo_invalido":
      return mensajeCodigo(r.motivo);
    case "cabalgata_invalida":
    case "cabalgata_sin_cupo":
      return mensajeCabalgata(r.error);
    case "minimo_noches":
      return `Para estas fechas la estadía mínima es de ${r.minimo} noches.`;
    case "no_disponible":
      return "Esas fechas ya no están disponibles. Elige otras, por favor.";
    case "huespedes_invalidos":
      return `Pueden alojarse de 1 a ${max} personas.`;
    case "adicionales_invalidos":
      return "Revisa los acompañantes adicionales: superan los lugares disponibles.";
    case "mascotas_invalidas":
      return "Revisa el número de mascotas.";
    case "demasiadas_peticiones":
      return "Hiciste muchos intentos seguidos. Espera un momento y vuelve a intentarlo.";
    case "sin_configuracion":
      return "Las reservas en línea aún no están habilitadas. Escríbenos por WhatsApp y te ayudamos.";
    case "datos_invalidos":
      return "Revisa los campos marcados.";
    default:
      return "Revisa las fechas elegidas.";
  }
}

// ---------------------------------------------------------------------------
// Stepper (también lo usa la página de confirmación)
// ---------------------------------------------------------------------------

export function PasosReserva({ actual, onIr }: { actual: number; onIr?: (paso: number) => void }) {
  return (
    <nav aria-label="Pasos de la reserva">
      <ol className="flex items-center gap-2 sm:gap-4">
        {PASOS.map((nombre, i) => {
          const paso = i + 1;
          const hecho = paso < actual;
          const activo = paso === actual;
          const circulo = `inline-flex size-8 shrink-0 items-center justify-center rounded-full text-small font-medium ${
            activo
              ? "bg-verde text-crema"
              : hecho
                ? "bg-verde-tinte text-verde"
                : "border border-niebla text-cafe"
          }`;
          const contenido = (
            <>
              <span className={circulo} aria-hidden>
                {hecho ? <IconoTDesign name="check" size={16} strokeWidth={1.5} /> : paso}
              </span>
              <span
                className={`text-small ${activo ? "font-medium text-verde" : "hidden md:inline"}`}
              >
                {nombre}
              </span>
              <span className="sr-only">
                {hecho ? " (completado)" : activo ? " (paso actual)" : ""}
              </span>
            </>
          );
          return (
            <motion.li
              viewport={{ amount: 0.2, margin: "-70px" }}
              transition={{ duration: 0.5 }}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              key={nombre}
              className="flex items-center gap-2 sm:gap-4"
            >
              {hecho && onIr ? (
                <button
                  type="button"
                  onClick={() => onIr(paso)}
                  className="flex min-h-11 cursor-pointer items-center gap-2 underline-offset-4 transition-colors duration-200 hover:text-terracota-oscuro hover:underline"
                >
                  {contenido}
                </button>
              ) : (
                <span
                  className="flex min-h-11 items-center gap-2"
                  aria-current={activo ? "step" : undefined}
                >
                  {contenido}
                </span>
              )}
              {paso < PASOS.length && <span className="h-px w-4 bg-niebla sm:w-8" aria-hidden />}
            </motion.li>
          );
        })}
      </ol>
    </nav>
  );
}

// ---------------------------------------------------------------------------
// Piezas
// ---------------------------------------------------------------------------
export function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-4 flex items-start gap-2 text-small text-terracota-oscuro">
      <IconoTDesign name="error-circle" size={20} strokeWidth={1.5} className="shrink-0" />
      {children}
    </p>
  );
}

function LineaAdicional({
  texto,
  detalle,
  cop,
  trm,
}: {
  texto: string;
  detalle?: React.ReactNode;
  cop: number;
  trm: number | null;
}) {
  return (
    <li className="flex items-baseline justify-between gap-4 py-2 text-small">
      <span>
        {texto}
        {detalle && <span className="block text-xs text-verde">{detalle}</span>}
      </span>
      <span className="shrink-0 font-medium text-verde">
        {cop === 0 ? "Gratis" : <Precio cop={cop} trm={trm} />}
      </span>
    </li>
  );
}

/** − número + accesible. `etiqueta` nombra lo que se cuenta para los lectores de pantalla. */
function Contador({
  etiqueta,
  valor,
  min,
  max,
  onCambio,
}: {
  etiqueta: string;
  valor: number;
  min: number;
  max: number;
  onCambio: (valor: number) => void;
}) {
  const boton =
    "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-verde text-verde transition-[color,background-color,transform] duration-300 hover:bg-verde hover:text-crema disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-transparent disabled:hover:text-verde";
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => onCambio(valor - 1)}
        disabled={valor <= min}
        aria-label={`Quitar: ${etiqueta}`}
        className={boton}
      >
        <IconoTDesign name="remove" size={20} strokeWidth={1.5} />
      </button>
      <output
        aria-live="polite"
        aria-label={etiqueta}
        className="min-w-8 text-center font-serif text-h3 text-verde"
      >
        {valor}
      </output>
      <button
        type="button"
        onClick={() => onCambio(valor + 1)}
        disabled={valor >= max}
        aria-label={`Agregar: ${etiqueta}`}
        className={boton}
      >
        <IconoTDesign name="add" size={20} strokeWidth={1.5} />
      </button>
    </div>
  );
}

function Desglose({ cot, trm }: { cot: Cotizacion; trm: number | null }) {
  const n = cot.noches.length;
  return (
    <div className="bg-gray-100 max-h-64 overflow-y-auto">
      <ul className="divide-y divide-niebla">
        {cot.noches.map((noche) => (
          <li
            key={noche.fecha}
            className="flex items-baseline justify-between  max-h-48 gap-4 py-2 text-small"
          >
            <span>
              Noche del {formatoFechaCorta(noche.fecha)}
              <span className="block text-xs text-verde">
                Tarifa de alojamiento: {TIPOS_NOCHE[noche.tipo]}
              </span>
              {cot.personasExtra > 0 && (
                <span className="block text-xs text-verde">
                  {cot.personasExtra}{" "}
                  {cot.personasExtra === 1 ? "persona adicional" : "personas adicionales"} ×{" "}
                  <Precio cop={noche.precioPersonaExtra} trm={trm} /> por persona adicional ={" "}
                  <Precio cop={cot.personasExtra * noche.precioPersonaExtra} trm={trm} />
                  <span className="block">
                    Tarifa por persona adicional aplicada esta noche, según temporada o
                    configuración general.
                  </span>
                </span>
              )}
            </span>
            <span className="shrink-0 font-medium text-verde">
              <Precio cop={noche.precio} trm={trm} />
            </span>
          </li>
        ))}
        {cot.adicionales.adultos > 0 && (
          <LineaAdicional
            texto={`${cot.adicionales.adultos} ${cot.adicionales.adultos === 1 ? "adulto adicional" : "adultos adicionales"}`}
            detalle={
              <>
                Cálculo: {cot.adicionales.adultos} ×{" "}
                <Precio cop={cot.precioAdicionalAdulto} trm={trm} /> por adulto/noche × {n}{" "}
                {n === 1 ? "noche" : "noches"}.
                <span className="block">
                  Tarifa configurada para adultos adicionales; incluye desayuno.
                </span>
              </>
            }
            cop={cot.adicionales.adultos * cot.precioAdicionalAdulto * n}
            trm={trm}
          />
        )}
        {cot.adicionales.ninos > 0 && (
          <LineaAdicional
            texto={`${cot.adicionales.ninos} ${cot.adicionales.ninos === 1 ? "niño" : "niños"} de 4 a 11 años`}
            detalle={
              <>
                Cálculo: {cot.adicionales.ninos} ×{" "}
                <Precio cop={cot.precioAdicionalNino} trm={trm} /> por niño/noche × {n}{" "}
                {n === 1 ? "noche" : "noches"}.
                <span className="block">Tarifa configurada para niños de 4 a 11 años.</span>
              </>
            }
            cop={cot.adicionales.ninos * cot.precioAdicionalNino * n}
            trm={trm}
          />
        )}
        {cot.adicionales.menores > 0 && (
          <LineaAdicional
            texto={`${cot.adicionales.menores} ${cot.adicionales.menores === 1 ? "menor" : "menores"} de 4 años`}
            detalle="No genera cobro según la tarifa para menores de 4 años."
            cop={0}
            trm={trm}
          />
        )}
        {cot.mascotas > 0 && (
          <LineaAdicional
            texto={`${cot.mascotas} ${cot.mascotas === 1 ? "mascota" : "mascotas"}`}
            detalle={
              <>
                Cálculo: {cot.mascotas} × <Precio cop={cot.precioMascota} trm={trm} /> por
                mascota/noche × {n} {n === 1 ? "noche" : "noches"}.
                <span className="block">Tarifa configurada por mascota y por noche.</span>
              </>
            }
            cop={cot.extraMascotas}
            trm={trm}
          />
        )}
        {cot.descuento && (
          <li className="flex items-baseline justify-between gap-4 py-2 text-small">
            <span>
              Descuento {cot.descuento.codigo} ({cot.descuento.porcentaje} %)
              <span className="block text-xs text-verde">
                Cálculo: <Precio cop={cot.baseDescuento} trm={trm} /> × {cot.descuento.porcentaje}{" "}
                %.
              </span>
              <span className="block text-xs text-verde">
                Aplica al alojamiento y acompañantes; excluye mascotas y cabalgata.
              </span>
            </span>
            <span className="shrink-0 font-medium text-verde">
              −<Precio cop={cot.descuento.monto} trm={trm} />
            </span>
          </li>
        )}
        {cot.cabalgata && (
          <LineaAdicional
            texto={`${cot.cabalgata.nombre} · ${cot.cabalgata.caballos} ${cot.cabalgata.caballos === 1 ? "caballo" : "caballos"}`}
            detalle={
              <>
                {formatoFechaCorta(cot.cabalgata.fecha)}
                {cot.cabalgata.turno ? `, ${formatoHora(cot.cabalgata.turno)}` : ""}
                <span className="block">
                  Cálculo: {cot.cabalgata.caballos} ×{" "}
                  <Precio cop={cot.cabalgata.precioCaballo} trm={trm} /> por caballo; tarifa del
                  servicio.
                </span>
              </>
            }
            cop={cot.cabalgata.subtotal}
            trm={trm}
          />
        )}
      </ul>
      <p className="mt-2 flex items-baseline justify-between gap-4 border-t border-verde pt-3">
        <span className="font-medium text-verde">Total</span>
        <span className="text-h3 font-bold text-verde">
          <Precio cop={cot.total} trm={trm} />
        </span>
      </p>
    </div>
  );
}

function Resumen({
  config,
  fotoGlamping,
  llegada,
  salida,
  huespedes,
  adicionales,
  mascotas,
  cot,
  trm,
  conDesglose,
  children,
}: {
  config: ConfigFlujo;
  fotoGlamping: FotoPrincipalSanity | null;
  llegada?: string;
  salida?: string;
  huespedes: number;
  adicionales: Adicionales;
  mascotas: number;
  cot: Cotizacion | null;
  trm: Trm | null;
  conDesglose: boolean;
  children?: React.ReactNode;
}) {
  return (
    <aside
      aria-labelledby="resumen-titulo"
      className="rounded-card border border-niebla bg-blanco p-5 md:p-4 lg:sticky lg:top-24"
    >
      {fotoGlamping ? (
        <div className="relative aspect-3/2 overflow-hidden rounded-card">
          <Image
            src={fotoGlamping.src}
            alt={fotoGlamping.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 25vw"
            className="object-cover"
          />
        </div>
      ) : (
        <FotoPendiente descripcion="Vista del glamping" className="aspect-3/2" />
      )}
      <h2 id="resumen-titulo" className="mt-4 font-serif text-h3 text-verde">
        Resumen de tu reserva
      </h2>
      <dl className="mt-4 grid grid-cols-2 gap-4 text-small">
        <div>
          <dt className="font-medium text-verde">Llegada (check-in)</dt>
          <dd>{llegada ? formatoFechaCorta(llegada) : "Elige una fecha"}</dd>
          <dd className="text-xs">Desde las {formatoHora(config.horaCheckin)}</dd>
        </div>
        <div>
          <dt className="font-medium text-verde">Salida (check-out)</dt>
          <dd>{salida ? formatoFechaCorta(salida) : "Elige una fecha"}</dd>
          <dd className="text-xs">Hasta las {formatoHora(config.horaCheckout)}</dd>
        </div>
        <div>
          <dt className="font-medium text-verde">Noches</dt>
          <dd>{cot ? cot.noches.length : "—"}</dd>
        </div>
        <div>
          <dt className="font-medium text-verde">Huéspedes</dt>
          <dd>{textoPersonas(Math.min(huespedes, config.huespedesIncluidos), adicionales)}</dd>
        </div>
        {mascotas > 0 && (
          <div>
            <dt className="font-medium text-verde">Mascotas</dt>
            <dd>{mascotas}</dd>
          </div>
        )}
      </dl>

      {cot && (
        <div className="mt-6 border-t border-niebla pt-4">
          {conDesglose ? (
            <Desglose cot={cot} trm={trm?.valor ?? null} />
          ) : (
            <>
              <p className="flex items-baseline justify-between gap-4">
                <span className="font-medium text-verde">Total</span>
                <span className="text-h3 font-bold text-verde">
                  <Precio cop={cot.total} trm={trm?.valor ?? null} />
                </span>
              </p>
              {cot.descuento && (
                <p className="mt-1 text-small">
                  Incluye tu descuento {cot.descuento.codigo} de{" "}
                  <Precio cop={cot.descuento.monto} trm={trm?.valor ?? null} />.
                </p>
              )}
            </>
          )}
          <NotaMoneda trm={trm} className="mt-3" />
        </div>
      )}
      {children}
    </aside>
  );
}

export const claseCampo = (error: boolean) =>
  `h-12 w-full rounded-card border bg-blanco px-4 text-base text-cafe outline-none focus:border-verde focus:ring-2 focus:ring-verde/20 ${
    error ? "border-terracota-oscuro" : "border-niebla"
  }`;

export function Campo({
  id,
  etiqueta,
  ayuda,
  error,
  className = "",
  children,
}: {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-small font-medium text-verde">
        {etiqueta}
      </label>
      <div className="mt-2">{children}</div>
      {ayuda && !error && (
        <p id={`${id}-ayuda`} className="mt-1 text-small">
          {ayuda}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1 flex items-center gap-1 text-small text-terracota-oscuro"
        >
          <IconoTDesign name="error-circle" size={16} strokeWidth={1.5} /> {error}
        </p>
      )}
    </div>
  );
}

export function CuentaRegresiva({
  expiraEn,
  onVencer,
}: {
  expiraEn: string;
  onVencer: () => void;
}) {
  const [restante, setRestante] = useState(() => new Date(expiraEn).getTime() - Date.now());
  const vencio = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setRestante(new Date(expiraEn).getTime() - Date.now()), 1000);
    return () => clearInterval(id);
  }, [expiraEn]);

  useEffect(() => {
    if (restante <= 0 && !vencio.current) {
      vencio.current = true;
      onVencer();
    }
  }, [restante, onVencer]);

  const s = Math.max(0, Math.floor(restante / 1000));
  return (
    <span className="font-bold tabular-nums">
      {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
    </span>
  );
}

/**
 * Cabalgata opcional: elegir el servicio, día y cantidad de caballos. Los cupos y el precio
 * vienen del servidor (obtenerCabalgata) y se vuelven a validar al cotizar.
 */
function TarjetaCabalgata({
  info,
  eleccion,
  error,
  cargando,
  trm,
  whatsapp,
  onElegir,
  onQuitar,
}: {
  info: InfoCabalgata;
  eleccion: EleccionCabalgata | null;
  error: string | null;
  cargando: boolean;
  trm: number | null;
  whatsapp?: string | null;
  onElegir: (eleccion: EleccionCabalgata) => void;
  onQuitar: () => void;
}) {
  const opciones = info.cabalgatas.map((c) => ({
    ...c,
    disponibles: c.dias.filter((d) => d.turnos.some((t) => t.disponible)),
  }));
  const [slug, setSlug] = useState("");
  const [fecha, setFecha] = useState("");
  const [turno, setTurno] = useState("");
  const [caballos, setCaballos] = useState(1);
  const elegida = opciones.find((c) => c.slug === slug);
  const dia = elegida?.disponibles.find((d) => d.fecha === fecha);
  const turnoElegido = dia?.turnos.find((t) => t.turno === turno);
  const sinTurnos = dia?.turnos.length === 1 && dia.turnos[0]!.turno === "";
  const maxCaballos = turnoElegido?.disponible
    ? Math.min(MAX_CABALLOS_CABALGATA, turnoElegido.libres)
    : 0;
  const agregada = eleccion && info.cabalgatas.find((c) => c.slug === eleccion.servicio);

  function elegirCabalgata(valor: string) {
    setSlug(valor);
    setFecha("");
    setTurno("");
    setCaballos(1);
  }

  function elegirDia(valor: string) {
    setFecha(valor);
    const libres = elegida?.disponibles
      .find((d) => d.fecha === valor)
      ?.turnos.filter((t) => t.disponible);
    setTurno(libres?.length === 1 ? libres[0]!.turno : "");
    setCaballos(1);
  }

  return (
    <section
      aria-labelledby="cabalgata-titulo"
      className="mt-6 rounded-card border border-niebla bg-blanco p-5 md:p-6"
    >
      <h3 id="cabalgata-titulo" className="font-serif text-h3 text-verde">
        Cabalgata <span className="font-sans text-small text-cafe">(opcional)</span>
      </h3>
      <p className="mt-2 max-w-[65ch] text-small">
        Elige cuántos caballos necesitas, según la disponibilidad del día. La hora la coordinamos
        contigo por WhatsApp.
      </p>

      {agregada && eleccion ? (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-small">
          <IconoTDesign name="check" size={20} strokeWidth={1.5} className="shrink-0 text-verde" />
          <span>
            Agregaste la {agregada.nombre.toLowerCase()} para el {formatoFechaCorta(eleccion.fecha)}
            {eleccion.turno && ` a las ${formatoHora(eleccion.turno)}`}: {eleccion.caballos}{" "}
            {eleccion.caballos === 1 ? "caballo" : "caballos"}.
          </span>
          <button type="button" onClick={onQuitar} className={claseBoton("texto")}>
            Quitar
          </button>
        </p>
      ) : opciones.every((c) => c.disponibles.length === 0) ? (
        <p className="mt-4 max-w-[65ch] text-small">
          No hay caballos disponibles en tus fechas. Escríbenos por{" "}
          <a
            href={enlaceWhatsApp(
              "Hola, quiero preguntar por la cabalgata en Lauburu Glamping",
              whatsapp,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className={claseBoton("texto")}
          >
            WhatsApp
          </a>{" "}
          y buscamos una opción.
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <fieldset>
            <legend className="text-small font-medium text-verde">¿Cuál prefieren?</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {opciones.map((c) => {
                const sinCupo = c.disponibles.length === 0;
                return (
                  <label
                    key={c.slug}
                    className={`flex flex-col gap-1 rounded-card border-[1.5px] p-4 text-small ${
                      sinCupo
                        ? "border-niebla opacity-50"
                        : "cursor-pointer border-niebla transition-[border-color,background-color] duration-200 hover:border-verde hover:bg-verde-tinte/60 has-checked:border-verde has-checked:bg-verde-tinte"
                    }`}
                  >
                    <span className="flex items-start gap-2">
                      <input
                        type="radio"
                        name="cabalgata-servicio"
                        value={c.slug}
                        checked={slug === c.slug}
                        disabled={sinCupo}
                        onChange={() => elegirCabalgata(c.slug)}
                        className="mt-1 size-4 shrink-0 accent-verde"
                      />
                      <span className="font-medium text-verde">{c.nombre}</span>
                    </span>
                    <span>{c.resumen}</span>
                    <span>
                      <Precio cop={c.precioCaballo} trm={trm} /> por caballo
                    </span>
                    {sinCupo && <span>Sin caballos para tus fechas</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {elegida && (
            <Campo id="campo-cabalgata-dia" etiqueta="Día" className="max-w-xs">
              <select
                id="campo-cabalgata-dia"
                value={fecha}
                onChange={(e) => elegirDia(e.target.value)}
                className={claseCampo(false)}
              >
                <option value="">Elige un día</option>
                {elegida.disponibles.map((d) => (
                  <option key={d.fecha} value={d.fecha}>
                    {formatoFechaCorta(d.fecha)}
                  </option>
                ))}
              </select>
            </Campo>
          )}

          {dia && !sinTurnos && (
            <fieldset>
              <legend className="text-small font-medium text-verde">Hora</legend>
              <div className="mt-2 flex flex-wrap gap-3">
                {dia.turnos.map((t) => (
                  <label
                    key={t.turno}
                    className={`inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] px-4 text-small ${
                      t.disponible
                        ? "cursor-pointer border-verde text-verde transition-colors duration-200 hover:bg-verde-tinte"
                        : "border-niebla opacity-50"
                    } has-checked:bg-verde has-checked:text-crema`}
                  >
                    <input
                      type="radio"
                      name="cabalgata-turno"
                      value={t.turno}
                      checked={turno === t.turno}
                      disabled={!t.disponible}
                      onChange={() => {
                        setTurno(t.turno);
                        setCaballos(1);
                      }}
                      className="sr-only"
                    />
                    {formatoHora(t.turno)}
                    {!t.disponible && " · sin caballos"}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {turnoElegido?.disponible && (
            <fieldset className="max-w-xs">
              <legend className="text-small font-medium text-verde">Cantidad de caballos</legend>
              <div className="mt-2">
                <Contador
                  etiqueta="Caballos de la cabalgata"
                  valor={caballos}
                  min={1}
                  max={maxCaballos}
                  onCambio={setCaballos}
                />
              </div>
              <p className="mt-2 text-small">
                Hay {turnoElegido.libres} {turnoElegido.libres === 1 ? "caballo" : "caballos"}{" "}
                disponibles. Puedes elegir hasta {maxCaballos}.
              </p>
            </fieldset>
          )}

          <button
            type="button"
            disabled={
              !elegida ||
              !dia ||
              !turnoElegido?.disponible ||
              !Number.isInteger(caballos) ||
              caballos < 1 ||
              caballos > maxCaballos ||
              cargando
            }
            onClick={() =>
              onElegir({ servicio: slug, fecha, turno: sinTurnos ? "" : turno, caballos })
            }
            className={`${claseBoton("secundario")} self-start`}
          >
            {cargando
              ? "Revisando…"
              : !elegida
                ? "Elige una cabalgata"
                : !dia
                  ? "Elige un día"
                  : !turnoElegido?.disponible
                    ? "Elige una hora"
                    : `Agregar ${caballos} ${caballos === 1 ? "caballo" : "caballos"}`}
            {!cargando && turnoElegido?.disponible && (
              <>
                {" · "}
                <Precio cop={caballos * (elegida?.precioCaballo ?? 0)} trm={trm} />
              </>
            )}
          </button>
        </div>
      )}
      {error && <Aviso>{error}</Aviso>}
    </section>
  );
}

/** "¿Tienes un código de descuento?" → campo + Aplicar. El servidor decide si vale. */
function CampoCodigo({
  aplicado,
  error,
  cargando,
  onAplicar,
  onQuitar,
  onEscribir,
}: {
  aplicado: string | null;
  error: string | null;
  cargando: boolean;
  onAplicar: (codigo: string) => void;
  onQuitar: () => void;
  onEscribir: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState("");

  if (aplicado) {
    return (
      <p className="mt-4 flex flex-wrap items-center gap-2 text-small">
        <IconoTDesign name="check" size={20} strokeWidth={1.5} className="shrink-0 text-verde" />
        <span>
          Aplicamos tu código <strong className="font-medium text-verde">{aplicado}</strong>.
        </span>
        <button type="button" onClick={onQuitar} className={claseBoton("texto")}>
          Quitar
        </button>
      </p>
    );
  }

  if (!abierto && !error) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className={`${claseBoton("texto")} mt-4`}
      >
        ¿Tienes un código de descuento?
      </button>
    );
  }

  const aplicar = () => texto.trim() && onAplicar(texto);
  return (
    <Campo
      id="campo-codigo"
      etiqueta="Código de descuento"
      error={error ?? undefined}
      className="mt-4 max-w-md"
    >
      <div className="flex gap-3">
        <input
          id="campo-codigo"
          value={texto}
          maxLength={30}
          autoCapitalize="characters"
          autoComplete="off"
          onChange={(e) => {
            setTexto(e.target.value);
            onEscribir();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              aplicar();
            }
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "campo-codigo-error" : undefined}
          className={`${claseCampo(!!error)} uppercase`}
        />
        <button
          type="button"
          disabled={!texto.trim() || cargando}
          onClick={aplicar}
          className={`${claseBoton("secundario")} shrink-0`}
        >
          {cargando ? "Revisando…" : "Aplicar"}
        </button>
      </div>
    </Campo>
  );
}

// ---------------------------------------------------------------------------
// Flujo
// ---------------------------------------------------------------------------

export function FlujoReserva({
  config,
  fotoGlamping,
  tiposDocumentoAdulto,
  tiposDocumentoMenor,
  trm,
  hoy,
  paypal,
  bold,
  whatsapp,
}: {
  config: ConfigFlujo;
  fotoGlamping: FotoPrincipalSanity | null;
  /** TIPOS_DOCUMENTO_* de backend/src/reservas.ts (el cliente no puede importar ese módulo). */
  tiposDocumentoAdulto: Readonly<Record<TipoDocumentoAdulto, string>>;
  tiposDocumentoMenor: Readonly<Record<TipoDocumentoMenor, string>>;
  trm: Trm | null;
  hoy: string;
  /** Null si PayPal no está configurado o no hay TRM utilizable. */
  paypal: ClientePaypal | null;
  /** True si Bold está configurado (es la opción en pesos colombianos). */
  bold: boolean;
  whatsapp?: string | null;
}) {
  const router = useRouter();
  const [paso, setPaso] = useState(1);
  const [llegada, setLlegada] = useState<string>();
  const [salida, setSalida] = useState<string>();
  const [huespedes, setHuespedes] = useState(
    Math.min(config.huespedesIncluidos, config.maxHuespedes),
  );
  // Solo cuentan con el grupo base completo; si baja de maxHuespedes se descartan.
  const [adicionalesElegidos, setAdicionales] = useState<Adicionales>(SIN_ADICIONALES);
  const [mascotas, setMascotas] = useState(0);
  const grupoCompleto = huespedes > config.huespedesIncluidos && config.maxAdicionales > 0;
  const adicionales = grupoCompleto ? adicionalesElegidos : SIN_ADICIONALES;
  const huespedesEnReserva = Math.min(huespedes, config.huespedesIncluidos);
  const adicionalesEsperados = Math.max(0, huespedes - config.huespedesIncluidos);
  const maxPersonasReserva = Math.min(
    config.maxHuespedes,
    config.huespedesIncluidos + config.maxAdicionales,
  );
  const adicionalesPermitidos = Math.min(config.maxAdicionales, adicionalesEsperados);
  const lugaresLibres = adicionalesPermitidos - totalAdicionales(adicionales);
  const clasificacionCompleta = totalAdicionales(adicionales) === adicionalesEsperados;
  const [cotizacion, setCotizacion] = useState<ResultadoCotizacion | null>(null);
  const [cotizando, setCotizando] = useState(false);
  // Código que el huésped pidió aplicar; si el servidor lo rechaza, vuelve a null con un mensaje.
  const [codigo, setCodigo] = useState<string | null>(null);
  const [errorCodigo, setErrorCodigo] = useState<string | null>(null);
  // Cabalgata: lo que ofrece el servidor para la estadía y lo que el huésped eligió.
  const [infoCabalgata, setInfoCabalgata] = useState<InfoCabalgata | null>(null);
  const [cabalgata, setCabalgata] = useState<EleccionCabalgata | null>(null);
  const [errorCabalgata, setErrorCabalgata] = useState<string | null>(null);
  const [recargaCabalgata, setRecargaCabalgata] = useState(0);
  const [datos, setDatos] = useState<Datos>(datosIniciales);
  const [acompanantesPorSlot, setAcompanantesPorSlot] = useState<Record<string, DatosAcompanante>>(
    {},
  );
  const [errores, setErrores] = useState<Errores>({});
  const [aviso, setAviso] = useState<string | null>(null);
  const [reserva, setReserva] = useState<{ codigo: string; expiraEn: string } | null>(null);
  const [holdVencido, setHoldVencido] = useState(false);
  const [version, setVersion] = useState(0);
  const [enviando, iniciar] = useTransition();
  const [liberando, setLiberando] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const montado = useRef(false);

  const trmValor = trm?.valor ?? null;
  const cot = cotizacion?.ok ? cotizacion : null;

  // Cotización en el servidor cada vez que cambian fechas o huéspedes.
  const { adultos, ninos, menores } = adicionales;
  useEffect(() => {
    if (!llegada || !salida) {
      setCotizacion(null);
      return;
    }
    let vigente = true;
    setCotizando(true);
    cotizar({
      llegada,
      salida,
      huespedes: huespedesEnReserva,
      adicionales: { adultos, ninos, menores },
      mascotas,
      codigo: codigo ?? undefined,
      cabalgata: cabalgata ?? undefined,
    })
      .then((r) => {
        if (!vigente) return;
        if (!r.ok && r.error === "codigo_invalido") {
          // Se vuelve a cotizar sin el código.
          setErrorCodigo(mensajeCodigo(r.motivo));
          setCodigo(null);
          return;
        }
        if (!r.ok && esErrorCabalgata(r.error)) {
          // Se vuelve a cotizar sin la cabalgata y se refrescan sus cupos.
          setErrorCabalgata(mensajeCabalgata(r.error));
          setCabalgata(null);
          setRecargaCabalgata((v) => v + 1);
          return;
        }
        setCotizacion(r);
      })
      .catch(
        () => vigente && setAviso("No pudimos calcular el precio. Intenta de nuevo en un momento."),
      )
      .finally(() => vigente && setCotizando(false));
    return () => {
      vigente = false;
    };
  }, [llegada, salida, huespedesEnReserva, adultos, ninos, menores, mascotas, codigo, cabalgata]);

  // Días, turnos y cupos disponibles para la estadía.
  useEffect(() => {
    if (!llegada || !salida) {
      setInfoCabalgata(null);
      return;
    }
    let vigente = true;
    cabalgataDeEstadia({ llegada, salida })
      .then((info) => vigente && setInfoCabalgata(info))
      .catch(() => vigente && setInfoCabalgata(null));
    return () => {
      vigente = false;
    };
  }, [llegada, salida, recargaCabalgata]);

  // Al cambiar de paso: subir y llevar el foco al título (lectores de pantalla).
  useEffect(() => {
    if (!montado.current) {
      montado.current = true;
      return;
    }
    window.scrollTo({ top: 0 });
    titulo.current?.focus();
  }, [paso]);

  async function irA(destino: number) {
    setAviso(null);
    if (reserva && destino < 4) {
      setLiberando(true);
      try {
        await liberarReserva(reserva.codigo);
      } finally {
        setLiberando(false);
      }
      setReserva(null);
    }
    setPaso(destino);
  }

  function cambiarAdicional(tipo: keyof Adicionales, valor: number) {
    setAdicionales({ ...adicionales, [tipo]: Math.max(0, valor) });
  }

  function cambiarFechas(l?: string, s?: string) {
    setAviso(null);
    // Otra estadía: la cabalgata elegida ya no aplica.
    setCabalgata(null);
    setErrorCabalgata(null);
    setLlegada(l);
    setSalida(s);
  }

  const slots = slotsAcompanantes(huespedesEnReserva, adicionales);

  function actualizar<K extends keyof Datos>(campo: K, valor: Datos[K]) {
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  }

  function datosSlot(slot: SlotAcompanante): DatosAcompanante {
    const guardado = acompanantesPorSlot[slot.clave];
    const categoria = slot.categoriaFija ?? guardado?.categoria ?? "adulto";
    if (!guardado) return acompananteVacio(categoria);
    return { ...guardado, categoria };
  }

  function actualizarAcompanante(
    slot: SlotAcompanante,
    indice: number,
    campo: keyof DatosAcompanante,
    valor: string,
  ) {
    setAcompanantesPorSlot((prev) => {
      const actual = prev[slot.clave] ?? acompananteVacio(slot.categoriaFija ?? "adulto");
      if (campo === "categoria") {
        const nuevaCat = valor as CategoriaAcompanante;
        const permitidos =
          nuevaCat === "adulto"
            ? Object.keys(tiposDocumentoAdulto)
            : Object.keys(tiposDocumentoMenor);
        return {
          ...prev,
          [slot.clave]: {
            ...actual,
            categoria: nuevaCat,
            tipoDocumento: permitidos.includes(actual.tipoDocumento) ? actual.tipoDocumento : "",
          },
        };
      }
      return {
        ...prev,
        [slot.clave]: {
          ...actual,
          categoria: slot.categoriaFija ?? actual.categoria,
          [campo]: valor,
        },
      };
    });
    setErrores((e) => ({
      ...e,
      acompanantes: undefined,
      [`acompanante-${indice}-${campo}`]: undefined,
      ...(campo === "categoria" ? { [`acompanante-${indice}-tipoDocumento`]: undefined } : {}),
    }));
  }

  function enviarDatos(e: React.FormEvent) {
    e.preventDefault();
    if (!llegada || !salida) return;
    setAviso(null);
    const acompanantes: EntradaAcompanante[] = slots.map((slot) => datosSlot(slot));
    iniciar(async () => {
      const r = await crearReserva(
        {
          llegada,
          salida,
          huespedes: huespedesEnReserva,
          adicionales,
          mascotas,
          codigo: codigo ?? undefined,
          cabalgata: cabalgata ?? undefined,
        },
        { ...datos, acompanantes },
      );
      if (r.ok) {
        setReserva({ codigo: r.codigo, expiraEn: r.expiraEn });
        setCotizacion(r.cotizacion);
        setHoldVencido(false);
        setErrores({});
        setPaso(4);
        return;
      }
      if (r.error === "datos_invalidos") {
        setErrores(r.errores);
        const primero = Object.keys(r.errores)[0];
        if (primero) document.getElementById(`campo-${primero}`)?.focus();
        return;
      }
      if (r.error === "codigo_invalido") {
        // Ej. se agotó mientras llenaba sus datos. Se recotiza sin él y puede seguir.
        const mensaje = mensajeCodigo(r.motivo);
        setErrorCodigo(mensaje);
        setCodigo(null);
        setAviso(
          `${mensaje} Quitamos el descuento y actualizamos el total; puedes continuar sin él.`,
        );
        return;
      }
      if (esErrorCabalgata(r.error)) {
        // Ej. otro grupo tomó el turno mientras llenaba sus datos.
        setErrorCabalgata(mensajeCabalgata(r.error));
        setCabalgata(null);
        setRecargaCabalgata((v) => v + 1);
        setAviso(
          `${mensajeCabalgata(r.error)} Quitamos la cabalgata y actualizamos el total; puedes volver a huéspedes para elegir otra o continuar sin ella.`,
        );
        return;
      }
      setAviso(mensajeError(r, config.maxHuespedes));
      if (
        r.error === "no_disponible" ||
        r.error === "minimo_noches" ||
        r.error === "fechas_invalidas"
      ) {
        setVersion((v) => v + 1);
        setSalida(undefined);
        setPaso(1);
      }
    });
  }

  const err = (campo: string) => errores[campo]?.[0];
  const describe = (campo: string, conAyuda = false) =>
    errores[campo]?.[0] ? `campo-${campo}-error` : conAyuda ? `campo-${campo}-ayuda` : undefined;

  const tituloPaso = (texto: string) => (
    <h2 ref={titulo} tabIndex={-1} className="font-serif text-h2 text-verde outline-none">
      {texto}
    </h2>
  );

  const navegacion = (anterior: { texto: string; paso: number }, siguiente: React.ReactNode) => (
    <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
      <button type="button" onClick={() => irA(anterior.paso)} className={claseBoton("secundario")}>
        <IconoTDesign name="arrow-left" size={20} strokeWidth={1.5} /> {anterior.texto}
      </button>
      {siguiente}
    </div>
  );

  return (
    <section aria-labelledby="reserva-titulo" className="py-12 md:py-16">
      <CapaCarga visible={enviando} mensaje="Apartando tus fechas…" />
      <CapaCarga visible={liberando} mensaje="Liberando tus fechas…" />
      <Container>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ margin: "-100px" }}
        >
          <p className="text-overline font-medium text-terracota-oscuro">RESERVAS</p>
          <h1 id="reserva-titulo" className="mt-2 font-serif text-h1 text-verde">
            Reserva tu refugio
          </h1>
        </motion.div>
        <div className="mt-6 overflow-x-auto">
          <PasosReserva actual={paso} onIr={paso < 5 ? irA : undefined} />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            {/* Paso 1 · Fechas */}
            {paso === 1 && (
              <motion.div
                viewport={{ amount: 0.2, margin: "-70px" }}
                transition={{ duration: 0.5 }}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
              >
                {tituloPaso("Elige tus fechas")}
                <p className="mt-2 max-w-[65ch]">
                  Toca las noches que quieres quedarte. En casi todas las fechas basta un toque:
                  llegas ese mismo día. En Nochebuena, 31 de diciembre y 1 de enero tienes que sumar
                  la noche de al lado. Debajo de cada día ves el precio de esa noche.
                </p>
                <div className="mt-6">
                  <Calendario
                    hoy={hoy}
                    llegada={llegada}
                    salida={salida}
                    incluidos={config.huespedesIncluidos}
                    trm={trmValor}
                    version={version}
                    onCambio={cambiarFechas}
                  />
                </div>
                <p className="mt-4 flex max-w-[65ch] items-start gap-3 rounded-card border border-miel bg-blanco p-4 text-small">
                  <IconoTDesign
                    name="time"
                    size={20}
                    strokeWidth={1.5}
                    className="shrink-0 text-verde"
                  />
                  <span>
                    <strong className="font-medium text-verde">Entrada (check-in):</strong> desde
                    las {formatoHora(config.horaCheckin)} ·{" "}
                    <strong className="font-medium text-verde">Salida (check-out):</strong> hasta
                    las {formatoHora(config.horaCheckout)}
                  </span>
                </p>
                {cotizacion && !cotizacion.ok && (
                  <Aviso>{mensajeError(cotizacion, config.maxHuespedes)}</Aviso>
                )}
                {aviso && <Aviso>{aviso}</Aviso>}
              </motion.div>
            )}

            {/* Paso 2 · Huéspedes */}

            {paso === 2 && (
              <div>
                {tituloPaso("¿Cuántas personas vienen?")}
                <p className="mt-2">De 1 a {maxPersonasReserva} personas, de cualquier edad.</p>
                <p className="mt-4 flex max-w-[65ch] items-start gap-3 rounded-card border border-miel bg-blanco p-4 text-small">
                  <IconoTDesign
                    name="vehicle"
                    size={20}
                    strokeWidth={1.5}
                    className="shrink-0 text-verde"
                  />
                  <span>
                    <strong className="font-medium text-verde">Parqueadero privado:</strong> espacio
                    para máximo 2 carros o 5 motos.{" "}
                    <strong className="font-medium text-verde">Malla catamarán:</strong> resiste
                    hasta 160 kg en total al mismo tiempo.
                  </span>
                </p>

                <div className="mt-6 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setHuespedes((h) => Math.max(1, h - 1))}
                    disabled={
                      huespedes <=
                      Math.max(1, config.huespedesIncluidos + totalAdicionales(adicionales))
                    }
                    aria-label="Quitar una persona"
                    className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-verde text-verde transition-[color,background-color,transform] duration-300 hover:bg-verde hover:text-crema disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-transparent disabled:hover:text-verde"
                  >
                    <IconoTDesign name="remove" size={20} strokeWidth={1.5} />
                  </button>
                  <output
                    aria-live="polite"
                    className="min-w-24 text-center text-h2 font-serif text-verde"
                  >
                    {huespedes}
                    <span className="block text-small font-sans text-cafe">
                      {huespedes === 1 ? "persona" : "personas"}
                    </span>
                  </output>
                  <button
                    type="button"
                    onClick={() => setHuespedes((h) => Math.min(maxPersonasReserva, h + 1))}
                    disabled={huespedes >= maxPersonasReserva}
                    aria-label="Agregar una persona"
                    className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-verde text-verde transition-[color,background-color,transform] duration-300 hover:bg-verde hover:text-crema disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-transparent disabled:hover:text-verde"
                  >
                    <IconoTDesign name="add" size={20} strokeWidth={1.5} />
                  </button>
                </div>

                <p className="mt-6 max-w-[65ch] rounded-card border border-miel bg-blanco p-4 text-small">
                  La tarifa incluye {config.huespedesIncluidos} personas. Si vienen más, clasifica
                  cada acompañante en el panel para calcular su valor según la edad.
                  {config.maxAdicionales > 0 && !grupoCompleto && (
                    <>
                      {" "}
                      Al indicar más de {config.huespedesIncluidos} personas, aparecerán las
                      opciones para clasificarlos.
                    </>
                  )}
                </p>

                {grupoCompleto && (
                  <fieldset className="mt-6 rounded-card border border-niebla bg-blanco p-5 md:p-6">
                    <legend className="px-2 font-serif text-h3 text-verde">
                      ¿Vienen más personas?
                    </legend>
                    <p className="text-small">
                      Has indicado {huespedes} personas: {config.huespedesIncluidos} incluidas y{" "}
                      {adicionalesEsperados} adicionales. Clasifica las adicionales por edad.
                      {lugaresLibres > 0 && ` Faltan ${lugaresLibres} por clasificar.`}
                    </p>
                    <ul className="mt-4 divide-y divide-niebla">
                      {(
                        [
                          {
                            tipo: "adultos",
                            titulo: "Adultos",
                            precio: (
                              <>
                                <Precio cop={config.precioAdicionalAdulto} trm={trmValor} /> por
                                noche, con desayuno
                              </>
                            ),
                          },
                          {
                            tipo: "ninos",
                            titulo: "Niños de 4 a 11 años",
                            precio: (
                              <>
                                <Precio cop={config.precioAdicionalNino} trm={trmValor} /> por noche
                              </>
                            ),
                          },
                          { tipo: "menores", titulo: "Menores de 4 años", precio: "Gratis" },
                        ] as const
                      ).map(({ tipo, titulo, precio }) => (
                        <li
                          key={tipo}
                          className="flex flex-wrap items-center justify-between gap-4 py-3"
                        >
                          <span>
                            <span className="block font-medium text-verde">{titulo}</span>
                            <span className="block text-small">{precio}</span>
                          </span>
                          <Contador
                            etiqueta={`${titulo} adicionales`}
                            valor={adicionales[tipo]}
                            min={0}
                            max={adicionales[tipo] + lugaresLibres}
                            onCambio={(v) => cambiarAdicional(tipo, v)}
                          />
                        </li>
                      ))}
                    </ul>
                  </fieldset>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border border-niebla bg-blanco p-5 md:p-6">
                  <span className="flex items-start gap-3">
                    <PawPrint
                      size={20}
                      strokeWidth={1.5}
                      className="mt-1 shrink-0 text-verde"
                      aria-hidden
                    />
                    <span>
                      <span className="block font-medium text-verde">¿Viajas con tu mascota?</span>
                      <span className="block text-small">
                        Es bienvenida: <Precio cop={config.precioMascota} trm={trmValor} /> por
                        mascota, por noche
                      </span>
                    </span>
                  </span>
                  <Contador
                    etiqueta="Mascotas"
                    valor={mascotas}
                    min={0}
                    max={MAX_MASCOTAS}
                    onCambio={(v) => setMascotas(Math.max(0, v))}
                  />
                </div>

                {infoCabalgata && (
                  <TarjetaCabalgata
                    info={infoCabalgata}
                    eleccion={cot?.cabalgata ? cabalgata : null}
                    error={errorCabalgata}
                    cargando={cotizando && cabalgata !== null}
                    trm={trmValor}
                    whatsapp={whatsapp}
                    onElegir={(e) => {
                      setErrorCabalgata(null);
                      setCabalgata(e);
                    }}
                    onQuitar={() => setCabalgata(null)}
                  />
                )}

                <div
                  className="mt-6 rounded-card border border-niebla bg-blanco p-5 md:p-6"
                  aria-busy={cotizando}
                >
                  <h3 className="font-serif text-h3 text-verde">Desglose por noche</h3>
                  <div className="mt-4">
                    {cot ? (
                      <Desglose cot={cot} trm={trmValor} />
                    ) : (
                      <p className="text-small">Calculando…</p>
                    )}
                  </div>
                  <CampoCodigo
                    aplicado={cot?.descuento?.codigo ?? null}
                    error={errorCodigo}
                    cargando={cotizando && codigo !== null}
                    onAplicar={(c) => {
                      setErrorCodigo(null);
                      setCodigo(c.trim().toUpperCase());
                    }}
                    onQuitar={() => setCodigo(null)}
                    onEscribir={() => setErrorCodigo(null)}
                  />
                </div>
                {cotizacion && !cotizacion.ok && (
                  <Aviso>{mensajeError(cotizacion, config.maxHuespedes)}</Aviso>
                )}
                {!clasificacionCompleta && (
                  <p className="mt-4 text-small text-terracota-oscuro" role="status">
                    Clasifica las {adicionalesEsperados} personas adicionales para continuar.
                  </p>
                )}

                {navegacion(
                  { texto: "Volver a fechas", paso: 1 },
                  <button
                    type="button"
                    disabled={!cot || cotizando || !clasificacionCompleta}
                    onClick={() => irA(3)}
                    className={claseBoton("primario")}
                  >
                    Continuar a tus datos{" "}
                    <IconoTDesign name="arrow-right" size={20} strokeWidth={1.5} />
                  </button>,
                )}
              </div>
            )}

            {/* Paso 3 · Datos */}
            {paso === 3 && (
              <form onSubmit={enviarDatos} noValidate>
                {tituloPaso("Tus datos")}
                <p className="mt-2 max-w-[65ch]">
                  Los de la persona que hace la reserva. Solo los usamos para tu estadía.
                </p>

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <Campo
                    id="campo-nombre"
                    etiqueta="Nombre completo"
                    ayuda="Como aparece en tu documento"
                    error={err("nombre")}
                    className="sm:col-span-2"
                  >
                    <input
                      id="campo-nombre"
                      autoComplete="name"
                      value={datos.nombre}
                      onChange={(e) => actualizar("nombre", e.target.value)}
                      aria-invalid={!!err("nombre")}
                      aria-describedby={describe("nombre", true)}
                      className={claseCampo(!!err("nombre"))}
                    />
                  </Campo>

                  <Campo
                    id="campo-tipoDocumento"
                    etiqueta="Tipo de documento"
                    error={err("tipoDocumento")}
                  >
                    <select
                      id="campo-tipoDocumento"
                      value={datos.tipoDocumento}
                      onChange={(e) => actualizar("tipoDocumento", e.target.value)}
                      aria-invalid={!!err("tipoDocumento")}
                      aria-describedby={describe("tipoDocumento")}
                      className={claseCampo(!!err("tipoDocumento"))}
                    >
                      <option value="">Elige una opción</option>
                      {Object.entries(tiposDocumentoAdulto).map(([valor, texto]) => (
                        <option key={valor} value={valor}>
                          {texto}
                        </option>
                      ))}
                    </select>
                  </Campo>

                  <Campo
                    id="campo-documento"
                    etiqueta="Número de documento"
                    error={err("documento")}
                  >
                    <input
                      id="campo-documento"
                      value={datos.documento}
                      onChange={(e) => actualizar("documento", e.target.value)}
                      aria-invalid={!!err("documento")}
                      aria-describedby={describe("documento")}
                      className={claseCampo(!!err("documento"))}
                    />
                  </Campo>

                  <Campo
                    id="campo-correo"
                    etiqueta="Correo electrónico"
                    ayuda="Aquí te enviamos la confirmación"
                    error={err("correo")}
                  >
                    <input
                      id="campo-correo"
                      type="email"
                      autoComplete="email"
                      value={datos.correo}
                      onChange={(e) => actualizar("correo", e.target.value)}
                      aria-invalid={!!err("correo")}
                      aria-describedby={describe("correo", true)}
                      className={claseCampo(!!err("correo"))}
                    />
                  </Campo>

                  <Campo
                    id="campo-telefono"
                    etiqueta="Celular o WhatsApp"
                    ayuda="Para enviarte las indicaciones de llegada"
                    error={err("telefono")}
                  >
                    <input
                      id="campo-telefono"
                      type="tel"
                      autoComplete="tel"
                      value={datos.telefono}
                      onChange={(e) => actualizar("telefono", e.target.value)}
                      aria-invalid={!!err("telefono")}
                      aria-describedby={describe("telefono", true)}
                      className={claseCampo(!!err("telefono"))}
                    />
                  </Campo>

                  <Campo id="campo-pais" etiqueta="País" error={err("pais")}>
                    <input
                      id="campo-pais"
                      autoComplete="country-name"
                      value={datos.pais}
                      onChange={(e) => actualizar("pais", e.target.value)}
                      aria-invalid={!!err("pais")}
                      aria-describedby={describe("pais")}
                      className={claseCampo(!!err("pais"))}
                    />
                  </Campo>

                  <Campo id="campo-ciudad" etiqueta="Ciudad (opcional)" error={err("ciudad")}>
                    <input
                      id="campo-ciudad"
                      autoComplete="address-level2"
                      value={datos.ciudad}
                      onChange={(e) => actualizar("ciudad", e.target.value)}
                      aria-invalid={!!err("ciudad")}
                      aria-describedby={describe("ciudad")}
                      className={claseCampo(!!err("ciudad"))}
                    />
                  </Campo>

                  {slots.length > 0 && (
                    <fieldset className="rounded-card border border-niebla bg-blanco p-5 md:p-6 sm:col-span-2">
                      <legend className="px-2 font-serif text-h3 text-verde">
                        Documentos de tus acompañantes
                      </legend>
                      <p className="text-small">
                        Todos los datos son obligatorios para registrar a las {slots.length + 1}{" "}
                        personas de la reserva (incluyéndote). Los niños y menores deben registrarse
                        con documento de menor de edad.
                      </p>
                      {err("acompanantes") && <Aviso>{err("acompanantes")}</Aviso>}

                      <div className="mt-4 space-y-5">
                        {slots.map((slot, indice) => {
                          const actual = datosSlot(slot);
                          const opcionesDoc =
                            actual.categoria === "adulto"
                              ? tiposDocumentoAdulto
                              : tiposDocumentoMenor;
                          const kNombre = `acompanante-${indice}-nombre`;
                          const kTipo = `acompanante-${indice}-tipoDocumento`;
                          const kDoc = `acompanante-${indice}-documento`;

                          return (
                            <div
                              key={slot.clave}
                              className="rounded-card border border-niebla bg-crema/40 p-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-serif text-h3 text-verde">{slot.titulo}</h3>
                                {!slot.categoriaFija && (
                                  <div className="flex items-center gap-2 text-small">
                                    <label
                                      htmlFor={`campo-acompanante-${indice}-categoria`}
                                      className="font-medium text-verde"
                                    >
                                      Edad:
                                    </label>
                                    <select
                                      id={`campo-acompanante-${indice}-categoria`}
                                      value={actual.categoria}
                                      onChange={(e) =>
                                        actualizarAcompanante(
                                          slot,
                                          indice,
                                          "categoria",
                                          e.target.value,
                                        )
                                      }
                                      className="h-10 rounded-card border border-niebla bg-blanco px-3 text-small text-cafe outline-none focus:border-verde focus:ring-2 focus:ring-verde/20"
                                    >
                                      <option value="adulto">Adulto</option>
                                      <option value="nino">Niño o menor de edad</option>
                                    </select>
                                  </div>
                                )}
                              </div>

                              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                                <Campo
                                  id={`campo-${kNombre}`}
                                  etiqueta="Nombre completo"
                                  ayuda="Como aparece en su documento"
                                  error={err(kNombre)}
                                  className="sm:col-span-2"
                                >
                                  <input
                                    id={`campo-${kNombre}`}
                                    value={actual.nombre}
                                    onChange={(e) =>
                                      actualizarAcompanante(slot, indice, "nombre", e.target.value)
                                    }
                                    aria-invalid={!!err(kNombre)}
                                    aria-describedby={describe(kNombre, true)}
                                    className={claseCampo(!!err(kNombre))}
                                  />
                                </Campo>

                                <Campo
                                  id={`campo-${kTipo}`}
                                  etiqueta="Tipo de documento"
                                  error={err(kTipo)}
                                >
                                  <select
                                    id={`campo-${kTipo}`}
                                    value={actual.tipoDocumento}
                                    onChange={(e) =>
                                      actualizarAcompanante(
                                        slot,
                                        indice,
                                        "tipoDocumento",
                                        e.target.value,
                                      )
                                    }
                                    aria-invalid={!!err(kTipo)}
                                    aria-describedby={describe(kTipo)}
                                    className={claseCampo(!!err(kTipo))}
                                  >
                                    <option value="">Elige una opción</option>
                                    {Object.entries(opcionesDoc).map(([valor, texto]) => (
                                      <option key={valor} value={valor}>
                                        {texto}
                                      </option>
                                    ))}
                                  </select>
                                </Campo>

                                <Campo
                                  id={`campo-${kDoc}`}
                                  etiqueta="Número de documento"
                                  error={err(kDoc)}
                                >
                                  <input
                                    id={`campo-${kDoc}`}
                                    value={actual.documento}
                                    onChange={(e) =>
                                      actualizarAcompanante(
                                        slot,
                                        indice,
                                        "documento",
                                        e.target.value,
                                      )
                                    }
                                    aria-invalid={!!err(kDoc)}
                                    aria-describedby={describe(kDoc)}
                                    className={claseCampo(!!err(kDoc))}
                                  />
                                </Campo>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </fieldset>
                  )}

                  <div className="sm:col-span-2">
                    <label className="flex items-start gap-3">
                      <input
                        id="campo-autorizaDatosSensibles"
                        type="checkbox"
                        checked={datos.autorizaDatosSensibles}
                        onChange={(e) => {
                          const autoriza = e.target.checked;
                          actualizar("autorizaDatosSensibles", autoriza);
                          if (!autoriza) actualizar("alergias", "");
                        }}
                        aria-describedby="ayuda-autorizaDatosSensibles"
                        className="mt-1 size-5 shrink-0 accent-verde"
                      />
                      <span>
                        Autorizo opcionalmente el tratamiento de alergias, restricciones médicas o
                        información de salud que decida compartir, para prevenir riesgos y atender
                        necesidades logísticas.
                        <span
                          id="ayuda-autorizaDatosSensibles"
                          className="mt-1 block text-small text-cafe"
                        >
                          Puedes no autorizar y continuar con la reserva. Si autorizas, aparecerá un
                          campo opcional para compartir esta información.
                        </span>
                      </span>
                    </label>
                  </div>

                  {datos.autorizaDatosSensibles && (
                    <Campo
                      id="campo-alergias"
                      etiqueta="Alergias o restricciones alimentarias (opcional)"
                      ayuda={`De cualquier persona del grupo, para tenerlo en cuenta en las comidas. ${datos.alergias.length}/300`}
                      error={err("alergias")}
                      className="sm:col-span-2"
                    >
                      <textarea
                        id="campo-alergias"
                        rows={2}
                        maxLength={300}
                        value={datos.alergias}
                        onChange={(e) => actualizar("alergias", e.target.value)}
                        aria-invalid={!!err("alergias")}
                        aria-describedby={describe("alergias", true)}
                        className={`${claseCampo(!!err("alergias"))} h-auto py-3`}
                      />
                    </Campo>
                  )}

                  <Campo
                    id="campo-contactoEmergencia"
                    etiqueta="Contacto de emergencia"
                    ayuda="Nombre de alguien que no venga contigo"
                    error={err("contactoEmergencia")}
                  >
                    <input
                      id="campo-contactoEmergencia"
                      value={datos.contactoEmergencia}
                      onChange={(e) => actualizar("contactoEmergencia", e.target.value)}
                      aria-invalid={!!err("contactoEmergencia")}
                      aria-describedby={describe("contactoEmergencia", true)}
                      className={claseCampo(!!err("contactoEmergencia"))}
                    />
                  </Campo>

                  <Campo
                    id="campo-telefonoEmergencia"
                    etiqueta="Celular del contacto de emergencia"
                    error={err("telefonoEmergencia")}
                  >
                    <input
                      id="campo-telefonoEmergencia"
                      type="tel"
                      value={datos.telefonoEmergencia}
                      onChange={(e) => actualizar("telefonoEmergencia", e.target.value)}
                      aria-invalid={!!err("telefonoEmergencia")}
                      aria-describedby={describe("telefonoEmergencia")}
                      className={claseCampo(!!err("telefonoEmergencia"))}
                    />
                  </Campo>

                  <Campo
                    id="campo-comentarios"
                    etiqueta="Comentarios o peticiones especiales (opcional)"
                    ayuda={`Hora estimada de llegada, celebraciones… ${datos.comentarios.length}/300`}
                    error={err("comentarios")}
                    className="sm:col-span-2"
                  >
                    <textarea
                      id="campo-comentarios"
                      rows={3}
                      maxLength={300}
                      value={datos.comentarios}
                      onChange={(e) => actualizar("comentarios", e.target.value)}
                      aria-invalid={!!err("comentarios")}
                      aria-describedby={describe("comentarios", true)}
                      className={`${claseCampo(!!err("comentarios"))} h-auto py-3`}
                    />
                  </Campo>
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <label className="flex items-start gap-3">
                      <input
                        id="campo-aceptaTerminos"
                        type="checkbox"
                        checked={datos.aceptaTerminos}
                        onChange={(e) => actualizar("aceptaTerminos", e.target.checked)}
                        aria-invalid={!!err("aceptaTerminos")}
                        aria-describedby={describe("aceptaTerminos")}
                        className="mt-1 size-5 shrink-0 accent-verde"
                      />
                      <span>
                        Acepto los{" "}
                        <a href="/terminos" target="_blank" className={claseBoton("texto")}>
                          términos y condiciones
                        </a>{" "}
                        y la política de cancelación.
                      </span>
                    </label>
                    {err("aceptaTerminos") && (
                      <p
                        id="campo-aceptaTerminos-error"
                        className="mt-1 flex items-center gap-1 text-small text-terracota-oscuro"
                      >
                        <IconoTDesign name="error-circle" size={16} strokeWidth={1.5} />{" "}
                        {err("aceptaTerminos")}
                      </p>
                    )}
                  </div>
                </div>

                {aviso && <Aviso>{aviso}</Aviso>}

                {navegacion(
                  { texto: "Volver a huéspedes", paso: 2 },
                  <button type="submit" disabled={enviando} className={claseBoton("primario")}>
                    {enviando ? "Apartando tus fechas…" : "Continuar al pago"}
                    {!enviando && <IconoTDesign name="arrow-right" size={20} strokeWidth={1.5} />}
                  </button>,
                )}
              </form>
            )}

            {/* Paso 4 · Pago */}
            {paso === 4 && reserva && cot && (
              <div>
                {tituloPaso("Pago")}

                {holdVencido ? (
                  <div className="mt-6 rounded-card border border-terracota-oscuro bg-blanco p-5 md:p-6">
                    <p className="font-medium text-terracota-oscuro">
                      Se acabó el tiempo para pagar y liberamos tus fechas.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setReserva(null);
                        setVersion((v) => v + 1);
                        setPaso(1);
                      }}
                      className={`${claseBoton("primario")} mt-4`}
                    >
                      Elegir fechas de nuevo
                    </button>
                  </div>
                ) : (
                  <p className="mt-4 flex items-start gap-3 rounded-card border border-miel bg-blanco p-4">
                    <IconoTDesign
                      name="time"
                      size={24}
                      strokeWidth={1.5}
                      className="shrink-0 text-verde"
                    />
                    <span>
                      Apartamos tus fechas por {config.minutosHold} minutos mientras completas el
                      pago. Tiempo restante:{" "}
                      <CuentaRegresiva
                        expiraEn={reserva.expiraEn}
                        onVencer={() => setHoldVencido(true)}
                      />
                      . Tu reserva queda confirmada cuando el pago sea aprobado.
                    </span>
                  </p>
                )}

                {!holdVencido && (
                  <>
                    <div className="mt-4 rounded-card border border-miel bg-blanco p-4 md:p-5">
                      <h3 className="font-serif text-h3 text-verde">
                        Depósito de garantía al llegar
                      </h3>
                      <p className="mt-2 max-w-[65ch] text-small">
                        Además del pago en línea, lleva $100.000 COP en efectivo y entrégaselos a
                        Mauricio Ocampo (3046768972) al llegar. Te devolverá el depósito al salir,
                        después de revisar el alojamiento; si hay daños, se descontará el valor
                        correspondiente. Este depósito no está incluido en el total de la reserva.
                      </p>
                    </div>
                    <MedioPago
                      bold={
                        bold && (
                          <div className="rounded-card border border-verde bg-blanco p-4">
                            <h3 className="font-serif text-h3 text-verde">
                              Pagas {formatoPrecio(cot.total, "COP", null)} en pesos colombianos
                            </h3>
                            <p className="mt-1 max-w-[65ch] text-small">
                              Se abre el pago seguro de Bold aquí mismo: eliges tarjeta de crédito o
                              débito, PSE, Nequi o Botón Bancolombia.
                            </p>
                            <div className="mt-4">
                              <BotonBold
                                iniciar={() => iniciarBoldReserva(reserva.codigo)}
                                alError={setAviso}
                                textoBoton={`Pagar ${formatoPrecio(cot.total, "COP", null)}`}
                              />
                            </div>
                          </div>
                        )
                      }
                      paypal={
                        paypal && (
                          <>
                            <MedioPaypal totalCop={cot.total} trm={trmValor} />
                            <div className="mt-4">
                              <BotonPaypal
                                paypal={paypal}
                                iniciar={() => iniciarPagoReserva(reserva.codigo)}
                                aprobar={capturarPagoReserva}
                                alAprobar={() =>
                                  router.push(`/reservas/confirmacion/${reserva.codigo}`)
                                }
                                alError={setAviso}
                              />
                            </div>
                          </>
                        )
                      }
                    />
                  </>
                )}
                {aviso && <Aviso>{aviso}</Aviso>}

                <div className="mt-8">
                  <button type="button" onClick={() => irA(3)} className={claseBoton("secundario")}>
                    <IconoTDesign name="arrow-left" size={20} strokeWidth={1.5} /> Volver a tus
                    datos
                  </button>
                </div>
                <p className="mt-4 max-w-[65ch] text-small">
                  {paypal || bold
                    ? "¿Tienes dudas con el pago? Escríbenos por "
                    : "El pago en línea no está disponible en este momento. Escríbenos por "}
                  <a
                    href={enlaceWhatsApp(
                      `Hola, quiero pagar mi reserva ${reserva.codigo} en Lauburu Glamping`,
                      whatsapp,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={claseBoton("texto")}
                  >
                    WhatsApp
                  </a>{" "}
                  con tu código <strong className="font-medium text-verde">{reserva.codigo}</strong>{" "}
                  y te ayudamos a completar la reserva.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <Resumen
              config={config}
              fotoGlamping={fotoGlamping}
              llegada={llegada}
              salida={salida}
              huespedes={huespedes}
              adicionales={adicionales}
              mascotas={mascotas}
              cot={cot}
              trm={trm}
              conDesglose={paso === 1}
            >
              {paso === 1 && (
                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    disabled={!cot || cotizando}
                    onClick={() => {
                      if (!cot) return;
                      void irA(2);
                    }}
                    className={`${claseBoton("primario")} w-full hover:scale-105 duration-300 transition-all`}
                  >
                    Continuar a huéspedes{" "}
                    <IconoTDesign name="arrow-right" size={20} strokeWidth={1.5} />
                  </button>
                  {llegada && (
                    <button
                      type="button"
                      onClick={() => cambiarFechas(undefined, undefined)}
                      className={`${claseBoton("texto")} self-center`}
                    >
                      Limpiar fechas
                    </button>
                  )}
                </div>
              )}
            </Resumen>
          </div>
        </div>
      </Container>
    </section>
  );
}
