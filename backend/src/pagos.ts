// Pagos de reservas y pedidos de servicios. La lógica común (montos, holds, idempotencia,
// confirmación en transacción) vive aquí; las llamadas HTTP y firmas, en paypal.ts, openpay.ts
// y bold.ts.
// Reglas (CLAUDE.md): el monto sale de la BD, solo el webhook confirma, el webhook verifica
// la firma (401), es idempotente por id de evento, compara monto y moneda y confirma en una
// transacción; los correos van después del commit.
import { and, eq, gt, or, sql } from "drizzle-orm";
import { z } from "zod";
import {
  boldConfigurado,
  esquemaEventoBold,
  firmaIntegridad,
  firmaWebhookValida,
  llaveIdentidadBold,
  type EventoBold,
} from "./bold";
import {
  errorSinDatos,
  eventosPasarela,
  getDb,
  pagos,
  pedidos,
  reservas,
  type Tx,
} from "./db";
import { centavosAValor, copAUsdCentavos, trmParaCobro, valorACentavos } from "./moneda";
import {
  capturarOrden,
  crearOrden,
  ErrorPaypal,
  esquemaEvento,
  paypalConfigurado,
  verificarFirmaWebhook,
  type EventoPaypal,
} from "./paypal";
import {
  crearCargoPse,
  crearCargoTarjeta,
  ErrorOpenpay,
  esquemaEventoOpenpay,
  obtenerCargo,
  openpayConfigurado,
  webhookAutenticado,
  type CargoOpenpay,
} from "./openpay";
import { confirmarPedido } from "./pedidos";
import { confirmarReserva } from "./reservas";

/** Minutos que se extiende el hold al capturar, para que el webhook llegue antes de que venza. */
const MINUTOS_ESPERA_WEBHOOK = 10;

const esquemaDestino = z.union([
  z.object({ tipo: z.literal("reserva"), codigo: z.string().regex(/^LAU-[A-Z0-9]{8}$/) }),
  z.object({ tipo: z.literal("pedido"), codigo: z.string().regex(/^SRV-[A-Z0-9]{8}$/) }),
]);

export type Destino = z.infer<typeof esquemaDestino>;

const tablaDe = (tipo: Destino["tipo"]) => (tipo === "reserva" ? reservas : pedidos);

/** Reserva o pedido pendiente con hold vigente, o null. */
async function cargarPendiente(destino: Destino) {
  const tabla = tablaDe(destino.tipo);
  const [fila] = await getDb()
    .select({
      id: tabla.id,
      totalCop: tabla.totalCop,
      // Openpay pide los datos del cliente: salen de la BD, nunca del navegador.
      nombre: tabla.nombre,
      correo: tabla.correo,
      telefono: tabla.telefono,
    })
    .from(tabla)
    .where(
      and(
        eq(tabla.codigo, destino.codigo),
        eq(tabla.estado, "pendiente"),
        gt(tabla.expiraEn, sql`now()`),
      ),
    )
    .limit(1);
  return fila ?? null;
}

// ---------------------------------------------------------------------------
// Iniciar y capturar (server actions del paso de pago)
// ---------------------------------------------------------------------------

export type ResultadoIniciar =
  | { ok: true; idOrden: string }
  | { ok: false; error: "datos_invalidos" | "no_disponible" | "sin_trm" | "sin_configuracion" }
  | { ok: false; error: "error_pasarela" | "demasiadas_peticiones" };

