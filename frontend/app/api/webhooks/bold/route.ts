import { NextResponse, type NextRequest } from "next/server";
import { procesarWebhookBold } from "@lauburu/backend/pagos";
import { leerCuerpoWebhook } from "@/lib/cuerpoWebhook";

// Webhook de Bold: junto con el de PayPal, único punto que confirma pagos. La firma
// (x-bold-signature) se verifica con el cuerpo crudo. Bold espera 200 en máximo 2 segundos;
// cualquier otra respuesta hace que reintente.
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const lectura = await leerCuerpoWebhook(req);
  if (!lectura.ok) {
    return NextResponse.json({ ok: false, error: lectura.error }, { status: lectura.estado });
  }
  const status = await procesarWebhookBold(req.headers, lectura.cuerpo);
  return NextResponse.json({ ok: status === 200 }, { status });
}
