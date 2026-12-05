import { NextResponse, type NextRequest } from "next/server";
import { procesarWebhookBold } from "@lauburu/backend/pagos";

// Webhook de Bold: junto con los de PayPal y Openpay, único punto que confirma pagos. La firma
// (x-bold-signature) se verifica con el cuerpo crudo. Bold espera 200 en máximo 2 segundos;
// cualquier otra respuesta hace que reintente.
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const status = await procesarWebhookBold(req.headers, await req.text());
  return NextResponse.json({ ok: status === 200 }, { status });
}
