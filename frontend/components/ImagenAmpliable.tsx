"use client";

import Image from "next/image";
import { useRef } from "react";
import { IconoTDesign } from "@/components/IconoTDesign";

export function ImagenAmpliable({
  src,
  srcCompleta,
  alt,
  className = "aspect-3/2",
  sizes = "(max-width: 768px) 100vw, 50vw",
  objectPosition = "center",
}: {
  src: string;
  srcCompleta: string;
  alt: string;
  className?: string;
  sizes?: string;
  objectPosition?: "center" | "top";
}) {
  const dialogo = useRef<HTMLDialogElement>(null);

  function cerrarSiEsFondo(evento: React.MouseEvent<HTMLDialogElement>) {
    if (evento.target === evento.currentTarget) dialogo.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        aria-label={`Ampliar imagen: ${alt}`}
        className={`group relative block w-full cursor-zoom-in overflow-hidden rounded-card ${className}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={`object-cover ${objectPosition === "top" ? "object-top" : "object-center"} transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none`}
        />
      </button>

      <dialog
        ref={dialogo}
        aria-label={`Imagen ampliada: ${alt}`}
        onClick={cerrarSiEsFondo}
        className="fixed inset-0 z-100 m-0 hidden h-dvh max-h-none w-screen max-w-none items-center justify-center overflow-hidden bg-transparent p-4 open:flex backdrop:bg-verde/75"
      >
        <Image
          src={srcCompleta}
          alt={alt}
          width={2400}
          height={1600}
          sizes="94vw"
          onClick={(evento) => evento.stopPropagation()}
          className="h-auto max-h-[90dvh] w-auto max-w-[94vw] cursor-default object-contain"
        />
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          aria-label="Cerrar imagen ampliada"
          className="absolute right-4 top-4 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-blanco/90 text-verde transition-colors hover:bg-verde hover:text-crema"
        >
          <IconoTDesign name="close" size={24} strokeWidth={1.5} />
        </button>
      </dialog>
    </>
  );
}
