import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { obtenerConfiguracion } from "@lauburu/backend/db";
import { obtenerReservaPublica } from "@lauburu/backend/reservas";
import { detalleAdicionales, diasEntre, textoPersonas } from "@lauburu/backend/precios";
import { Cargador } from "@/components/Cargador";
import { Container } from "@/components/Container";
import { IconoTDesign } from "@/components/IconoTDesign";
import {
  CopiarCodigo,
  RefrescoAutomatico,
  SubirDocumento,
} from "@/components/reserva/Confirmacion";
import { PasosReserva } from "@/components/reserva/FlujoReserva";
import { FotoPendiente, Tarjeta, claseBoton } from "@/components/ui";
import { formatoFecha, formatoFechaCorta, formatoHora, formatoPrecio } from "@/lib/formato";
import { enlaceWhatsApp } from "@/lib/sitio";
import { obtenerFotoPrincipalAlojamiento, obtenerWhatsAppContacto } from "@/lib/sanity";

// Paso 5. Solo muestra "confirmada" si la BD lo dice: el estado lo cambia únicamente el
// webhook de la pasarela, nunca esta página ni la página de retorno.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tu reserva",
  robots: { index: false, follow: false },
};

export default async function ConfirmacionReserva({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const [reserva, config, fotoGlamping, whatsapp] = await Promise.all([
    obtenerReservaPublica(codigo),
    obtenerConfiguracion(),
    obtenerFotoPrincipalAlojamiento(),
    obtenerWhatsAppContacto(),
  ]);
  // Un bloqueo de mantenimiento no es una reserva de un huésped: no tiene página.
  if (!reserva || reserva.origen === "mantenimiento") notFound();

  const noches = diasEntre(reserva.fechaLlegada, reserva.fechaSalida);
  const confirmada = reserva.estado === "confirmada";
  const pendiente = reserva.estado === "pendiente";
  /** Cortesía o rifa: la crea el admin, sin pago. */
  const regalo = reserva.origen !== "web";

  return (
    <section aria-labelledby="confirmacion-titulo" className="py-12 md:py-16">
      <Container>
        <div className="overflow-x-auto">
          <PasosReserva actual={confirmada ? 6 : 5} />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-8">
            {/* Estado */}
            <Tarjeta borde={confirmada ? "miel" : "niebla"} className="text-center">
              {confirmada ? (
                <IconoTDesign
                  name="check-circle"
                  size={48}
                  strokeWidth={1.5}
                  className="mx-auto text-verde"
                />
              ) : pendiente ? (
                <div className="flex justify-center">
                  <Cargador tamano={120} />
                </div>
              ) : (
                <IconoTDesign
                  name="info-circle"
                  size={48}
                  strokeWidth={1.5}
                  className="mx-auto text-terracota-oscuro"
                />
              )}
              <h1 id="confirmacion-titulo" className="mt-4 font-serif text-h1 text-verde">
                {confirmada
                  ? `¡Reserva confirmada, ${reserva.nombre}!`
                  : pendiente
                    ? "Estamos verificando tu pago"
                    : "Esta reserva no se completó"}
              </h1>
              <p className="mx-auto mt-4 max-w-[65ch]">
                {confirmada && regalo
                  ? "Esta estadía es un regalo de Lauburu: no tienes nada que pagar. Guarda tu código de reserva."
                  : confirmada
                    ? `Te enviamos la confirmación y los términos a ${reserva.correo}.`
                    : pendiente
                      ? "En cuanto la pasarela apruebe el pago, esta página se actualiza sola. No necesitas pagar de nuevo."
                      : "El tiempo para pagar terminó o la reserva se canceló, y las fechas quedaron libres."}
              </p>
              {pendiente && <RefrescoAutomatico hasta={reserva.expiraEn} />}
              {!confirmada && !pendiente && (
                <Link
                  href="/reservas"
                  className={`${claseBoton("primario")} mt-6 w-full sm:w-auto`}
                >
                  Elegir nuevas fechas
                </Link>
              )}
            </Tarjeta>

            {/* Código */}
            <Tarjeta className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-overline font-medium text-terracota-oscuro">CÓDIGO DE RESERVA</p>
                <p className="mt-1 font-serif text-h2 text-verde">{reserva.codigo}</p>
              </div>
              <CopiarCodigo codigo={reserva.codigo} />
            </Tarjeta>

            {confirmada && (
              <SubirDocumento codigo={reserva.codigo} documentos={reserva.documentos} />
            )}

            {/* Resumen */}
            <Tarjeta>
              <h2 className="font-serif text-h3 text-verde">Resumen de la reserva</h2>
              <div className="mt-4 grid gap-6 sm:grid-cols-3">
                {fotoGlamping ? (
                  <div className="relative aspect-3/2 overflow-hidden rounded-card">
                    <Image
                      src={fotoGlamping.src}
                      alt={fotoGlamping.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <FotoPendiente descripcion="Vista del glamping" className="aspect-3/2" />
                )}
                <dl className="grid gap-4 text-small sm:col-span-2 sm:grid-cols-2">
                  <div>
                    <dt className="font-medium text-verde">Fechas</dt>
                    <dd>
                      Del {formatoFecha(reserva.fechaLlegada)} al{" "}
                      {formatoFecha(reserva.fechaSalida)}
                    </dd>
                    <dd>
                      {noches} {noches === 1 ? "noche" : "noches"}
                    </dd>
                  </div>
                  {config && (
                    <div>
                      <dt className="font-medium text-verde">Horarios</dt>
                      <dd>Entrada (check-in) desde las {formatoHora(config.horaCheckin)}</dd>
                      <dd>Salida (check-out) hasta las {formatoHora(config.horaCheckout)}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-medium text-verde">Huéspedes</dt>
                    <dd>{textoPersonas(reserva.huespedes, reserva.adicionales)}</dd>
                    {detalleAdicionales(reserva.adicionales).length > 0 && (
                      <dd className="text-xs">
                        Adicionales: {detalleAdicionales(reserva.adicionales).join(", ")}
                      </dd>
                    )}
                    {reserva.mascotas > 0 && (
                      <dd className="text-xs">
                        {reserva.mascotas} {reserva.mascotas === 1 ? "mascota" : "mascotas"}
                      </dd>
                    )}
                  </div>
                  {reserva.cabalgata && (
                    <div>
                      <dt className="font-medium text-verde">{reserva.cabalgata.nombre}</dt>
                      <dd>
                        {formatoFechaCorta(reserva.cabalgata.fecha)}
                        {reserva.cabalgata.turno && `, ${formatoHora(reserva.cabalgata.turno)}`}
                      </dd>
                      <dd>
                        {reserva.cabalgata.caballos}{" "}
                        {reserva.cabalgata.caballos === 1 ? "caballo" : "caballos"} ·{" "}
                        {formatoPrecio(reserva.cabalgata.totalCop, "COP", null)}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-medium text-verde">
                      {regalo ? "Valor" : confirmada ? "Valor pagado" : "Valor de la reserva"}
                    </dt>
                    <dd className="font-bold text-verde">
                      {regalo
                        ? "Cortesía de Lauburu"
                        : formatoPrecio(reserva.totalCop, "COP", null)}
                    </dd>
                  </div>
                </dl>
              </div>
            </Tarjeta>
          </div>

          {/* Acciones */}
          <aside className="space-y-6 lg:col-span-4">
            <Tarjeta>
              <h2 className="font-serif text-h3 text-verde">¿Qué sigue?</h2>
              <div className="mt-4 flex flex-col gap-3">
                <Link href="/#como-llegar" className={`${claseBoton("secundario")} w-full`}>
                  <IconoTDesign name="map-location" size={20} strokeWidth={1.5} /> Cómo llegar
                </Link>
                <Link href="/" className={`${claseBoton("secundario")} w-full`}>
                  <IconoTDesign name="home" size={20} strokeWidth={1.5} /> Volver al inicio
                </Link>
              </div>
            </Tarjeta>
            <p className="flex items-start gap-3 rounded-card border border-miel bg-blanco p-4 text-small">
              <IconoTDesign
                name="info-circle"
                size={20}
                strokeWidth={1.5}
                className="shrink-0 text-verde"
              />
              <span>
                Si no ves nuestro correo, revisa la carpeta de spam. ¿Dudas? Escríbenos por{" "}
                <a
                  href={enlaceWhatsApp(
                    `Hola, tengo una pregunta sobre mi reserva ${reserva.codigo}`,
                    whatsapp,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={claseBoton("texto")}
                >
                  WhatsApp
                </a>
                .
              </span>
            </p>
          </aside>
        </div>
      </Container>
    </section>
  );
}