/** Crea la orden de PayPal por el total guardado en la BD, convertido a USD con la TRM. */
export async function iniciarPagoPaypal(entrada: unknown): Promise<ResultadoIniciar> {
  const destino = esquemaDestino.safeParse(entrada);
  if (!destino.success) return { ok: false, error: "datos_invalidos" };
  if (!process.env.DATABASE_URL || !paypalConfigurado())
    return { ok: false, error: "sin_configuracion" };

  const pendiente = await cargarPendiente(destino.data);
  if (!pendiente) return { ok: false, error: "no_disponible" };
  const trm = await trmParaCobro();
  if (!trm) return { ok: false, error: "sin_trm" };

  const { tipo, codigo } = destino.data;
  const centavos = copAUsdCentavos(pendiente.totalCop, trm.valor);
  let idOrden: string;
  try {
    ({ id: idOrden } = await crearOrden({
      referencia: codigo,
      factura: `${codigo}-${Date.now().toString(36).toUpperCase()}`,
      descripcion:
        tipo === "reserva"
          ? `Reserva ${codigo} · Lauburu Glamping`
          : `Servicios ${codigo} · Lauburu Glamping`,
      valor: centavosAValor(centavos),
    }));
  } catch (error) {
    console.error(`PayPal: no se pudo crear la orden de ${codigo}:`, mensaje(error));
    return { ok: false, error: "error_pasarela" };
  }

  await getDb()
    .insert(pagos)
    .values({
      pasarela: "paypal",
      reservaId: tipo === "reserva" ? pendiente.id : null,
      pedidoId: tipo === "pedido" ? pendiente.id : null,
      idExterno: idOrden,
      montoCop: pendiente.totalCop,
      moneda: "USD",
      montoMoneda: centavos,
      trm: trm.valor.toFixed(2),
    });
  return { ok: true, idOrden };
}

export type ResultadoCapturar =
  | { ok: true }
  | {
      ok: false;
      error:
        | "datos_invalidos"
        | "no_disponible"
        | "rechazado"
        | "error_pasarela"
        | "demasiadas_peticiones";
    };

/**
 * Captura una orden aprobada por el comprador. NO confirma la reserva ni el pedido: eso lo
 * hace el webhook. Si el hold ya venció, no captura (al comprador no se le cobra).
 */
export async function capturarPagoPaypal(idOrden: unknown): Promise<ResultadoCapturar> {
  const id = z.string().regex(/^[A-Z0-9]{1,36}$/).safeParse(idOrden);
  if (!id.success || !process.env.DATABASE_URL) return { ok: false, error: "datos_invalidos" };

  const [pago] = await getDb()
    .select()
    .from(pagos)
    .where(
      and(
        eq(pagos.pasarela, "paypal"),
        eq(pagos.idExterno, id.data),
      ),
    )
    .limit(1);
  if (!pago) return { ok: false, error: "datos_invalidos" };
  if (pago.estado !== "creado") return { ok: true };

  const tabla = pago.reservaId ? reservas : pedidos;
  const extendido = await getDb()
    .update(tabla)
    .set({
      expiraEn: sql`greatest(${tabla.expiraEn}, now() + make_interval(mins => ${MINUTOS_ESPERA_WEBHOOK}))`,
    })
    .where(
      and(
        eq(tabla.id, (pago.reservaId ?? pago.pedidoId)!),
        eq(tabla.estado, "pendiente"),
        gt(tabla.expiraEn, sql`now()`),
      ),
    )
    .returning({ id: tabla.id });
  if (extendido.length === 0) return { ok: false, error: "no_disponible" };

  try {
    const { captura } = await capturarOrden(id.data, `captura-${pago.id}`);
    const rechazada = captura?.status === "DECLINED";
    await getDb()
      .update(pagos)
      .set({
        estado: rechazada ? "rechazado" : "capturado",
        idCaptura: captura?.id ?? null,
        actualizadoEn: sql`now()`,
      })
      .where(and(eq(pagos.id, pago.id), eq(pagos.estado, "creado")));
    return rechazada ? { ok: false, error: "rechazado" } : { ok: true };
  } catch (error) {
    if (error instanceof ErrorPaypal && error.issue === "ORDER_ALREADY_CAPTURED")
      return { ok: true };
    if (error instanceof ErrorPaypal && error.issue === "INSTRUMENT_DECLINED")
      return { ok: false, error: "rechazado" };
    console.error(`PayPal: no se pudo capturar el pago ${pago.id}:`, mensaje(error));
    return { ok: false, error: "error_pasarela" };
  }
}

