"use server";

// Server actions del flujo de reserva. Solo delegan en el backend, que valida con Zod y
// recalcula el precio: el navegador nunca envía montos. Cada acción tiene límite por IP.
import { DEMASIADAS_PETICIONES } from "@lauburu/backend/db";
import {
  cotizarEstadia,
  crearReservaPendiente,
  obtenerCabalgata,
  liberarReservaPendiente,
  recibirDocumentoReserva,
} from "@lauburu/backend/reservas";
import { capturarPagoPaypal, iniciarPagoBold, iniciarPagoPaypal } from "@lauburu/backend/pagos";
import { dentroDelLimite, urlSitio } from "@/lib/limites";

type Estadia = {
  llegada: string;
  salida: string;
  huespedes: number;
  adicionales?: { adultos: number; ninos: number; menores: number };
  /** Código de descuento: el servidor lo valida y calcula el descuento. */
  codigo?: string;
  /** Caballos elegidos; el servidor valida los cupos y calcula el precio. */
  cabalgata?: { servicio: string; fecha: string; turno: string; caballos: number };
  mascotas?: number;
};

export async function cotizar(estadia: Estadia) {
  if (!(await dentroDelLimite("cotizar", "consulta"))) return DEMASIADAS_PETICIONES;
  return cotizarEstadia(estadia);
}

/** Cabalgatas para la estadía. Con demasiadas peticiones devuelve null (no se ofrecen). */
export async function cabalgataDeEstadia(estadia: Pick<Estadia, "llegada" | "salida">) {
  if (!(await dentroDelLimite("cabalgata", "consulta"))) return null;
  return obtenerCabalgata(estadia);
}

export async function crearReserva(estadia: Estadia, huesped: Record<string, unknown>) {
  if (!(await dentroDelLimite("crear-reserva", "crear"))) return DEMASIADAS_PETICIONES;
  return crearReservaPendiente({ estadia, huesped });
}

export async function liberarReserva(codigo: string) {
  await liberarReservaPendiente(String(codigo));
}

export async function iniciarPagoReserva(codigo: string) {
  if (!(await dentroDelLimite("iniciar-pago", "pago"))) return DEMASIADAS_PETICIONES;
  return iniciarPagoPaypal({ tipo: "reserva", codigo });
}

export async function capturarPagoReserva(idOrden: string) {
  if (!(await dentroDelLimite("capturar-pago", "pago"))) return DEMASIADAS_PETICIONES;
  return capturarPagoPaypal(idOrden);
}

/** Bold: prepara la venta firmada; el checkout se abre en el navegador. */
export async function iniciarBoldReserva(codigo: string) {
  if (!(await dentroDelLimite("iniciar-bold", "pago"))) return DEMASIADAS_PETICIONES;
  return iniciarPagoBold({
    destino: { tipo: "reserva", codigo },
    urlRetorno: `${await urlSitio()}/reservas/confirmacion/${encodeURIComponent(codigo)}`,
  });
}

export async function subirDocumento(codigo: string, datos: FormData) {
  if (!(await dentroDelLimite("documento", "documento"))) return DEMASIADAS_PETICIONES;
  const indiceCrudo = datos.get("indice");
  const indice = indiceCrudo === null ? 0 : Number(indiceCrudo);
  return recibirDocumentoReserva(codigo, datos.get("documento"), indice);
}
