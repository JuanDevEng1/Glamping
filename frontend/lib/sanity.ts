import { createClient } from "next-sanity";
import {
  createImageUrlBuilder,
  isImageWithAsset,
  type SanityImageLike,
  type SanityImageWithAsset,
} from "@sanity/image-url";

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

export function tieneAssetImagen(
  source: SanityImageLike | null | undefined,
): source is SanityImageWithAsset<SanityImageLike> {
  if (!isImageWithAsset(source)) return false;
  const asset = source.asset;

  return (
    ("_ref" in asset && typeof asset._ref === "string" && asset._ref.trim().length > 0) ||
    ("_id" in asset && typeof asset._id === "string" && asset._id.trim().length > 0) ||
    ("url" in asset && typeof asset.url === "string" && asset.url.trim().length > 0)
  );
}

export function urlFor(source: SanityImageWithAsset<SanityImageLike>) {
  return imageBuilder.image(source);
}

export type FotoPrincipalSanity = {
  src: string;
  alt: string;
};

export function esVideoSanity(url?: string | null, mime?: string | null) {
  return (
    mime?.startsWith("video/") === true || /\.(mp4|m4v|mov|webm)(\?|$)/i.test(url ?? "")
  );
}

export async function obtenerWhatsAppContacto(): Promise<string | null> {
  try {
    const contenido = await sanityClient.fetch<{ contactoWhatsApp?: string } | null>(
      `*[_id == "siteContent"][0]{contactoWhatsApp}`,
    );
    const numero = contenido?.contactoWhatsApp?.trim();
    return numero ? numero : null;
  } catch (error) {
    console.error("No se pudo cargar el número de WhatsApp desde Sanity", error);
    return null;
  }
}

export async function obtenerFotoPrincipalAlojamiento(): Promise<FotoPrincipalSanity | null> {
  try {
    const contenido = await sanityClient.fetch<{
      fotoPrincipalAlojamiento?: {
        imagen?: SanityImageLike;
        descripcion?: string;
      };
    } | null>(`*[_id == "siteContent"][0]{fotoPrincipalAlojamiento{imagen,descripcion}}`);
    const foto = contenido?.fotoPrincipalAlojamiento;
    if (!tieneAssetImagen(foto?.imagen)) return null;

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
  contenidoSitio: `*[_id == "siteContent"][0]{
    ...,
    "imagenPortadaUrl": imagenPortada.asset->url,
    "imagenPortadaMime": imagenPortada.asset->mimeType,
    "mediaComoLlegarUrl": mediaComoLlegar.asset->url,
    "mediaComoLlegarMime": mediaComoLlegar.asset->mimeType
  }`,
  galeria: `*[_type == "galeria"] | order(orden asc)`,
  inclusiones: `*[_type == "inclusion"] | order(orden asc)`,
  experiencias: `*[_type == "experiencia"]{
    ...,
    "imagenUrl": imagen.asset->url,
    "imagenMime": imagen.asset->mimeType
  }`,
  preguntas: `*[_type == "preguntaFrecuente"] | order(orden asc)`,
  configuracion: `*[_id == "configuracionGlamping"][0]`,
  temporadas: `*[_type == "temporada"]`,
  festivos: `*[_type == "festivo"]`,
  ajustesFecha: `*[_type == "ajusteFecha"]`,
};