// ---------------------------------------------------------------------------
// Webhook
// ---------------------------------------------------------------------------

type Confirmacion = { pagoId: number; destino: "reserva" | "pedido"; destinoId: number };

/**
 * Procesa un webhook de PayPal a partir del cuerpo crudo. Devuelve el código HTTP:
 * 401 si la firma no es válida, 400 si el cuerpo no es JSON y 200 en cualquier otro caso
 * (incluidos eventos repetidos o ajenos). Si algo falla, lanza: la ruta responde 500 y
 * PayPal reintenta.
 */
export async function procesarWebhookPaypal(cabeceras: Headers, cuerpo: string) {
  let json: unknown;
  try {
    json = JSON.parse(cuerpo);
  } catch {
    return 400;
  }
  if (!(await verificarFirmaWebhook(cabeceras, json))) return 401;

  const evento = esquemaEvento.safeParse(json);
  if (!evento.success) {
    console.error("PayPal: webhook con formato inesperado");
    return 200;
  }

  const confirmacion = await getDb().transaction(async (tx) => {
    const [nuevo] = await tx
      .insert(eventosPasarela)
      .values({
        pasarela: "paypal",
        idEvento: evento.data.id,
        tipo: evento.data.event_type,
        payload: json,
      })
      .onConflictDoNothing()
      .returning({ id: eventosPasarela.id });
    if (!nuevo) return null; // Evento ya procesado.
    return aplicarEvento(tx, evento.data);
  });

  await despuesDelWebhook(confirmacion);
  return 200;
}

/** Después del commit: si un correo falla, lo del webhook ya quedó guardado. */
async function despuesDelWebhook(confirmacion: Confirmacion | null) {
  if (!confirmacion) return;
  // TODO(tarea correos): enviar los correos de confirmación de reservas y pedidos.
}

