"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { IconoTDesign } from "@/components/IconoTDesign";

const consultaMovimientoReducido = "(prefers-reduced-motion: reduce)";

function suscribirMovimientoReducido(notificar: () => void) {
  const consulta = window.matchMedia(consultaMovimientoReducido);
  consulta.addEventListener("change", notificar);
  return () => consulta.removeEventListener("change", notificar);
}

function obtenerMovimientoReducido() {
  return window.matchMedia(consultaMovimientoReducido).matches;
}

function obtenerMovimientoReducidoServidor() {
  return false;
}

export function AlojamientoCarrusel({
  fotos,
}: {
  fotos: Array<{ src: string; alt: string }>;
}) {
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [reproduccionActiva, setReproduccionActiva] = useState(true);
  const [punteroSobre, setPunteroSobre] = useState(false);
  const [focoInterno, setFocoInterno] = useState(false);
  const interaccion = punteroSobre || focoInterno;
  const movimientoReducido = useSyncExternalStore(
    suscribirMovimientoReducido,
    obtenerMovimientoReducido,
    obtenerMovimientoReducidoServidor,
  );

  useEffect(() => {
    if (fotos.length < 2 || movimientoReducido || !reproduccionActiva || interaccion) return;

    const temporizador = window.setInterval(() => {
      setIndiceActivo((indice) => (indice + 1) % fotos.length);
    }, 7000);

    return () => window.clearInterval(temporizador);
  }, [fotos.length, interaccion, movimientoReducido, reproduccionActiva]);

  function navegar(direccion: number) {
    setIndiceActivo((indice) => (indice + direccion + fotos.length) % fotos.length);
  }

  if (fotos.length === 0) return null;

  return (
    <section
      aria-label="Galería del alojamiento"
      aria-roledescription="carrusel"
      className="relative"
      onMouseEnter={() => setPunteroSobre(true)}
      onMouseLeave={() => setPunteroSobre(false)}
      onFocusCapture={() => setFocoInterno(true)}
      onBlurCapture={(evento) => {
        const relacionado = evento.relatedTarget;
        if (!(relacionado instanceof Node) || !evento.currentTarget.contains(relacionado)) {
          setFocoInterno(false);
        }
      }}
    >
      <div className="relative">
        <div className="relative aspect-3/2 overflow-hidden rounded-card bg-verde-tinte">
          {fotos.map((foto, indice) => (
            <div
              key={`${foto.src}-${indice}`}
              aria-hidden={indice !== indiceActivo}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                indice === indiceActivo ? "opacity-100" : "opacity-0"
              }`}
            >
              <Image
                src={foto.src}
                alt={indice === indiceActivo ? foto.alt : ""}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
                priority={indice === 0}
              />
            </div>
          ))}
        </div>

        {fotos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => navegar(-1)}
              aria-label="Mostrar foto anterior"
              className="absolute left-3 top-1/2 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-blanco/90 text-verde transition-colors hover:bg-verde hover:text-crema"
            >
              <IconoTDesign name="chevron-left" size={24} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => navegar(1)}
              aria-label="Mostrar foto siguiente"
              className="absolute right-3 top-1/2 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-blanco/90 text-verde transition-colors hover:bg-verde hover:text-crema"
            >
              <IconoTDesign name="chevron-right" size={24} strokeWidth={1.5} />
            </button>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <span
                aria-hidden="true"
                className="rounded-full bg-blanco/90 px-3 py-2 text-small text-verde"
              >
                {indiceActivo + 1} / {fotos.length}
              </span>
              {!movimientoReducido && (
                <button
                  type="button"
                  onClick={() => setReproduccionActiva((activa) => !activa)}
                  aria-label={reproduccionActiva ? "Pausar carrusel" : "Reanudar carrusel"}
                  aria-pressed={!reproduccionActiva}
                  className="cursor-pointer rounded-full bg-blanco/90 px-3 py-2 text-small text-verde transition-colors hover:bg-verde hover:text-crema"
                >
                  {reproduccionActiva ? "Pausar" : "Reanudar"}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {fotos.length > 1 && (
        <div className="mt-2 grid grid-cols-4 gap-2">
          {fotos.map(
            (foto, indice) =>
              indice !== indiceActivo && (
                <button
                  key={`${foto.src}-${indice}`}
                  type="button"
                  onClick={() => setIndiceActivo(indice)}
                  aria-label={`Mostrar foto: ${foto.alt}`}
                  className="group relative aspect-square cursor-pointer overflow-hidden rounded-card"
                >
                  <Image
                    src={foto.src}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 25vw, 15vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                  />
                </button>
              ),
          )}
        </div>
      )}
    </section>
  );
}
