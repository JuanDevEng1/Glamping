import { defineField, defineType } from "sanity";

const bloqueSeo = [
  defineField({
    name: "titulo",
    title: "Título",
    type: "string",
    validation: (rule) => rule.required(),
  }),
];

export const fotoAlojamiento = defineType({
  name: "fotoAlojamiento",
  title: "Foto del alojamiento",
  type: "object",
  fields: [
    defineField({
      name: "imagen",
      title: "Imagen",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "descripcion",
      title: "Texto alternativo",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "descripcion", media: "imagen" },
  },
});

export const siteContent = defineType({
  name: "siteContent",
  title: "Contenido del sitio",
  type: "document",
  fields: [
    defineField({
      name: "titulo",
      title: "Título de portada",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subtitulo",
      title: "Subtítulo de portada",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "imagenPortada",
      title: "Imagen de portada",
      description:
        "Puedes subir una foto o un video (MP4 o WebM). El video se muestra en silencio, en bucle y como fondo de la portada.",
      type: "file",
      options: { accept: "image/*,video/*" },
    }),
    defineField({ name: "historiaTitulo", title: "Título de quiénes somos", type: "string" }),
    defineField({ name: "historia", title: "Historia", type: "text" }),
    defineField({
      name: "historiaImagen",
      title: "Imagen de quiénes somos",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "subtituloExperiencias",
      title: "Subtítulo de experiencias",
      description:
        "Frase que aparece debajo del título fijo «Vive el paisaje cafetero».",
      type: "string",
    }),
    defineField({
      name: "descripcionAlojamiento",
      title: "Descripción del alojamiento",
      type: "text",
    }),
    defineField({
      name: "fotoPrincipalAlojamiento",
      title: "Foto principal del alojamiento",
      type: "fotoAlojamiento",
    }),
    defineField({
      name: "fotosAlojamiento",
      title: "Fotos complementarias del alojamiento",
      description: "Hasta cuatro fotos que aparecen debajo de la foto principal.",
      type: "array",
      of: [{ type: "fotoAlojamiento" }],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "mediaComoLlegar",
      title: "Video o imagen de cómo llegar",
      description:
        "Puedes subir un video (MP4 o WebM) o una foto que muestre cómo llegar. Se muestra en el espacio grande de la sección «Cómo llegar».",
      type: "file",
      options: { accept: "image/*,video/*" },
    }),
    defineField({
      name: "contactoWhatsApp",
      title: "WhatsApp público",
      description:
        "Número internacional sin símbolos ni espacios (ej.: 573115806767). Alimenta el botón flotante, el footer y todos los enlaces de WhatsApp del sitio.",
      type: "string",
    }),
  ],
});

export const galeria = defineType({
  name: "galeria",
  title: "Galería",
  type: "document",
  fields: [
    defineField({
      name: "titulo",
      title: "Nombre interno",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "ancha", title: "Foto ancha", type: "boolean", initialValue: false }),
    defineField({ name: "orden", title: "Orden", type: "number", initialValue: 0 }),
    defineField({
      name: "imagen",
      title: "Imagen",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "descripcion",
      title: "Texto alternativo",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
});

export const inclusion = defineType({
  name: "inclusion",
  title: "Inclusión del alojamiento",
  type: "document",
  fields: [
    ...bloqueSeo,
    defineField({ name: "orden", title: "Orden", type: "number", initialValue: 0 }),
  ],
});

export const experiencia = defineType({
  name: "experiencia",
  title: "Experiencia",
  type: "document",
  fields: [
    defineField({
      name: "titulo",
      title: "Nombre",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "descripcion",
      title: "Descripción",
      type: "text",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tipo",
      title: "Tipo",
      type: "string",
      options: { list: ["incluido", "extra"] },
      initialValue: "extra",
    }),
    defineField({
      name: "imagen",
      title: "Imagen",
      description:
        "Puedes subir una foto o un video (MP4 o WebM). El video se muestra en silencio y en bucle.",
      type: "file",
      options: { accept: "image/*,video/*" },
    }),
  ],
});

export const preguntaFrecuente = defineType({
  name: "preguntaFrecuente",
  title: "Pregunta frecuente",
  type: "document",
  fields: [
    defineField({
      name: "pregunta",
      title: "Pregunta",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "respuesta",
      title: "Respuesta",
      type: "text",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "orden", title: "Orden", type: "number", initialValue: 0 }),
  ],
});

export const configuracionGlamping = defineType({
  name: "configuracionGlamping",
  title: "Configuración y precios",
  type: "document",
  fields: [
    defineField({
      name: "precioBase",
      title: "Precio base entre semana",
      type: "number",
      initialValue: 420000,
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "precioAlto",
      title: "Precio fin de semana",
      type: "number",
      initialValue: 490000,
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "precioTemporada",
      title: "Precio temporada alta",
      type: "number",
      initialValue: 490000,
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "precioFechaEspecial",
      title: "Precio fecha especial",
      type: "number",
      initialValue: 490000,
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "precioPersonaExtra",
      title: "Persona extra por noche",
      type: "number",
      initialValue: 70000,
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: "maxAdicionales",
      title: "Máximo de acompañantes",
      type: "number",
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: "precioAdicionalAdulto",
      title: "Adulto adicional por noche",
      type: "number",
      initialValue: 70000,
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: "precioAdicionalNino",
      title: "Niño adicional por noche",
      type: "number",
      initialValue: 50000,
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: "precioMascota",
      title: "Mascota por noche",
      type: "number",
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: "maxHuespedes",
      title: "Máximo de huéspedes",
      type: "number",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: "huespedesIncluidos",
      title: "Huéspedes incluidos",
      type: "number",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: "horaCheckin",
      title: "Hora de check-in",
      type: "string",
      validation: (rule) => rule.required().regex(/^\d{2}:\d{2}$/),
    }),
    defineField({
      name: "horaCheckout",
      title: "Hora de check-out",
      type: "string",
      validation: (rule) => rule.required().regex(/^\d{2}:\d{2}$/),
    }),
    defineField({
      name: "minimoNochesPuente",
      title: "Mínimo noches puente",
      type: "number",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: "minutosHold",
      title: "Minutos de reserva apartada",
      type: "number",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: "nocheFestivoAlta",
      title: "Cobrar noche de festivo como tarifa alta",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: { prepare: () => ({ title: "Configuración general y precios" }) },
});

export const temporada = defineType({
  name: "temporada",
  title: "Temporada",
  type: "document",
  fields: [
    defineField({
      name: "nombre",
      title: "Nombre",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "fechaInicio",
      title: "Primera noche",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "fechaFin",
      title: "Última noche",
      type: "date",
      validation: (rule) => rule.required().min(rule.valueOfField("fechaInicio")),
    }),
    defineField({
      name: "precioNoche",
      title: "Precio propio por noche",
      type: "number",
      validation: (rule) => rule.integer().positive(),
    }),
    defineField({
      name: "precioPersonaExtra",
      title: "Precio propio por persona extra",
      type: "number",
      validation: (rule) => rule.integer().min(0),
    }),
    defineField({
      name: "minimoNoches",
      title: "Mínimo de noches",
      type: "number",
      initialValue: 1,
      validation: (rule) => rule.required().integer().min(1),
    }),
  ],
});

export const festivo = defineType({
  name: "festivo",
  title: "Festivo",
  type: "document",
  fields: [
    defineField({
      name: "fecha",
      title: "Fecha",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "nombre",
      title: "Nombre",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
});

export const ajusteFecha = defineType({
  name: "ajusteFecha",
  title: "Ajuste de una noche",
  type: "document",
  fields: [
    defineField({
      name: "fecha",
      title: "Fecha",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "precio",
      title: "Precio propio",
      type: "number",
      validation: (rule) => rule.integer().positive(),
    }),
    defineField({
      name: "especial",
      title: "Fecha especial",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "bloqueada",
      title: "Noche bloqueada",
      type: "boolean",
      initialValue: false,
    }),
    defineField({ name: "motivo", title: "Motivo", type: "string" }),
  ],
});

export const schemaTypes = [
  fotoAlojamiento,
  siteContent,
  galeria,
  inclusion,
  experiencia,
  preguntaFrecuente,
  configuracionGlamping,
  temporada,
  festivo,
  ajusteFecha,
];
