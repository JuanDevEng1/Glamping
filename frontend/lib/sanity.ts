import { createClient } from "next-sanity";
import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-18";

export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_API_READ_TOKEN,
});

const imageBuilder = createImageUrlBuilder({ projectId, dataset });

export function urlFor(source: SanityImageSource) {
  return imageBuilder.image(source);
}

export type FotoPrincipalSanity = {
  src: string;
  alt: string;
};

export async function obtenerFotoPrincipalAlojamiento(): Promise<FotoPrincipalSanity | null> {
  try {
    const contenido = await sanityClient.fetch<{
      fotoPrincipalAlojamiento?: {
        imagen?: SanityImageSource;
        descripcion?: string;
      };
    } | null>(`*[_type == "siteContent"][0]{fotoPrincipalAlojamiento{imagen,descripcion}}`);
    const foto = contenido?.fotoPrincipalAlojamiento;
    if (!foto?.imagen) return null;

    return {
      src: urlFor(foto.imagen).width(1400).height(933).quality(85).url(),
      alt: foto.descripcion?.trim() || "Vista del glamping",
    };
  } catch (error) {
    console.error("No se pudo cargar la foto principal del alojamiento desde Sanity", error);
    return null;
  }
}

export const queries = {
  contenidoSitio: `*[_type == "siteContent"][0]`,
  galeria: `*[_type == "galeria"] | order(orden asc)`,
  inclusiones: `*[_type == "inclusion"] | order(orden asc)`,
  experiencias: `*[_type == "experiencia"]`,
  preguntas: `*[_type == "preguntaFrecuente"] | order(orden asc)`,
  configuracion: `*[_type == "configuracionGlamping"][0]`,
  temporadas: `*[_type == "temporada"]`,
  festivos: `*[_type == "festivo"]`,
  ajustesFecha: `*[_type == "ajusteFecha"]`,
};
