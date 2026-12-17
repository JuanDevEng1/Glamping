// Límites de peticiones por IP para las acciones y endpoints públicos (solo servidor).
// El conteo vive en Postgres (backend/src/db.ts → permitirPeticion).
import { headers } from "next/headers";
import { permitirPeticion } from "@lauburu/backend/db";

/** [máximo, segundos] por tipo de petición. */
const LIMITES = {
  /** Cotizar, calendario, carrito: se llaman al mover fechas, huéspedes o cantidades. */
  consulta: [60, 60],
  /** Crear una reserva o un pedido (apartan fechas o cupos). */
  crear: [10, 600],
  /** Vincular una reserva con código y correo: frena el intento de adivinar códigos. */
  vincular: [10, 900],
  /** Iniciar o capturar un pago (PayPal o Bold). */
  pago: [20, 600],
  /** Hasta 10 personas por reserva (titular + 9 acompañantes) más posibles reintentos. */
  documento: [30, 3600],
} as const;

/** IP del visitante: Netlify la pone en x-nf-client-connection-ip; en local, x-forwarded-for. */
async function ipCliente() {
  const h = await headers();
  return (
    h.get("x-nf-client-connection-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "desconocida"
  );
}

/**
 * URL pública del sitio, para que el banco devuelva al huésped después de PSE.
 * SITIO_URL si está; si no, `URL` (la define Netlify); en local, el host de la petición.
 */
export async function urlSitio() {
  const fija = process.env.SITIO_URL ?? process.env.URL;
  if (fija) return fija.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}

/** Cuenta la petición y dice si `accion` sigue dentro de su límite para esta IP. */
export async function dentroDelLimite(accion: string, tipo: keyof typeof LIMITES) {
  const [max, segundos] = LIMITES[tipo];
  return permitirPeticion(`${accion}:${await ipCliente()}`, max, segundos);
}
