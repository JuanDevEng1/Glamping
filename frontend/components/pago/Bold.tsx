"use client";

// Pago con Bold (pesos colombianos): tarjeta, PSE, Nequi o Botón Bancolombia en el checkout
// embebido de Bold. La librería se carga con <script>, sin dependencia npm. Documentación
// (developers.bold.co › Botón de pagos › Integración personalizada, consultada el 2026-12-05):
// `new BoldCheckout({ orderId, currency, amount, apiKey, integritySignature, description,
// redirectionUrl, renderMode: "embedded" }).open()`. El servidor guarda el pago y firma la venta
// con el monto de la BD; aquí solo se abre el checkout. Al terminar, Bold redirige a
// `redirectionUrl` (la página de confirmación, que consulta el estado en la BD).
import { useEffect, useState } from "react";
import type { ResultadoBold } from "@lauburu/backend/pagos";
import { CapaCarga } from "@/components/Cargador";
import { IconoTDesign } from "@/components/IconoTDesign";
import { claseBoton } from "@/components/ui";

type ConfigCheckout = {
  orderId: string;
  currency: "COP";
  amount: string;
  apiKey: string;
  integritySignature: string;
  description: string;
  redirectionUrl: string;
  renderMode: "embedded";
};

type ClaseCheckout = new (config: ConfigCheckout) => { open: () => void };

declare global {
  interface Window {
    BoldCheckout?: ClaseCheckout;
  }
}

let carga: Promise<ClaseCheckout> | null = null;

function cargarBold() {
  carga ??= new Promise<ClaseCheckout>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.bold.co/library/boldPaymentButton.js";
    script.async = true;
    script.onload = () =>
      window.BoldCheckout ? resolve(window.BoldCheckout) : reject(new Error("sin Bold"));
    script.onerror = () => {
      carga = null;
      reject(new Error("no cargó Bold"));
    };
    document.head.appendChild(script);
  });
  return carga;
}

type ErrorInicio = Exclude<ResultadoBold, { ok: true }>["error"] | "demasiadas_peticiones";

const MENSAJES: Record<ErrorInicio, string> = {
  no_disponible: "Se acabó el tiempo para pagar y no hicimos ningún cobro. Vuelve a elegir.",
  sin_configuracion: "El pago con Bold no está disponible en este momento.",
  datos_invalidos: "No pudimos iniciar el pago. Recarga la página e intenta de nuevo.",
  demasiadas_peticiones:
    "Hiciste muchos intentos seguidos. Espera unos minutos y vuelve a intentarlo.",
};

const ERROR_APERTURA = "No pudimos abrir el pago con Bold. Intenta de nuevo en un momento.";

export function BotonBold({
  iniciar,
  alError,
  textoBoton,
}: {
  iniciar: () => Promise<ResultadoBold | { ok: false; error: "demasiadas_peticiones" }>;
  alError: (mensaje: string | null) => void;
  textoBoton: string;
}) {
  const [estado, setEstado] = useState<"cargando" | "listo" | "abriendo" | "no_disponible">(
    "cargando",
  );

  useEffect(() => {
    let vigente = true;
    cargarBold()
      .then(() => vigente && setEstado("listo"))
      .catch(() => vigente && setEstado("no_disponible"));
    return () => {
      vigente = false;
    };
  }, []);

  async function pagar() {
    alError(null);
    setEstado("abriendo");
    try {
      const r = await iniciar();
      if (!r.ok) {
        alError(MENSAJES[r.error] ?? MENSAJES.datos_invalidos);
      } else {
        const Checkout = await cargarBold();
        new Checkout({
          orderId: r.venta.orderId,
          currency: "COP",
          amount: String(r.venta.monto),
          apiKey: r.venta.apiKey,
          integritySignature: r.venta.firma,
          description: r.venta.descripcion,
          redirectionUrl: r.venta.urlRetorno,
          renderMode: "embedded",
        }).open();
      }
    } catch {
      alError(ERROR_APERTURA);
    }
    setEstado("listo");
  }

  if (estado === "no_disponible") {
    return (
      <p className="text-small">
        Bold no está disponible en este momento. Escríbenos por WhatsApp y te ayudamos a pagar.
      </p>
    );
  }

  return (
    <>
      <CapaCarga visible={estado === "abriendo"} mensaje="Abriendo el pago seguro…" />
      <button
        type="button"
        onClick={pagar}
        disabled={estado !== "listo"}
        className={`${claseBoton("primario")} w-full sm:w-auto`}
      >
        <IconoTDesign name="creditcard" size={20} strokeWidth={1.5} />
        <span aria-live="polite">
          {estado === "cargando"
            ? "Cargando Bold…"
            : estado === "abriendo"
              ? "Abriendo el pago…"
              : textoBoton}
        </span>
      </button>
    </>
  );
}
