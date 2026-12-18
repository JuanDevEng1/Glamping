import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sincronizarDatosSanity } from "@lauburu/backend/sanity-sync";
import { sanityClient } from "@/lib/sanity";

function firmaValida(payload: string, firma: string | null) {
  const secreto = process.env.SANITY_WEBHOOK_SECRET;
  if (!secreto || !firma?.startsWith("sha256=")) return false;
  const esperada = `sha256=${createHmac("sha256", secreto).update(payload).digest("hex")}`;
  const a = Buffer.from(esperada);
  const b = Buffer.from(firma);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const payload = await request.text();
  if (!firmaValida(payload, request.headers.get("x-sanity-webhook-signature"))) {
    return NextResponse.json({ error: "firma_invalida" }, { status: 401 });
  }

  try {
    const [configuracion, temporadas, festivos, ajustesFecha] = await Promise.all([
      sanityClient.fetch(`*[_type == "configuracionGlamping"][0]`),
      sanityClient.fetch(`*[_type == "temporada"]{nombre,fechaInicio,fechaFin,precioNoche,precioPersonaExtra,minimoNoches}`),
      sanityClient.fetch(`*[_type == "festivo"]{fecha,nombre}`),
      sanityClient.fetch(`*[_type == "ajusteFecha"]{fecha,precio,especial,bloqueada,motivo}`),
    ]);

    await sincronizarDatosSanity({
      configuracion: configuracion ?? null,
      temporadas: temporadas ?? [],
      festivos: festivos ?? [],
      ajustesFecha: ajustesFecha ?? [],
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error al sincronizar Sanity con PostgreSQL", error);
    return NextResponse.json({ error: "sincronizacion_fallida" }, { status: 500 });
  }
}
