"use client";

// Indicador de carga para los procesos largos (apartar fechas, abrir o procesar el pago,
// enviar el documento). El spinner de partículas vive en lib/spinnerParticulas.ts y se carga
// con import() dinámico, así three solo se descarga cuando hace falta. Mientras carga, si el
// navegador no puede dibujarlo o si la persona prefiere menos movimiento, se ve el isotipo quieto.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/** Spinner animado (decorativo: el texto accesible lo pone quien lo usa). */
export function Cargador({ tamano = 160 }: { tamano?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [animado, setAnimado] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelado = false;
    let limpiar: (() => void) | undefined;
    import("@/lib/spinnerParticulas")
      .then(({ montarSpinner }) => (cancelado ? undefined : montarSpinner(canvas.current!)))
      .then((detener) => {
        if (!detener) return;
        if (cancelado) return detener();
        limpiar = detener;
        setAnimado(true);
      })
      .catch(() => {
        // Sin WebGPU ni WebGL2: se queda el isotipo.
      });

    return () => {
      cancelado = true;
      limpiar?.();
    };
  }, []);

  return (
    <div aria-hidden className="relative shrink-0" style={{ width: tamano, height: tamano }}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      {!animado && (
        <Image
          src="/brand/07_isotipo_positivo.png"
          alt=""
          width={tamano / 2}
          height={tamano / 2}
          className="absolute inset-0 m-auto"
        />
      )}
    </div>
  );
}

/**
 * Capa a pantalla completa mientras dura un proceso. Solo aparece si la espera pasa de
 * 300 ms, para que no parpadee cuando el servidor responde rápido.
 */
export function CapaCarga({ visible, mensaje }: { visible: boolean; mensaje: string }) {
  const [esperaLarga, setEsperaLarga] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(() => setEsperaLarga(true), 300);
    return () => {
      clearTimeout(id);
      setEsperaLarga(false);
    };
  }, [visible]);

  // La región viva existe siempre para que el lector de pantalla anuncie el mensaje al aparecer.
  return (
    <div role="status" aria-live="polite">
      {visible && esperaLarga && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-crema/90 px-4 text-center">
          <Cargador />
          <p className="max-w-[40ch] text-body font-medium text-cafe">{mensaje}</p>
        </div>
      )}
    </div>
  );
}
