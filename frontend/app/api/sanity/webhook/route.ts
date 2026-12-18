import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sincronizarDatosSanity } from "@lauburu/backend/sanity-sync";
import { sanityClient } from "@/lib/sanity";

function firmaValida(payload: string, firma: string | null) {
  const secreto = process.env.SANITY_WEBHOOK_SECRET;
  const partes = firma?.match(/^t=(\d+),v1=([A-Za-z0-9_-]+)$/);
  if (!secreto || !partes) return false;
  const [, timestamp, firmaRecibida] = partes;
  const esperada = createHmac("sha256", secreto)
    .update(`${timestamp}.${payload}`)
    .digest("base64url");
  const a = Buffer.from(esperada);
  const b = Buffer.from(firmaRecibida);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const payload = await request.text();
  if (!firmaValida(payload, request.headers.get("sanity-webhook-signature"))) {
    return NextResponse.json({ error: "firma_invalida" }, { status: 401 });
  }

  try {
    await sincronizarDatosSanity(async () => {
      const [configuracion, temporadas, festivos, ajustesFecha] = await Promise.all([
        sanityClient.fetch(`*[_id == "configuracionGlamping"][0]`),
        sanityClient.fetch(`*[_type == "temporada"]{nombre,fechaInicio,fechaFin,precioNoche,precioPersonaExtra,minimoNoches}`),
        sanityClient.fetch(`*[_type == "festivo"]{fecha,nombre}`),
        sanityClient.fetch(`*[_type == "ajusteFecha"]{fecha,precio,especial,bloqueada,motivo}`),
      ]);

      return {
        configuracion: configuracion ?? null,
        temporadas: temporadas ?? [],
        festivos: festivos ?? [],
        ajustesFecha: ajustesFecha ?? [],
      };
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error al sincronizar Sanity con PostgreSQL", error);
    return NextResponse.json({ error: "sincronizacion_fallida" }, { status: 500 });
  }
}
