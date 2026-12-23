import type { Metadata } from "next";
import { boldConfigurado } from "@lauburu/backend/bold";
import { obtenerConfiguracion } from "@lauburu/backend/db";
import { hoyEnBogota, trmParaCobro } from "@lauburu/backend/moneda";
import { clientePaypal } from "@lauburu/backend/paypal";
import {
  TIPOS_DOCUMENTO_ADULTO,
  TIPOS_DOCUMENTO_MENOR,
} from "@lauburu/backend/reservas";
import { FlujoReserva } from "@/components/reserva/FlujoReserva";
import { obtenerFotoPrincipalAlojamiento, obtenerWhatsAppContacto } from "@/lib/sanity";

export const metadata: Metadata = {
  title: "Reservar",
  description:
    "Elige tus fechas en el calendario, mira el precio de cada noche y reserva Lauburu Glamping en Manizales.",
};

export default async function Reservas() {
  const [config, trm, fotoGlamping, whatsapp] = await Promise.all([
    obtenerConfiguracion(),
    trmParaCobro(),
    obtenerFotoPrincipalAlojamiento(),
    obtenerWhatsAppContacto(),
  ]);

  if (!config) {
    return (
      <></>
    );
  }

  return (
    <FlujoReserva
      config={{
        maxHuespedes: config.maxHuespedes,
        huespedesIncluidos: config.huespedesIncluidos,
        maxAdicionales: config.maxAdicionales,
        precioAdicionalAdulto: config.precioAdicionalAdulto,
        precioAdicionalNino: config.precioAdicionalNino,
        precioMascota: config.precioMascota,
        horaCheckin: config.horaCheckin,
        horaCheckout: config.horaCheckout,
        minutosHold: config.minutosHold,
      }}
      tiposDocumentoAdulto={TIPOS_DOCUMENTO_ADULTO}
      tiposDocumentoMenor={TIPOS_DOCUMENTO_MENOR}
      trm={trm}
      hoy={hoyEnBogota()}
      paypal={trm ? clientePaypal() : null}
      bold={boldConfigurado()}
      fotoGlamping={fotoGlamping}
      whatsapp={whatsapp}
    />
  );
}