async function aplicarEvento(tx: Tx, evento: EventoPaypal): Promise<Confirmacion | null> {
  const recurso = evento.resource;
  const relacionados = recurso.supplementary_data?.related_ids;
  const idOrden = relacionados?.order_id;
  if (!idOrden && !recurso.id) return null;
  const [pago] = await tx
    .select()
    .from(pagos)
    .where(
      and(
        eq(pagos.pasarela, "paypal"),
        or(
          idOrden ? eq(pagos.idExterno, idOrden) : undefined,
          recurso.id ? eq(pagos.idCaptura, recurso.id) : undefined,
        ),
      ),
    )
    .limit(1)
    .for("update");
  if (!pago) {
    if (evento.event_type.startsWith("PAYMENT."))
      console.warn(`PayPal: evento ${evento.id} sin pago asociado`);
    return null;
  }
  const actualizar = (estado: (typeof pagos.$inferSelect)["estado"]) =>
    tx
      .update(pagos)
      .set({ estado, idCaptura: recurso.id ?? pago.idCaptura, actualizadoEn: sql`now()` })
      .where(eq(pagos.id, pago.id));

  switch (evento.event_type) {
    case "PAYMENT.CAPTURE.COMPLETED": {
      if (pago.estado === "aprobado" || pago.estado === "requiere_reembolso") return null;
      const monto = recurso.amount;
      if (
        monto?.currency_code !== pago.moneda ||
        valorACentavos(monto.value) !== pago.montoMoneda
      ) {
        console.error(`PayPal: el monto del evento ${evento.id} no coincide con el pago ${pago.id}`);
        return null;
      }
      const resultado = pago.reservaId
        ? await confirmarReserva(tx, pago.reservaId, "paypal")
        : await confirmarPedido(tx, pago.pedidoId!);
      if (resultado === "no_disponible" || resultado === "sin_cupo") {
        await actualizar("requiere_reembolso");
        console.error(`PayPal: el pago ${pago.id} requiere reembolso (${resultado})`);
        return null;
      }
      await actualizar("aprobado");
      return pago.reservaId
        ? { pagoId: pago.id, destino: "reserva", destinoId: pago.reservaId }
        : { pagoId: pago.id, destino: "pedido", destinoId: pago.pedidoId! };
    }
    // La documentación lista DECLINED en Payments v2 y DENIED en v1: se aceptan ambos.
    case "PAYMENT.CAPTURE.DECLINED":
    case "PAYMENT.CAPTURE.DENIED":
      if (pago.estado === "creado" || pago.estado === "capturado") await actualizar("rechazado");
      return null;
    case "PAYMENT.CAPTURE.REFUNDED":
    case "PAYMENT.CAPTURE.REVERSED":
      await actualizar("reembolsado");
      console.warn(`PayPal: el pago ${pago.id} fue reembolsado o revertido; revísalo a mano`);
      return null;
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Openpay (pesos colombianos): tarjeta tokenizada en el navegador y PSE. El monto sale de la
// BD; el navegador solo manda el token de la tarjeta y el device_session_id del antifraude. Como en PayPal, solo el webhook confirma un cobro.
// ---------------------------------------------------------------------------

/** PSE pasa por el banco y puede tardar más que una tarjeta en avisar. */
const MINUTOS_ESPERA_PSE = 30;

const esquemaTarjeta = z.object({
  token: z.string().regex(/^[A-Za-z0-9]{1,45}$/),
  deviceSessionId: z.string().regex(/^[A-Za-z0-9-]{1,255}$/),
});

export type ResultadoOpenpay =
  | { ok: true }
  | {
      ok: false;
      error:
        | "datos_invalidos"
        | "no_disponible"
        | "sin_configuracion"
        | "rechazado"
        | "requiere_autorizacion_banco"
        | "error_pasarela"
        | "demasiadas_peticiones";
    };

/**
 * Id de orden único por intento: Openpay rechaza repetidos (error 1006) y Bold lo usa como
 * order-id (alfanumérico con `-`, máximo 60 caracteres).
 */
const ordenUnica = (codigo: string, sufijo = "") =>
  `${codigo}${sufijo}-${Date.now().toString(36).toUpperCase()}`;

/** Errores de tarjeta de Openpay (3xxx). 3012: el banco pide autorizar el pago. */
function errorTarjeta(error: unknown): ResultadoOpenpay | null {
  if (!(error instanceof ErrorOpenpay) || error.codigo === null) return null;
  if (error.codigo === 3012) return { ok: false, error: "requiere_autorizacion_banco" };
  if (error.codigo >= 3000 && error.codigo < 4000) return { ok: false, error: "rechazado" };
  return null;
}

/** Extiende el hold de una reserva o pedido pendiente. False si ya venció. */
async function extenderHold(destino: Destino, id: number, minutos: number) {
  const tabla = tablaDe(destino.tipo);
  const filas = await getDb()
    .update(tabla)
    .set({ expiraEn: sql`greatest(${tabla.expiraEn}, now() + make_interval(mins => ${minutos}))` })
    .where(and(eq(tabla.id, id), eq(tabla.estado, "pendiente"), gt(tabla.expiraEn, sql`now()`)))
    .returning({ id: tabla.id });
  return filas.length > 0;
}

/**
 * Cobra con una tarjeta tokenizada. Guarda el pago antes de llamar a Openpay para que el
 * webhook lo encuentre aunque llegue antes que la respuesta. NO confirma: eso lo hace el webhook.
 */
export async function pagarConTarjetaOpenpay(entrada: unknown): Promise<ResultadoOpenpay> {
  const datos = z.object({ destino: esquemaDestino }).and(esquemaTarjeta).safeParse(entrada);
  if (!datos.success) return { ok: false, error: "datos_invalidos" };
  if (!process.env.DATABASE_URL || !openpayConfigurado())
    return { ok: false, error: "sin_configuracion" };
  const { destino, token, deviceSessionId } = datos.data;

  const pendiente = await cargarPendiente(destino);
  if (!pendiente || !(await extenderHold(destino, pendiente.id, MINUTOS_ESPERA_WEBHOOK)))
    return { ok: false, error: "no_disponible" };

  const ordenId = ordenUnica(destino.codigo);
  const [pago] = await getDb()
    .insert(pagos)
    .values({
      pasarela: "openpay",
      reservaId: destino.tipo === "reserva" ? pendiente.id : null,
      pedidoId: destino.tipo === "pedido" ? pendiente.id : null,
      idExterno: ordenId,
      montoCop: pendiente.totalCop,
      moneda: "COP",
      montoMoneda: pendiente.totalCop,
    })
    .returning({ id: pagos.id });

  try {
    const cargo = await crearCargoTarjeta({
      token,
      deviceSessionId,
      montoCop: pendiente.totalCop,
      descripcion:
        destino.tipo === "reserva"
          ? `Reserva ${destino.codigo} · Lauburu Glamping`
          : `Servicios ${destino.codigo} · Lauburu Glamping`,
      ordenId,
      cliente: pendiente,
    });
    const fallido = cargo.status === "failed";
    await getDb()
      .update(pagos)
      .set({
        estado: fallido ? "rechazado" : cargo.status === "completed" ? "capturado" : "creado",
        idCaptura: cargo.id,
        actualizadoEn: sql`now()`,
      })
      .where(and(eq(pagos.id, pago!.id), eq(pagos.estado, "creado")));
    return fallido ? { ok: false, error: "rechazado" } : { ok: true };
  } catch (error) {
    const deTarjeta = errorTarjeta(error);
    await getDb()
      .update(pagos)
      .set({ estado: "rechazado", actualizadoEn: sql`now()` })
      .where(and(eq(pagos.id, pago!.id), eq(pagos.estado, "creado")));
    if (deTarjeta) return deTarjeta;
    console.error(`Openpay: no se pudo cobrar ${destino.codigo}:`, mensaje(error));
    return { ok: false, error: "error_pasarela" };
  }
}

export type ResultadoPse =
  | { ok: true; urlBanco: string }
  | Exclude<ResultadoOpenpay, { ok: true }>;

/** Crea el cargo PSE y devuelve la URL del banco. `urlRetorno` la arma el servidor. */
export async function iniciarPseOpenpay(entrada: unknown): Promise<ResultadoPse> {
  const datos = z
    .object({ destino: esquemaDestino, urlRetorno: z.string().url() })
    .safeParse(entrada);
  if (!datos.success) return { ok: false, error: "datos_invalidos" };
  if (!process.env.DATABASE_URL || !openpayConfigurado())
    return { ok: false, error: "sin_configuracion" };
  const { destino, urlRetorno } = datos.data;

  const pendiente = await cargarPendiente(destino);
  if (!pendiente) return { ok: false, error: "no_disponible" };
  if (!(await extenderHold(destino, pendiente.id, MINUTOS_ESPERA_PSE)))
    return { ok: false, error: "no_disponible" };

  const ordenId = ordenUnica(destino.codigo, "-PSE");
  await getDb()
    .insert(pagos)
    .values({
      pasarela: "openpay",
      reservaId: destino.tipo === "reserva" ? pendiente.id : null,
      pedidoId: destino.tipo === "pedido" ? pendiente.id : null,
      idExterno: ordenId,
      montoCop: pendiente.totalCop,
      moneda: "COP",
      montoMoneda: pendiente.totalCop,
    });
  try {
    const { urlBanco } = await crearCargoPse({
      montoCop: pendiente.totalCop,
      descripcion:
        destino.tipo === "reserva"
          ? `Reserva ${destino.codigo} · Lauburu Glamping`
          : `Servicios ${destino.codigo} · Lauburu Glamping`,
      ordenId,
      cliente: pendiente,
      urlRetorno,
    });
    return { ok: true, urlBanco };
  } catch (error) {
    await getDb()
      .update(pagos)
      .set({ estado: "rechazado", actualizadoEn: sql`now()` })
      .where(and(eq(pagos.idExterno, ordenId), eq(pagos.pasarela, "openpay")));
    console.error(`Openpay: no se pudo iniciar PSE de ${destino.codigo}:`, mensaje(error));
    return { ok: false, error: "error_pasarela" };
  }
}

/**
 * Webhook de Openpay. 401 si la autenticación HTTP Basic falla, 400 si el cuerpo no es JSON,
 * 200 en el resto (incluidos eventos repetidos o ajenos). Como Openpay no firma los eventos,
 * el cargo se vuelve a consultar en la API y se decide con esos datos, no con el cuerpo.
 * Si algo falla, lanza: la ruta responde 500 y Openpay reintenta.
 */
export async function procesarWebhookOpenpay(cabeceras: Headers, cuerpo: string) {
  let json: unknown;
  try {
    json = JSON.parse(cuerpo);
  } catch {
    return 400;
  }
  const evento = esquemaEventoOpenpay.safeParse(json);
  if (evento.success && evento.data.type === "verification") {
    // Código de un solo uso para registrar el webhook en el dashboard. Se acepta sin HTTP Basic
    // (Openpay puede mandarlo antes de tener las credenciales): solo se escribe en el log y no
    // cambia nada. Todos los demás eventos exigen autenticación.
    console.info(`Openpay: código de verificación del webhook: ${evento.data.verification_code}`);
    return 200;
  }
  if (!webhookAutenticado(cabeceras)) return 401;
  if (!evento.success) {
    console.error("Openpay: webhook con formato inesperado");
    return 200;
  }
  const idCargo = evento.data.transaction?.id;
  if (!idCargo) return 200;

  const cargo = await obtenerCargo(idCargo);
  const aviso = await getDb().transaction(async (tx) => {
    // Openpay no manda id de evento: la clave es el estado del cargo que ya consultamos.
    const [nuevo] = await tx
      .insert(eventosPasarela)
      .values({
        pasarela: "openpay",
        idEvento: `${evento.data.type}:${cargo.id}:${cargo.status}`,
        tipo: evento.data.type,
        payload: json,
      })
      .onConflictDoNothing()
      .returning({ id: eventosPasarela.id });
    if (!nuevo) return null;
    return aplicarCargoOpenpay(tx, cargo);
  });

  await despuesDelWebhook(aviso);
  return 200;
}

async function aplicarCargoOpenpay(tx: Tx, cargo: CargoOpenpay): Promise<Confirmacion | null> {
  const [pago] = await tx
    .select()
    .from(pagos)
    .where(
      and(
        eq(pagos.pasarela, "openpay"),
        or(
          cargo.order_id ? eq(pagos.idExterno, cargo.order_id) : undefined,
          eq(pagos.idCaptura, cargo.id),
        ),
      ),
    )
    .limit(1)
    .for("update");
  if (!pago) {
    console.warn(`Openpay: cargo ${cargo.id} sin pago asociado`);
    return null;
  }
  const cambiar = (datos: Partial<typeof pagos.$inferInsert>) =>
    tx
      .update(pagos)
      .set({ ...datos, actualizadoEn: sql`now()` })
      .where(eq(pagos.id, pago.id));
  if (cargo.currency !== "COP") {
    console.error(`Openpay: el cargo ${cargo.id} no es en COP (pago ${pago.id})`);
    return null;
  }

  switch (cargo.status) {
    case "completed": {
      if (pago.estado === "aprobado" || pago.estado === "requiere_reembolso") return null;
      if (cargo.amount !== pago.montoMoneda) {
        console.error(`Openpay: el monto del cargo ${cargo.id} no coincide con el pago ${pago.id}`);
        return null;
      }
      const resultado = pago.reservaId
        ? await confirmarReserva(tx, pago.reservaId, "openpay")
        : await confirmarPedido(tx, pago.pedidoId!);
      if (resultado === "no_disponible" || resultado === "sin_cupo") {
        await cambiar({ estado: "requiere_reembolso", idCaptura: cargo.id });
        console.error(`Openpay: el pago ${pago.id} requiere reembolso (${resultado})`);
        return null;
      }
      await cambiar({ estado: "aprobado", idCaptura: cargo.id });
      return pago.reservaId
        ? { pagoId: pago.id, destino: "reserva", destinoId: pago.reservaId }
        : { pagoId: pago.id, destino: "pedido", destinoId: pago.pedidoId! };
    }
    case "failed":
    case "cancelled":
      if (pago.estado === "creado" || pago.estado === "capturado")
        await cambiar({ estado: "rechazado", idCaptura: cargo.id });
      return null;
    case "refunded":
      await cambiar({ estado: "reembolsado" });
      console.warn(`Openpay: el pago ${pago.id} fue reembolsado; revísalo a mano`);
      return null;
    default:
      // En curso (PSE en el banco, cargo pendiente): solo se guarda el id del cargo.
      if (!pago.idCaptura) await cambiar({ idCaptura: cargo.id });
      return null;
  }
}

// ---------------------------------------------------------------------------
// Bold (pesos colombianos): checkout embebido de Bold con tarjeta, PSE, Nequi o Botón
// Bancolombia. El servidor guarda el pago y firma la venta con el monto de la BD; el navegador
// solo abre el checkout. Como en las demás pasarelas, solo el webhook confirma.
// ---------------------------------------------------------------------------

/** Datos para `new BoldCheckout(...)` en el navegador. La firma ya incluye el monto. */
export type VentaBold = {
  orderId: string;
  monto: number;
  apiKey: string;
  firma: string;
  descripcion: string;
  urlRetorno: string;
};

export type ResultadoBold =
  | { ok: true; venta: VentaBold }
  | { ok: false; error: "datos_invalidos" | "no_disponible" | "sin_configuracion" };

/**
 * Prepara una venta de Bold: extiende el hold (Bold avisa hasta 10 minutos después y PSE tarda
 * más), guarda el pago y devuelve la venta firmada. `urlRetorno` la arma el servidor.
 */
export async function iniciarPagoBold(entrada: unknown): Promise<ResultadoBold> {
  const datos = z
    .object({ destino: esquemaDestino, urlRetorno: z.string().url() })
    .safeParse(entrada);
  if (!datos.success) return { ok: false, error: "datos_invalidos" };
  if (!process.env.DATABASE_URL || !boldConfigurado())
    return { ok: false, error: "sin_configuracion" };
  const { destino, urlRetorno } = datos.data;

  const pendiente = await cargarPendiente(destino);
  if (!pendiente || !(await extenderHold(destino, pendiente.id, MINUTOS_ESPERA_PSE)))
    return { ok: false, error: "no_disponible" };

  const orderId = ordenUnica(destino.codigo);
  await getDb()
    .insert(pagos)
    .values({
      pasarela: "bold",
      reservaId: destino.tipo === "reserva" ? pendiente.id : null,
      pedidoId: destino.tipo === "pedido" ? pendiente.id : null,
      idExterno: orderId,
      montoCop: pendiente.totalCop,
      moneda: "COP",
      montoMoneda: pendiente.totalCop,
    });
  return {
    ok: true,
    venta: {
      orderId,
      monto: pendiente.totalCop,
      apiKey: llaveIdentidadBold(),
      firma: firmaIntegridad(orderId, pendiente.totalCop),
      descripcion:
        destino.tipo === "reserva"
          ? `Reserva ${destino.codigo} · Lauburu Glamping`
          : `Servicios ${destino.codigo} · Lauburu Glamping`,
      urlRetorno,
    },
  };
}

/**
 * Webhook de Bold. 401 si la firma `x-bold-signature` no es válida, 400 si el cuerpo no es
 * JSON, 200 en el resto (incluidos eventos repetidos o ajenos). Si algo falla, lanza: la ruta
 * responde 500 y Bold reintenta.
 */
export async function procesarWebhookBold(cabeceras: Headers, cuerpo: string) {
  if (!firmaWebhookValida(cuerpo, cabeceras.get("x-bold-signature"))) return 401;
  let json: unknown;
  try {
    json = JSON.parse(cuerpo);
  } catch {
    return 400;
  }
  const evento = esquemaEventoBold.safeParse(json);
  if (!evento.success) {
    console.error("Bold: webhook con formato inesperado");
    return 200;
  }

  const confirmacion = await getDb().transaction(async (tx) => {
    const [nuevo] = await tx
      .insert(eventosPasarela)
      .values({
        pasarela: "bold",
        idEvento: evento.data.id,
        tipo: evento.data.type,
        payload: json,
      })
      .onConflictDoNothing()
      .returning({ id: eventosPasarela.id });
    if (!nuevo) return null; // Notificación ya procesada.
    return aplicarEventoBold(tx, evento.data);
  });

  await despuesDelWebhook(confirmacion);
  return 200;
}

async function aplicarEventoBold(tx: Tx, evento: EventoBold): Promise<Confirmacion | null> {
  const { payment_id: idPago, amount, metadata } = evento.data;
  const [pago] = await tx
    .select()
    .from(pagos)
    .where(and(eq(pagos.pasarela, "bold"), eq(pagos.idExterno, metadata.reference)))
    .limit(1)
    .for("update");
  if (!pago) {
    console.warn(`Bold: evento ${evento.id} sin pago asociado`);
    return null;
  }
  const cambiar = (estado: (typeof pagos.$inferSelect)["estado"]) =>
    tx
      .update(pagos)
      .set({ estado, idCaptura: idPago, actualizadoEn: sql`now()` })
      .where(eq(pagos.id, pago.id));

  switch (evento.type) {
    case "SALE_APPROVED": {
      if (pago.estado === "aprobado" || pago.estado === "requiere_reembolso") return null;
      if (amount.currency !== "COP" || amount.total !== pago.montoMoneda) {
        console.error(`Bold: el monto del evento ${evento.id} no coincide con el pago ${pago.id}`);
        return null;
      }
      const resultado = pago.reservaId
        ? await confirmarReserva(tx, pago.reservaId, "bold")
        : await confirmarPedido(tx, pago.pedidoId!);
      if (resultado === "no_disponible" || resultado === "sin_cupo") {
        await cambiar("requiere_reembolso");
        console.error(`Bold: el pago ${pago.id} requiere reembolso (${resultado})`);
        return null;
      }
      await cambiar("aprobado");
      return pago.reservaId
        ? { pagoId: pago.id, destino: "reserva", destinoId: pago.reservaId }
        : { pagoId: pago.id, destino: "pedido", destinoId: pago.pedidoId! };
    }
    case "SALE_REJECTED":
      // En el mismo checkout el huésped puede reintentar: un rechazo no cierra el pago.
      if (pago.estado === "creado") await cambiar("rechazado");
      return null;
    case "VOID_APPROVED":
      await cambiar("reembolsado");
      console.warn(`Bold: el pago ${pago.id} fue anulado; revísalo a mano`);
      return null;
    default:
      return null;
  }
}

/** Mensaje apto para logs: los errores de BD traen parámetros con datos personales. */
function mensaje(error: unknown) {
  if (error instanceof ErrorPaypal || error instanceof ErrorOpenpay) return error.message;
  if (error instanceof Error && !("query" in error) && !("cause" in error && error.cause))
    return error.message;
  return errorSinDatos("Pagos", error).message;
}
