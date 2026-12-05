// Bold (botón de pagos, pesos colombianos): firmas y formato de los eventos. Sin llamadas HTTP:
// el checkout lo abre el navegador con la librería de Bold y el resultado llega por webhook.
// Documentación oficial consultada el 2026-12-05 (https://developers.bold.co):
// - Botón de pagos › Integración manual › «4. Genera un hash de integridad»: SHA-256 en hex de
//   `{Identificador}{Monto}{Divisa}{LlaveSecreta}`, generado en el servidor.
// - Botón de pagos › Integración manual › «6. Prepara los datos de la venta»: order-id
//   alfanumérico con `_` y `-`, máximo 60 caracteres; amount entero ≥ 1000; description de 2 a
//   100 caracteres. Con amount definido, currency, order-id e integrity-signature son obligatorios.
// - Botón de pagos › Integración personalizada: `new BoldCheckout({...}).open()`, renderMode
//   "embedded". La llave de identidad (apiKey) es pública; la llave secreta nunca sale del servidor.
// - Webhook (https://developers.bold.co/webhook), «Cómo verificar las firmas de webhook»:
//   cabecera `x-bold-signature` = HMAC-SHA256 en hex del cuerpo crudo codificado en base64, con la
//   llave secreta; en el ambiente de pruebas la clave es vacía. Eventos SALE_APPROVED,
//   SALE_REJECTED, VOID_APPROVED y VOID_REJECTED; `id` único por notificación;
//   `data.metadata.reference` es el order-id. Hay que responder 200 en máximo 2 segundos.
// - Ambiente de pruebas: los webhooks solo llegan con «Probar el webhook» en la confirmación.
// TODO(sandbox): confirmar con un webhook real de pruebas que la firma con clave vacía valida y
// que el cuerpo trae los campos de `esquemaEventoBold`.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** Bold se ofrece solo si están las dos llaves del botón de pagos. */
export function boldConfigurado() {
  return !!(process.env.BOLD_LLAVE_IDENTIDAD && process.env.BOLD_LLAVE_SECRETA);
}

/** Llave de identidad: pública, la usa el checkout del navegador. */
export function llaveIdentidadBold() {
  const llave = process.env.BOLD_LLAVE_IDENTIDAD;
  if (!llave) throw new Error("Falta BOLD_LLAVE_IDENTIDAD");
  return llave;
}

function llaveSecreta() {
  const llave = process.env.BOLD_LLAVE_SECRETA;
  if (!llave) throw new Error("Falta BOLD_LLAVE_SECRETA");
  return llave;
}

/** Hash de integridad de una venta en COP (el monto sale siempre de la BD). */
export function firmaIntegridad(orderId: string, montoCop: number) {
  return createHash("sha256").update(`${orderId}${montoCop}COP${llaveSecreta()}`).digest("hex");
}

const huella = (texto: string) => createHash("sha256").update(texto).digest();

/**
 * Verifica `x-bold-signature` sobre el cuerpo crudo. Solo con BOLD_ENTORNO=pruebas se usa la
 * clave vacía que indica la documentación para el ambiente de pruebas; si la variable falta o
 * tiene otro valor se exige la llave secreta, para que un olvido no deje el webhook abierto.
 */
export function firmaWebhookValida(cuerpo: string, firma: string | null) {
  if (!firma) return false;
  const clave = process.env.BOLD_ENTORNO === "pruebas" ? "" : llaveSecreta();
  const esperada = createHmac("sha256", clave)
    .update(Buffer.from(cuerpo, "utf8").toString("base64"))
    .digest("hex");
  // Se comparan huellas de igual largo para usar timingSafeEqual con cualquier entrada.
  return timingSafeEqual(huella(firma.trim().toLowerCase()), huella(esperada));
}

export const esquemaEventoBold = z
  .object({
    id: z.string().min(1),
    type: z.string(),
    data: z
      .object({
        payment_id: z.union([z.string(), z.number()]).transform(String),
        amount: z.object({ total: z.number(), currency: z.string() }).loose(),
        metadata: z.object({ reference: z.string() }).loose(),
      })
      .loose(),
  })
  .loose();

export type EventoBold = z.infer<typeof esquemaEventoBold>;
