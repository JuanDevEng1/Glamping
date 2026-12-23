// Datos del negocio que se muestran en header, footer y botón de WhatsApp.
// TODO(cliente): confirmar número de WhatsApp, correo e Instagram antes de publicar.
// RNT: certificado de la Cámara de Comercio de Manizales, vence el 31 de marzo de 2027.
export const sitio = {
  rnt: "307689",
  whatsapp: "573115806767",
  nombre: "Lauburu Glamping",
  correo: "lauburuglamping@gmail.com",
  descriptiva: "GLAMPING · MANIZALES",
  instagram: "https://www.instagram.com/lauburuglamping/",
  facebook: "https://www.facebook.com/profile.php?id=61597095065933",
  tiktok: "https://www.tiktok.com/@lauburuglamping?is_from_webapp=1&sender_device=pc",
  direccion: "Vereda Cuchilla del Salado, Manizales, Caldas",
} as const;

// Las 2 vistas de la propuesta. "Reservar" es el botón primario del header.
export const navegacion = [{ href: "/", texto: "Nosotros" }] as const;

// Secciones de la página Nosotros (anclas en "/").
export const secciones = [
  { href: "/#alojamiento", texto: "El alojamiento" },
  { href: "/#tarifas", texto: "Tarifas y temporadas" },
  { href: "/#experiencias", texto: "Experiencias" },
  { href: "/#galeria", texto: "Galería" },
  { href: "/#como-llegar", texto: "Cómo llegar" },
  { href: "/#preguntas-frecuentes", texto: "Preguntas frecuentes" },
] as const;

export function enlaceWhatsApp(
  texto = "Hola, quiero información sobre Lauburu Glamping",
  whatsapp?: string | null,
) {
  const digitos = whatsapp?.replace(/\D/g, "") ?? "";
  const numero = digitos.length >= 8 && digitos.length <= 15 ? digitos : sitio.whatsapp;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

// Coordenadas exactas del glamping (latitud, longitud).
const coordenadas = "5.121065,-75.543831";

export function enlaceMapa() {
  return `https://www.google.com/maps/search/?api=1&query=${coordenadas}`;
}

// Mapa embebido en un iframe; no necesita llave de API.
export function enlaceMapaEmbebido() {
  return `https://maps.google.com/maps?q=${coordenadas}&z=17&hl=es&output=embed`;
}

export function enlaceWaze() {
  return `https://waze.com/ul?ll=${coordenadas}&navigate=yes`;
}
